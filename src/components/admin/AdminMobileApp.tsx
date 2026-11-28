import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ClipboardList,
  Download,
  FileSpreadsheet,
  Inbox,
  MapPin,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useBuilders } from '../../store/BuildersContext';
import {
  EnquiryStatus,
  PROJECT_LIFECYCLE_STAGES,
  ProjectStage,
  WorkerRole,
} from '../../types/builders';
import { downloadCSV, formatINR, formatNumberIN, maskAadhaar } from '../../utils/format';
import { MobilePhoneFrame } from '../DeviceFrame';

type AdminMobileTab = 'buildings' | 'enquiries' | 'workers' | 'ledgers' | 'audit';

export const AdminMobileApp: React.FC = () => {
  const {
    projects,
    enquiries,
    workers,
    dailyLogs,
    materials,
    govtExpenses,
    getProjectSummary,
    updateProjectStage,
    updateEnquiryStatus,
    convertEnquiryToProject,
    toggleAadhaarVerification,
    addWorker,
    settleMaterialCredit,
  } = useBuilders();

  const [tab, setTab] = useState<AdminMobileTab>('buildings');
  const [ledgerSub, setLedgerSub] = useState<'materials' | 'daily' | 'govt'>('materials');
  const [auditProjectId, setAuditProjectId] = useState(projects[0]?.id || '');

  // Quick Worker Add inside Mobile Admin
  const [showAddWorker, setShowAddWorker] = useState(false);
  const [wName, setWName] = useState('');
  const [wRole, setWRole] = useState<WorkerRole>('Mason');
  const [wPhone, setWPhone] = useState('');
  const [wAadhaar, setWAadhaar] = useState('');
  const [wWage, setWWage] = useState('1000');

  const engineers = workers.filter((w) => w.role === 'Site Engineer');
  const newEnqCount = enquiries.filter((e) => e.status === 'New').length;
  const pendingCreditCount = materials.filter((m) => m.paymentMode === 'Credit' && !m.creditSettled).length;

  const handleQuickAddWorker = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = wAadhaar.replace(/\D/g, '');
    if (!wName.trim() || digits.length !== 12) return;
    addWorker({
      name: wName.trim(),
      role: wRole,
      phone: wPhone.trim() || '+91 98400 00000',
      aadhaarNumber: digits,
      aadhaarVerified: true,
      dailyWage: Number(wWage) || 1000,
      assignedProjectId: projects[0]?.id || 'proj-1',
      assignedEngineerId: engineers[0]?.id,
    });
    setWName('');
    setWPhone('');
    setWAadhaar('');
    setShowAddWorker(false);
  };

  const auditProj = projects.find((p) => p.id === auditProjectId) || projects[0];
  const auditSummary = auditProj ? getProjectSummary(auditProj.id) : null;

  const headerSlot = (
    <div className="px-4 py-3 flex items-center justify-between bg-slate-900 text-white">
      <div>
        <div className="font-display text-sm font-bold tracking-tight">AP Builders Admin</div>
        <div className="text-[11px] text-slate-400">Owner Mobile Console</div>
      </div>
      <div className="font-mono text-[11px] text-amber-400 tabular-nums">
        {projects.length} Sites · {newEnqCount} New
      </div>
    </div>
  );

  const bottomNav = (
    <div className="grid grid-cols-5 h-16 items-center">
      {[
        { id: 'buildings', label: 'Sites', icon: Building2 },
        { id: 'enquiries', label: 'Enquiries', icon: Inbox, badge: newEnqCount },
        { id: 'workers', label: 'Crew KYC', icon: Users },
        { id: 'ledgers', label: 'Ledgers', icon: ClipboardList, badge: pendingCreditCount },
        { id: 'audit', label: 'Audit', icon: FileSpreadsheet },
      ].map((item) => {
        const Icon = item.icon;
        const active = tab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as AdminMobileTab)}
            className={`relative flex flex-col items-center justify-center min-h-[48px] cursor-pointer ${
              active ? 'text-amber-700 font-semibold' : 'text-slate-500'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] tracking-tight mt-0.5">{item.label}</span>
            {typeof item.badge === 'number' && item.badge > 0 && (
              <span className="absolute top-1.5 right-3 font-mono text-[10px] font-bold text-amber-700">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <MobilePhoneFrame appName="AP Builders Admin" headerSlot={headerSlot} bottomNav={bottomNav}>
      <div className="p-3.5 space-y-3.5">
        {/* TAB 1: BUILDINGS & MILESTONES */}
        {tab === 'buildings' && (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-white p-3.5 rounded-2xl border border-slate-200">
                <div className="text-[11px] text-slate-500">Total Contract</div>
                <div className="font-mono text-sm font-bold text-slate-900 tabular-nums mt-1">
                  {formatINR(projects.reduce((a, p) => a + p.estimatedBudget, 0))}
                </div>
              </div>
              <div className="bg-white p-3.5 rounded-2xl border border-slate-200">
                <div className="text-[11px] text-slate-500">Pending Credit</div>
                <div className="font-mono text-sm font-bold text-amber-700 tabular-nums mt-1">
                  {formatINR(
                    projects.reduce((a, p) => a + getProjectSummary(p.id).totalMaterialsCreditPending, 0)
                  )}
                </div>
              </div>
            </div>

            {projects.map((p) => {
              const sum = getProjectSummary(p.id);
              const eng = workers.find((w) => w.id === p.assignedEngineerId);
              const spentPct = Math.min(100, Math.round((sum.totalSpentAll / p.estimatedBudget) * 100));
              return (
                <div key={p.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-display text-sm font-bold text-slate-900">{p.name}</div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                        <MapPin className="w-3 h-3" />
                        <span>{p.location} · {formatNumberIN(p.builtUpSqFt)} sq.ft</span>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold text-amber-700 tabular-nums">
                      {p.progressPercent}%
                    </span>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                      <span>Spent: <strong className="font-mono text-slate-900">{formatINR(sum.totalSpentAll)}</strong></span>
                      <span>Est: <strong className="font-mono text-slate-900">{formatINR(p.estimatedBudget)}</strong></span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-slate-900 rounded-full transition-all"
                        style={{ width: `${spentPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 text-[11px]">
                    <span className="text-slate-600 truncate">Eng: {eng?.name || 'Unassigned'}</span>
                    <select
                      value={p.currentStage}
                      onChange={(e) => {
                        const stage = e.target.value as ProjectStage;
                        const idx = PROJECT_LIFECYCLE_STAGES.indexOf(stage);
                        updateProjectStage(
                          p.id,
                          stage,
                          Math.round(((idx + 1) / PROJECT_LIFECYCLE_STAGES.length) * 100)
                        );
                      }}
                      className="px-2 py-1.5 text-[11px] border border-slate-200 rounded-lg bg-slate-50 max-w-[155px] min-h-[36px]"
                    >
                      {PROJECT_LIFECYCLE_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </>
        )}

        {/* TAB 2: CLIENT ENQUIRIES */}
        {tab === 'enquiries' && (
          <div className="space-y-3">
            {enquiries.map((enq) => (
              <div key={enq.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-mono">{enq.createdAt}</span>
                  <span
                    className={`font-semibold ${
                      enq.status === 'New'
                        ? 'text-amber-700'
                        : enq.status === 'Converted'
                        ? 'text-emerald-700'
                        : 'text-slate-600'
                    }`}
                  >
                    {enq.status}
                  </span>
                </div>
                <div className="font-display text-sm font-bold text-slate-900">{enq.clientName}</div>
                <div className="text-xs text-slate-600">
                  {enq.projectType} · {formatNumberIN(enq.builtUpSqFt)} sq.ft · {enq.location}
                </div>
                <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                  Quote: {formatINR(enq.estimatedQuote)}
                </div>
                <p className="text-xs text-slate-500">{enq.notes}</p>
                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <select
                    value={enq.status}
                    onChange={(e) => updateEnquiryStatus(enq.id, e.target.value as EnquiryStatus)}
                    className="flex-1 px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 min-h-[42px]"
                  >
                    <option value="New">New</option>
                    <option value="Quoted">Quoted</option>
                    <option value="Site Visit">Site Visit</option>
                    <option value="Converted">Converted</option>
                  </select>
                  {enq.status !== 'Converted' && engineers[0] && (
                    <button
                      type="button"
                      onClick={() => convertEnquiryToProject(enq.id, engineers[0].id)}
                      className="px-3 py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl min-h-[42px] cursor-pointer"
                    >
                      Convert Site
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: WORKERS & AADHAAR KYC */}
        {tab === 'workers' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold text-slate-700">
                Registered Crew ({workers.length})
              </div>
              <button
                type="button"
                onClick={() => setShowAddWorker((v) => !v)}
                className="inline-flex items-center gap-1 px-3 py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl min-h-[40px] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Worker</span>
              </button>
            </div>

            {showAddWorker && (
              <form onSubmit={handleQuickAddWorker} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
                <input
                  type="text"
                  required
                  placeholder="Full Name (per Aadhaar) *"
                  value={wName}
                  onChange={(e) => setWName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl min-h-[42px]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={wRole}
                    onChange={(e) => setWRole(e.target.value as WorkerRole)}
                    className="px-2.5 py-2 text-xs border border-slate-300 rounded-xl bg-white min-h-[42px]"
                  >
                    <option value="Mason">Mason</option>
                    <option value="Carpenter">Carpenter</option>
                    <option value="Electrician">Electrician</option>
                    <option value="Plumber">Plumber</option>
                    <option value="Painter">Painter</option>
                    <option value="Interior Specialist">Interior Specialist</option>
                    <option value="Helper">Helper</option>
                    <option value="Site Engineer">Site Engineer</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Daily Wage ₹"
                    value={wWage}
                    onChange={(e) => setWWage(e.target.value)}
                    className="px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl min-h-[42px]"
                  />
                </div>
                <input
                  type="text"
                  required
                  maxLength={14}
                  placeholder="12-Digit Aadhaar Number *"
                  value={wAadhaar}
                  onChange={(e) => setWAadhaar(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl min-h-[42px]"
                />
                <input
                  type="tel"
                  placeholder="Mobile Number"
                  value={wPhone}
                  onChange={(e) => setWPhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl min-h-[42px]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 bg-amber-500 text-slate-950 text-xs font-semibold rounded-xl min-h-[44px] cursor-pointer"
                >
                  Save &amp; Verify Aadhaar
                </button>
              </form>
            )}

            {workers.map((w) => (
              <div key={w.id} className="bg-white rounded-2xl border border-slate-200 p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-semibold text-xs text-slate-900 truncate">{w.name}</div>
                  <div className="text-[11px] text-slate-500">
                    {w.role} · {formatINR(w.dailyWage)}/day
                  </div>
                  <div className="font-mono text-[11px] text-slate-600 mt-0.5">
                    Aadhaar: {maskAadhaar(w.aadhaarNumber)}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleAadhaarVerification(w.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-[11px] font-semibold border min-h-[40px] shrink-0 cursor-pointer ${
                    w.aadhaarVerified
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-amber-200 bg-amber-50 text-amber-800'
                  }`}
                >
                  {w.aadhaarVerified ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                  <span>{w.aadhaarVerified ? 'Verified' : 'Verify'}</span>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: MATERIALS (CASH/UPI/CREDIT), DAILY LOGS & GOVT FEES */}
        {tab === 'ledgers' && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/80 rounded-xl">
              {[
                { id: 'materials', label: 'Materials' },
                { id: 'daily', label: 'Daily Logs' },
                { id: 'govt', label: 'Govt Fees' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setLedgerSub(s.id as typeof ledgerSub)}
                  className={`py-2 text-xs font-semibold rounded-lg min-h-[38px] cursor-pointer ${
                    ledgerSub === s.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {ledgerSub === 'materials' &&
              materials.map((m) => (
                <div key={m.id} className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-slate-900">{m.itemName}</div>
                      <div className="text-[11px] text-slate-500">
                        {m.vendorName} · {m.date}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                        {formatINR(m.amount)}
                      </div>
                      <div
                        className={`text-[11px] font-semibold ${
                          m.paymentMode === 'Credit' && !m.creditSettled ? 'text-amber-700' : 'text-emerald-700'
                        }`}
                      >
                        {m.paymentMode}
                        {m.paymentMode === 'Credit' ? (m.creditSettled ? ' Settled' : ' Due') : ''}
                      </div>
                    </div>
                  </div>
                  {m.paymentMode === 'Credit' && !m.creditSettled && (
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => settleMaterialCredit(m.id, 'UPI')}
                        className="flex-1 py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl min-h-[40px] cursor-pointer"
                      >
                        Settle via UPI
                      </button>
                      <button
                        type="button"
                        onClick={() => settleMaterialCredit(m.id, 'Cash')}
                        className="flex-1 py-2 border border-slate-300 text-slate-800 text-xs font-semibold rounded-xl min-h-[40px] cursor-pointer"
                      >
                        Settle Cash
                      </button>
                    </div>
                  )}
                </div>
              ))}

            {ledgerSub === 'daily' &&
              dailyLogs.map((l) => {
                const p = projects.find((pr) => pr.id === l.projectId);
                return (
                  <div key={l.id} className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-1.5 text-xs">
                    <div className="flex justify-between font-mono text-[11px] text-slate-500">
                      <span>{l.date} · {l.checkInTime}</span>
                      <span>{l.workerCount} workers</span>
                    </div>
                    <div className="font-bold text-slate-900">{p?.name}</div>
                    <div className="text-slate-600">{l.workDescription}</div>
                    <div className="pt-1.5 border-t border-slate-100 flex justify-between font-mono text-[11px]">
                      <span>Wages ({l.wagePaymentMode}): {formatINR(l.totalWagesPaid)}</span>
                      <span className="text-amber-700">Tea/Food: {formatINR(l.foodTeaSnacksCost)}</span>
                    </div>
                  </div>
                );
              })}

            {ledgerSub === 'govt' &&
              govtExpenses.map((g) => (
                <div key={g.id} className="bg-white rounded-2xl border border-slate-200 p-3.5 flex items-start justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{g.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {g.authority} · {g.receiptNumber}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono font-bold text-slate-900">{formatINR(g.amount)}</div>
                    <div className="text-[11px] text-emerald-700 font-medium">{g.status}</div>
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* TAB 5: AUDIT SUMMARY & EXPORT */}
        {tab === 'audit' && auditProj && auditSummary && (
          <div className="space-y-3">
            <select
              value={auditProj.id}
              onChange={(e) => setAuditProjectId(e.target.value)}
              className="w-full px-3 py-2.5 text-xs font-semibold bg-white border border-slate-300 rounded-xl min-h-[44px]"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 text-xs">
              <div className="font-display text-sm font-bold text-slate-900">
                Building Financial Reconciliation
              </div>
              <div className="divide-y divide-slate-100">
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">Agreement Value</span>
                  <span className="font-mono font-bold text-slate-900">{formatINR(auditProj.estimatedBudget)}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">Client Payments Received</span>
                  <span className="font-mono font-bold text-emerald-700">{formatINR(auditSummary.totalClientPaid)}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">Labour Wages</span>
                  <span className="font-mono">{formatINR(auditSummary.totalLabourWages)}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">Food, Tea &amp; Snacks</span>
                  <span className="font-mono">{formatINR(auditSummary.totalFoodTeaSnacks)}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">Materials (Cash + UPI)</span>
                  <span className="font-mono">
                    {formatINR(auditSummary.totalMaterialsCash + auditSummary.totalMaterialsUPI + auditSummary.totalMaterialsCreditSettled)}
                  </span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">Vendor Credit Due</span>
                  <span className="font-mono text-amber-700 font-semibold">
                    {formatINR(auditSummary.totalMaterialsCreditPending)}
                  </span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="text-slate-600">Plan &amp; Govt Approvals</span>
                  <span className="font-mono">
                    {formatINR(auditSummary.totalGovtExpenses + auditSummary.totalPlanningFee)}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between font-bold text-slate-900">
                  <span>Total Verified Spent</span>
                  <span className="font-mono">{formatINR(auditSummary.totalSpentAll)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  downloadCSV(
                    `AP_Builders_${auditProj.name.replace(/\s+/g, '_')}.csv`,
                    ['Category', 'Amount'],
                    [
                      ['Agreement Value', auditProj.estimatedBudget],
                      ['Client Paid', auditSummary.totalClientPaid],
                      ['Labour Wages', auditSummary.totalLabourWages],
                      ['Food Tea Snacks', auditSummary.totalFoodTeaSnacks],
                      ['Materials Total', auditSummary.totalMaterialsAll],
                      ['Govt & Planning', auditSummary.totalGovtExpenses + auditSummary.totalPlanningFee],
                      ['Total Spent', auditSummary.totalSpentAll],
                    ]
                  )
                }
                className="w-full py-3 bg-slate-900 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 min-h-[44px] cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Export Mobile Audit CSV</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </MobilePhoneFrame>
  );
};
