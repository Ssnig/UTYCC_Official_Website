import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import { registerApi, ApiError } from '../api/client';

export interface Draft {
  kind: 'new' | 'returning';
  step: string;
  data: any;
  files: Record<string, string>;
}

interface DraftContextValue {
  id: string;
  draft: Draft | null;
  loading: boolean;
  /** 404 / fetch failure — session expired or invalid draft id */
  expired: boolean;
  error: string | null;
  reload: () => void;
}

const DraftContext = createContext<DraftContextValue | null>(null);

export function DraftProvider({ id, children }: { id: string; children: ReactNode }) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [loading, setLoading] = useState(true);
  const [expired, setExpired] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setExpired(false);
    setError(null);
    registerApi.getDraft(id)
      .then((d: any) => setDraft(d))
      .catch((e: ApiError) => {
        if (e.status === 404) setExpired(true);
        else setError(e.message || 'Failed to load your application.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  return (
    <DraftContext.Provider value={{ id, draft, loading, expired, error, reload: load }}>
      {children}
    </DraftContext.Provider>
  );
}

export function useDraft(): DraftContextValue {
  const ctx = useContext(DraftContext);
  if (!ctx) throw new Error('useDraft must be used inside <DraftProvider>');
  return ctx;
}

/** Convenience: personal info object stored in draft.data.personal */
export function personalOf(draft: Draft | null): Record<string, any> {
  return draft?.data?.personal ?? {};
}
