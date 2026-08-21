import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HealthResponse } from '../types/signal';
import { X, Database, CheckCircle2, AlertTriangle, ShieldCheck, Cpu, HardDrive, Network } from 'lucide-react';

interface FabricStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  health: HealthResponse | null;
  healthLoading: boolean;
}

export const FabricStatusModal: React.FC<FabricStatusModalProps> = ({
  isOpen,
  onClose,
  health,
  healthLoading,
}) => {
  if (!isOpen) return null;

  const isConnected = health?.fabric_connection === true;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-[#0f1623] border border-slate-700/80 p-6 shadow-2xl z-10 space-y-6"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-sky-500/10 text-sky-400 border border-sky-500/20 shadow-[0_0_15px_rgba(56,189,248,0.2)]">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white flex items-center gap-2">
                  Microsoft Fabric Integration
                </h3>
                <p className="text-xs text-slate-400">
                  Direct Lake & OneLake Infrastructure Proof
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              aria-label="Close Fabric modal"
              className="rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Connection Status Banner */}
          <div
            className={`rounded-2xl p-4 border flex items-center justify-between ${
              healthLoading
                ? 'bg-amber-950/20 border-amber-500/30 text-amber-300'
                : isConnected
                ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-950/20 border-rose-500/30 text-rose-300'
            }`}
          >
            <div className="flex items-center gap-3">
              {healthLoading ? (
                <div className="w-4 h-4 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
              ) : isConnected ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-rose-400" />
              )}
              <div>
                <span className="font-bold text-xs block">
                  {healthLoading
                    ? 'Verifying Fabric Connection...'
                    : isConnected
                    ? 'Fabric Connection: Healthy'
                    : 'Fabric Connection: Offline'}
                </span>
                <span className="text-[11px] opacity-80">
                  {isConnected
                    ? 'Authenticated via Microsoft Entra ID with persistent token cache'
                    : health?.error || 'Unable to connect to Fabric SQL Analytics Endpoint'}
                </span>
              </div>
            </div>

            <span className="text-[10px] font-mono font-bold px-2 py-1 rounded bg-black/30">
              GET /api/health
            </span>
          </div>

          {/* Infrastructure Details */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Architecture & Data Pipeline
            </h4>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 divide-y divide-slate-800/80 text-xs">
              <div className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-400 font-medium">
                  <HardDrive className="w-4 h-4 text-sky-400" />
                  <span>Data Source</span>
                </div>
                <span className="text-slate-200 font-semibold">Microsoft Fabric OneLake</span>
              </div>

              <div className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-400 font-medium">
                  <Database className="w-4 h-4 text-indigo-400" />
                  <span>Lakehouse</span>
                </div>
                <span className="text-slate-200 font-mono font-semibold">
                  {health?.database || 'SignalLakehouse'}
                </span>
              </div>

              <div className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-400 font-medium">
                  <Network className="w-4 h-4 text-emerald-400" />
                  <span>Query Interface</span>
                </div>
                <span className="text-slate-200 font-mono">Fabric SQL Analytics Endpoint</span>
              </div>

              <div className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-400 font-medium">
                  <Cpu className="w-4 h-4 text-purple-400" />
                  <span>Backend Protocol</span>
                </div>
                <span className="text-slate-200 font-mono">pyodbc (ODBC Driver 18)</span>
              </div>

              <div className="p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-400 font-medium">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>Database Guarantee</span>
                </div>
                <span className="text-emerald-400 font-semibold">Zero external DBs (Pure OneLake)</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end pt-2">
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
