import React from 'react';
import { AlertCircle, Clock, CheckCircle2, XCircle, Info, Zap } from 'lucide-react';

interface StatusBadgeProps {
  status?: string | null;
  className?: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '', size = 'md' }) => {
  if (!status) return null;

  const normalized = status.toLowerCase().trim().replace(' ', '_');

  let style = 'bg-slate-800/80 text-slate-300 border-slate-700';
  let label = status;
  let Icon = Info;

  if (normalized.includes('action') || normalized === 'action_required') {
    style = 'bg-rose-950/40 text-rose-300 border-rose-800/60 shadow-[0_0_12px_rgba(244,63,94,0.15)]';
    label = 'Action Required';
    Icon = AlertCircle;
  } else if (normalized.includes('wait') || normalized === 'waiting') {
    style = 'bg-amber-950/40 text-amber-300 border-amber-800/60';
    label = 'Waiting';
    Icon = Clock;
  } else if (normalized.includes('complete') || normalized === 'completed' || normalized === 'paid') {
    style = 'bg-emerald-950/40 text-emerald-300 border-emerald-800/60';
    label = 'Completed';
    Icon = CheckCircle2;
  } else if (normalized.includes('reject') || normalized === 'rejected') {
    style = 'bg-slate-900 text-slate-400 border-slate-800';
    label = 'Rejected';
    Icon = XCircle;
  } else if (normalized.includes('shortlist') || normalized === 'shortlisted') {
    style = 'bg-sky-950/40 text-sky-300 border-sky-800/60';
    label = 'Shortlisted';
    Icon = Zap;
  } else if (normalized.includes('schedul') || normalized === 'interview') {
    style = 'bg-indigo-950/40 text-indigo-300 border-indigo-800/60';
    label = status.replace(/_/g, ' ');
    Icon = Clock;
  }

  const sizeClasses = size === 'sm' 
    ? 'text-[11px] px-2 py-0.5 gap-1' 
    : 'text-xs px-2.5 py-1 gap-1.5 font-medium';

  return (
    <span
      className={`inline-flex items-center rounded-full border capitalize font-medium tracking-wide ${sizeClasses} ${style} ${className}`}
    >
      <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      <span>{label}</span>
    </span>
  );
};
