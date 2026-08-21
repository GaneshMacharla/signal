import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bill } from '../types/signal';
import { api } from '../services/api';
import { BillCard } from '../components/BillCard';
import { LoadingState } from '../components/LoadingState';
import { ErrorState } from '../components/ErrorState';
import { EmptyState } from '../components/EmptyState';
import { Receipt, Filter, Search } from 'lucide-react';

export const Bills: React.FC = () => {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>('');
  const [providerSearch, setProviderSearch] = useState<string>('');

  const fetchBills = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getBills({
        status: statusFilter || undefined,
        company_or_provider: providerSearch.trim() || undefined,
      });
      setBills(data.bills);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch bills from Fabric');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, providerSearch]);

  useEffect(() => {
    fetchBills();
  }, [fetchBills]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl bg-[#0f1623] border border-slate-800/80 p-6 shadow-card">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
            <Receipt className="w-3.5 h-3.5" />
            <span>Fabric Lakehouse Intelligence (dbo.bills)</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white">
            Bills & Financial Invoices
          </h2>
          <p className="text-xs text-slate-400 font-medium">
            Financial obligations, payment confirmations, and recurring subscription invoices synthesized by Signal.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-2xl bg-slate-900 border border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Records</span>
            <span className="text-xl font-extrabold text-white">{bills.length}</span>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl bg-[#0f1623]/70 border border-slate-800/80">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 mr-2">
          <Filter className="w-4 h-4 text-emerald-400" />
          <span>Filters:</span>
        </div>

        {/* Provider Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Filter provider..."
            value={providerSearch}
            onChange={(e) => setProviderSearch(e.target.value)}
            className="w-40 sm:w-48 pl-8 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          <option value="">All Statuses</option>
          <option value="completed">Completed / Paid</option>
          <option value="action_required">Action Required</option>
          <option value="due">Due</option>
        </select>

        {(statusFilter || providerSearch) && (
          <button
            onClick={() => {
              setStatusFilter('');
              setProviderSearch('');
            }}
            className="text-xs font-semibold text-rose-400 hover:text-rose-300 ml-auto px-2 py-1 transition-colors cursor-pointer"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Bills Content */}
      {loading ? (
        <LoadingState count={2} message="Querying dbo.bills from Microsoft Fabric..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchBills} />
      ) : bills.length === 0 ? (
        <EmptyState
          title="No Bills Match Filter"
          description="No invoice or bill records match your current filter settings."
        />
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <AnimatePresence>
            {bills.map((bill) => (
              <BillCard key={bill.email_id} bill={bill} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
};
