import React, { useState } from 'react';
import { CheckCircle2, Clock, MapPin, Plus, Users } from 'lucide-react';
import { useBuilders } from '../../store/BuildersContext';
import { TaskStatus } from '../../types/builders';

export const AdminEngineersTasks: React.FC = () => {
  const { workers, projects, tasks, addEngineerTask, updateTaskStatus } = useBuilders();

  const engineers = workers.filter((w) => w.role === 'Site Engineer');

  const [showTaskForm, setShowTaskForm] = useState(false);
  const [engineerId, setEngineerId] = useState(engineers[0]?.id || '');
  const [projectId, setProjectId] = useState(projects[0]?.id || '');
  const [title, setTitle] = useState('');
  const [tradeFocus, setTradeFocus] = useState('Civil & Structural');
  const [dueDate, setDueDate] = useState('2026-11-30');
  const [priority, setPriority] = useState<'High' | 'Normal'>('High');
  const [notes, setNotes] = useState('');

  const handleAssignTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !engineerId || !projectId) return;
    addEngineerTask({
      engineerId,
      projectId,
      title: title.trim(),
      tradeFocus,
      dueDate,
      priority,
      status: 'Assigned',
      notes: notes.trim() || 'Follow site checklist and update attendance + material bills.',
    });
    setTitle('');
    setNotes('');
    setShowTaskForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Site Engineers, Assigned Teams &amp; Work Allocation
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Inspect what building each engineer oversees, who works under them, and assign tasks directly to their mobile app.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowTaskForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Assign Task to Engineer</span>
        </button>
      </div>

      {showTaskForm && (
        <form onSubmit={handleAssignTask} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Assign New Field Task (Syncs to Engineer Mobile App)
            </h3>
            <button
              type="button"
              onClick={() => setShowTaskForm(false)}
              className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Site Engineer *</label>
              <select
                value={engineerId}
                onChange={(e) => setEngineerId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                {engineers.map((eng) => (
                  <option key={eng.id} value={eng.id}>
                    {eng.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Building Site *</label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.location})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Trade Focus</label>
              <select
                value={tradeFocus}
                onChange={(e) => setTradeFocus(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="Civil & Structural">Civil &amp; Structural</option>
                <option value="Carpentry & Interiors">Carpentry &amp; Interiors</option>
                <option value="Electrical">Electrical</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Painting & Handover">Painting &amp; Handover</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">Task Instruction *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Inspect terrace waterproofing flood test and release mason payment"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as 'High' | 'Normal')}
                  className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="High">High</option>
                  <option value="Normal">Normal</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Field Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Checklist instructions for engineer..."
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-semibold rounded-lg cursor-pointer"
            >
              Send Task to Engineer App
            </button>
          </div>
        </form>
      )}

      {/* Engineer Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {engineers.map((eng) => {
          const engProjects = projects.filter((p) => p.assignedEngineerId === eng.id);
          const teamUnderEng = workers.filter(
            (w) => w.role !== 'Site Engineer' && (w.assignedEngineerId === eng.id || engProjects.some((p) => p.id === w.assignedProjectId))
          );
          const engTasks = tasks.filter((t) => t.engineerId === eng.id);

          return (
            <div key={eng.id} className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="pb-3 border-b border-slate-100">
                  <div className="text-xs font-medium text-amber-700">Site Engineer</div>
                  <h3 className="font-display text-base font-bold text-slate-900 mt-0.5">{eng.name}</h3>
                  <div className="text-xs font-mono text-slate-500 mt-0.5">{eng.phone}</div>
                </div>

                {/* Active Sites */}
                <div>
                  <div className="text-[11px] font-semibold text-slate-500 mb-1.5">Assigned Buildings &amp; Locations</div>
                  <div className="space-y-1.5">
                    {engProjects.map((p) => (
                      <div key={p.id} className="text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                        <div className="font-semibold text-slate-900">{p.name}</div>
                        <div className="flex items-center gap-1 text-slate-500 mt-0.5">
                          <MapPin className="w-3 h-3" />
                          <span>{p.location} · {p.currentStage}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Team working under engineer */}
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 mb-1.5">
                    <Users className="w-3.5 h-3.5" />
                    <span>Workers Reporting to {eng.name.split(' ')[1] || eng.name} ({teamUnderEng.length})</span>
                  </div>
                  <div className="space-y-1">
                    {teamUnderEng.map((member) => (
                      <div key={member.id} className="flex items-center justify-between text-xs py-1 border-b border-slate-100 last:border-none">
                        <span className="font-medium text-slate-800">{member.name}</span>
                        <span className="text-slate-500">{member.role}</span>
                      </div>
                    ))}
                    {teamUnderEng.length === 0 && (
                      <div className="text-xs text-slate-400">No trade crew assigned yet.</div>
                    )}
                  </div>
                </div>

                {/* Assigned Tasks */}
                <div>
                  <div className="text-[11px] font-semibold text-slate-500 mb-2">Assigned Work Queue ({engTasks.length})</div>
                  <div className="space-y-2">
                    {engTasks.map((t) => {
                      const taskProj = projects.find((p) => p.id === t.projectId);
                      return (
                        <div key={t.id} className="p-3 rounded-lg border border-slate-200 bg-white text-xs space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] text-slate-500">
                              {taskProj?.name.split(' ')[0]} · Due {t.dueDate}
                            </span>
                            <span
                              className={`font-semibold ${
                                t.status === 'Completed'
                                  ? 'text-emerald-700'
                                  : t.status === 'In Progress'
                                  ? 'text-amber-700'
                                  : 'text-slate-600'
                              }`}
                            >
                              {t.status}
                            </span>
                          </div>
                          <div className="font-medium text-slate-900">{t.title}</div>
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[11px] text-slate-500">{t.tradeFocus}</span>
                            <select
                              value={t.status}
                              onChange={(e) => updateTaskStatus(t.id, e.target.value as TaskStatus)}
                              className="px-2 py-1 text-[11px] border border-slate-200 rounded bg-slate-50"
                            >
                              <option value="Assigned">Assigned</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Completed">Completed</option>
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
