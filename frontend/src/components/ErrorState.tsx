import React from 'react';
import { AlertTriangle, RefreshCw, Database } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Signal API Unavailable',
  message = 'Make sure the FastAPI server is running on http://localhost:8000 and authenticated with Microsoft Fabric.',
  onRetry,
}) => {
  return (
    <div className="rounded-3xl border border-rose-900/40 bg-rose-950/10 p-8 text-center max-w-xl mx-auto my-8">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20 mb-4">
        <AlertTriangle className="w-7 h-7" />
      </div>

      <h3 className="text-base font-bold text-white mb-2">{title}</h3>
      <p className="text-xs text-rose-200/80 leading-relaxed mb-6 font-medium">
        {message}
      </p>

      <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-left text-xs font-mono text-slate-400 mb-6 flex items-start gap-2">
        <Database className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
        <div>
          <span className="text-slate-300 font-semibold block">OneLake Data Pipeline:</span>
          <span>Fabric OneLake → SQL Endpoint → FastAPI (Port 8000)</span>
        </div>
      </div>

      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white border border-slate-700 transition-colors shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Connection</span>
        </button>
      )}
    </div>
  );
};
