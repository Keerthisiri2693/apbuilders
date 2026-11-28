import React, { useState } from 'react';
import { Battery, Lock, Maximize2, Minimize2, Signal, Wifi } from 'lucide-react';

interface WebAppFrameProps {
  title: string;
  url: string;
  children: React.ReactNode;
}

export const WebAppFrame: React.FC<WebAppFrameProps> = ({ title, url, children }) => {
  const [expanded, setExpanded] = useState(false);

  if (expanded) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <div className="no-print bg-slate-800 text-slate-200 px-4 py-1.5 flex items-center justify-between text-xs border-b border-slate-700">
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <Lock className="w-3 h-3 text-emerald-400" />
            <span>{url}</span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-400">{title}</span>
          </div>
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-white text-[11px] font-medium cursor-pointer"
          >
            <Minimize2 className="w-3 h-3" />
            <span>Show Browser Frame</span>
          </button>
        </div>
        <div className="flex-1">{children}</div>
      </div>
    );
  }

  return (
    <div className="studio-grid-bg min-h-screen py-4 sm:py-7 px-2 sm:px-6 lg:px-10">
      <div className="max-w-[1380px] mx-auto rounded-2xl border border-slate-300/90 bg-white shadow-[0_24px_60px_-15px_rgba(15,23,42,0.18)] overflow-hidden flex flex-col">
        {/* Realistic Desktop Web Application Window Chrome */}
        <div className="no-print bg-slate-900 text-slate-300 px-4 py-2.5 flex items-center justify-between gap-4 border-b border-slate-800">
          <div className="flex items-center gap-2 shrink-0">
            <span className="w-3 h-3 rounded-full bg-rose-500/90 inline-block" />
            <span className="w-3 h-3 rounded-full bg-amber-400/90 inline-block" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/90 inline-block" />
            <span className="ml-2 text-xs font-medium text-slate-400 hidden sm:inline">{title}</span>
          </div>

          <div className="flex-1 max-w-md mx-auto bg-slate-800/90 border border-slate-700 rounded-lg px-3 py-1 flex items-center justify-center gap-2 text-[11px] font-mono text-slate-200 truncate">
            <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
            <span className="truncate">{url}</span>
          </div>

          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium transition-colors shrink-0 cursor-pointer"
            title="Expand full screen"
          >
            <Maximize2 className="w-3 h-3" />
            <span className="hidden sm:inline">Full Screen</span>
          </button>
        </div>

        {/* Framed Viewport Content */}
        <div className="flex-1 bg-slate-50">{children}</div>
      </div>
    </div>
  );
};

interface MobilePhoneFrameProps {
  appName: string;
  bottomNav?: React.ReactNode;
  headerSlot?: React.ReactNode;
  children: React.ReactNode;
}

export const MobilePhoneFrame: React.FC<MobilePhoneFrameProps> = ({
  appName,
  bottomNav,
  headerSlot,
  children,
}) => {
  return (
    <div className="mx-auto w-full max-w-[402px] sm:rounded-[48px] sm:bg-slate-900 sm:p-[11px] sm:shadow-[0_28px_70px_-15px_rgba(15,23,42,0.38)] sm:ring-1 sm:ring-slate-700/80">
      {/* Inner Phone Screen */}
      <div className="bg-slate-50 sm:rounded-[38px] overflow-hidden flex flex-col h-[calc(100vh-110px)] min-h-[620px] max-h-[780px] border border-slate-200 sm:border-slate-800 relative">
        {/* Mobile OS Status Bar + Dynamic Notch (visible inside frame on sm+) */}
        <div className="hidden sm:flex items-center justify-between px-6 pt-3 pb-2 bg-white text-slate-900 shrink-0 select-none">
          <span className="font-mono text-[11px] font-semibold tabular-nums">09:41</span>
          <div className="w-24 h-5 bg-slate-950 rounded-full flex items-center justify-center">
            <span className="w-2 h-2 rounded-full bg-slate-800 mr-6" />
          </div>
          <div className="flex items-center gap-1.5 text-slate-800">
            <Signal className="w-3.5 h-3.5" />
            <Wifi className="w-3.5 h-3.5" />
            <Battery className="w-4 h-4" />
          </div>
        </div>

        {/* App Sticky Header */}
        {headerSlot ? (
          <div className="shrink-0 bg-white border-b border-slate-200">{headerSlot}</div>
        ) : (
          <div className="shrink-0 bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between">
            <span className="font-display text-sm font-bold text-slate-900">{appName}</span>
          </div>
        )}

        {/* Scrollable Mobile Viewport Body */}
        <div className="flex-1 overflow-y-auto device-scroll bg-slate-100/80">{children}</div>

        {/* Fixed Thumb-Zone Bottom Navigation inside Phone */}
        {bottomNav && (
          <div className="shrink-0 bg-white/95 backdrop-blur-md border-t border-slate-200">{bottomNav}</div>
        )}

        {/* Home Indicator Bar */}
        <div className="hidden sm:flex justify-center py-1.5 bg-white shrink-0">
          <div className="w-28 h-1 rounded-full bg-slate-300" />
        </div>
      </div>
    </div>
  );
};
