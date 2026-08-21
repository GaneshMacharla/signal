import React from 'react';
import { motion } from 'framer-motion';
import { Bill } from '../types/signal';
import { StatusBadge } from './StatusBadge';
import { Receipt, Calendar, CreditCard, Sparkles } from 'lucide-react';

interface BillCardProps {
  bill: Bill;
}

export const BillCard: React.FC<BillCardProps> = ({ bill }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="group relative flex flex-col justify-between rounded-2xl bg-[#0f1623] border border-slate-800/80 p-5 shadow-card transition-all duration-200 hover:border-slate-700 hover:bg-[#121b2a]"
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-base text-white group-hover:text-emerald-300 transition-colors">
                {bill.company_or_provider || 'Service Provider'}
              </h4>
              <p className="text-xs text-slate-400 capitalize">
                {bill.role_or_bill_type || 'Invoice / Payment'}
              </p>
            </div>
          </div>

          <StatusBadge status={bill.status} size="sm" />
        </div>

        {/* Amount Box */}
        <div className="mb-4 rounded-2xl bg-gradient-to-r from-emerald-950/30 to-slate-900 border border-emerald-800/30 p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block mb-0.5">
              Invoice Amount
            </span>
            <div className="text-2xl font-extrabold text-white font-mono">
              {bill.currency || 'INR'} {bill.amount || '0'}
            </div>
          </div>
          <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300">
            <CreditCard className="w-5 h-5" />
          </div>
        </div>

        {/* Next Action Box */}
        {bill.next_action && (
          <div className="mb-3 rounded-xl bg-slate-900 border border-slate-800 p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block mb-0.5">
              Next Action
            </span>
            <p className="text-xs font-semibold text-slate-200">
              {bill.next_action}
            </p>
          </div>
        )}

        {/* Summary */}
        <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 mb-4">
          {bill.summary || bill.subject || 'Bill record from Microsoft Fabric OneLake Lakehouse.'}
        </p>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-slate-800/60 text-xs text-slate-500">
        <div className="flex items-center gap-1 font-mono text-[11px]">
          {bill.deadline ? (
            <span className="text-amber-400 flex items-center gap-1">
              <Calendar className="w-3 h-3" /> Due {bill.deadline}
            </span>
          ) : (
            <span>ID: {bill.email_id}</span>
          )}
        </div>

        <div className="flex items-center gap-1 text-[11px] text-purple-300 font-medium">
          <Sparkles className="w-3 h-3" />
          <span>Tier 2 Synthesized</span>
        </div>
      </div>
    </motion.div>
  );
};
