import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Coffee,
  HardHat,
  History,
  MapPin,
  PackagePlus,
  Users,
} from 'lucide-react';
import { useBuilders } from '../store/BuildersContext';
import { MaterialCategory, PaymentMode, TaskStatus } from '../types/builders';
import { formatINR } from '../utils/format';
import { MobilePhoneFrame } from './DeviceFrame';

type FieldTab = 'tasks' | 'dailyLog' | 'materials' | 'history';

export const EngineerMobileApp: React.FC = () => {
  const {
    workers,
    projects,
    tasks,
    dailyLogs,
    materials,
    updateTaskStatus,
    addDailySiteLog,
    addMaterialPurchase,
    setPortal,
  } = useBuilders();

  const engineers = workers.filter((w) => w.role === 'Site Engineer');
  const [activeEngineerId, setActiveEngineerId] = useState<string>(engineers[0]?.id || '');
  const [activeTab, setActiveTab] = useState<FieldTab>('tasks');

  const activeEngineer = engineers.find((e) => e.id === activeEngineerId) || engineers[0];
  const assignedProjects = projects.filter((p) => p.assignedEngineerId === activeEngineer?.id);
  const myTasks = tasks.filter((t) => t.engineerId === activeEngineer?.id);
  const myWorkers = workers.filter(
    (w) =>
      w.role !== 'Site Engineer' &&
      (w.assignedEngineerId === activeEngineer?.id || assignedProjects.some((p) => p.id === w.assignedProjectId))
  );

  // Daily Site Log State
  const [logProjectId, setLogProjectId] = useState<string>(assignedProjects[0]?.id || projects[0]?.id || '');
  const [selectedWorkerIds, setSelectedWorkerIds] = useState<string[]>(() => myWorkers.slice(0, 3).map((w) => w.id));
  const [workDesc, setWorkDesc] = useState('');
  const [wageMode, setWageMode] = useState<'Cash' | 'UPI'>('Cash');
  const [customWageOverride, setCustomWageOverride] = useState<string>('');
  const [foodTeaCost, setFoodTeaCost] = useState('350');
  const [foodTeaNotes, setFoodTeaNotes] = useState('Morning tea, snacks & afternoon lunch for site crew');

  // Material Purchase State
  const [matProjectId, setMatProjectId] = useState<string>(assignedProjects[0]?.id || projects[0]?.id || '');
  const [matCategory, setMatCategory] = useState<MaterialCategory>('Cement & Concrete');
  const [matItem, setMatItem] = useState('');
  const [matQty, setMatQty] = useState('');
  const [matVendor, setMatVendor] = useState('');
  const [matLocation, setMatLocation] = useState('');
  const [matAmount, setMatAmount] = useState('');
  const [matMode, setMatMode] = useState<PaymentMode>('Cash');
  const [matRef, setMatRef] = useState('');

  const effectiveLogProjectId = assignedProjects.some((p) => p.id === logProjectId)
    ? logProjectId
    : assignedProjects[0]?.id || projects[0]?.id || '';

  const effectiveMatProjectId = assignedProjects.some((p) => p.id === matProjectId)
    ? matProjectId
    : assignedProjects[0]?.id || projects[0]?.id || '';

  const calculatedWages = useMemo(() => {
    return workers
      .filter((w) => selectedWorkerIds.includes(w.id))
      .reduce((acc, w) => acc + w.dailyWage, 0);
  }, [workers, selectedWorkerIds]);

  const toggleWorkerAttendance = (workerId: string) => {
    setSelectedWorkerIds((prev) =>
      prev.includes(workerId) ? prev.filter((id) => id !== workerId) : [...prev, workerId]
    );
  };

  const handleEngineerSwitch = (newEngId: string) => {
    setActiveEngineerId(newEngId);
    const engProjs = projects.filter((p) => p.assignedEngineerId === newEngId);
    const engCrew = workers.filter(
      (w) =>
        w.role !== 'Site Engineer' &&
        (w.assignedEngineerId === newEngId || engProjs.some((p) => p.id === w.assignedProjectId))
    );
    setSelectedWorkerIds(engCrew.map((w) => w.id));
  };

  const handleSubmitDailyLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEngineer || !effectiveLogProjectId || !workDesc.trim()) return;
    const nowTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    addDailySiteLog({
      projectId: effectiveLogProjectId,
      engineerId: activeEngineer.id,
      date: new Date().toISOString().slice(0, 10),
      checkInTime: nowTime,
      workDescription: workDesc.trim(),
      workerIds: selectedWorkerIds,
      workerCount: selectedWorkerIds.length,
      totalWagesPaid: customWageOverride ? Number(customWageOverride) : calculatedWages,
      wagePaymentMode: wageMode,
      foodTeaSnacksCost: Number(foodTeaCost) || 0,
      foodTeaNotes: foodTeaNotes.trim() || 'Tea & site refreshments',
      syncedFromMobile: true,
    });
    setWorkDesc('');
    setCustomWageOverride('');
    setActiveTab('history');
  };

  const handleSubmitMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEngineer || !effectiveMatProjectId || !matItem.trim() || !matVendor.trim() || !Number(matAmount)) return;
    addMaterialPurchase({
      projectId: effectiveMatProjectId,
      engineerId: activeEngineer.id,
      date: new Date().toISOString().slice(0, 10),
      category: matCategory,
      itemName: matItem.trim(),
      quantity: matQty.trim() || '1 Lot',
      vendorName: matVendor.trim(),
      vendorLocation: matLocation.trim() || 'Local Supplier',
      amount: Number(matAmount),
      paymentMode: matMode,
      creditSettled: matMode !== 'Credit',
      referenceNote: matRef.trim() || (matMode === 'Credit' ? 'Credit bill from site' : `${matMode} paid on site`),
    });
    setMatItem('');
    setMatQty('');
    setMatVendor('');
    setMatLocation('');
    setMatAmount('');
    setMatRef('');
    setActiveTab('history');
  };

  const myRecentLogs = dailyLogs.filter((l) => l.engineerId === activeEngineer?.id);
  const myRecentMaterials = materials.filter((m) => m.engineerId === activeEngineer?.id);

  const phoneHeader = (
    <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between gap-2">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
          <HardHat className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="font-display text-xs font-bold truncate">AP Field App</div>
          <div className="text-[10px] text-slate-400 truncate">Site Engineer Companion</div>
        </div>
      </div>

      <select
        value={activeEngineer?.id || ''}
        onChange={(e) => handleEngineerSwitch(e.target.value)}
        className="px-2 py-1.5 text-[11px] font-semibold bg-slate-800 text-white border border-slate-700 rounded-lg max-w-[150px] truncate"
      >
        {engineers.map((eng) => (
          <option key={eng.id} value={eng.id}>
            {eng.name}
          </option>
        ))}
      </select>
    </div>
  );

  const phoneBottomNav = (
    <div className="grid grid-cols-4 h-16 items-center">
      {[
        { id: 'tasks', label: 'My Tasks', icon: ClipboardCheck },
        { id: 'dailyLog', label: 'Daily Log', icon: Coffee },
        { id: 'materials', label: 'Materials', icon: PackagePlus },
        { id: 'history', label: 'Synced', icon: History },
      ].map((tab) => {
        const Icon = tab.icon;
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as FieldTab)}
            className={`flex flex-col items-center justify-center min-h-[48px] cursor-pointer ${
              active ? 'text-amber-700 font-semibold' : 'text-slate-500'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] tracking-tight mt-0.5">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="studio-grid-bg min-h-screen py-6 px-3 sm:px-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left / Center: Realistic Mobile Phone Frame for Site Engineer */}
        <div className="lg:col-span-5">
          <MobilePhoneFrame appName="AP Field App" headerSlot={phoneHeader} bottomNav={phoneBottomNav}>
            <div className="p-3.5 space-y-3.5">
              {/* TAB 1: ASSIGNED SITE & TASKS */}
              {activeTab === 'tasks' && (
                <>
                  <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">
                        Allocated Sites ({assignedProjects.length})
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-amber-700">
                        {myWorkers.length} Crew
                      </span>
                    </div>
                    {assignedProjects.map((p) => (
                      <div key={p.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="font-display text-xs font-bold text-slate-900">{p.name}</div>
                        <div className="flex items-center gap-1 text-[11px] text-slate-600 mt-0.5">
                          <MapPin className="w-3 h-3 text-amber-600 shrink-0" />
                          <span>{p.location}</span>
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-[11px]">
                          <span className="text-slate-500">{p.currentStage}</span>
                          <span className="font-mono font-bold text-slate-900">{p.progressPercent}%</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">
                        Assigned Tasks ({myTasks.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('dailyLog')}
                        className="px-2.5 py-1.5 bg-amber-500 text-slate-950 text-[11px] font-semibold rounded-lg cursor-pointer"
                      >
                        + Daily Log
                      </button>
                    </div>

                    {myTasks.map((t) => {
                      const proj = projects.find((p) => p.id === t.projectId);
                      return (
                        <div key={t.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                          <div className="flex justify-between text-[11px] text-slate-500">
                            <span>{proj?.name.split(' ')[0]} · {t.tradeFocus}</span>
                            <span className="font-mono">Due {t.dueDate}</span>
                          </div>
                          <div className="text-xs font-bold text-slate-900">{t.title}</div>
                          <div className="text-[11px] text-slate-600">{t.notes}</div>
                          <div className="grid grid-cols-3 gap-1.5 pt-1">
                            {(['Assigned', 'In Progress', 'Completed'] as TaskStatus[]).map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => updateTaskStatus(t.id, st)}
                                className={`py-2 px-1 rounded-lg text-[11px] font-semibold min-h-[38px] transition-colors cursor-pointer ${
                                  t.status === st
                                    ? st === 'Completed'
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-900 text-white'
                                    : 'bg-white border border-slate-300 text-slate-700'
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* TAB 2: DAILY ATTENDANCE, WAGES & TEA/FOOD */}
              {activeTab === 'dailyLog' && (
                <form onSubmit={handleSubmitDailyLog} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3.5">
                  <div>
                    <div className="font-display text-sm font-bold text-slate-900">
                      Daily Attendance &amp; Site Spend
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Syncs worker count, wages &amp; tea/food directly to Admin
                    </div>
                  </div>

                  <select
                    value={effectiveLogProjectId}
                    onChange={(e) => setLogProjectId(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-medium border border-slate-300 rounded-xl bg-white min-h-[42px]"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>

                  <div>
                    <div className="flex justify-between text-[11px] font-semibold text-slate-700 mb-1.5">
                      <span>Workers Present ({selectedWorkerIds.length})</span>
                      <span className="font-mono text-slate-900">{formatINR(calculatedWages)}</span>
                    </div>
                    <div className="space-y-1.5 max-h-44 overflow-y-auto device-scroll pr-1">
                      {workers
                        .filter((w) => w.role !== 'Site Engineer')
                        .map((w) => {
                          const checked = selectedWorkerIds.includes(w.id);
                          return (
                            <button
                              key={w.id}
                              type="button"
                              onClick={() => toggleWorkerAttendance(w.id)}
                              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-left min-h-[42px] cursor-pointer ${
                                checked
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-slate-50 text-slate-800 border-slate-200'
                              }`}
                            >
                              <span className="text-xs font-medium">
                                {w.name} <span className="opacity-70">({w.role})</span>
                              </span>
                              <span className="font-mono text-[11px]">{formatINR(w.dailyWage)}</span>
                            </button>
                          );
                        })}
                    </div>
                  </div>

                  <textarea
                    rows={2}
                    required
                    value={workDesc}
                    onChange={(e) => setWorkDesc(e.target.value)}
                    placeholder="Work done today (e.g. Pillar curing, electrical conduit)..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      value={customWageOverride}
                      onChange={(e) => setCustomWageOverride(e.target.value)}
                      placeholder={`Wages ₹${calculatedWages}`}
                      className="px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl min-h-[40px]"
                    />
                    <div className="grid grid-cols-2 gap-1">
                      {(['Cash', 'UPI'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setWageMode(m)}
                          className={`text-xs font-semibold rounded-xl border min-h-[40px] cursor-pointer ${
                            wageMode === m ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-300'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                    <input
                      type="number"
                      value={foodTeaCost}
                      onChange={(e) => setFoodTeaCost(e.target.value)}
                      placeholder="Tea/Food ₹"
                      className="px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl min-h-[40px]"
                    />
                    <input
                      type="text"
                      value={foodTeaNotes}
                      onChange={(e) => setFoodTeaNotes(e.target.value)}
                      placeholder="Tea/snacks note"
                      className="px-3 py-2 text-xs border border-slate-300 rounded-xl min-h-[40px]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full h-11 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs cursor-pointer"
                  >
                    Sync Daily Log to Admin
                  </button>
                </form>
              )}

              {/* TAB 3: MATERIAL BILLS (CASH / UPI / CREDIT) */}
              {activeTab === 'materials' && (
                <form onSubmit={handleSubmitMaterial} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                  <div>
                    <div className="font-display text-sm font-bold text-slate-900">
                      Log Raw Material Purchase
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Record vendor, location &amp; Cash / UPI / Credit
                    </div>
                  </div>

                  <select
                    value={effectiveMatProjectId}
                    onChange={(e) => setMatProjectId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white min-h-[40px]"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={matCategory}
                    onChange={(e) => setMatCategory(e.target.value as MaterialCategory)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white min-h-[40px]"
                  >
                    <option value="Cement & Concrete">Cement &amp; Concrete</option>
                    <option value="Steel & Structural">Steel &amp; Structural</option>
                    <option value="Sand & Bricks">Sand &amp; Bricks</option>
                    <option value="Carpentry & Wood">Carpentry &amp; Wood</option>
                    <option value="Electrical & Plumbing">Electrical &amp; Plumbing</option>
                    <option value="Paint & Finishing">Paint &amp; Finishing</option>
                    <option value="Interior Fixtures">Interior Fixtures</option>
                  </select>

                  <input
                    type="text"
                    required
                    value={matItem}
                    onChange={(e) => setMatItem(e.target.value)}
                    placeholder="Material Item Bought *"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl min-h-[40px]"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={matQty}
                      onChange={(e) => setMatQty(e.target.value)}
                      placeholder="Qty (e.g. 40 Bags)"
                      className="px-3 py-2 text-xs border border-slate-300 rounded-xl min-h-[40px]"
                    />
                    <input
                      type="number"
                      required
                      value={matAmount}
                      onChange={(e) => setMatAmount(e.target.value)}
                      placeholder="Amount ₹ *"
                      className="px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl min-h-[40px]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={matVendor}
                      onChange={(e) => setMatVendor(e.target.value)}
                      placeholder="Vendor Shop *"
                      className="px-3 py-2 text-xs border border-slate-300 rounded-xl min-h-[40px]"
                    />
                    <input
                      type="text"
                      value={matLocation}
                      onChange={(e) => setMatLocation(e.target.value)}
                      placeholder="Location"
                      className="px-3 py-2 text-xs border border-slate-300 rounded-xl min-h-[40px]"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {(['Cash', 'UPI', 'Credit'] as PaymentMode[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMatMode(m)}
                        className={`py-2.5 px-1 rounded-xl text-[11px] font-semibold border min-h-[42px] cursor-pointer ${
                          matMode === m
                            ? m === 'Credit'
                              ? 'bg-amber-500 text-slate-950 border-amber-500'
                              : 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        {m === 'Credit' ? 'Credit Due' : m}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={matRef}
                    onChange={(e) => setMatRef(e.target.value)}
                    placeholder="Bill # / UPI Reference"
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl min-h-[40px]"
                  />

                  <button
                    type="submit"
                    className="w-full h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs cursor-pointer"
                  >
                    Sync Material Bill to Admin
                  </button>
                </form>
              )}

              {/* TAB 4: SYNCED FEED */}
              {activeTab === 'history' && (
                <div className="space-y-3">
                  <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-2.5">
                    <div className="text-xs font-bold text-slate-900">
                      Synced Site Logs ({myRecentLogs.length})
                    </div>
                    {myRecentLogs.map((log) => (
                      <div key={log.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                        <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                          <span>{log.date} · {log.checkInTime}</span>
                          <span className="text-emerald-700 font-sans font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Synced
                          </span>
                        </div>
                        <div className="text-slate-800 font-medium">{log.workDescription}</div>
                        <div className="font-mono text-[11px] text-slate-600">
                          Wages {formatINR(log.totalWagesPaid)} · Tea {formatINR(log.foodTeaSnacksCost)}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-2.5">
                    <div className="text-xs font-bold text-slate-900">
                      Synced Material Bills ({myRecentMaterials.length})
                    </div>
                    {myRecentMaterials.map((m) => (
                      <div key={m.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex justify-between gap-2 text-xs">
                        <div>
                          <div className="font-semibold text-slate-900">{m.itemName}</div>
                          <div className="text-[11px] text-slate-500">{m.vendorName}</div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-mono font-bold text-slate-900">{formatINR(m.amount)}</div>
                          <div className="text-[11px] text-amber-700 font-medium">{m.paymentMode}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </MobilePhoneFrame>
        </div>

        {/* Right Side on Desktop: Live Admin Sync Monitor */}
        <div className="lg:col-span-7 space-y-5 lg:pt-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <div className="text-xs font-semibold text-amber-700">Live Field-to-Admin Sync</div>
                <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                  Site Engineer Mobile App ({activeEngineer?.name})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPortal('admin')}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <span>Open Builders Admin</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Use the phone screen on the left to check in workers, record today&apos;s wages and tea/snacks expenses, or
              log a raw material purchase via <strong>Cash, UPI, or Credit</strong>. All entries update Builders Admin
              instantly.
            </p>

            {/* Workers Supervised */}
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 mb-2.5">
                <Users className="w-4 h-4 text-slate-600" />
                <span>Trade Crew Under {activeEngineer?.name} ({myWorkers.length})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {myWorkers.map((w) => (
                  <div key={w.id} className="bg-white px-3 py-2 rounded-lg border border-slate-200 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-slate-900">{w.name}</div>
                      <div className="text-[11px] text-slate-500">{w.role}</div>
                    </div>
                    <span className="font-mono text-slate-700 tabular-nums">{formatINR(w.dailyWage)}/d</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Admin Mirror */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-slate-700">
                Latest Entries Reflected in Admin Ledger
              </div>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white px-4">
                {myRecentLogs.slice(0, 3).map((l) => {
                  const p = projects.find((pr) => pr.id === l.projectId);
                  return (
                    <div key={l.id} className="py-3 flex items-start justify-between gap-4 text-xs">
                      <div>
                        <div className="font-semibold text-slate-900">{p?.name} · {l.date}</div>
                        <div className="text-slate-600 mt-0.5">{l.workDescription}</div>
                      </div>
                      <div className="text-right font-mono shrink-0 tabular-nums">
                        <div className="font-bold text-slate-900">{formatINR(l.totalWagesPaid + l.foodTeaSnacksCost)}</div>
                        <div className="text-[11px] text-slate-500">{l.workerCount} crew</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
