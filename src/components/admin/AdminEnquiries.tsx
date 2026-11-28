import React, { useState } from 'react';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { useBuilders } from '../../store/BuildersContext';
import { EnquiryStatus } from '../../types/builders';
import { formatINR, formatNumberIN } from '../../utils/format';

export const AdminEnquiries: React.FC = () => {
  const { enquiries, workers, updateEnquiryStatus, convertEnquiryToProject } = useBuilders();
  const [filter, setFilter] = useState<'All' | EnquiryStatus>('All');
  const [selectedEngineerByEnq, setSelectedEngineerByEnq] = useState<Record<string, string>>({});

  const engineers = workers.filter((w) => w.role === 'Site Engineer');
  const filtered = enquiries.filter((e) => (filter === 'All' ? true : e.status === filter));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">Client Enquiries &amp; Quotation Queue</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Enquiries submitted on the public AP Builders website appear here immediately.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
          {(['All', 'New', 'Quoted', 'Site Visit', 'Converted'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((enq) => {
          const defaultEng = selectedEngineerByEnq[enq.id] || engineers[0]?.id || '';
          return (
            <div key={enq.id} className="bg-white rounded-xl border border-slate-200 p-6">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono">{enq.createdAt}</span>
                    <span aria-hidden="true">·</span>
                    <span>{enq.projectType}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{formatNumberIN(enq.builtUpSqFt)} sq.ft</span>
                    <span aria-hidden="true">·</span>
                    <span>{enq.floors} · {enq.finishTier}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-display text-lg font-bold text-slate-900">{enq.clientName}</h3>
                    <span
                      className={`text-xs font-semibold ${
                        enq.status === 'New'
                          ? 'text-amber-700'
                          : enq.status === 'Converted'
                          ? 'text-emerald-700'
                          : 'text-slate-600'
                      }`}
                    >
                      [{enq.status}]
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {enq.phone}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      {enq.email}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {enq.location}
                    </span>
                  </div>

                  <p className="text-sm text-slate-700 pt-1">{enq.notes}</p>
                </div>

                <div className="lg:w-80 shrink-0 bg-slate-50 rounded-lg border border-slate-200 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">Indicative Quote</span>
                    <span className="font-mono text-base font-bold text-slate-900 tabular-nums">
                      {formatINR(enq.estimatedQuote)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs text-slate-600 shrink-0">Status:</label>
                    <select
                      value={enq.status}
                      onChange={(e) => updateEnquiryStatus(enq.id, e.target.value as EnquiryStatus)}
                      className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                    >
                      <option value="New">New</option>
                      <option value="Quoted">Quoted</option>
                      <option value="Site Visit">Site Visit</option>
                      <option value="Converted">Converted</option>
                    </select>
                  </div>

                  {enq.status !== 'Converted' && engineers.length > 0 && (
                    <div className="pt-2 border-t border-slate-200 space-y-2">
                      <label className="block text-[11px] font-medium text-slate-600">
                        Allocate Engineer &amp; Convert to Building Project
                      </label>
                      <select
                        value={defaultEng}
                        onChange={(e) =>
                          setSelectedEngineerByEnq((prev) => ({ ...prev, [enq.id]: e.target.value }))
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                      >
                        {engineers.map((eng) => (
                          <option key={eng.id} value={eng.id}>
                            {eng.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => convertEnquiryToProject(enq.id, defaultEng)}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        <span>Convert to Active Building</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
            No enquiries match the selected filter.
          </div>
        )}
      </div>
    </div>
  );
};
