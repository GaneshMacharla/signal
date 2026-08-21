import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FocusBucketType, Signal } from '../types/signal';
import { useOverview } from '../hooks/useOverview';
import { useSignals } from '../hooks/useSignals';
import { MetricCard } from '../components/MetricCard';
import { FocusBucket } from '../components/FocusBucket';
import { SignalCard } from '../components/SignalCard';
import { SignalTable } from '../components/SignalTable';
import { SignalDetailModal } from '../components/SignalDetailModal';
import { LoadingState } from '../components/LoadingState';
import { ErrorState } from '../components/ErrorState';
import { EmptyState } from '../components/EmptyState';
import {
  Mail,
  ShieldCheck,
  Percent,
  Sparkles,
  LayoutGrid,
  List,
  Search,
  ArrowRight,
  Zap,
} from 'lucide-react';

export const CommandCenter: React.FC = () => {
  const { overview, loading: overviewLoading, error: overviewError, refetch: refetchOverview } = useOverview();
  
  const [selectedBucket, setSelectedBucket] = useState<FocusBucketType>('Do Now');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [selectedSignal, setSelectedSignal] = useState<Signal | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Fetch signals filtered by selected bucket directly from API
  const {
    signals,
    loading: signalsLoading,
    error: signalsError,
    refetch: refetchSignals,
  } = useSignals({ bucket: selectedBucket });

  const handleBucketSelect = (bucket: FocusBucketType) => {
    setSelectedBucket(bucket);
  };

  // Comprehensive multi-field search across company, subject, sender, summary, role, status, category
  const filteredSignals = signals.filter((sig) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      sig.company_or_provider?.toLowerCase().includes(q) ||
      sig.subject?.toLowerCase().includes(q) ||
      sig.sender_email?.toLowerCase().includes(q) ||
      sig.summary?.toLowerCase().includes(q) ||
      sig.role_or_bill_type?.toLowerCase().includes(q) ||
      sig.status?.toLowerCase().includes(q) ||
      sig.category?.toLowerCase().includes(q) ||
      sig.next_action?.toLowerCase().includes(q)
    );
  });

  const buckets: FocusBucketType[] = [
    'Do Now',
    'Today',
    'This Week',
    'Waiting',
    'Completed',
    'Ignored',
  ];

  if (overviewError) {
    return <ErrorState message={overviewError} onRetry={refetchOverview} />;
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Executive Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0c1424] via-[#101b30] to-[#0a101d] border border-slate-800/80 p-8 shadow-card">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-48 -mb-10 h-48 w-48 rounded-full bg-indigo-500/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-sky-500/10 border border-sky-500/20 px-3 py-1 text-xs font-bold text-sky-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Microsoft Fabric Tiered Processing</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            Your inbox, reduced to decisions.
          </h1>

          <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed">
            Signal processes your raw email stream into prioritized executive decisions, automatically handling routine volume while reserving semantic AI for high-impact signals.
          </p>

          {/* AI Optimization Efficiency Funnel */}
          <div className="pt-3">
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800/90 p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center flex-wrap gap-2 text-xs font-semibold text-slate-300">
                <span className="px-3 py-1.5 rounded-xl bg-slate-800 text-white font-bold border border-slate-700">
                  {overview?.total_emails || 40} Raw Signals
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 hidden sm:inline" />
                <span className="px-3 py-1.5 rounded-xl bg-emerald-950/40 text-emerald-300 font-bold border border-emerald-800/40">
                  {overview?.auto_handled || 27} Auto-Handled
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 hidden sm:inline" />
                <span className="px-3 py-1.5 rounded-xl bg-purple-950/40 text-purple-300 font-bold border border-purple-800/40">
                  {overview?.ai_signals || 13} AI Signals
                </span>
              </div>

              <div className="text-xs font-medium text-amber-300 bg-amber-950/30 border border-amber-500/30 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Signal avoided unnecessary AI for <strong>{overview?.ai_avoided_percentage || 67.5}%</strong> of incoming emails.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Core Executive Metric Cards */}
      <section className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Executive Pipeline Metrics
        </h3>

        {overviewLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 rounded-2xl bg-[#0f1623]/80 border border-slate-800 animate-pulse" />
            ))}
          </div>
        ) : overview ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              label="Total Emails"
              value={overview.total_emails}
              subtext="OneLake raw email dataset"
              icon={Mail}
              accentColor="sky"
              delay={0.05}
            />

            <MetricCard
              label="Auto Handled"
              value={overview.auto_handled}
              subtext="Tier 0 (Filter) + Tier 1 (Rules)"
              icon={ShieldCheck}
              accentColor="emerald"
              delay={0.1}
            />

            <MetricCard
              label="AI Avoided"
              value={`${overview.ai_avoided_percentage}%`}
              subtext="Resolved without LLM compute"
              icon={Percent}
              trend="67.5% Efficiency"
              accentColor="amber"
              delay={0.15}
            />

            <MetricCard
              label="AI Signals"
              value={overview.ai_signals}
              subtext="Tier 2 (Groq LLM Synthesized)"
              icon={Sparkles}
              accentColor="indigo"
              delay={0.2}
            />
          </div>
        ) : null}
      </section>

      {/* Tier Breakdown Technical Proof */}
      <section className="rounded-2xl bg-[#0f1623]/70 border border-slate-800/80 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Fabric Tiered AI Optimization Breakdown
          </h3>
          <span className="text-xs text-slate-400">
            Zero LLM waste on deterministic noise
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-slate-200 block">Tier 0 (Deterministic)</span>
              <span className="text-[11px] text-slate-500">Blocklists, spam, newsletters</span>
            </div>
            <div className="text-right">
              <span className="text-xl font-extrabold text-slate-300">{overview?.processing_tiers?.['0'] ?? 16}</span>
              <span className="text-[10px] text-slate-500 block">emails (40%)</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-sky-300 block">Tier 1 (Heuristics)</span>
              <span className="text-[11px] text-slate-500">Pattern rules, invoices, OTPs</span>
            </div>
            <div className="text-right">
              <span className="text-xl font-extrabold text-sky-300">{overview?.processing_tiers?.['1'] ?? 11}</span>
              <span className="text-[10px] text-slate-500 block">emails (27.5%)</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-800/30 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-purple-300 block">Tier 2 (Groq LLM)</span>
              <span className="text-[11px] text-purple-400/80">Recruiter context & summaries</span>
            </div>
            <div className="text-right">
              <span className="text-xl font-extrabold text-purple-300">{overview?.processing_tiers?.['2'] ?? 13}</span>
              <span className="text-[10px] text-purple-400/80 block">emails (32.5%)</span>
            </div>
          </div>
        </div>
      </section>

      {/* Focus Buckets Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Executive Focus Buckets
            </h3>
            <p className="text-xs text-slate-400 font-medium">
              Select a bucket to filter processed signals from Fabric Lakehouse
            </p>
          </div>

          <span className="text-xs text-slate-500 font-mono hidden sm:inline">
            Active: <strong className="text-sky-400">{selectedBucket}</strong>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {buckets.map((bucket) => {
            const count = overview?.focus_buckets?.[bucket] ?? 0;
            return (
              <FocusBucket
                key={bucket}
                bucket={bucket}
                count={count}
                isActive={selectedBucket === bucket}
                onClick={handleBucketSelect}
              />
            );
          })}
        </div>
      </section>

      {/* Filtered Signals Section */}
      <section className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-bold text-white tracking-tight">
              {selectedBucket === 'Do Now' ? 'Needs Your Attention' : `${selectedBucket} Signals`}
            </h3>
            <span className="rounded-full bg-slate-800 border border-slate-700 px-2.5 py-0.5 text-xs font-bold text-sky-400">
              {filteredSignals.length}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search signals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-48 sm:w-64 pl-8 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-colors"
              />
            </div>

            {/* View Mode Switcher */}
            <div className="flex items-center rounded-xl bg-slate-900 border border-slate-800 p-1">
              <button
                onClick={() => setViewMode('cards')}
                className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-slate-800 text-sky-400 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Card View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-slate-800 text-sky-400 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Table View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Signals Content */}
        {signalsLoading ? (
          <LoadingState count={4} message={`Loading ${selectedBucket} signals from Fabric Lakehouse...`} />
        ) : signalsError ? (
          <ErrorState message={signalsError} onRetry={refetchSignals} />
        ) : filteredSignals.length === 0 ? (
          <EmptyState
            title={selectedBucket === 'Today' ? "You're clear." : `No ${selectedBucket} Signals`}
            description={
              selectedBucket === 'Today'
                ? 'Nothing needs your attention today. Upcoming items are prioritized in This Week.'
                : `No email signals categorized under ${selectedBucket} in Microsoft Fabric.`
            }
            type={selectedBucket === 'Today' || selectedBucket === 'Completed' ? 'completed' : 'clean'}
          />
        ) : viewMode === 'cards' ? (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            <AnimatePresence>
              {filteredSignals.map((signal) => (
                <SignalCard
                  key={signal.email_id}
                  signal={signal}
                  onSelect={setSelectedSignal}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <SignalTable
            signals={filteredSignals}
            onSelect={setSelectedSignal}
          />
        )}
      </section>

      {/* Signal Detail Modal */}
      <SignalDetailModal
        signal={selectedSignal}
        onClose={() => setSelectedSignal(null)}
      />
    </div>
  );
};
