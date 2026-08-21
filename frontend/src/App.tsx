import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NavigationTab } from './types/signal';
import { useHealth } from './hooks/useHealth';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { FabricStatusModal } from './components/FabricStatusModal';
import { CommandCenter } from './pages/CommandCenter';
import { Jobs } from './pages/Jobs';
import { Bills } from './pages/Bills';
import { TimelinePage } from './pages/TimelinePage';
import { AskSignal } from './pages/AskSignal';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavigationTab>('command-center');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [fabricModalOpen, setFabricModalOpen] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const { health, loading: healthLoading, checkHealth } = useHealth();

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await checkHealth();
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  const renderActivePage = () => {
    switch (activeTab) {
      case 'command-center':
        return <CommandCenter key="command-center" />;
      case 'jobs':
        return <Jobs key="jobs" />;
      case 'bills':
        return <Bills key="bills" />;
      case 'timeline':
        return <TimelinePage key="timeline" />;
      case 'ask-signal':
        return <AskSignal key="ask-signal" />;
      default:
        return <CommandCenter key="default" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-100 flex selection:bg-sky-500/30 selection:text-sky-200">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        health={health}
        healthLoading={healthLoading}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpenFabricModal={() => setFabricModalOpen(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* TopBar */}
        <TopBar
          activeTab={activeTab}
          health={health}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
          onOpenFabricModal={() => setFabricModalOpen(true)}
        />

        {/* Dynamic Page Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {renderActivePage()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Fabric Status Proof Modal */}
      <FabricStatusModal
        isOpen={fabricModalOpen}
        onClose={() => setFabricModalOpen(false)}
        health={health}
        healthLoading={healthLoading}
      />
    </div>
  );
};

export default App;
