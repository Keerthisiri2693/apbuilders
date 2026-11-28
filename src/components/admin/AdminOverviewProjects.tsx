import React, { useState } from 'react';
import { Check, ChevronRight, IndianRupee, MapPin, Plus, UserCheck } from 'lucide-react';
import { useBuilders } from '../../store/BuildersContext';
import { PROJECT_LIFECYCLE_STAGES, ProjectStage } from '../../types/builders';
import { formatINR, formatNumberIN } from '../../utils/format';

export const AdminOverviewProjects: React.FC = () => {
  const { projects, workers, dailyLogs, getProjectSummary, updateProjectStage, addClientPayment } = useBuilders();
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');

  // Client Payment Form
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [milestone, setMilestone] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState<'UPI' | 'Bank Transfer' | 'Cash' | 'Cheque'>('Bank Transfer');
  const [payRef, setPayRef] = useState('');

  const selectedProject = projects.find((p) => p.id === selectedProjectId) || projects[0];
  const summary = selectedProject ? getProjectSummary(selectedProject.id) : null;
  const assignedEngineer = workers.find((w) => w.id === selectedProject?.assignedEngineerId);
  const projectTeam = workers.filter((w) => w.assignedProjectId === selectedProject?.id && w.role !== 'Site Engineer');
  const recentProjectLogs = dailyLogs.filter((l) => l.projectId === selectedProject?.id).slice(0, 4);

  const totalPortfolioBudget = projects.reduce((acc, p) => acc + p.estimatedBudget, 0);
  const totalPortfolioSpent = projects.reduce((acc, p) => acc + getProjectSummary(p.id).totalSpentAll, 0);
  const totalPortfolioCredit = projects.reduce(
    (acc, p) => acc + getProjectSummary(p.id).totalMaterialsCreditPending,
    0
  );

  const handleAddClientPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !milestone.trim() || !Number(payAmount)) return;
    addClientPayment(selectedProject.id, {
      date: new Date().toISOString().slice(0, 10),
      milestone: milestone.trim(),
      amount: Number(payAmount),
      mode: payMode,
      reference: payRef.trim() || `REF-${Math.floor(10000 + Math.random() * 90000)}`,
    });
    setMilestone('');
    setPayAmount('');
    setPayRef('');
    setShowPaymentForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Top 4-KPI Portfolio Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="text-xs font-medium text-slate-500">Active &amp; Completed Buildings</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {projects.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">Agreement to key handover</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="text-xs font-medium text-slate-500">Total Contract Portfolio</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {formatINR(totalPortfolioBudget)}
          </div>
          <div className="mt-1 text-xs text-slate-500">Across {projects.length} client agreements</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="text-xs font-medium text-slate-500">Logged Site Expenditure</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {formatINR(totalPortfolioSpent)}
          </div>
          <div className="mt-1 text-xs text-slate-500">Labour, materials, food &amp; govt fees</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="text-xs font-medium text-slate-500">Pending Vendor Credit</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold text-amber-700 tabular-nums">
            {formatINR(totalPortfolioCredit)}
          </div>
          <div className="mt-1 text-xs text-slate-500">Pay-later raw material dues</div>
        </div>
      </div>

      {/* Building Selector + Detailed Project Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Project List */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="font-display text-sm font-bold text-slate-900">Allocated Buildings</h2>
            <p className="text-xs text-slate-500 mt-0.5">Select a building to inspect budget &amp; daily spend</p>
          </div>
          <div className="divide-y divide-slate-100">
            {projects.map((proj) => {
              const pSum = getProjectSummary(proj.id);
              const eng = workers.find((w) => w.id === proj.assignedEngineerId);
              const isSelected = proj.id === selectedProject?.id;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => setSelectedProjectId(proj.id)}
                  className={`w-full text-left px-5 py-4 transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                    isSelected ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 text-slate-900'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-sm font-semibold truncate">{proj.name}</div>
                    <div className={`text-xs mt-1 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                      {proj.location} · {formatNumberIN(proj.builtUpSqFt)} sq.ft
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-xs">
                      <span className={`font-medium truncate pr-2 ${isSelected ? 'text-amber-300' : 'text-amber-700'}`}>
                        {proj.currentStage}
                      </span>
                      <span className="font-mono font-semibold tabular-nums shrink-0">{proj.progressPercent}%</span>
                    </div>
                    <div className={`mt-1.5 w-full h-1.5 rounded-full overflow-hidden ${isSelected ? 'bg-slate-800' : 'bg-slate-100'}`}>
                      <div
                        className={`h-full rounded-full ${isSelected ? 'bg-amber-400' : 'bg-slate-900'}`}
                        style={{ width: `${proj.progressPercent}%` }}
                      />
                    </div>
                    <div className={`text-xs mt-2 ${isSelected ? 'text-slate-400' : 'text-slate-500'}`}>
                      Eng: {eng?.name || 'Unassigned'} · Spent {formatINR(pSum.totalSpentAll)}
                    </div>
                  </div>
                  <ChevronRight className={`w-4 h-4 shrink-0 mt-1 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Project Breakdown */}
        {selectedProject && summary && (
          <div className="lg:col-span-8 space-y-6">
            {/* Header & Lifecycle Stepper */}
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{selectedProject.location}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedProject.projectType}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{formatNumberIN(selectedProject.builtUpSqFt)} sq.ft</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900 mt-1">{selectedProject.name}</h3>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span>Client: <strong className="text-slate-900">{selectedProject.clientName}</strong> ({selectedProject.clientPhone})</span>
                    <span>Allocated Engineer: <strong className="text-slate-900">{assignedEngineer?.name}</strong></span>
                  </div>
                </div>

                <div className="sm:text-right shrink-0">
                  <div className="text-xs text-slate-500">Agreement Date · Target Handover</div>
                  <div className="font-mono text-xs font-medium text-slate-900 mt-0.5 tabular-nums">
                    {selectedProject.agreementDate} → {selectedProject.expectedHandoverDate}
                  </div>
                </div>
              </div>

              {/* 8-Stage Agreement-to-Handover Stepper */}
              <div className="pt-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-slate-700">
                    Lifecycle Milestone (Agreement to Key Handover)
                  </span>
                  <span className="font-mono text-xs font-semibold text-amber-700 tabular-nums">
                    {selectedProject.progressPercent}% Complete
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PROJECT_LIFECYCLE_STAGES.map((stage, idx) => {
                    const currentIdx = PROJECT_LIFECYCLE_STAGES.indexOf(selectedProject.currentStage);
                    const isDone = idx <= currentIdx;
                    const isCurrent = idx === currentIdx;
                    const pct = Math.round(((idx + 1) / PROJECT_LIFECYCLE_STAGES.length) * 100);
                    return (
                      <button
                        key={stage}
                        type="button"
                        onClick={() => updateProjectStage(selectedProject.id, stage as ProjectStage, pct)}
                        className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                          isCurrent
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : isDone
                            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100/70'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span>0{idx + 1}</span>
                          {isDone && <Check className="w-3.5 h-3.5" />}
                        </div>
                        <div className="mt-1 text-xs font-medium leading-snug">{stage}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Financial Spend Matrix */}
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h4 className="font-display text-sm font-bold text-slate-900 mb-4">
                Estimated vs Actual Expenditure Breakdown
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pb-5 border-b border-slate-200">
                <div>
                  <div className="text-xs text-slate-500">Agreement Estimate</div>
                  <div className="font-mono text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                    {formatINR(selectedProject.estimatedBudget)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Total Actual Spent</div>
                  <div className="font-mono text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                    {formatINR(summary.totalSpentAll)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Client Payments Received</div>
                  <div className="font-mono text-lg font-bold text-emerald-700 tabular-nums mt-0.5">
                    {formatINR(summary.totalClientPaid)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-5 text-xs">
                <div>
                  <div className="text-slate-500">Labour Wages</div>
                  <div className="font-mono font-semibold text-slate-900 tabular-nums mt-1">
                    {formatINR(summary.totalLabourWages)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Food, Tea &amp; Snacks</div>
                  <div className="font-mono font-semibold text-slate-900 tabular-nums mt-1">
                    {formatINR(summary.totalFoodTeaSnacks)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Materials (Cash + UPI)</div>
                  <div className="font-mono font-semibold text-slate-900 tabular-nums mt-1">
                    {formatINR(summary.totalMaterialsCash + summary.totalMaterialsUPI + summary.totalMaterialsCreditSettled)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Vendor Credit Due</div>
                  <div className="font-mono font-semibold text-amber-700 tabular-nums mt-1">
                    {formatINR(summary.totalMaterialsCreditPending)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Plan &amp; Govt Fees</div>
                  <div className="font-mono font-semibold text-slate-900 tabular-nums mt-1">
                    {formatINR(summary.totalGovtExpenses + summary.totalPlanningFee)}
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="font-semibold text-slate-700">Interior Specification: </span>
                  <span className="text-slate-600">{selectedProject.interiorSpec}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700">Exterior Specification: </span>
                  <span className="text-slate-600">{selectedProject.exteriorSpec}</span>
                </div>
              </div>
            </div>

            {/* Client Payments & Crew Under Engineer */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Client Receipts */}
              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-display text-sm font-bold text-slate-900">Client Payments Received</h4>
                  <button
                    type="button"
                    onClick={() => setShowPaymentForm((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Log Receipt</span>
                  </button>
                </div>

                {showPaymentForm && (
                  <form onSubmit={handleAddClientPayment} className="mb-4 p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
                    <input
                      type="text"
                      required
                      placeholder="Milestone (e.g. Painting Advance)"
                      value={milestone}
                      onChange={(e) => setMilestone(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded bg-white"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        required
                        placeholder="Amount (₹)"
                        value={payAmount}
                        onChange={(e) => setPayAmount(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded bg-white"
                      />
                      <select
                        value={payMode}
                        onChange={(e) => setPayMode(e.target.value as typeof payMode)}
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                      >
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="UPI">UPI</option>
                        <option value="Cash">Cash</option>
                        <option value="Cheque">Cheque</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      placeholder="Txn / Cheque Ref #"
                      value={payRef}
                      onChange={(e) => setPayRef(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded bg-white"
                    />
                    <button
                      type="submit"
                      className="w-full py-1.5 bg-slate-900 text-white text-xs font-semibold rounded hover:bg-slate-800 cursor-pointer"
                    >
                      Save Client Receipt
                    </button>
                  </form>
                )}

                <div className="divide-y divide-slate-100">
                  {selectedProject.clientPayments.map((cp) => (
                    <div key={cp.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-medium text-slate-900">{cp.milestone}</div>
                        <div className="text-slate-500 font-mono mt-0.5">
                          {cp.date} · {cp.mode} · {cp.reference}
                        </div>
                      </div>
                      <div className="font-mono font-semibold text-emerald-700 tabular-nums shrink-0">
                        {formatINR(cp.amount)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Site Crew & Recent Mobile Logs */}
              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <h4 className="font-display text-sm font-bold text-slate-900 mb-3">
                  Allocated Crew ({projectTeam.length}) &amp; Latest Site Updates
                </h4>
                <div className="space-y-2 pb-4 border-b border-slate-100">
                  {projectTeam.map((w) => (
                    <div key={w.id} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="font-medium text-slate-900">{w.name}</span>
                        <span className="text-slate-500">· {w.role}</span>
                      </div>
                      <span className="font-mono text-slate-600 tabular-nums">{formatINR(w.dailyWage)}/day</span>
                    </div>
                  ))}
                  {projectTeam.length === 0 && (
                    <div className="text-xs text-slate-500">No trade workers assigned to this site yet.</div>
                  )}
                </div>

                <div className="pt-3 space-y-2.5">
                  <div className="text-xs font-semibold text-slate-600">Recent Daily Site Entries</div>
                  {recentProjectLogs.map((log) => (
                    <div key={log.id} className="text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                      <div className="flex items-center justify-between font-mono text-[11px] text-slate-500">
                        <span>{log.date} · {log.checkInTime}</span>
                        <span>{log.workerCount} workers · {formatINR(log.totalWagesPaid + log.foodTeaSnacksCost)}</span>
                      </div>
                      <div className="mt-1 text-slate-800">{log.workDescription}</div>
                    </div>
                  ))}
                  {recentProjectLogs.length === 0 && (
                    <div className="text-xs text-slate-500">No daily site logs recorded yet.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
