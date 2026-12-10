import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import type { ToastState } from '../../hooks/useMaintenance';

export function Toast({ toast, onClose }: { toast: ToastState | null; onClose: () => void }) {
  if (!toast) return null;
  const success = toast.kind === 'success';
  return (
    <div className={`fixed bottom-5 left-1/2 z-[90] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-lg border bg-white px-4 py-3 shadow-panel ${success ? 'border-emerald-200' : 'border-red-200'}`} role="status">
      {success ? <CheckCircle2 size={19} className="text-emerald-600" /> : <AlertCircle size={19} className="text-red-600" />}
      <span className="flex-1 text-sm font-medium text-slate-700">{toast.message}</span>
      <button onClick={onClose} className="text-slate-400 hover:text-slate-700" aria-label="Fechar notificação"><X size={16} /></button>
    </div>
  );
}
