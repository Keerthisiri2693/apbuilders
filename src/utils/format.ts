import { AppLanguage, FinishTier } from '../types/builders';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumberIN(value: number): string {
  return new Intl.NumberFormat('en-IN').format(value);
}

export function maskAadhaar(aadhaar: string): string {
  const digits = aadhaar.replace(/\D/g, '');
  if (digits.length < 4) return 'XXXX-XXXX-XXXX';
  return `XXXX-XXXX-${digits.slice(-4)}`;
}

export function formatAadhaarFull(aadhaar: string): string {
  const digits = aadhaar.replace(/\D/g, '');
  if (digits.length !== 12) return aadhaar;
  return `${digits.slice(0, 4)}-${digits.slice(4, 8)}-${digits.slice(8, 12)}`;
}

export function calculateEstimatedQuote(builtUpSqFt: number, tier: FinishTier, floors: string): number {
  const ratePerSqFt = tier === 'Luxury' ? 2850 : tier === 'Premium' ? 2350 : 1950;
  const floorFactor = floors === 'G+2' ? 1.06 : floors === 'G+1' ? 1.02 : 1;
  return Math.round(builtUpSqFt * ratePerSqFt * floorFactor);
}

export function downloadCSV(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const TRANSLATIONS: Record<string, { en: string; ta: string }> = {
  publicPortal: { en: 'Client Website', ta: 'வாடிக்கையாளர் தளம்' },
  adminPortal: { en: 'Builders Admin', ta: 'பில்டர்ஸ் அட்மின்' },
  engineerPortal: { en: 'Engineer Mobile App', ta: 'இன்ஜினியர் மொபைல் ஆப்' },
  requestQuote: { en: 'Request Quotation', ta: 'கொட்டேஷன் கேட்க' },
  aboutUs: { en: 'About', ta: 'எங்களை பற்றி' },
  services: { en: 'Works & Trades', ta: 'பணிகள்' },
  portfolio: { en: 'Completed Works', ta: 'முடித்த திட்டங்கள்' },
  process: { en: 'Handover Process', ta: 'செயல்முறை' },
  enquiryTitle: { en: 'Project Enquiry & Cost Estimator', ta: 'திட்ட என்கொயரி & மதிப்பீடு' },
  enquiries: { en: 'Enquiries', ta: 'என்கொயரிகள்' },
  projects: { en: 'Buildings & Ledgers', ta: 'கட்டிடங்கள் & கணக்கு' },
  workers: { en: 'Workers & Aadhaar', ta: 'தொழிலாளர்கள் & ஆதார்' },
  engineers: { en: 'Engineers & Tasks', ta: 'இன்ஜினியர்கள் & பணிகள்' },
  dailyLogs: { en: 'Day-to-Day Site Logs', ta: 'தினசரி தள பதிவுகள்' },
  materials: { en: 'Materials & Payments', ta: 'மெட்டீரியல் & பேமெண்ட்' },
  govtApprovals: { en: 'Govt Approvals', ta: 'அரசு அனுமதிகள்' },
  reports: { en: 'Audit Reports', ta: 'ஆடிட் ரிப்போர்ட்ஸ்' },
};

export function tr(lang: AppLanguage, key: string): string {
  const entry = TRANSLATIONS[key];
  if (!entry) return key;
  return entry[lang];
}
