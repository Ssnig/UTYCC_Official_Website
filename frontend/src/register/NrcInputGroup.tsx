import { useEffect, useMemo, useState } from 'react';
import {
  MYANMAR_STATE_NUMERALS, NRC_TYPES, composeNrc, convertToMyanmarDigits,
  isValidNrcNumber, parseNrc, toMyanmarNumberString, type NrcParts,
} from './nrc';

interface NrcInputGroupProps {
  /** Township lists keyed by English state number string '1'..'14'. */
  townships: Record<string, readonly string[]>;
  /** Current composed NRC value (e.g. "၁၂/ကျောက်တော်(နိုင်)၁၂၃၄۵၆") or 'လျှောက်ထားဆဲ' or ''. */
  value: string;
  onChange: (nrc: string) => void;
  /** When true, all inputs are disabled and only display parsed parts. */
  readOnly?: boolean;
  /** Optional "လျှောက်ထားဆဲ" checkbox (student NRC only, like form1.php). */
  applying?: boolean;
  onApplyingChange?: (checked: boolean) => void;
  inputClassName?: string;
}

const DEFAULT_PARTS: NrcParts = { state: '', township: '', type: '', number: '' };

/**
 * Dropdown+number NRC input replicating the PHP createNrcInputGroup() widget:
 * [state/region] [township] [(type)] + 6-digit Myanmar number → hidden NRC string.
 */
export default function NrcInputGroup({
  townships, value, onChange, readOnly = false,
  applying = false, onApplyingChange, inputClassName = '',
}: NrcInputGroupProps) {
  const parsed = useMemo(() => parseNrc(value === 'လျှောက်ထားဆဲ' ? '' : value), [value]);
  const [parts, setParts] = useState<NrcParts>(parsed.state ? parsed : DEFAULT_PARTS);

  // Re-sync internal parts when an external value arrives (e.g. draft restore).
  useEffect(() => {
    const p = parseNrc(value === 'လျှောက်ထားဆဲ' ? '' : value);
    setParts(prev => {
      const next = p.state || p.township || p.number ? p : DEFAULT_PARTS;
      // avoid clobbering user edits while typing an incomplete NRC
      if (composeNrc(prev) === value || (!p.state && value)) return prev;
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const emit = (next: NrcParts) => {
    setParts(next);
    onChange(composeNrc(next));
  };

  const townList = parts.state ? (townships[parts.state] ?? []) : [];

  const cls = `w-full px-3 py-2 border border-gray-300 rounded-md bg-white ${inputClassName}`;

  return (
    <div className="flex flex-col space-y-2">
      <div className="grid grid-cols-3 gap-2">
        <select
          className={cls}
          value={parts.state}
          disabled={readOnly || applying}
          onChange={e => {
            const state = e.target.value;
            const list = townships[state] ?? [];
            emit({ ...parts, state, township: list[0] ?? '' });
          }}
          aria-label="NRC state/region"
        >
          {!parts.state && <option value="">တိုင်း/ပြည်နယ်</option>}
          {Array.from({ length: 14 }, (_, i) => i + 1).map(i => (
            <option key={i} value={String(i)}>{MYANMAR_STATE_NUMERALS[i]}</option>
          ))}
        </select>
        <select
          className={cls}
          value={parts.township}
          disabled={readOnly || applying || !parts.state}
          onChange={e => emit({ ...parts, township: e.target.value })}
          aria-label="NRC township"
        >
          {!parts.township && <option value="">မြို့နယ်</option>}
          {townList.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select
          className={cls}
          value={parts.type}
          disabled={readOnly || applying}
          onChange={e => emit({ ...parts, type: e.target.value })}
          aria-label="NRC type"
        >
          {!parts.type && <option value="" disabled>အမျိုးအစား</option>}
          {NRC_TYPES.map(t => <option key={t} value={`(${t})`}>({t})</option>)}
        </select>
      </div>
      <input
        type="text"
        className={`${cls} nrc-number ${parts.number && !isValidNrcNumber(parts.number) ? 'border-red-500' : ''}`}
        value={convertToMyanmarDigits(parts.number)}
        disabled={readOnly || applying}
        maxLength={6}
        placeholder="၁၂၃၄၅၆"
        onChange={e => {
          const num = toMyanmarNumberString(e.target.value).slice(0, 6);
          emit({ ...parts, number: num });
        }}
        aria-label="NRC number"
      />
      {onApplyingChange && (
        <label className="flex items-center text-sm text-gray-900">
          <input
            type="checkbox"
            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            checked={applying}
            disabled={readOnly}
            onChange={e => onApplyingChange(e.target.checked)}
          />
          <span className="ml-2">လျှောက်ထားဆဲ</span>
        </label>
      )}
    </div>
  );
}
