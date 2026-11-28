import React, { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { useBuilders } from '../../store/BuildersContext';
import { downloadCSV, formatINR, formatNumberIN } from '../../utils/format';

export const AdminAuditReport: React.FC = () => {
  const { projects, workers, dailyLogs, materials, govtExpenses, getProjectSummary } = useBuilders();
  const [selectedId, setSelectedId] = useState(projects[0]?.id || '');

  const project = projects.find((p) => p.id === selectedId) || projects[0];
  if (!project) return null;

  const summary = getProjectSummary(project.id);
  const engineer = workers.find((w) => w.id === project.assignedEngineerId);
  const logs = dailyLogs.filter((l) => l.projectId === project.id);
  const mats = materials.filter((m) => m.projectId === project.id);
  const govs = govtExpenses.filter((g) => g.projectId === project.id);

  const handleExportCSV = () => {
    const headers = ['Date', 'Ledger Type', 'Description / Vendor', 'Payment Mode', 'Amount (INR)', 'Reference'];
    const rows: (string | number)[][] = [];

    rows.push([project.agreementDate, 'Planning & Design', 'Architectural Blueprint & Structural Plan Fee', 'Contract', project.planningAndDesignFee, 'AGMT-PLAN']);

    project.clientPayments.forEach((cp) => {
      rows.push([cp.date, 'Client Payment Received', cp.milestone, cp.mode, cp.amount, cp.reference]);
    });
    logs.forEach((l) => {
      rows.push([l.date, 'Labour Wages', `${l.workerCount} workers — ${l.workDescription}`, l.wagePaymentMode, l.totalWagesPaid, l.checkInTime]);
      rows.push([l.date, 'Food / Tea / Snacks', l.foodTeaNotes, 'Cash', l.foodTeaSnacksCost, 'Site Hospitality']);
    });
    mats.forEach((m) => {
      rows.push([
        m.date,
        `Material (${m.category})`,
        `${m.itemName} — ${m.vendorName} (${m.vendorLocation})`,
        m.paymentMode === 'Credit' ? (m.creditSettled ? `Credit Settled (${m.settledMode})` : 'Credit Pending') : m.paymentMode,
        m.amount,
        m.referenceNote,
      ]);
    });
    govs.forEach((g) => {
      rows.push([g.date, 'Govt Approval', `${g.title} (${g.authority})`, g.paymentMode, g.amount, g.receiptNumber]);
    });

    downloadCSV(`AP_Builders_Audit_${project.name.replace(/\s+/g, '_')}.csv`, headers, rows);
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Client &amp; Internal Audit Statement (Agreement to Handover)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Written, verifiable ledger eliminating verbal disputes over cash receipts, wages, materials, and govt fees.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={project.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-300 text-slate-800 text-xs font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF Report</span>
          </button>
        </div>
      </div>

      {/* Printable Audit Sheet */}
      <div className="bg-white rounded-xl border border-slate-200 p-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <div className="font-display text-xl font-bold text-slate-900">AP Builders — Certified Project Audit</div>
            <div className="text-xs text-slate-500 mt-1">
              Statement Date: {new Date().toISOString().slice(0, 10)} · Agreement to Key Handover Ledger
            </div>
          </div>
          <div className="sm:text-right text-xs text-slate-600">
            <div className="font-semibold text-slate-900">{project.name}</div>
            <div>{project.location} · {formatNumberIN(project.builtUpSqFt)} sq.ft</div>
            <div>Client: {project.clientName} ({project.clientPhone})</div>
            <div>Site Engineer: {engineer?.name}</div>
          </div>
        </div>

        {/* High-Level Reconciliation */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Agreement Budget</div>
            <div className="font-mono text-lg font-bold text-slate-900 tabular-nums mt-1">
              {formatINR(project.estimatedBudget)}
            </div>
          </div>
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Client Payments Received</div>
            <div className="font-mono text-lg font-bold text-emerald-700 tabular-nums mt-1">
              {formatINR(summary.totalClientPaid)}
            </div>
          </div>
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Verified Site Spend (All Heads)</div>
            <div className="font-mono text-lg font-bold text-slate-900 tabular-nums mt-1">
              {formatINR(summary.totalSpentAll)}
            </div>
          </div>
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Remaining Agreement Balance</div>
            <div className="font-mono text-lg font-bold text-amber-700 tabular-nums mt-1">
              {formatINR(summary.balanceToReceive)}
            </div>
          </div>
        </div>

        {/* Category & Payment Mode Audit Summary */}
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900 mb-3">
            1. Expenditure Head &amp; Payment Mode Summary
          </h3>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-2.5 px-3">Expense Head</th>
                <th className="py-2.5 px-3">Payment / Verification Basis</th>
                <th className="py-2.5 px-3 text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-2.5 px-3 font-medium text-slate-900">Architectural Plan &amp; Structural Engineering</td>
                <td className="py-2.5 px-3 text-slate-600">2D/3D Floor Plans, RCC Design &amp; BOQ</td>
                <td className="py-2.5 px-3 text-right font-mono tabular-nums">{formatINR(summary.totalPlanningFee)}</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium text-slate-900">Government &amp; Statutory Approvals</td>
                <td className="py-2.5 px-3 text-slate-600">{govs.length} Official Challans / Receipts</td>
                <td className="py-2.5 px-3 text-right font-mono tabular-nums">{formatINR(summary.totalGovtExpenses)}</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium text-slate-900">Site Labour &amp; Trade Wages</td>
                <td className="py-2.5 px-3 text-slate-600">{logs.length} Verified Daily Attendance Logs</td>
                <td className="py-2.5 px-3 text-right font-mono tabular-nums">{formatINR(summary.totalLabourWages)}</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium text-slate-900">Site Hospitality (Food, Tea &amp; Snacks)</td>
                <td className="py-2.5 px-3 text-slate-600">Daily Engineer Petty Cash Logs</td>
                <td className="py-2.5 px-3 text-right font-mono tabular-nums">{formatINR(summary.totalFoodTeaSnacks)}</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium text-slate-900">Raw Materials — Paid via Cash</td>
                <td className="py-2.5 px-3 text-slate-600">Cash vouchers &amp; site delivery slips</td>
                <td className="py-2.5 px-3 text-right font-mono tabular-nums">{formatINR(summary.totalMaterialsCash)}</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium text-slate-900">Raw Materials — Paid via UPI / Online</td>
                <td className="py-2.5 px-3 text-slate-600">Bank / UPI transaction references</td>
                <td className="py-2.5 px-3 text-right font-mono tabular-nums">{formatINR(summary.totalMaterialsUPI)}</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-medium text-slate-900">Raw Materials — Vendor Credit (Settled + Pending)</td>
                <td className="py-2.5 px-3 text-slate-600">
                  Settled: {formatINR(summary.totalMaterialsCreditSettled)} · Pending: {formatINR(summary.totalMaterialsCreditPending)}
                </td>
                <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                  {formatINR(summary.totalMaterialsCreditSettled + summary.totalMaterialsCreditPending)}
                </td>
              </tr>
              <tr className="bg-slate-50 font-bold">
                <td className="py-3 px-3 text-slate-900">Total Verified Expenditure</td>
                <td className="py-3 px-3 text-slate-600">Stage: {project.currentStage} ({project.progressPercent}%)</td>
                <td className="py-3 px-3 text-right font-mono text-slate-900 tabular-nums">
                  {formatINR(summary.totalSpentAll)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Client Payment Receipts Audit */}
        <div>
          <h3 className="font-display text-sm font-bold text-slate-900 mb-3">
            2. Client Milestone Receipts Schedule
          </h3>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-2 px-3">Date</th>
                <th className="py-2 px-3">Milestone</th>
                <th className="py-2 px-3">Mode &amp; Reference</th>
                <th className="py-2 px-3 text-right">Amount Received</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {project.clientPayments.map((cp) => (
                <tr key={cp.id}>
                  <td className="py-2 px-3 font-mono">{cp.date}</td>
                  <td className="py-2 px-3 font-medium text-slate-900">{cp.milestone}</td>
                  <td className="py-2 px-3 font-mono text-slate-600">{cp.mode} · {cp.reference}</td>
                  <td className="py-2 px-3 text-right font-mono font-semibold text-emerald-700 tabular-nums">
                    {formatINR(cp.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
