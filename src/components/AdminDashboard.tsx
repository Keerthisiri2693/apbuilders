import React, { useState } from 'react';
import {
  Building2,
  ClipboardList,
  FileSpreadsheet,
  HardHat,
  Inbox,
  Landmark,
  Monitor,
  Package,
  RotateCcw,
  Smartphone,
  Users,
} from 'lucide-react';
import { useBuilders } from '../store/BuildersContext';
import { formatINR, tr } from '../utils/format';
import { WebAppFrame } from './DeviceFrame';
import { AdminAuditReport } from './admin/AdminAuditReport';
import { AdminEnquiries } from './admin/AdminEnquiries';
import { AdminEngineersTasks } from './admin/AdminEngineersTasks';
import { AdminMobileApp } from './admin/AdminMobileApp';
import { AdminOverviewProjects } from './admin/AdminOverviewProjects';
import { AdminSiteLedgers } from './admin/AdminSiteLedgers';
import { AdminWorkersAadhaar } from './admin/AdminWorkersAadhaar';

type AdminTab =
  | 'projects'
  | 'enquiries'
  | 'workers'
  | 'engineers'
  | 'dailyLogs'
  | 'materials'
  | 'govt'
  | 'reports';

export const AdminDashboard: React.FC = () => {
  const { language, enquiries, materials, projects, workers, getProjectSummary, resetDemoData } = useBuilders();
  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [adminViewMode, setAdminViewMode] = useState<'web' | 'mobile'>('web');

  const newEnquiries = enquiries.filter((e) => e.status === 'New').length;
  const pendingCredits = materials.filter((m) => m.paymentMode === 'Credit' && !m.creditSettled).length;

  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }[] = [
    { id: 'projects', label: tr(language, 'projects'), icon: Building2 },
    { id: 'enquiries', label: tr(language, 'enquiries'), icon: Inbox, count: newEnquiries },
    { id: 'workers', label: tr(language, 'workers'), icon: Users },
    { id: 'engineers', label: tr(language, 'engineers'), icon: HardHat },
    { id: 'dailyLogs', label: tr(language, 'dailyLogs'), icon: ClipboardList },
    { id: 'materials', label: tr(language, 'materials'), icon: Package, count: pendingCredits },
    { id: 'govt', label: tr(language, 'govtApprovals'), icon: Landmark },
    { id: 'reports', label: tr(language, 'reports'), icon: FileSpreadsheet },
  ];

  const activeNav = navItems.find((n) => n.id === activeTab);

  // Studio Frame Mode Switcher Bar (Web Application Frame vs Mobile App Frame)
  const AdminModeToolbar = (
    <div className="no-print bg-white border-b border-slate-200 px-4 sm:px-6 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-600">
          <span className="font-semibold text-slate-900">Builders Admin Platform</span>
          <span className="mx-2 text-slate-300">·</span>
          <span>Switch between Desktop Web Console and Owner Mobile App</span>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
          <button
            type="button"
            onClick={() => setAdminViewMode('web')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              adminViewMode === 'web'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Web Application Frame</span>
          </button>
          <button
            type="button"
            onClick={() => setAdminViewMode('mobile')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              adminViewMode === 'mobile'
                ? 'bg-amber-500 text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile App Frame</span>
          </button>
        </div>
      </div>
    </div>
  );

  if (adminViewMode === 'mobile') {
    const totalSpent = projects.reduce((acc, p) => acc + getProjectSummary(p.id).totalSpentAll, 0);
    const totalCreditDue = projects.reduce(
      (acc, p) => acc + getProjectSummary(p.id).totalMaterialsCreditPending,
      0
    );
    const verifiedCrew = workers.filter((w) => w.aadhaarVerified).length;

    return (
      <div className="min-h-screen flex flex-col">
        {AdminModeToolbar}
        <div className="studio-grid-bg flex-1 py-6 px-4 sm:px-8">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6">
              <AdminMobileApp />
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
                <div className="text-xs font-semibold text-amber-700">Builders Admin · Mobile Companion</div>
                <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
                  Manage sites, Aadhaar KYC, and vendor credits from your phone.
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Every approval, worker verification, enquiry conversion, or UPI credit settlement made inside the
                  Admin Mobile App updates the Builders Web Console in real time.
                </p>

                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                  <div>
                    <div className="text-xs text-slate-500">Total Verified Spend</div>
                    <div className="font-mono text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                      {formatINR(totalSpent)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Pending Vendor Credit</div>
                    <div className="font-mono text-lg font-bold text-amber-700 tabular-nums mt-0.5">
                      {formatINR(totalCreditDue)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Aadhaar Verified Crew</div>
                    <div className="font-mono text-lg font-bold text-emerald-700 tabular-nums mt-0.5">
                      {verifiedCrew} / {workers.length}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Open Enquiries</div>
                    <div className="font-mono text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                      {newEnquiries} New
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setAdminViewMode('web')}
                    className="px-4 py-2.5 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 cursor-pointer"
                  >
                    Switch to Admin Web Application →
                  </button>
                  <button
                    type="button"
                    onClick={resetDemoData}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-slate-300 bg-white text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Demo Data</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {AdminModeToolbar}
      <WebAppFrame title="AP Builders Admin Console" url="https://admin.apbuilders.in/operations">
        <div className="min-h-[760px] bg-slate-50 flex flex-col lg:flex-row">
          {/* Desktop Sidebar */}
          <aside className="no-print lg:w-64 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-between">
            <div>
              <div className="px-5 py-4 border-b border-slate-200">
                <div className="font-display text-base font-bold text-slate-900">AP Builders Admin</div>
                <div className="text-xs text-slate-500 mt-0.5">Construction Operations Console</div>
              </div>

              <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </span>
                      {typeof item.count === 'number' && item.count > 0 && (
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            isActive ? 'text-amber-300' : 'text-amber-700 font-semibold'
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="hidden lg:block p-4 border-t border-slate-200">
              <button
                type="button"
                onClick={resetDemoData}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Demo Data</span>
              </button>
            </div>
          </aside>

          {/* Main Content Area */}
          <main className="flex-1 min-w-0">
            <div className="no-print bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
              <div className="text-xs text-slate-500">
                <span>AP Builders Admin</span>
                <span className="mx-2">/</span>
                <span className="font-semibold text-slate-900">{activeNav?.label}</span>
              </div>
              <button
                type="button"
                onClick={resetDemoData}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="max-w-7xl mx-auto p-6">
              {activeTab === 'projects' && <AdminOverviewProjects />}
              {activeTab === 'enquiries' && <AdminEnquiries />}
              {activeTab === 'workers' && <AdminWorkersAadhaar />}
              {activeTab === 'engineers' && <AdminEngineersTasks />}
              {activeTab === 'dailyLogs' && <AdminSiteLedgers section="dailyLogs" />}
              {activeTab === 'materials' && <AdminSiteLedgers section="materials" />}
              {activeTab === 'govt' && <AdminSiteLedgers section="govt" />}
              {activeTab === 'reports' && <AdminAuditReport />}
            </div>
          </main>
        </div>
      </WebAppFrame>
    </div>
  );
};
