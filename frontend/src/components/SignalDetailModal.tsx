import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Signal } from '../types/signal';
import { StatusBadge } from './StatusBadge';
import {
  X,
  Building2,
  Sparkles,
  Cpu,
  ShieldCheck,
  ArrowRight,
  Database,
  Calendar,
  Clock,
  Layers,
  FileText,
} from 'lucide-react';

interface SignalDetailModalProps {
  signal: Signal | null;
  onClose: () => void;
}

export const SignalDetailModal: React.FC<SignalDetailModalProps> = ({ signal, onClose }) => {
  if (!signal) return null;

  const isTier2 = signal.processing_tier === '2' || signal.processing_tier === 'Tier 2';
  const isTier1 = signal.processing_tier === '1' || signal.processing_tier === 'Tier 1';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-[#0f1623] border border-slate-700/80 shadow-2xl z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 bg-[#0b101a] px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-white">
                  {signal.company_or_provider || 'General Email Signal'}
                </h3>
                <p className="text-xs text-slate-400">
                  Fabric Email ID: <span className="font-mono text-slate-300 font-semibold">{signal.email_id}</span>
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              aria-label="Close Signal Details"
              className="rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="max-h-[75vh] overflow-y-auto p-6 space-y-5">
            {/* Processing Path Visual Card */}
            <div className="rounded-2xl p-4 border bg-gradient-to-r from-slate-900 via-[#0e1626] to-slate-900 border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-sky-400" /> Fabric Processing Path
                </span>
                <span className="font-mono text-[11px] text-slate-500">dbo.signals_for_bi</span>
              </div>

              {isTier2 ? (
                <div className="flex items-center gap-2 text-xs font-bold text-purple-300 bg-purple-950/40 border border-purple-800/40 p-2.5 rounded-xl">
                  <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
                  <span>Tier 2 — AI Enriched (Synthesized via Groq LLM)</span>
                </div>
              ) : isTier1 ? (
                <div className="flex items-center gap-2 text-xs font-bold text-sky-300 bg-sky-950/40 border border-sky-800/40 p-2.5 rounded-xl">
                  <Cpu className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Tier 1 — Rule-based intelligence — no AI required (Heuristics)</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs font-bold text-slate-300 bg-slate-800/80 border border-slate-700 p-2.5 rounded-xl">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Tier 0 — Automatically handled — no AI required (Deterministic filter)</span>
                </div>
              )}
            </div>

            {/* Quick Status Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Status</span>
                <StatusBadge status={signal.status} size="sm" />
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Focus Bucket</span>
                <span className="text-xs font-bold text-slate-200">{signal.focus_bucket || '—'}</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Entity Type</span>
                <span className="text-xs font-bold text-slate-200 capitalize">
                  {signal.entity_type?.replace('_', ' ') || '—'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-[10px] font-semibold uppercase text-slate-500 block mb-1">Workflow Stage</span>
                <span className="text-xs font-bold text-sky-300 capitalize">{signal.stage || '—'}</span>
              </div>
            </div>

            {/* Next Action Box */}
            {signal.next_action && (
              <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/30">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-400 mb-1">
                  <ArrowRight className="w-4 h-4" />
                  Recommended Next Action
                </div>
                <p className="text-sm font-semibold text-white">
                  {signal.next_action}
                </p>
              </div>
            )}

            {/* Executive Synthesis */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-sky-400" /> Executive Synthesis
              </label>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-sm leading-relaxed text-slate-200">
                {signal.summary || signal.subject || 'No summary available.'}
              </div>
            </div>

            {/* Source Intelligence */}
            <div className="space-y-2.5 pt-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-indigo-400" /> Source Metadata (OneLake)
              </label>

              <div className="rounded-2xl border border-slate-800 bg-slate-950/60 divide-y divide-slate-800/80 text-xs">
                {signal.subject && (
                  <div className="p-3.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <span className="text-slate-400 font-medium">Subject</span>
                    <span className="text-slate-200 font-semibold text-right">{signal.subject}</span>
                  </div>
                )}

                {signal.sender_email && (
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <span className="text-slate-400 font-medium">Sender</span>
                    <span className="text-slate-300 font-mono text-[11px]">{signal.sender_email}</span>
                  </div>
                )}

                {signal.received_at && (
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <span className="text-slate-400 font-medium">Received At</span>
                    <span className="text-slate-300 font-mono text-[11px] flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" /> {signal.received_at}
                    </span>
                  </div>
                )}

                {signal.role_or_bill_type && (
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <span className="text-slate-400 font-medium">Role / Bill Type</span>
                    <span className="text-slate-200 font-semibold">{signal.role_or_bill_type}</span>
                  </div>
                )}

                {signal.deadline && (
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <span className="text-slate-400 font-medium">Deadline</span>
                    <span className="text-amber-300 font-mono font-semibold flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-amber-400" /> {signal.deadline}
                    </span>
                  </div>
                )}

                {signal.amount && (
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <span className="text-slate-400 font-medium">Amount Due</span>
                    <span className="text-emerald-300 font-mono font-bold">
                      {signal.currency || 'INR'} {signal.amount}
                    </span>
                  </div>
                )}

                {signal.category && (
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <span className="text-slate-400 font-medium">Classification Category</span>
                    <span className="text-slate-300 font-mono">{signal.category}</span>
                  </div>
                )}

                {signal.ai_status && (
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <span className="text-slate-400 font-medium">AI Pipeline Result</span>
                    <span className="text-purple-300 font-mono">{signal.ai_status}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-slate-800 bg-[#0b101a] px-6 py-3.5 flex justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-semibold text-white transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
