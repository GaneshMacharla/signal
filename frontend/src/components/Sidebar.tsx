import React from 'react';
import { NavigationTab, HealthResponse } from '../types/signal';
import {
  LayoutDashboard,
  Briefcase,
  Receipt,
  GitCommit,
  Sparkles,
  Database,
  Layers,
  ChevronRight,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';

interface SidebarProps {
  activeTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  health: HealthResponse | null;
  healthLoading: boolean;
  jobCount?: number;
  billCount?: number;
  isOpen: boolean;
  onClose: () => void;
  onOpenFabricModal?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  health,
  healthLoading,
  jobCount = 12,
  billCount = 1,
  isOpen,
  onClose,
  onOpenFabricModal,
}) => {
  const isFabricConnected = health?.fabric_connection === true;

  const navItems: {
    id: NavigationTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'command-center', label: 'Command Center', icon: LayoutDashboard },
    { id: 'jobs', label: 'Jobs', icon: Briefcase, badge: jobCount },
    { id: 'bills', label: 'Bills', icon: Receipt, badge: billCount },
    { id: 'timeline', label: 'Timeline', icon: GitCommit },
    { id: 'ask-signal', label: 'Ask Signal', icon: Sparkles },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col justify-between w-64 border-r border-slate-800/80 bg-[#0a0f1a] p-4 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="space-y-6">
          {/* Brand Header */}
          <div className="px-2 pt-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 text-white shadow-[0_0_20px_rgba(56,189,248,0.3)]">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-black tracking-wider text-white">
                  SIGNAL
                </h1>
                <p className="text-[11px] font-medium tracking-tight text-slate-400">
                  AI Executive Email Assistant
                </p>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5 pt-2" aria-label="Main Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    onClose();
                  }}
                  className={`group flex items-center justify-between w-full rounded-2xl px-3.5 py-3 text-xs font-semibold tracking-wide transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-sky-500/15 to-indigo-500/10 text-white border border-sky-500/30 shadow-[0_0_15px_rgba(56,189,248,0.1)]'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        isActive ? 'text-sky-400' : 'text-slate-400 group-hover:text-slate-200'
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {item.badge !== undefined && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                          isActive
                            ? 'bg-sky-500/20 text-sky-300 border-sky-500/30'
                            : 'bg-slate-800/80 text-slate-400 border-slate-700/60'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {isActive && <ChevronRight className="w-3.5 h-3.5 text-sky-400" />}
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Microsoft Fabric Status Section */}
        <div className="space-y-3 pt-4 border-t border-slate-800/80 px-2">
          {/* Connection Pill (Clickable for Fabric Proof) */}
          <button
            onClick={onOpenFabricModal}
            className="w-full text-left rounded-2xl bg-[#0e1524] border border-slate-800/90 hover:border-slate-700 p-3.5 space-y-2 transition-all group cursor-pointer"
            title="Click to view Microsoft Fabric integration proof"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-sky-400 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-bold text-slate-200 uppercase tracking-wider group-hover:text-sky-300 transition-colors">
                  Microsoft Fabric
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    healthLoading
                      ? 'bg-amber-400 animate-pulse'
                      : isFabricConnected
                      ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                      : 'bg-rose-400'
                  }`}
                />
                <span className="text-[10px] font-semibold text-slate-400">
                  {healthLoading
                    ? 'Checking...'
                    : isFabricConnected
                    ? 'Connected'
                    : 'Offline'}
                </span>
                <ExternalLink className="w-3 h-3 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>

            <div className="text-[11px] text-slate-400 space-y-0.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Backbone:</span>
                <span className="text-slate-300 font-mono">OneLake</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Lakehouse:</span>
                <span className="text-slate-300 font-mono truncate max-w-[100px]">
                  {health?.database || 'SignalLakehouse'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Query Layer:</span>
                <span className="text-slate-300 font-mono">SQL Endpoint</span>
              </div>
            </div>
          </button>

          <div className="flex items-center justify-between text-[10px] text-slate-500 px-1 font-medium">
            <span>Signal v1.0.0</span>
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" /> Direct Lake
            </span>
          </div>
        </div>
      </aside>
    </>
  );
};
