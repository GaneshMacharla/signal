import React from 'react';
import { motion } from 'framer-motion';
import { JobApplication } from '../types/signal';
import { StatusBadge } from './StatusBadge';
import { Building2, Briefcase, Calendar, Sparkles } from 'lucide-react';

interface JobCardProps {
  job: JobApplication;
}

export const JobCard: React.FC<JobCardProps> = ({ job }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="group relative flex flex-col justify-between rounded-2xl bg-[#0f1623] border border-slate-800/80 p-5 shadow-card transition-all duration-200 hover:border-slate-700 hover:bg-[#121b2a]"
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-base text-white group-hover:text-sky-300 transition-colors">
                {job.company_or_provider || 'Company Opportunity'}
              </h4>
              <p className="text-xs text-slate-400 font-medium">
                {job.role_or_bill_type || 'Software Engineer'}
              </p>
            </div>
          </div>

          <StatusBadge status={job.status} size="sm" />
        </div>

        {/* Stage progress pill */}
        {job.stage && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-semibold text-sky-300 capitalize mb-3">
            <Briefcase className="w-3.5 h-3.5" />
            Stage: {job.stage}
          </div>
        )}

        {/* Next Action Box */}
        {job.next_action && (
          <div className="mb-3 rounded-xl bg-amber-950/20 border border-amber-500/30 p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block mb-0.5">
              Action Required
            </span>
            <p className="text-xs font-semibold text-amber-100">
              {job.next_action}
            </p>
          </div>
        )}

        {/* Summary */}
        <p className="text-xs text-slate-400 leading-relaxed line-clamp-3 mb-4">
          {job.summary || job.subject || 'Application update recorded in Microsoft Fabric Lakehouse.'}
        </p>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-slate-800/60 text-xs text-slate-500">
        <div className="flex items-center gap-1 font-mono text-[11px]">
          {job.deadline ? (
            <span className="text-amber-400 flex items-center gap-1">
              <Calendar className="w-3 h-3" /> Due {job.deadline}
            </span>
          ) : (
            <span>ID: {job.email_id}</span>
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
