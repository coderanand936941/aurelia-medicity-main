import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ToastHost() {
  const { toasts } = useApp();
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[120] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none no-print">
      {toasts.map((toast) => {
        const isErr = toast.tone === 'error';
        const isInfo = toast.tone === 'info';
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-fade-up flex items-start gap-3 px-4 py-3.5 rounded-2xl shadow-elevated border text-sm font-medium ${
              isErr
                ? 'bg-red-950 text-red-50 border-red-800/70'
                : isInfo
                  ? 'bg-brand-900 text-ivory border-brand-700/70'
                  : 'bg-brand-800 text-white border-brand-600/60'
            }`}
          >
            {isErr ? (
              <AlertCircle className="w-4.5 h-4.5 text-red-300 shrink-0 mt-0.5" />
            ) : isInfo ? (
              <Info className="w-4.5 h-4.5 text-brand-200 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-300 shrink-0 mt-0.5" />
            )}
            <span className="leading-snug">{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
}
