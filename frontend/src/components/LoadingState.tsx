import React from 'react';

interface LoadingStateProps {
  count?: number;
  message?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  count = 4,
  message = 'Loading data from Microsoft Fabric OneLake...',
}) => {
  return (
    <div className="space-y-4">
      {message && (
        <div className="flex items-center gap-2 text-xs font-medium text-slate-400 animate-pulse">
          <div className="w-2 h-2 rounded-full bg-sky-400" />
          <span>{message}</span>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl bg-[#0f1623]/60 border border-slate-800/80 p-5 space-y-4 animate-pulse"
          >
            <div className="flex justify-between items-center">
              <div className="h-5 bg-slate-800 rounded-lg w-1/3" />
              <div className="h-5 bg-slate-800 rounded-full w-20" />
            </div>
            <div className="h-4 bg-slate-800/60 rounded w-1/2" />
            <div className="space-y-2">
              <div className="h-3 bg-slate-800/40 rounded w-full" />
              <div className="h-3 bg-slate-800/40 rounded w-4/5" />
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-slate-800/40">
              <div className="h-3 bg-slate-800/50 rounded w-16" />
              <div className="h-3 bg-slate-800/50 rounded w-20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
