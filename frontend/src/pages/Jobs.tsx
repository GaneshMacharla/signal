import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { JobApplication } from '../types/signal';
import { api } from '../services/api';
import { JobCard } from '../components/JobCard';
import { LoadingState } from '../components/LoadingState';
import { ErrorState } from '../components/ErrorState';
import { EmptyState } from '../components/EmptyState';
import { Briefcase, Filter, Search } from 'lucide-react';

export const Jobs: React.FC = () => {
  const [jobs, setJobs] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>('');
  const [stageFilter, setStageFilter] = useState<string>('');
  const [companySearch, setCompanySearch] = useState<string>('');

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getJobs({
        status: statusFilter || undefined,
        stage: stageFilter || undefined,
        company: companySearch.trim() || undefined,
      });
      setJobs(data.jobs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch job applications from Fabric');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, stageFilter, companySearch]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const stages = [
    'shortlisted',
    'interview invitation',
    'interview scheduling',
    'assessment',
    'reviewing',
    'next step discussion',
    'final interview',
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl bg-[#0f1623] border border-slate-800/80 p-6 shadow-card">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Fabric Lakehouse Intelligence (dbo.job_applications)</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white">
            Job Opportunities & Recruiting
          </h2>
          <p className="text-xs text-slate-400 font-medium">
            Extracted job applications, recruiter invitations, technical assessments, and interview schedules.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-2xl bg-slate-900 border border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Pipeline</span>
            <span className="text-xl font-extrabold text-white">{jobs.length}</span>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl bg-[#0f1623]/70 border border-slate-800/80">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 mr-2">
          <Filter className="w-4 h-4 text-sky-400" />
          <span>Filters:</span>
        </div>

        {/* Company Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Filter company..."
            value={companySearch}
            onChange={(e) => setCompanySearch(e.target.value)}
            className="w-40 sm:w-48 pl-8 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500 cursor-pointer"
        >
          <option value="">All Statuses</option>
          <option value="action_required">Action Required</option>
          <option value="waiting">Waiting</option>
          <option value="completed">Completed</option>
        </select>

        {/* Stage Filter */}
        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="rounded-xl bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500 cursor-pointer"
        >
          <option value="">All Stages</option>
          {stages.map((st) => (
            <option key={st} value={st}>
              {st.charAt(0).toUpperCase() + st.slice(1)}
            </option>
          ))}
        </select>

        {(statusFilter || stageFilter || companySearch) && (
          <button
            onClick={() => {
              setStatusFilter('');
              setStageFilter('');
              setCompanySearch('');
            }}
            className="text-xs font-semibold text-rose-400 hover:text-rose-300 ml-auto px-2 py-1 transition-colors cursor-pointer"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Jobs Grid */}
      {loading ? (
        <LoadingState count={6} message="Querying dbo.job_applications from Microsoft Fabric..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchJobs} />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No Job Applications Match"
          description="No application records match your filter criteria."
        />
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <AnimatePresence>
            {jobs.map((job) => (
              <JobCard key={job.email_id} job={job} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
};
