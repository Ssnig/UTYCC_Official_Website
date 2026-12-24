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

/**
 * Wraps a draft-scoped page: provides DraftProvider for :id and renders
 * loading / expired / error states before handing the draft to children.
 */
export function DraftGate({ id, children }: { id: string; children: (draft: Draft) => ReactNode }) {
  return (
    <DraftProvider id={id}>
      <DraftGateInner>{children}</DraftGateInner>
    </DraftProvider>
  );
}

function DraftGateInner({ children }: { children: (draft: Draft) => ReactNode }) {
  const { draft, loading, expired, error } = useDraft();
  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
      </div>
    );
  }
  if (expired || !draft) {
    return <DraftExpiredLazy />;
  }
  if (error) {
    return (
      <div className="max-w-md mx-auto my-16 bg-white rounded-2xl shadow-lg p-8 text-center">
        <p className="text-red-600 mb-4">{error}</p>
        <a href="/register" className="inline-block px-6 py-3 rounded-full bg-blue-600 text-white font-semibold hover:bg-blue-700">Start Over</a>
      </div>
    );
  }
  return <>{children(draft)}</>;
}

// Lazy import avoided: WizardLayout imports register.css which pages also import — safe to import directly.
import WizardLayout, { DraftExpired } from './WizardLayout';
function DraftExpiredLazy() {
  return (
    <WizardLayout currentStep={0}>
      <DraftExpired />
    </WizardLayout>
  );
}

/** Convenience: personal info object stored in draft.data.personal */
export function personalOf(draft: Draft | null): Record<string, any> {
  return draft?.data?.personal ?? {};
}
