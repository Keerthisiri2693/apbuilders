import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, FileCheck2, Hammer, MapPin, Phone, ShieldCheck, X } from 'lucide-react';
import { PORTFOLIO_SHOWCASE } from '../data/initialData';
import { useBuilders } from '../store/BuildersContext';
import { ClientEnquiry, FinishTier } from '../types/builders';
import { calculateEstimatedQuote, formatINR, formatNumberIN, tr } from '../utils/format';
import { WebAppFrame } from './DeviceFrame';
import { SafeImage } from './SafeImage';

const SERVICES_LIST = [
  {
    num: '01',
    title: 'Architectural Planning & Govt Approvals',
    titleTa: 'கட்டிட திட்டம் & அரசு அனுமதிகள்',
    desc: 'Vastu-compliant 2D floor plans, structural RCC detailing, 3D elevation, soil testing, CMDA/DTCP sanction, TNEB 3-phase & Metro Water coordination.',
  },
  {
    num: '02',
    title: 'Civil Foundation & Superstructure',
    titleTa: 'அடித்தளம் & சிவில் கட்டுமானம்',
    desc: 'Earthwork excavation, PCC & isolated/raft footings, Fe-550D TMT reinforcement, brick/AAC masonry, waterproofing and plastering.',
  },
  {
    num: '03',
    title: 'Carpentry & Custom Teak Joinery',
    titleTa: 'மரவேலை & கார்பென்ட்ரி பணிகள்',
    desc: 'Seasoned Burma teak main doors, UPVC/wooden fenestration, marine-grade plywood wardrobes, modular kitchens and soft-close hardware.',
  },
  {
    num: '04',
    title: 'Electrical, Plumbing & MEP Systems',
    titleTa: 'எலக்ட்ரிக்கல் & பிளம்பிங் பணிகள்',
    desc: 'Concealed FRLS copper wiring, distribution boards, inverter/solar conduits, CPVC/UPVC concealed plumbing, sump and rainwater harvesting.',
  },
  {
    num: '05',
    title: 'Interior & Exterior Architectural Finishes',
    titleTa: 'உள் & வெளிப்புற வடிவமைப்பு',
    desc: 'Gypsum false ceilings with cove lighting, granite/marble/vitrified tiling, natural stone facade cladding, pergolas and toughened glass railings.',
  },
  {
    num: '06',
    title: 'Painting & Turnkey Key Handover',
    titleTa: 'பெயிண்டிங் & சாவி ஒப்படைப்பு',
    desc: 'Two-coat putty, primer, Royale luxury interior emulsion, Apex weatherproof exterior coat, 42-point snag inspection and documented key handover.',
  },
];

export const PublicWebsite: React.FC = () => {
  const { addEnquiry, setPortal, language } = useBuilders();

  const [portfolioFilter, setPortfolioFilter] = useState<'all' | 'residential' | 'commercial' | 'interior'>('all');
  const [selectedWork, setSelectedWork] = useState<(typeof PORTFOLIO_SHOWCASE)[number] | null>(null);

  // Quotation & Enquiry Form State
  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [projectType, setProjectType] = useState<ClientEnquiry['projectType']>('Independent Villa');
  const [builtUpSqFt, setBuiltUpSqFt] = useState<number>(2200);
  const [floors, setFloors] = useState('G+1');
  const [finishTier, setFinishTier] = useState<FinishTier>('Premium');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedQuote, setSubmittedQuote] = useState<{ name: string; quote: number } | null>(null);

  const liveEstimatedQuote = calculateEstimatedQuote(Math.max(400, builtUpSqFt || 400), finishTier, floors);

  const filteredPortfolio = PORTFOLIO_SHOWCASE.filter((item) => {
    if (portfolioFilter === 'all') return true;
    if (portfolioFilter === 'residential') return item.id === 'port-1' || item.id === 'port-2';
    if (portfolioFilter === 'commercial') return item.id === 'port-3';
    if (portfolioFilter === 'interior') return item.id === 'port-4';
    return true;
  });

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!clientName.trim() || phone.trim().length < 8 || !location.trim()) {
      setFormError('Please provide your name, a valid phone number, and the site location.');
      return;
    }

    addEnquiry({
      clientName: clientName.trim(),
      phone: phone.trim(),
      email: email.trim() || 'not-provided@client.in',
      location: location.trim(),
      projectType,
      builtUpSqFt: Math.max(400, builtUpSqFt || 400),
      floors,
      finishTier,
      estimatedQuote: liveEstimatedQuote,
      notes: notes.trim() || 'Requested standard turnkey quotation & site inspection.',
    });

    setSubmittedQuote({ name: clientName.trim(), quote: liveEstimatedQuote });
    setClientName('');
    setPhone('');
    setEmail('');
    setLocation('');
    setNotes('');
  };

  return (
    <WebAppFrame title="AP Builders — Public Client Website" url="https://apbuilders.in">
      <div className="min-h-screen bg-slate-50 text-slate-900">
        {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            AP Builders
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#about" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              {tr(language, 'aboutUs')}
            </a>
            <a href="#services" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              {tr(language, 'services')}
            </a>
            <a href="#works" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              {tr(language, 'portfolio')}
            </a>
            <a href="#process" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              {tr(language, 'process')}
            </a>
            <a href="#enquiry" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              {tr(language, 'requestQuote')}
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <a
              href="#enquiry"
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              {tr(language, 'requestQuote')}
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-amber-700 mb-4">
                  <span>Chennai &amp; Tamil Nadu</span>
                  <span aria-hidden="true">·</span>
                  <span>ISO 9001 Civil &amp; Turnkey Contractors</span>
                </div>
                <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold tracking-tight leading-[1.1] text-slate-900 [text-wrap:balance]">
                  {language === 'ta'
                    ? 'திட்டமிடல் முதல் சாவி ஒப்படைப்பு வரை வெளிப்படையான கட்டுமானம்'
                    : 'Civil construction built on daily ledger transparency.'}
                </h1>
                <p className="mt-5 text-base text-slate-600 leading-relaxed max-w-xl">
                  {language === 'ta'
                    ? 'ஏபி பில்டர்ஸ் — கட்டிட வரைபடம், அரசு அனுமதி, சிவில், கார்பென்ட்ரி, எலக்ட்ரிக்கல், இன்டீரியர் மற்றும் பெயிண்டிங் வரை அனைத்தும் ஒரே இடத்தில் தினசரி கணக்குடன்.'
                    : 'AP Builders delivers residential villas, commercial spaces, and bespoke interiors—backed by Aadhaar-verified trades, real-time site engineer expense logs, and itemized client audit reports from agreement to key handover.'}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#enquiry"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Calculate Estimate &amp; Enquire</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#works"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-slate-100 text-slate-800 text-sm font-medium rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Inspect Completed Works</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <SafeImage
                  src="/src/assets/images/hero_villa_architecture_1795764495021.jpg"
                  alt="Anandam Courtyard Villa built by AP Builders"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-Column Quantitative Proof Strip */}
          <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">48+</div>
              <div className="mt-1 text-sm text-slate-600">Buildings handed over across Chennai &amp; ECR</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">1,85,000 sq.ft</div>
              <div className="mt-1 text-sm text-slate-600">Residential &amp; commercial RCC delivered</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">100%</div>
              <div className="mt-1 text-sm text-slate-600">Aadhaar-verified engineers &amp; site workers</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">₹0</div>
              <div className="mt-1 text-sm text-slate-600">Unbilled cash or verbal payment disputes</div>
            </div>
          </div>
        </div>
      </section>

      {/* About AP Builders */}
      <section id="about" className="py-16 border-b border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-square max-w-md rounded-xl overflow-hidden border border-slate-200 bg-white">
              <SafeImage
                src="/src/assets/images/engineer_portrait_lead_1795764495681.jpg"
                alt="Er. Arun Prakash, Principal Civil Engineer at AP Builders"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="text-xs font-medium text-amber-700 mb-2">About AP Builders</div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              Built by civil engineers who document every brick, bill, and labour shift.
            </h2>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              Founded in 2012 by Er. Arun Prakash (M.E. Structural), AP Builders eliminates the biggest friction in private
              construction: verbal promises and unclear cash spend. Every project gets a dedicated site engineer equipped
              with our field reporting app, recording daily worker attendance, raw material bills (Cash, UPI, or Vendor Credit),
              government approval challans, and tea/site expenses.
            </p>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-slate-200">
              <div>
                <div className="text-sm font-semibold text-slate-900">12-Year Structural Warranty</div>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  IS-456 compliant RCC mix and branded Fe-550D steel with lab cube test records.
                </p>
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900">Full Govt Liaison</div>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  CMDA/DTCP sanction, corporation permits, TNEB 3-phase &amp; Metro Water receipts logged.
                </p>
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900">Client Audit Reports</div>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Downloadable milestone statements comparing client payments against site spend.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services & Works We Handle */}
      <section id="services" className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-10">
            <div className="text-xs font-medium text-amber-700 mb-2">End-to-End Civil Capabilities</div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900">
              Every trade managed under one engineering roof.
            </h2>
            <p className="mt-3 text-base text-slate-600">
              From soil investigation and architectural drafting to carpentry, electrical, plumbing, interiors, and final exterior painting.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {SERVICES_LIST.map((srv) => (
              <div key={srv.num} className="pt-5 border-t border-slate-200">
                <div className="font-mono text-xs font-semibold text-amber-700 mb-2">{srv.num}.</div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  {language === 'ta' ? srv.titleTa : srv.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{srv.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Completed Works / Portfolio Samples */}
      <section id="works" className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="text-xs font-medium text-amber-700 mb-2">Completed Works Portfolio</div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900">
                Sample buildings delivered from plan to key handover.
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
              {[
                { id: 'all', label: 'All Works' },
                { id: 'residential', label: 'Villas & Duplex' },
                { id: 'commercial', label: 'Commercial' },
                { id: 'interior', label: 'Interiors' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPortfolioFilter(tab.id as typeof portfolioFilter)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    portfolioFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredPortfolio.map((work) => (
              <article
                key={work.id}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                  <SafeImage
                    src={work.image}
                    alt={work.title}
                    className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                      <span>{work.location}</span>
                      <span aria-hidden="true">·</span>
                      <span>{work.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{work.duration}</span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-slate-900">{work.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{work.scope}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs text-slate-500">Turnkey Project Value</div>
                      <div className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                        {work.budgetSummary}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedWork(work)}
                      className="px-4 py-2 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Inspect Specs
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Agreement to Key Handover Process */}
      <section id="process" className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-10">
            <div className="text-xs font-medium text-amber-700 mb-2">Lifecycle Governance</div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900">
              Agreement to Key Handover — documented at every milestone.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: 'Phase 01',
                title: 'Agreement & Planning',
                detail: 'Fixed-rate BOQ agreement, soil test, architectural blueprints & CMDA/DTCP approval filing.',
                icon: Compass,
              },
              {
                step: 'Phase 02',
                title: 'Civil & Structural Execution',
                detail: 'Daily Aadhaar-verified crew attendance, concrete cube tests, and vendor material bills logged.',
                icon: Hammer,
              },
              {
                step: 'Phase 03',
                title: 'MEP, Carpentry & Interiors',
                detail: 'Concealed electrical/plumbing pressure checks, teak joinery, tiling, and exterior cladding.',
                icon: FileCheck2,
              },
              {
                step: 'Phase 04',
                title: 'Audit Report & Key Handover',
                detail: 'Complete Cash/UPI/Labour audit statement, EB/Water handover, and 12-year structural warranty.',
                icon: ShieldCheck,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="p-6 rounded-xl border border-slate-200 bg-slate-50/50">
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs font-semibold text-amber-700">{item.step}</span>
                    <Icon className="w-5 h-5 text-slate-700" />
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Quotation Estimator & Enquiry Form */}
      <section id="enquiry" className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Estimator Summary */}
            <div className="lg:col-span-5 bg-slate-900 text-white rounded-xl p-8">
              <div className="text-xs font-medium text-amber-400 mb-2">Instant Cost Estimator</div>
              <h2 className="font-display text-2xl font-bold tracking-tight">
                {tr(language, 'enquiryTitle')}
              </h2>
              <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                Select your built-up area and finish specification to preview an indicative turnkey budget, then send your
                enquiry directly to our engineering desk.
              </p>

              <div className="mt-8 pt-6 border-t border-slate-800 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Built-up Area</span>
                  <span className="font-mono tabular-nums font-semibold">
                    {formatNumberIN(Math.max(400, builtUpSqFt || 400))} sq.ft
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Specification Tier</span>
                  <span className="font-medium text-amber-400">
                    {finishTier} (
                    {finishTier === 'Luxury' ? '₹2,850' : finishTier === 'Premium' ? '₹2,350' : '₹1,950'}/sq.ft)
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Configuration</span>
                  <span className="font-mono">{projectType} · {floors}</span>
                </div>
              </div>

              <div className="mt-6 p-5 rounded-lg bg-slate-800/80 border border-slate-700">
                <div className="text-xs text-slate-400">Estimated Turnkey Quotation</div>
                <div className="mt-1 font-mono text-3xl font-bold text-white tabular-nums">
                  {formatINR(liveEstimatedQuote)}
                </div>
                <div className="mt-2 text-xs text-slate-400">
                  Includes architectural drafting, civil structure, MEP, standard joinery &amp; painting. Govt fees billed at actuals.
                </div>
              </div>

              <div className="mt-6 space-y-2 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-amber-400" />
                  <span>Direct Desk: +91 98400 11220</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  <span>No. 42, Velachery Main Road, Chennai 600042</span>
                </div>
              </div>
            </div>

            {/* Right Enquiry Form */}
            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-8">
              {submittedQuote ? (
                <div className="py-8">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-slate-900">
                    Quotation Enquiry Received
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-lg">
                    Thank you, <span className="font-semibold text-slate-900">{submittedQuote.name}</span>. Your indicative
                    estimate of <span className="font-mono font-semibold text-slate-900">{formatINR(submittedQuote.quote)}</span> has
                    been logged into the AP Builders Admin Queue for engineer assignment and site inspection.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPortal('admin')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      <span>Open Builders Admin to Inspect Enquiry</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubmittedQuote(null)}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-medium rounded-lg transition-colors cursor-pointer"
                    >
                      Submit Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleEnquirySubmit} className="space-y-5">
                  <div>
                    <h3 className="font-display text-xl font-bold text-slate-900">
                      Request Formal Quotation &amp; Site Visit
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Submitting this form sends your requirements directly to AP Builders Admin.
                    </p>
                  </div>

                  {formError && (
                    <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                      {formError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">Your Full Name *</label>
                      <input
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="e.g. Karthikeyan S"
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">Mobile / WhatsApp *</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98400 00000"
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">Site Location *</label>
                      <input
                        type="text"
                        required
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. Medavakkam, Chennai"
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">Email Address</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">Work Category</label>
                      <select
                        value={projectType}
                        onChange={(e) => setProjectType(e.target.value as ClientEnquiry['projectType'])}
                        className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                      >
                        <option value="Independent Villa">Independent Villa</option>
                        <option value="Duplex House">Duplex House</option>
                        <option value="Commercial Building">Commercial Building</option>
                        <option value="Interior & Carpentry">Interior &amp; Carpentry</option>
                        <option value="Renovation">Renovation</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">Built-up Area (sq.ft)</label>
                      <input
                        type="number"
                        min={400}
                        max={50000}
                        value={builtUpSqFt}
                        onChange={(e) => setBuiltUpSqFt(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">Floors</label>
                      <select
                        value={floors}
                        onChange={(e) => setFloors(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                      >
                        <option value="Ground">Ground Only</option>
                        <option value="G+1">G+1 (2 Floors)</option>
                        <option value="G+2">G+2 (3 Floors)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-2">Finish &amp; Material Package</label>
                    <div className="grid grid-cols-3 gap-3">
                      {(['Standard', 'Premium', 'Luxury'] as FinishTier[]).map((tier) => (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => setFinishTier(tier)}
                          className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                            finishTier === tier
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <div className="text-xs font-semibold">{tier}</div>
                          <div className={`font-mono text-xs mt-0.5 ${finishTier === tier ? 'text-amber-300' : 'text-slate-500'}`}>
                            {tier === 'Luxury' ? '₹2,850/sqft' : tier === 'Premium' ? '₹2,350/sqft' : '₹1,950/sqft'}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Specific Requirements (Vastu, Car Parking, Interiors, Timeline)
                    </label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Describe plot size, road width, or interior requirements..."
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 px-6 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Submit Quotation Enquiry ({formatINR(liveEstimatedQuote)})
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>AP Builders · Civil Engineering, Construction &amp; Turnkey Interiors · Chennai</div>
          <div className="flex items-center gap-6">
            <a href="#services" className="hover:text-slate-900">Works</a>
            <a href="#works" className="hover:text-slate-900">Portfolio</a>
            <a href="#enquiry" className="hover:text-slate-900">Get Quote</a>
          </div>
        </div>
      </footer>

      {/* Completed Project Specs Modal */}
      {selectedWork && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full overflow-hidden shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div>
                <div className="text-xs text-slate-500">{selectedWork.location} · {selectedWork.category}</div>
                <h3 className="font-display text-lg font-bold text-slate-900">{selectedWork.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedWork(null)}
                className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
                aria-label="Close specification modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="aspect-[16/9] rounded-lg overflow-hidden bg-slate-100">
                <SafeImage src={selectedWork.image} alt={selectedWork.title} className="w-full h-full object-cover" />
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{selectedWork.scope}</p>
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200 text-xs">
                <div>
                  <div className="text-slate-500">Timeline</div>
                  <div className="font-mono font-semibold text-slate-900 mt-0.5">{selectedWork.duration}</div>
                </div>
                <div>
                  <div className="text-slate-500">Contract Value</div>
                  <div className="font-mono font-semibold text-slate-900 mt-0.5">{selectedWork.budgetSummary}</div>
                </div>
                <div>
                  <div className="text-slate-500">Handover Status</div>
                  <div className="font-semibold text-emerald-700 mt-0.5">Completed &amp; Audited</div>
                </div>
              </div>
              <div className="pt-2 flex justify-end gap-3">
                <a
                  href="#enquiry"
                  onClick={() => setSelectedWork(null)}
                  className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800"
                >
                  Request Similar Quote
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </WebAppFrame>
  );
};
