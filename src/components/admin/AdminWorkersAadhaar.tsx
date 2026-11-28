import React, { useState } from 'react';
import { Eye, EyeOff, Plus, Search, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useBuilders } from '../../store/BuildersContext';
import { WorkerRole } from '../../types/builders';
import { formatAadhaarFull, formatINR, maskAadhaar } from '../../utils/format';

const WORKER_ROLES: WorkerRole[] = [
  'Site Engineer',
  'Mason',
  'Carpenter',
  'Electrician',
  'Plumber',
  'Painter',
  'Interior Specialist',
  'Helper',
];

export const AdminWorkersAadhaar: React.FC = () => {
  const { workers, projects, addWorker, toggleAadhaarVerification, assignWorkerToProject } = useBuilders();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | WorkerRole>('All');
  const [revealedAadhaarIds, setRevealedAadhaarIds] = useState<Record<string, boolean>>({});
  const [showRegisterForm, setShowRegisterForm] = useState(false);

  // Registration Form State
  const [name, setName] = useState('');
  const [role, setRole] = useState<WorkerRole>('Mason');
  const [phone, setPhone] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [aadhaarVerified, setAadhaarVerified] = useState(true);
  const [dailyWage, setDailyWage] = useState('1000');
  const [assignedProjectId, setAssignedProjectId] = useState(projects[0]?.id || '');
  const [assignedEngineerId, setAssignedEngineerId] = useState(
    workers.find((w) => w.role === 'Site Engineer')?.id || ''
  );
  const [formError, setFormError] = useState<string | null>(null);

  const engineers = workers.filter((w) => w.role === 'Site Engineer');

  const filteredWorkers = workers.filter((w) => {
    const matchesRole = roleFilter === 'All' ? true : w.role === roleFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      w.name.toLowerCase().includes(q) ||
      w.role.toLowerCase().includes(q) ||
      w.phone.includes(q) ||
      w.aadhaarNumber.includes(q);
    return matchesRole && matchesSearch;
  });

  const verifiedCount = workers.filter((w) => w.aadhaarVerified).length;

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const digitsOnly = aadhaarNumber.replace(/\D/g, '');
    if (digitsOnly.length !== 12) {
      setFormError('Aadhaar number must be exactly 12 digits.');
      return;
    }
    if (!name.trim() || phone.trim().length < 8) {
      setFormError('Enter worker full name and valid mobile number.');
      return;
    }

    addWorker({
      name: name.trim(),
      role,
      phone: phone.trim(),
      aadhaarNumber: digitsOnly,
      aadhaarVerified,
      dailyWage: Number(dailyWage) || 900,
      assignedProjectId,
      assignedEngineerId: role === 'Site Engineer' ? undefined : assignedEngineerId,
    });

    setName('');
    setPhone('');
    setAadhaarNumber('');
    setShowRegisterForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Workforce Registry &amp; Aadhaar Verification
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {verifiedCount} of {workers.length} engineers, masons, carpenters, electricians, painters &amp; helpers verified.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowRegisterForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Register Worker / Engineer</span>
        </button>
      </div>

      {/* Registration Form */}
      {showRegisterForm && (
        <form onSubmit={handleRegister} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-display text-sm font-bold text-slate-900">
              New Personnel Registration with Mandatory Aadhaar Verification
            </h3>
            <button
              type="button"
              onClick={() => setShowRegisterForm(false)}
              className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
          </div>

          {formError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Full Name (as per Aadhaar) *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Velmurugan K"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Trade / Role *</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as WorkerRole)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                {WORKER_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Mobile Number *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98400 00000"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">12-Digit Aadhaar Number *</label>
              <input
                type="text"
                required
                maxLength={14}
                value={aadhaarNumber}
                onChange={(e) => setAadhaarNumber(e.target.value)}
                placeholder="4829 1048 3921"
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Daily Wage / Rate (₹)</label>
              <input
                type="number"
                required
                value={dailyWage}
                onChange={(e) => setDailyWage(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Assign to Building Site</label>
              <select
                value={assignedProjectId}
                onChange={(e) => setAssignedProjectId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            {role !== 'Site Engineer' && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Reporting Engineer</label>
                <select
                  value={assignedEngineerId}
                  onChange={(e) => setAssignedEngineerId(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  {engineers.map((eng) => (
                    <option key={eng.id} value={eng.id}>
                      {eng.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <label className="flex items-center gap-2 text-xs font-medium text-slate-800 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={aadhaarVerified}
                onChange={(e) => setAadhaarVerified(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>Original Aadhaar Verified &amp; KYC Filed</span>
            </label>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-semibold rounded-lg cursor-pointer"
            >
              Complete Worker Registration
            </button>
          </div>
        </form>
      )}

      {/* Search & Trade Filter */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by worker name, trade, phone, or Aadhaar..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as 'All' | WorkerRole)}
          className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
        >
          <option value="All">All Trades ({workers.length})</option>
          {WORKER_ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {/* Workforce Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
              <th className="py-3 px-4">Personnel Name &amp; Phone</th>
              <th className="py-3 px-4">Trade / Role</th>
              <th className="py-3 px-4">Aadhaar ID</th>
              <th className="py-3 px-4">KYC Status</th>
              <th className="py-3 px-4">Assigned Site</th>
              <th className="py-3 px-4 text-right">Daily Wage</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filteredWorkers.map((w) => {
              const isRevealed = !!revealedAadhaarIds[w.id];
              const reportingEng = engineers.find((e) => e.id === w.assignedEngineerId);
              return (
                <tr key={w.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900">{w.name}</div>
                    <div className="text-slate-500 font-mono text-[11px] mt-0.5">{w.phone}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-800">{w.role}</div>
                    {reportingEng && (
                      <div className="text-[11px] text-slate-500 mt-0.5">Under {reportingEng.name}</div>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-slate-700">
                    <div className="flex items-center gap-2">
                      <span>{isRevealed ? formatAadhaarFull(w.aadhaarNumber) : maskAadhaar(w.aadhaarNumber)}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedAadhaarIds((prev) => ({ ...prev, [w.id]: !prev[w.id] }))
                        }
                        className="text-slate-400 hover:text-slate-800 cursor-pointer"
                        title={isRevealed ? 'Mask Aadhaar' : 'Reveal Aadhaar'}
                      >
                        {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {w.aadhaarVerified ? (
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Verified</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>Pending KYC</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={w.assignedProjectId}
                      onChange={(e) => assignWorkerToProject(w.id, e.target.value)}
                      className="px-2 py-1 text-xs border border-slate-200 rounded bg-white max-w-[190px] truncate"
                    >
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                    {formatINR(w.dailyWage)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleAadhaarVerification(w.id)}
                      className="px-2.5 py-1 text-[11px] font-medium border border-slate-200 rounded hover:bg-slate-100 text-slate-700 cursor-pointer whitespace-nowrap"
                    >
                      {w.aadhaarVerified ? 'Revoke KYC' : 'Verify Aadhaar'}
                    </button>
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
