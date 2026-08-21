import React from 'react';
import { NavigationTab, HealthResponse } from '../types/signal';
import { Menu, RefreshCw, Database } from 'lucide-react';

interface TopBarProps {
  activeTab: NavigationTab;
  health: HealthResponse | null;
  onToggleSidebar: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  onOpenFabricModal?: () => void;
}

const tabTitles: Record<NavigationTab, { title: string; subtitle: string }> = {
  'command-center': {
    title: 'Command Center',
    subtitle: 'Your inbox, reduced to decisions.',
  },
  'jobs': {
    title: 'Job Opportunities',
    subtitle: 'Executive recruiting signals & application milestones.',
  },
  'bills': {
    title: 'Bills & Invoices',
    subtitle: 'Payment requests, utility invoices, and financial notices.',
  },
  'timeline': {
    title: 'Timeline Intelligence',
    subtitle: 'Chronological progression synthesized from OneLake.',
  },
  'ask-signal': {
    title: 'Ask Signal',
    subtitle: 'Natural language search interface over email intelligence.',
  },
};

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  health,
  onToggleSidebar,
  onRefresh,
  isRefreshing = false,
  onOpenFabricModal,
}) => {
  const currentTabInfo = tabTitles[activeTab] || {
    title: 'Signal',
    subtitle: 'AI Executive Email Intelligence',
  };

  const isFabricConnected = health?.fabric_connection === true;

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800/80 bg-[#080c14]/80 backdrop-blur-md px-6 py-4">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          aria-label="Toggle Navigation Sidebar"
          className="p-2 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h2 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
            {currentTabInfo.title}
          </h2>
          <p className="text-xs text-slate-400 font-medium hidden sm:block">
            {currentTabInfo.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Fabric Live Status Badge (Clickable) */}
        <button
          onClick={onOpenFabricModal}
          className="hidden sm:flex items-center gap-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 px-3 py-1.5 text-xs transition-colors cursor-pointer"
          title="Click to view Microsoft Fabric live connection proof"
        >
          <Database className="w-3.5 h-3.5 text-sky-400" />
          <span className="text-slate-300 font-medium font-mono text-[11px]">
            OneLake
          </span>
          <span
            className={`w-2 h-2 rounded-full ${
              isFabricConnected
                ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                : 'bg-rose-400'
            }`}
          />
        </button>

        {/* Refresh Button */}
        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Sync Data from Microsoft Fabric"
            className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0f1623] px-3.5 py-1.5 text-xs font-semibold text-slate-300 hover:border-slate-700 hover:text-white transition-all disabled:opacity-50 cursor-pointer shadow-subtle"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-sky-400' : ''}`} />
            <span className="hidden md:inline">Sync Data</span>
          </button>
        )}
      </div>
    </header>
  );
};
