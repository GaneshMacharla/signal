import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSignals } from '../hooks/useSignals';
import { SignalCard } from '../components/SignalCard';
import { SignalDetailModal } from '../components/SignalDetailModal';
import { Signal } from '../types/signal';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import {
  Sparkles,
  Search,
  Lightbulb,
  Cpu,
  Database,
} from 'lucide-react';

export const AskSignal: React.FC = () => {
  const { signals, loading } = useSignals();
  const [query, setQuery] = useState<string>('');
  const [activePrompt, setActivePrompt] = useState<string>('');
  const [selectedSignal, setSelectedSignal] = useState<Signal | null>(null);

  const suggestedPrompts = [
    'What needs my attention?',
    'Which companies shortlisted me?',
    'Show my interview invitations',
    'Which applications are waiting?',
    'What bills have been completed?',
  ];

  const handlePromptClick = (prompt: string) => {
    setQuery(prompt);
    setActivePrompt(prompt);
  };

  // Substring and keyword match against loaded Fabric signals
  const matchedSignals = signals.filter((sig) => {
    const q = query.toLowerCase().trim();
    if (!q) return false;

    if (q.includes('attention') || q.includes('do now') || q.includes('action')) {
      return (
        sig.status?.toLowerCase().includes('action') ||
        sig.focus_bucket?.toLowerCase() === 'do now'
      );
    }

    if (q.includes('shortlist')) {
      return (
        sig.stage?.toLowerCase().includes('shortlist') ||
        sig.subject?.toLowerCase().includes('shortlist')
      );
    }

    if (q.includes('interview')) {
      return (
        sig.stage?.toLowerCase().includes('interview') ||
        sig.subject?.toLowerCase().includes('interview') ||
        sig.next_action?.toLowerCase().includes('interview')
      );
    }

    if (q.includes('bill') || q.includes('completed')) {
      if (q.includes('bill')) {
        return sig.entity_type === 'bill';
      }
      return sig.status === 'completed';
    }

    if (q.includes('wait') || q.includes('waiting')) {
      return (
        sig.status?.toLowerCase().includes('wait') ||
        sig.focus_bucket?.toLowerCase() === 'waiting'
      );
    }

    return (
      sig.company_or_provider?.toLowerCase().includes(q) ||
      sig.role_or_bill_type?.toLowerCase().includes(q) ||
      sig.subject?.toLowerCase().includes(q) ||
      sig.summary?.toLowerCase().includes(q) ||
      sig.next_action?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0d1525] via-[#101b30] to-[#0a101d] border border-slate-800/80 p-8 shadow-card text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-sky-500 to-purple-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.3)]">
          <Sparkles className="w-6 h-6" />
        </div>

        <div className="space-y-1 max-w-xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Ask Signal
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
            Ask questions about your email intelligence and synthesized OneLake records.
          </p>
        </div>

        {/* Natural Language Query Bar */}
        <div className="max-w-2xl mx-auto pt-2">
          <div className="relative flex items-center">
            <Search className="w-5 h-5 absolute left-4 text-sky-400" />
            <input
              type="text"
              placeholder="Ask a question about your applications, bills, or deadlines..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActivePrompt('');
              }}
              className="w-full pl-12 pr-12 py-3.5 rounded-2xl bg-[#090d16] border border-slate-700/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400 transition-all shadow-inner"
            />
            {query && (
              <button
                onClick={() => {
                  setQuery('');
                  setActivePrompt('');
                }}
                className="absolute right-4 text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Suggested Prompts */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1 mr-1">
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" /> Suggested queries:
          </span>
          {suggestedPrompts.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handlePromptClick(prompt)}
              className={`text-xs px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                activePrompt === prompt
                  ? 'bg-sky-500/20 text-sky-300 border-sky-500/40 shadow-sm'
                  : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:border-slate-700 hover:bg-slate-800'
              }`}
            >
              "{prompt}"
            </button>
          ))}
        </div>
      </div>

      {/* RAG Roadmap Callout */}
      <div className="rounded-2xl bg-[#0e1626]/90 border border-slate-800 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 shrink-0">
            <Cpu className="w-4 h-4" />
          </div>
          <div className="text-xs">
            <span className="font-bold text-white block">
              Ask Signal Intelligence Layer
            </span>
            <span className="text-slate-400">
              Currently scanning structured OneLake delta records via SQL analytics endpoint. Dedicated vector RAG pipeline coming next.
            </span>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-950/40 border border-purple-800/40 text-[11px] font-semibold text-purple-300 shrink-0">
          <Database className="w-3.5 h-3.5 text-purple-400" />
          <span>OneLake Connected</span>
        </div>
      </div>

      {/* Query Results */}
      {query.trim() && (
        <section className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white tracking-tight">
              Results for <span className="text-sky-400 font-mono">"{query}"</span>
            </h3>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {matchedSignals.length} matched
            </span>
          </div>

          {loading ? (
            <LoadingState count={2} message="Searching OneLake signals..." />
          ) : matchedSignals.length === 0 ? (
            <EmptyState
              title="No Matching Signals"
              description={`No email signals in Fabric Lakehouse matched "${query}". Try clicking one of the suggested queries above.`}
            />
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <AnimatePresence>
                {matchedSignals.map((signal) => (
                  <SignalCard
                    key={signal.email_id}
                    signal={signal}
                    onSelect={setSelectedSignal}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </section>
      )}

      {/* Signal Detail Modal */}
      <SignalDetailModal
        signal={selectedSignal}
        onClose={() => setSelectedSignal(null)}
      />
    </div>
  );
};
