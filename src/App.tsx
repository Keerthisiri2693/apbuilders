import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { EngineerMobileApp } from './components/EngineerMobileApp';
import { PortalSwitcherBar } from './components/PortalSwitcherBar';
import { PublicWebsite } from './components/PublicWebsite';
import { BuildersProvider, useBuilders } from './store/BuildersContext';

const AppContent: React.FC = () => {
  const { portal, toastMessage } = useBuilders();

  return (
    <div className="min-h-screen flex flex-col">
      <PortalSwitcherBar />

      <div className="flex-1">
        {portal === 'public' && <PublicWebsite />}
        {portal === 'admin' && <AdminDashboard />}
        {portal === 'engineer' && <EngineerMobileApp />}
      </div>

      {toastMessage && (
        <div className="no-print fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700 flex items-center gap-2.5 text-xs font-medium max-w-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <BuildersProvider>
      <AppContent />
    </BuildersProvider>
  );
}
