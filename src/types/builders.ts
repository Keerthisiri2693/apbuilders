export type PortalMode = 'public' | 'admin' | 'engineer';
export type AppLanguage = 'en' | 'ta';

export type FinishTier = 'Standard' | 'Premium' | 'Luxury';
export type EnquiryStatus = 'New' | 'Quoted' | 'Site Visit' | 'Converted';

export interface ClientEnquiry {
  id: string;
  clientName: string;
  phone: string;
  email: string;
  location: string;
  projectType: 'Independent Villa' | 'Duplex House' | 'Commercial Building' | 'Interior & Carpentry' | 'Renovation';
  builtUpSqFt: number;
  floors: string;
  finishTier: FinishTier;
  estimatedQuote: number;
  notes: string;
  status: EnquiryStatus;
  createdAt: string;
}

export type WorkerRole =
  | 'Site Engineer'
  | 'Mason'
  | 'Carpenter'
  | 'Electrician'
  | 'Plumber'
  | 'Painter'
  | 'Interior Specialist'
  | 'Helper';

export interface Worker {
  id: string;
  name: string;
  role: WorkerRole;
  phone: string;
  aadhaarNumber: string; // 12 digits stored cleanly
  aadhaarVerified: boolean;
  aadhaarVerifiedDate?: string;
  dailyWage: number; // INR per day (or daily equivalent for engineers)
  assignedProjectId: string;
  assignedEngineerId?: string; // For non-engineers, which engineer supervises them
  joinedDate: string;
}

export const PROJECT_LIFECYCLE_STAGES = [
  'Agreement Signed',
  'Architectural Plan & Approval',
  'Foundation & Plinth',
  'Superstructure & Masonry',
  'Electrical & Plumbing',
  'Carpentry & Interiors',
  'Painting & Exterior',
  'Key Handover',
] as const;

export type ProjectStage = (typeof PROJECT_LIFECYCLE_STAGES)[number];

export interface ClientPayment {
  id: string;
  date: string;
  milestone: string;
  amount: number;
  mode: 'UPI' | 'Bank Transfer' | 'Cash' | 'Cheque';
  reference: string;
}

export interface BuildingProject {
  id: string;
  name: string;
  clientName: string;
  clientPhone: string;
  location: string;
  projectType: string;
  builtUpSqFt: number;
  assignedEngineerId: string;
  agreementDate: string;
  expectedHandoverDate: string;
  actualHandoverDate?: string;
  estimatedBudget: number;
  planningAndDesignFee: number;
  currentStage: ProjectStage;
  progressPercent: number;
  interiorSpec: string;
  exteriorSpec: string;
  clientPayments: ClientPayment[];
}

export type TaskStatus = 'Assigned' | 'In Progress' | 'Completed';

export interface EngineerTask {
  id: string;
  projectId: string;
  engineerId: string;
  title: string;
  tradeFocus: string;
  dueDate: string;
  priority: 'High' | 'Normal';
  status: TaskStatus;
  notes: string;
}

export interface DailySiteLog {
  id: string;
  projectId: string;
  engineerId: string;
  date: string;
  checkInTime: string;
  workDescription: string;
  workerIds: string[];
  workerCount: number;
  totalWagesPaid: number;
  wagePaymentMode: 'Cash' | 'UPI';
  foodTeaSnacksCost: number;
  foodTeaNotes: string;
  syncedFromMobile: boolean;
}

export type MaterialCategory =
  | 'Cement & Concrete'
  | 'Steel & Structural'
  | 'Sand & Bricks'
  | 'Carpentry & Wood'
  | 'Electrical & Plumbing'
  | 'Paint & Finishing'
  | 'Interior Fixtures'
  | 'Planning & Drafting';

export type PaymentMode = 'Cash' | 'UPI' | 'Credit';

export interface MaterialPurchase {
  id: string;
  projectId: string;
  engineerId: string;
  date: string;
  category: MaterialCategory;
  itemName: string;
  quantity: string;
  vendorName: string;
  vendorLocation: string;
  amount: number;
  paymentMode: PaymentMode;
  creditSettled: boolean;
  settledDate?: string;
  settledMode?: 'Cash' | 'UPI';
  referenceNote: string;
}

export type GovtAuthority =
  | 'CMDA / DTCP'
  | 'Local Corporation'
  | 'TNEB / TANGEDCO'
  | 'Water & Sewage Board'
  | 'Structural & Soil Lab';

export interface GovtExpense {
  id: string;
  projectId: string;
  title: string;
  authority: GovtAuthority;
  date: string;
  amount: number;
  paymentMode: 'Cash' | 'UPI' | 'DD / Challan';
  receiptNumber: string;
  status: 'Cleared' | 'In Process';
}
