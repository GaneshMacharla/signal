import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { TimelineGroup } from '../types/signal';
import { api } from '../services/api';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingState } from '../components/LoadingState';
import { ErrorState } from '../components/ErrorState';
import { EmptyState } from '../components/EmptyState';
import {
  GitCommit,
  Building2,
  Calendar,
  ArrowRight,
  Receipt,
} from 'lucide-react';

export const TimelinePage: React.FC = () => {
  const [timelineGroups, setTimelineGroups] = useState<TimelineGroup[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTimeline = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getTimeline();
      setTimelineGroups(data.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch timeline from Fabric');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTimeline();
  }, [fetchTimeline]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl bg-[#0f1623] border border-slate-800/80 p-6 shadow-card">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400">
            <GitCommit className="w-3.5 h-3.5" />
            <span>Chronological Lifecycle Synthesized from OneLake</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white">
            Workflow & Engagement Timeline
          </h2>
          <p className="text-xs text-slate-400 font-medium">
            Visual progression of email interaction histories grouped by company and entity type.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-2xl bg-slate-900 border border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Entity Tracks</span>
            <span className="text-xl font-extrabold text-white">{timelineGroups.length}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingState count={3} message="Synthesizing chronological timeline from Microsoft Fabric..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchTimeline} />
      ) : timelineGroups.length === 0 ? (
        <EmptyState
          title="No Timeline Data"
          description="No multi-stage workflow records found in Fabric Lakehouse."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {timelineGroups.map((group, groupIdx) => {
            const isBill = group.entity_type === 'bill';

            return (
              <motion.div
                key={`${group.entity_type}-${group.company_or_provider}`}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: groupIdx * 0.05 }}
                className="rounded-3xl bg-[#0f1623] border border-slate-800/80 p-6 shadow-card flex flex-col justify-between"
              >
                <div>
                  {/* Group Header */}
                  <div className="flex items-center justify-between pb-4 border-b border-slate-800/80 mb-5">
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded-xl border ${
                          isBill
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                        }`}
                      >
                        {isBill ? <Receipt className="w-5 h-5" /> : <Building2 className="w-5 h-5" />}
                      </div>
                      <div>
                        <h3 className="font-extrabold text-base text-white">
                          {group.company_or_provider}
                        </h3>
                        <p className="text-xs text-slate-400 font-medium">
                          {group.role_or_bill_type || (isBill ? 'Invoice' : 'Application Sequence')}
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-400">
                      {group.events.length} {group.events.length === 1 ? 'event' : 'events'}
                    </span>
                  </div>

                  {/* Vertical Timeline Track */}
                  <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2.5 before:bottom-2.5 before:w-0.5 before:bg-gradient-to-b before:from-sky-500/60 before:via-indigo-500/40 before:to-slate-800">
                    {group.events.map((event, eventIdx) => {
                      const isLast = eventIdx === group.events.length - 1;

                      return (
                        <div key={event.email_id || eventIdx} className="relative group">
                          {/* Node Bullet */}
                          <div
                            className={`absolute -left-[27px] top-1.5 h-3.5 w-3.5 rounded-full border-2 transition-all ${
                              isLast
                                ? 'bg-sky-400 border-sky-300 shadow-[0_0_10px_rgba(56,189,248,0.8)]'
                                : 'bg-slate-900 border-slate-600'
                            }`}
                          />

                          {/* Event Card */}
                          <div className="rounded-2xl bg-slate-900/70 border border-slate-800/80 p-4 space-y-2 group-hover:border-slate-700 transition-colors">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-xs text-white capitalize">
                                  {event.stage || event.subject || 'Milestone'}
                                </span>
                                {event.status && <StatusBadge status={event.status} size="sm" />}
                              </div>

                              {event.received_at && (
                                <span className="font-mono text-[11px] text-slate-500">
                                  {event.received_at}
                                </span>
                              )}
                            </div>

                            {event.summary && (
                              <p className="text-xs text-slate-400 leading-relaxed">
                                {event.summary}
                              </p>
                            )}

                            {event.next_action && (
                              <div className="flex items-center gap-1.5 text-xs text-amber-300 font-medium pt-1">
                                <ArrowRight className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                <span>{event.next_action}</span>
                              </div>
                            )}

                            {event.deadline && (
                              <div className="flex items-center gap-1 text-[11px] text-amber-400/90 font-mono">
                                <Calendar className="w-3 h-3" />
                                <span>Due: {event.deadline}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Synthesized by Signal</span>
                  <span className="text-sky-400/80 font-mono">Delta Lake Timeline</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
