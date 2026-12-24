// Shared helpers for the NRC (နိုင်ငံသားစိစစ်ရေးကတ်) input groups.
// Ported from the inline scripts in Rform/Verify_new.php, verify_student.php, form1.php.

export const MYANMAR_DIGITS = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'];

export const digitMap: Record<string, string> = {
  '0': '၀', '1': '၁', '2': '၂', '3': '၃', '4': '၄',
  '5': '၅', '6': '၆', '7': '၇', '8': '၈', '9': '၉',
};

export const myanmarDigitMap: Record<string, string> = {
  '၀': '0', '၁': '1', '၂': '2', '၃': '3', '၄': '4',
  '၅': '5', '၆': '6', '၇': '7', '၈': '8', '၉': '9',
};

/** Convert English digits in a string to Myanmar digits. */
export function convertToMyanmarDigits(input: string): string {
  return String(input).replace(/[0-9]/g, (m) => digitMap[m] ?? m);
}

/** Convert Myanmar digits in a string to English digits. */
export function convertToEnglishDigits(input: string): string {
  return String(input).replace(/[၀-၉]/g, (m) => myanmarDigitMap[m] ?? m);
}

/** Only Myanmar digits ၀-၉ are allowed. */
export function toMyanmarNumberString(input: string): string {
  return convertToMyanmarDigits(input).replace(/[^၀-၉]/g, '');
}

/** NRC number must be exactly 6 digits (English or Myanmar digits accepted). */
export function isValidNrcNumber(number: string): boolean {
  return /^\d{6}$/.test(convertToEnglishDigits(number));
}

export const NRC_TYPES = ['နိုင်', 'ဧည့်', 'ပြု', 'သာ', 'ယာယီ'] as const;

/** Myanmar numerals for states/regions 1-14. */
export const MYANMAR_STATE_NUMERALS: Record<number, string> = {
  1: '၁', 2: '၂', 3: '၃', 4: '၄', 5: '၅', 6: '၆', 7: '၇', 8: '၈',
  9: '၉', 10: '၁၀', 11: '၁၁', 12: '၁၂', 13: '၁၃', 14: '၁၄',
};

export const NRC_PENDING = 'လျှောက်ထားဆဲ';

export interface NrcParts {
  state: string;    // English digits '1'..'14'
  township: string;
  type: string;     // e.g. '(နိုင်)'
  number: string;   // 6 digits
}

/**
 * Parse an NRC string like "၁၂/ကျောက်တော်(နိုင်)၁၂၃၄၅၆" or "12/Mytown(N)123456"
 * into dropdown parts. Mirrors the PHP parseNrc() helpers.
 */
export function parseNrc(nrcString: string | null | undefined): NrcParts {
  const empty: NrcParts = { state: '', township: '', type: '', number: '' };
  if (!nrcString) return empty;
  const s = String(nrcString).trim();

  // Myanmar digits state: ၁၂/ကျောက်တော်(နိုင်)၁၂၃၄၅၆
  let m = s.match(/^([၀-၉]+)\/([^\(]+)(\(\S+\))([၀-၉]+)$/);
  if (m) {
    return {
      state: convertToEnglishDigits(m[1]),
      township: m[2].trim(),
      type: m[3],
      number: convertToEnglishDigits(m[4]),
    };
  }
  // English digits state: 12/Mytown(N)123456
  m = s.match(/^(\d+)\/([^\(]+)(\(\S+\))(\d+)$/);
  if (m) {
    return { state: m[1], township: m[2].trim(), type: m[3], number: m[4] };
  }
  // Lenient fallback: split on '/', find parenthesised type, trailing 6 digits as number
  const parts = s.split('/');
  if (parts.length >= 2) {
    const rest = parts.slice(1).join('/');
    const tm = rest.match(/^(.*?)\(([^)]*)\)(.*)$/);
    if (tm) {
      return {
        state: convertToEnglishDigits(parts[0].trim()),
        township: tm[1].trim(),
        type: `(${tm[2].trim()})`,
        number: convertToEnglishDigits(tm[3].trim()),
      };
    }
    const dm = rest.match(/(.*?)(\d{6})$/);
    if (dm) {
      return {
        state: convertToEnglishDigits(parts[0].trim()),
        township: dm[1].trim(),
        type: '(နိုင်)',
        number: convertToEnglishDigits(dm[2]),
      };
    }
    return {
      state: convertToEnglishDigits(parts[0].trim()),
      township: rest.trim(),
      type: '(နိုင်)',
      number: '',
    };
  }
  return empty;
}

/** Compose the hidden NRC string from parts, in Myanmar digits: "၁၂/ကျောက်တော်(နိုင်)၁၂၃၄၅၆". */
export function composeNrc(parts: NrcParts): string {
  const state = parts.state ? MYANMAR_STATE_NUMERALS[parseInt(parts.state, 10)] ?? convertToMyanmarDigits(parts.state) : '';
  const township = parts.township || '';
  const type = parts.type || '';
  const number = convertToMyanmarDigits(parts.number || '');
  if (state && township && type && isValidNrcNumber(number)) {
    return `${state}/${township}${type}${number}`;
  }
  return '';
}

/** Myanmar-only name field sanitizer (strips disallowed characters). */
export const MYANMAR_CHAR_RE = /[^\u1000-\u109F\uAA60-\uAA7F\uA9E0-\uA9FF\s]/g;
/** English-only name field sanitizer. */
export const ENGLISH_CHAR_RE = /[^a-zA-Z\s]/g;
