import React from 'react';
import { Signal } from '../types/signal';
import { StatusBadge } from './StatusBadge';
import { ArrowRight, Sparkles, Cpu, ShieldCheck, Calendar } from 'lucide-react';

interface SignalTableProps {
  signals: Signal[];
  onSelect: (signal: Signal) => void;
}

export const SignalTable: React.FC<SignalTableProps> = ({ signals, onSelect }) => {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#0f1623] shadow-card">
      <table className="w-full text-left text-xs text-slate-300">
        <thead className="bg-[#0b101a] text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
          <tr>
            <th className="px-4 py-3.5 font-semibold">Entity / Sender</th>
            <th className="px-4 py-3.5 font-semibold">Tier</th>
            <th className="px-4 py-3.5 font-semibold">Role / Type</th>
            <th className="px-4 py-3.5 font-semibold">Stage</th>
            <th className="px-4 py-3.5 font-semibold">Status</th>
            <th className="px-4 py-3.5 font-semibold">Next Action</th>
            <th className="px-4 py-3.5 font-semibold">Deadline</th>
            <th className="px-4 py-3.5 text-right font-semibold">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/60">
          {signals.map((signal) => {
            const isTier2 = signal.processing_tier === '2' || signal.processing_tier === 'Tier 2';
            const isTier1 = signal.processing_tier === '1' || signal.processing_tier === 'Tier 1';

            return (
              <tr
                key={signal.email_id}
                onClick={() => onSelect(signal)}
                className="hover:bg-slate-800/40 transition-colors cursor-pointer group"
              >
                <td className="px-4 py-3.5">
                  <div className="font-semibold text-white group-hover:text-sky-300 transition-colors">
                    {signal.company_or_provider || 'General Signal'}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate max-w-[200px]">
                    {signal.subject || signal.sender_email}
                  </div>
                </td>

                <td className="px-4 py-3.5">
                  {isTier2 ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-purple-950/40 text-purple-300 border border-purple-800/40">
                      <Sparkles className="w-2.5 h-2.5" />
                      Tier 2
                    </span>
                  ) : isTier1 ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-sky-950/40 text-sky-300 border border-sky-800/40">
                      <Cpu className="w-2.5 h-2.5" />
                      Tier 1
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                      <ShieldCheck className="w-2.5 h-2.5" />
                      Tier 0
                    </span>
                  )}
                </td>

                <td className="px-4 py-3.5 text-slate-200 font-medium">
                  {signal.role_or_bill_type || '—'}
                </td>

                <td className="px-4 py-3.5">
                  {signal.stage ? (
                    <span className="px-2 py-0.5 rounded bg-slate-800/60 text-slate-300 text-[11px] capitalize border border-slate-700/50">
                      {signal.stage}
                    </span>
                  ) : (
                    <span className="text-slate-500">—</span>
                  )}
                </td>

                <td className="px-4 py-3.5">
                  <StatusBadge status={signal.status} size="sm" />
                </td>

                <td className="px-4 py-3.5">
                  <div className="text-xs text-amber-300/90 font-medium truncate max-w-[220px]">
                    {signal.next_action || '—'}
                  </div>
                </td>

                <td className="px-4 py-3.5 text-[11px]">
                  {signal.deadline ? (
                    <span className="inline-flex items-center gap-1 text-amber-400/90 font-mono">
                      <Calendar className="w-3 h-3" />
                      {signal.deadline}
                    </span>
                  ) : (
                    <span className="text-slate-500">—</span>
                  )}
                </td>

                <td className="px-4 py-3.5 text-right">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(signal);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
