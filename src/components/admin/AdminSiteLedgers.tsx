import React, { useState } from 'react';
import { CheckCircle2, Coffee, Landmark, Package, Plus, Smartphone } from 'lucide-react';
import { useBuilders } from '../../store/BuildersContext';
import { GovtAuthority, MaterialCategory, PaymentMode } from '../../types/builders';
import { formatINR } from '../../utils/format';

interface AdminSiteLedgersProps {
  section: 'dailyLogs' | 'materials' | 'govt';
}

export const AdminSiteLedgers: React.FC<AdminSiteLedgersProps> = ({ section }) => {
  const {
    projects,
    workers,
    dailyLogs,
    materials,
    govtExpenses,
    settleMaterialCredit,
    addMaterialPurchase,
    addGovtExpense,
  } = useBuilders();

  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<'All' | PaymentMode>('All');

  // Add Material Form
  const [showMatForm, setShowMatForm] = useState(false);
  const [matProj, setMatProj] = useState(projects[0]?.id || '');
  const [matCategory, setMatCategory] = useState<MaterialCategory>('Cement & Concrete');
  const [matItem, setMatItem] = useState('');
  const [matQty, setMatQty] = useState('');
  const [matVendor, setMatVendor] = useState('');
  const [matLocation, setMatLocation] = useState('');
  const [matAmount, setMatAmount] = useState('');
  const [matMode, setMatMode] = useState<PaymentMode>('UPI');
  const [matRef, setMatRef] = useState('');

  // Add Govt Expense Form
  const [showGovtForm, setShowGovtForm] = useState(false);
  const [govProj, setGovProj] = useState(projects[0]?.id || '');
  const [govTitle, setGovTitle] = useState('');
  const [govAuth, setGovAuth] = useState<GovtAuthority>('CMDA / DTCP');
  const [govAmount, setGovAmount] = useState('');
  const [govMode, setGovMode] = useState<'Cash' | 'UPI' | 'DD / Challan'>('DD / Challan');
  const [govReceipt, setGovReceipt] = useState('');

  const filteredLogs = dailyLogs.filter((l) => (projectFilter === 'all' ? true : l.projectId === projectFilter));
  const filteredMaterials = materials.filter((m) => {
    const pOk = projectFilter === 'all' ? true : m.projectId === projectFilter;
    const mOk = paymentFilter === 'All' ? true : m.paymentMode === paymentFilter;
    return pOk && mOk;
  });
  const filteredGovt = govtExpenses.filter((g) => (projectFilter === 'all' ? true : g.projectId === projectFilter));

  const handleAddMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matItem.trim() || !matVendor.trim() || !Number(matAmount)) return;
    const proj = projects.find((p) => p.id === matProj);
    addMaterialPurchase({
      projectId: matProj,
      engineerId: proj?.assignedEngineerId || workers[0]?.id || 'wrk-eng-1',
      date: new Date().toISOString().slice(0, 10),
      category: matCategory,
      itemName: matItem.trim(),
      quantity: matQty.trim() || '1 Lot',
      vendorName: matVendor.trim(),
      vendorLocation: matLocation.trim() || 'Chennai',
      amount: Number(matAmount),
      paymentMode: matMode,
      creditSettled: matMode !== 'Credit',
      referenceNote: matRef.trim() || (matMode === 'Credit' ? 'Vendor credit invoice logged' : `${matMode} paid`),
    });
    setMatItem('');
    setMatQty('');
    setMatVendor('');
    setMatLocation('');
    setMatAmount('');
    setMatRef('');
    setShowMatForm(false);
  };

  const handleAddGovt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!govTitle.trim() || !Number(govAmount)) return;
    addGovtExpense({
      projectId: govProj,
      title: govTitle.trim(),
      authority: govAuth,
      date: new Date().toISOString().slice(0, 10),
      amount: Number(govAmount),
      paymentMode: govMode,
      receiptNumber: govReceipt.trim() || `GOV-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'Cleared',
    });
    setGovTitle('');
    setGovAmount('');
    setGovReceipt('');
    setShowGovtForm(false);
  };

  const ProjectFilterBar = (
    <select
      value={projectFilter}
      onChange={(e) => setProjectFilter(e.target.value)}
      className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
    >
      <option value="all">All Building Sites ({projects.length})</option>
      {projects.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
    </select>
  );

  if (section === 'dailyLogs') {
    const totalWages = filteredLogs.reduce((acc, l) => acc + l.totalWagesPaid, 0);
    const totalFood = filteredLogs.reduce((acc, l) => acc + l.foodTeaSnacksCost, 0);

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Day-to-Day Site Attendance, Wages &amp; Tea / Food Expenses
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Every log submitted by Site Engineers in the mobile app reflects here in real time.
            </p>
          </div>
          {ProjectFilterBar}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs text-slate-500">Logged Site Days</div>
            <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-1">{filteredLogs.length}</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs text-slate-500">Total Labour Wages Paid</div>
            <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-1">{formatINR(totalWages)}</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs text-slate-500">Food, Tea &amp; Snacks Spend</div>
            <div className="font-mono text-xl font-bold text-amber-700 tabular-nums mt-1">{formatINR(totalFood)}</div>
          </div>
        </div>

        <div className="space-y-4">
          {filteredLogs.map((log) => {
            const proj = projects.find((p) => p.id === log.projectId);
            const eng = workers.find((w) => w.id === log.engineerId);
            const presentWorkers = workers.filter((w) => log.workerIds.includes(w.id));

            return (
              <div key={log.id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-900">{log.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>Check-in {log.checkInTime}</span>
                      {log.syncedFromMobile && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                            <Smartphone className="w-3 h-3" />
                            Mobile Synced
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900 mt-1">
                      {proj?.name || 'Building Site'} — Supervised by {eng?.name || 'Engineer'}
                    </h3>
                  </div>

                  <div className="flex items-center gap-6 text-right">
                    <div>
                      <div className="text-[11px] text-slate-500">Wages ({log.wagePaymentMode})</div>
                      <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                        {formatINR(log.totalWagesPaid)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500">Tea / Snacks / Food</div>
                      <div className="font-mono text-sm font-bold text-amber-700 tabular-nums">
                        {formatINR(log.foodTeaSnacksCost)}
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-slate-700">{log.workDescription}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs">
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <div className="font-semibold text-slate-700 mb-1">
                      Workers Present ({log.workerCount}):
                    </div>
                    <div className="text-slate-600">
                      {presentWorkers.length > 0
                        ? presentWorkers.map((pw) => `${pw.name} (${pw.role})`).join(', ')
                        : `${log.workerCount} site workers`}
                    </div>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-start gap-2">
                    <Coffee className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-slate-700">Hospitality Breakdown:</div>
                      <div className="text-slate-600 mt-0.5">{log.foodTeaNotes}</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (section === 'materials') {
    const cashTotal = filteredMaterials.filter((m) => m.paymentMode === 'Cash').reduce((a, b) => a + b.amount, 0);
    const upiTotal = filteredMaterials.filter((m) => m.paymentMode === 'UPI').reduce((a, b) => a + b.amount, 0);
    const creditPending = filteredMaterials
      .filter((m) => m.paymentMode === 'Credit' && !m.creditSettled)
      .reduce((a, b) => a + b.amount, 0);

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Raw Materials, Vendors &amp; Payment Modes (Cash / UPI / Credit)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Track what materials were bought, vendor shop &amp; location, and settle pay-later vendor credits.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {ProjectFilterBar}
            <button
              type="button"
              onClick={() => setShowMatForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Material Bill</span>
            </button>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs text-slate-500">Cash Purchases</div>
            <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-1">{formatINR(cashTotal)}</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs text-slate-500">UPI / Online Purchases</div>
            <div className="font-mono text-xl font-bold text-emerald-700 tabular-nums mt-1">{formatINR(upiTotal)}</div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <div className="text-xs text-slate-500">Pending Vendor Credit (Pay Later)</div>
            <div className="font-mono text-xl font-bold text-amber-700 tabular-nums mt-1">{formatINR(creditPending)}</div>
          </div>
        </div>

        {showMatForm && (
          <form onSubmit={handleAddMaterial} className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="text-sm font-bold text-slate-900">Record Raw Material Purchase</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={matProj}
                onChange={(e) => setMatProj(e.target.value)}
                className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <select
                value={matCategory}
                onChange={(e) => setMatCategory(e.target.value as MaterialCategory)}
                className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="Cement & Concrete">Cement &amp; Concrete</option>
                <option value="Steel & Structural">Steel &amp; Structural</option>
                <option value="Sand & Bricks">Sand &amp; Bricks</option>
                <option value="Carpentry & Wood">Carpentry &amp; Wood</option>
                <option value="Electrical & Plumbing">Electrical &amp; Plumbing</option>
                <option value="Paint & Finishing">Paint &amp; Finishing</option>
                <option value="Interior Fixtures">Interior Fixtures</option>
                <option value="Planning & Drafting">Planning &amp; Drafting</option>
              </select>
              <input
                type="text"
                required
                placeholder="Material Name *"
                value={matItem}
                onChange={(e) => setMatItem(e.target.value)}
                className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="Quantity (e.g. 50 Bags)"
                value={matQty}
                onChange={(e) => setMatQty(e.target.value)}
                className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                required
                placeholder="Vendor / Shop Name *"
                value={matVendor}
                onChange={(e) => setMatVendor(e.target.value)}
                className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                placeholder="Vendor Location"
                value={matLocation}
                onChange={(e) => setMatLocation(e.target.value)}
                className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
              <input
                type="number"
                required
                placeholder="Bill Amount (₹) *"
                value={matAmount}
                onChange={(e) => setMatAmount(e.target.value)}
                className="px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <select
                value={matMode}
                onChange={(e) => setMatMode(e.target.value as PaymentMode)}
                className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="Cash">Cash Paid</option>
                <option value="UPI">UPI / Online Paid</option>
                <option value="Credit">Credit (Pay Later)</option>
              </select>
              <input
                type="text"
                placeholder="Bill # or UPI Ref"
                value={matRef}
                onChange={(e) => setMatRef(e.target.value)}
                className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowMatForm(false)}
                  className="px-3 py-2 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 text-slate-950 text-xs font-semibold rounded-lg hover:bg-amber-600 cursor-pointer"
                >
                  Save Purchase
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Payment Mode Filter */}
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(['All', 'Cash', 'UPI', 'Credit'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setPaymentFilter(m)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                paymentFilter === m ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {m === 'Credit' ? 'Credit (Pay Later)' : m}
            </button>
          ))}
        </div>

        {/* Materials Table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                <th className="py-3 px-4">Date &amp; Building</th>
                <th className="py-3 px-4">Material &amp; Quantity</th>
                <th className="py-3 px-4">Vendor &amp; Location</th>
                <th className="py-3 px-4">Payment Mode</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-right">Settlement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredMaterials.map((mat) => {
                const proj = projects.find((p) => p.id === mat.projectId);
                return (
                  <tr key={mat.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="font-mono text-slate-900">{mat.date}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{proj?.name}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{mat.itemName}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {mat.category} · {mat.quantity}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-800">{mat.vendorName}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{mat.vendorLocation}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div
                        className={`font-semibold ${
                          mat.paymentMode === 'Credit' && !mat.creditSettled
                            ? 'text-amber-700'
                            : mat.paymentMode === 'UPI'
                            ? 'text-emerald-700'
                            : 'text-slate-800'
                        }`}
                      >
                        {mat.paymentMode}
                        {mat.paymentMode === 'Credit' && (mat.creditSettled ? ' (Settled)' : ' (Pending)')}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono mt-0.5">{mat.referenceNote}</div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 tabular-nums">
                      {formatINR(mat.amount)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {mat.paymentMode === 'Credit' && !mat.creditSettled ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => settleMaterialCredit(mat.id, 'UPI')}
                            className="px-2.5 py-1 bg-slate-900 text-white text-[11px] font-medium rounded hover:bg-slate-800 cursor-pointer"
                          >
                            Pay UPI
                          </button>
                          <button
                            type="button"
                            onClick={() => settleMaterialCredit(mat.id, 'Cash')}
                            className="px-2.5 py-1 border border-slate-300 text-slate-700 text-[11px] font-medium rounded hover:bg-slate-100 cursor-pointer"
                          >
                            Pay Cash
                          </button>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Paid</span>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Govt Approvals & Planning
  const govtTotal = filteredGovt.reduce((a, b) => a + b.amount, 0);
  const planningTotal = projects
    .filter((p) => (projectFilter === 'all' ? true : p.id === projectFilter))
    .reduce((a, b) => a + b.planningAndDesignFee, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Government Approvals, Statutory Fees &amp; Architectural Planning
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track CMDA/DTCP permits, Corporation scrutiny, TNEB, Metro Water, Soil Testing &amp; plan drafting spend per building.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {ProjectFilterBar}
          <button
            type="button"
            onClick={() => setShowGovtForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Govt Fee</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <div className="text-xs text-slate-500">Govt Statutory Approvals Spend</div>
          <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-1">{formatINR(govtTotal)}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <div className="text-xs text-slate-500">Architectural Plan &amp; Structural Design</div>
          <div className="font-mono text-xl font-bold text-slate-900 tabular-nums mt-1">{formatINR(planningTotal)}</div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <div className="text-xs text-slate-500">Combined Plan + Govt Spend</div>
          <div className="font-mono text-xl font-bold text-amber-700 tabular-nums mt-1">
            {formatINR(govtTotal + planningTotal)}
          </div>
        </div>
      </div>

      {showGovtForm && (
        <form onSubmit={handleAddGovt} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
          <div className="text-sm font-bold text-slate-900">Log Government / Statutory Fee</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={govProj}
              onChange={(e) => setGovProj(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <select
              value={govAuth}
              onChange={(e) => setGovAuth(e.target.value as GovtAuthority)}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="CMDA / DTCP">CMDA / DTCP</option>
              <option value="Local Corporation">Local Corporation</option>
              <option value="TNEB / TANGEDCO">TNEB / TANGEDCO</option>
              <option value="Water & Sewage Board">Water &amp; Sewage Board</option>
              <option value="Structural & Soil Lab">Structural &amp; Soil Lab</option>
            </select>
            <input
              type="text"
              required
              placeholder="Approval / Fee Description *"
              value={govTitle}
              onChange={(e) => setGovTitle(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
            <input
              type="number"
              required
              placeholder="Amount (₹) *"
              value={govAmount}
              onChange={(e) => setGovAmount(e.target.value)}
              className="px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
            />
            <select
              value={govMode}
              onChange={(e) => setGovMode(e.target.value as typeof govMode)}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="DD / Challan">DD / Challan</option>
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
            </select>
            <input
              type="text"
              placeholder="Challan / Receipt #"
              value={govReceipt}
              onChange={(e) => setGovReceipt(e.target.value)}
              className="px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowGovtForm(false)}
                className="px-3 py-2 text-xs text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-amber-500 text-slate-950 text-xs font-semibold rounded-lg cursor-pointer"
              >
                Save Receipt
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[780px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
              <th className="py-3 px-4">Date &amp; Building</th>
              <th className="py-3 px-4">Approval / Statutory Item</th>
              <th className="py-3 px-4">Authority</th>
              <th className="py-3 px-4">Challan / Receipt #</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filteredGovt.map((gov) => {
              const proj = projects.find((p) => p.id === gov.projectId);
              return (
                <tr key={gov.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <div className="font-mono text-slate-900">{gov.date}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{proj?.name}</div>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900">{gov.title}</td>
                  <td className="py-3 px-4 text-slate-700">{gov.authority}</td>
                  <td className="py-3 px-4 font-mono text-slate-600">
                    {gov.receiptNumber} · {gov.paymentMode}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`font-semibold ${gov.status === 'Cleared' ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {gov.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 tabular-nums">
                    {formatINR(gov.amount)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
