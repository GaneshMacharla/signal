import React from 'react';
import { motion } from 'framer-motion';
import { FocusBucketType } from '../types/signal';
import { Zap, Calendar, Clock, Inbox, CheckCircle2, EyeOff } from 'lucide-react';

interface FocusBucketProps {
  bucket: FocusBucketType;
  count: number;
  isActive: boolean;
  onClick: (bucket: FocusBucketType) => void;
}

const bucketConfig: Record<
  FocusBucketType,
  { label: string; icon: React.ComponentType<{ className?: string }>; description: string; activeColor: string; badgeColor: string }
> = {
  'Do Now': {
    label: 'Do Now',
    icon: Zap,
    description: 'Requires immediate decision or action',
    activeColor: 'border-rose-500/80 bg-rose-950/20 text-rose-300 shadow-[0_0_20px_rgba(244,63,94,0.15)]',
    badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  },
  'Today': {
    label: 'Today',
    icon: Clock,
    description: 'Scheduled or due today',
    activeColor: 'border-amber-500/80 bg-amber-950/20 text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.15)]',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  },
  'This Week': {
    label: 'This Week',
    icon: Calendar,
    description: 'Pending upcoming milestones',
    activeColor: 'border-sky-500/80 bg-sky-950/20 text-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.15)]',
    badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  },
  'Waiting': {
    label: 'Waiting',
    icon: Clock,
    description: 'Awaiting recruiter / counterparty response',
    activeColor: 'border-indigo-500/80 bg-indigo-950/20 text-indigo-300 shadow-[0_0_20px_rgba(99,102,241,0.15)]',
    badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
  },
  'Completed': {
    label: 'Completed',
    icon: CheckCircle2,
    description: 'Resolved and confirmed',
    activeColor: 'border-emerald-500/80 bg-emerald-950/20 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.15)]',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  },
  'Ignored': {
    label: 'Ignored',
    icon: EyeOff,
    description: 'Deterministic filter noise (Tier 0)',
    activeColor: 'border-slate-500/80 bg-slate-800/30 text-slate-300 shadow-[0_0_20px_rgba(148,163,184,0.1)]',
    badgeColor: 'bg-slate-700/40 text-slate-400 border-slate-600/40',
  },
};

export const FocusBucket: React.FC<FocusBucketProps> = ({
  bucket,
  count,
  isActive,
  onClick,
}) => {
  const config = bucketConfig[bucket] || {
    label: bucket,
    icon: Inbox,
    description: '',
    activeColor: 'border-sky-500 bg-sky-950/20 text-sky-300',
    badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  };

  const Icon = config.icon;

  return (
    <motion.button
      whileHover={{ y: -2, transition: { duration: 0.15 } }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onClick(bucket)}
      className={`relative flex flex-col justify-between w-full p-4 rounded-2xl text-left border transition-all duration-200 cursor-pointer ${
        isActive
          ? `${config.activeColor} ring-1 ring-white/10`
          : 'bg-[#0f1623]/70 border-slate-800/80 hover:border-slate-700 hover:bg-[#131c2c] text-slate-300'
      }`}
    >
      <div className="flex items-start justify-between w-full mb-3">
        <div className="flex items-center gap-2">
          <div
            className={`p-2 rounded-xl border ${
              isActive ? 'bg-white/10 border-white/10' : 'bg-slate-800/60 border-slate-700/50 text-slate-400'
            }`}
          >
            <Icon className="w-4 h-4" />
          </div>
          <span className="font-semibold text-sm tracking-tight text-slate-100">
            {config.label}
          </span>
        </div>
        <span
          className={`px-2.5 py-0.5 rounded-full text-xs font-bold border transition-colors ${
            isActive ? config.badgeColor : 'bg-slate-800 text-slate-400 border-slate-700'
          }`}
        >
          {count}
        </span>
      </div>
      <p className="text-[11px] text-slate-400 line-clamp-1">
        {config.description}
      </p>
    </motion.button>
  );
};
