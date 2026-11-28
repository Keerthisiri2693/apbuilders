import React from 'react';
import { Building2, Globe, LayoutDashboard, Smartphone } from 'lucide-react';
import { useBuilders } from '../store/BuildersContext';
import { tr } from '../utils/format';

export const PortalSwitcherBar: React.FC = () => {
  const { portal, setPortal, language, setLanguage, enquiries } = useBuilders();
  const newEnquiryCount = enquiries.filter((e) => e.status === 'New').length;

  return (
    <div className="no-print bg-slate-950 text-slate-100 border-b border-slate-800">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs text-slate-300">
          <div className="w-7 h-7 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <span className="font-display font-bold text-white whitespace-nowrap">
              {language === 'ta' ? 'ஏபி பில்டர்ஸ் டெமோ தளம்' : 'AP Builders Suite'}
            </span>
            <span className="hidden xl:inline text-slate-500 mx-2">·</span>
            <span className="hidden xl:inline text-slate-400">
              {language === 'ta'
                ? 'அனைத்து மாற்றங்களும் நேரடியாக இணைக்கப்பட்டுள்ளன'
                : 'Client Web · Admin Web & Mobile · Engineer Mobile App'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="inline-flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => setPortal('public')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                portal === 'public'
                  ? 'bg-white text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{tr(language, 'publicPortal')}</span>
            </button>

            <button
              type="button"
              onClick={() => setPortal('admin')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                portal === 'admin'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>{tr(language, 'adminPortal')}</span>
              <span className={`hidden sm:inline text-[10px] ${portal === 'admin' ? 'text-slate-800' : 'text-slate-400'}`}>
                (Web / Mobile)
              </span>
              {newEnquiryCount > 0 && (
                <span className="ml-0.5 text-[11px] font-mono tabular-nums opacity-85">
                  ({newEnquiryCount})
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setPortal('engineer')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                portal === 'engineer'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>{tr(language, 'engineerPortal')}</span>
            </button>
          </div>

          <div className="inline-flex items-center bg-slate-900 p-0.5 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                language === 'en' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('ta')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                language === 'ta' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              தமிழ்
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
