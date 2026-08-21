import React from 'react';
import { motion } from 'framer-motion';
import { Signal } from '../types/signal';
import { StatusBadge } from './StatusBadge';
import { Building2, Calendar, ArrowRight, Sparkles, Cpu, ShieldCheck, Clock } from 'lucide-react';

interface SignalCardProps {
  signal: Signal;
  onSelect: (signal: Signal) => void;
}

export const SignalCard: React.FC<SignalCardProps> = ({ signal, onSelect }) => {
  const isTier2 = signal.processing_tier === '2' || signal.processing_tier === 'Tier 2';
  const isTier1 = signal.processing_tier === '1' || signal.processing_tier === 'Tier 1';
  const isActionRequired = signal.status?.toLowerCase().includes('action');

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      whileHover={{ y: -2 }}
      className={`group relative flex flex-col justify-between rounded-2xl bg-[#0f1623] border p-5 shadow-card transition-all duration-200 hover:bg-[#121b2a] ${
        isActionRequired
          ? 'border-rose-900/40 hover:border-rose-700/60 shadow-[0_4px_20px_-2px_rgba(244,63,94,0.05)]'
          : 'border-slate-800/80 hover:border-slate-700/90'
      }`}
    >
      <div>
        {/* Top Bar: WHO & TIER */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`p-2 rounded-xl border ${
                isActionRequired
                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                  : 'bg-sky-500/10 text-sky-400 border-sky-500/20'
              }`}
            >
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-white group-hover:text-sky-300 transition-colors block">
                {signal.company_or_provider || 'General Signal'}
              </span>
              {signal.sender_email && (
                <span className="text-[11px] text-slate-500 font-mono truncate max-w-[180px] block">
                  {signal.sender_email}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            {isTier2 ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-950/50 text-purple-300 border border-purple-800/50">
                <Sparkles className="w-2.5 h-2.5" /> Tier 2 AI
              </span>
            ) : isTier1 ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-sky-950/50 text-sky-300 border border-sky-800/50">
                <Cpu className="w-2.5 h-2.5" /> Tier 1 Rule
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700">
                <ShieldCheck className="w-2.5 h-2.5" /> Tier 0 Filter
              </span>
            )}
            <StatusBadge status={signal.status} size="sm" />
          </div>
        </div>

        {/* WHAT: Role & Workflow Stage */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-3.5">
          {signal.role_or_bill_type && (
            <span className="font-semibold text-slate-200">
              {signal.role_or_bill_type}
            </span>
          )}
          {signal.role_or_bill_type && signal.stage && <span>•</span>}
          {signal.stage && (
            <span className="px-2 py-0.5 rounded bg-slate-800/70 text-sky-300 font-semibold border border-slate-700/50 capitalize">
              {signal.stage}
            </span>
          )}
          {signal.amount && (
            <span className="px-2 py-0.5 rounded bg-emerald-950/40 text-emerald-300 border border-emerald-800/40 font-mono font-bold">
              {signal.currency || 'INR'} {signal.amount}
            </span>
          )}
        </div>

        {/* ACTION: Recommended Decision */}
        {signal.next_action ? (
          <div className="mb-3.5 rounded-2xl bg-amber-950/25 border border-amber-500/35 p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1 mb-1">
              <ArrowRight className="w-3 h-3" /> Next Action
            </span>
            <p className="text-xs font-bold text-amber-100">
              {signal.next_action}
            </p>
          </div>
        ) : (
          <div className="mb-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 p-2.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1 mb-0.5">
              <Clock className="w-3 h-3" /> Status Update
            </span>
            <p className="text-xs text-slate-400">
              {signal.subject || 'Signal logged and categorized.'}
            </p>
          </div>
        )}

        {/* WHY: Executive Synthesis */}
        <p className="text-xs leading-relaxed text-slate-400 line-clamp-2 mb-4">
          {signal.summary || signal.subject || 'No summary available.'}
        </p>
      </div>

      {/* WHEN: Footer with deadline & details trigger */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-800/60 text-xs">
        <div className="flex items-center gap-1 text-[11px]">
          {signal.deadline ? (
            <span className="flex items-center gap-1 text-amber-400 font-semibold font-mono">
              <Calendar className="w-3 h-3" /> Due {signal.deadline}
            </span>
          ) : signal.received_at ? (
            <span className="text-slate-500 font-mono">
              {signal.received_at.split(' ')[0]}
            </span>
          ) : (
            <span className="text-slate-500">ID: {signal.email_id}</span>
          )}
        </div>

        <button
          onClick={() => onSelect(signal)}
          className="inline-flex items-center gap-1 text-xs font-bold text-sky-400 hover:text-sky-300 transition-colors group-hover:translate-x-0.5 duration-150 cursor-pointer"
        >
          <span>View details</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
};
