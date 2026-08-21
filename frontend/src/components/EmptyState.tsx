import React from 'react';
import { Inbox, CheckCircle2, Sparkles } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  type?: 'inbox' | 'completed' | 'clean';
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No Signals Found',
  description = 'No email signals match the selected filter in your Microsoft Fabric Lakehouse.',
  type = 'inbox',
}) => {
  const Icon = type === 'completed' ? CheckCircle2 : type === 'clean' ? Sparkles : Inbox;

  return (
    <div className="rounded-3xl border border-slate-800/80 bg-[#0f1623]/40 p-10 text-center max-w-md mx-auto my-6">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800/80 text-slate-400 border border-slate-700/60 mb-3">
        <Icon className="w-6 h-6" />
      </div>
      <h4 className="text-sm font-bold text-slate-200 mb-1">{title}</h4>
      <p className="text-xs text-slate-400 leading-relaxed">
        {description}
      </p>
    </div>
  );
};
