import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_DAILY_LOGS,
  INITIAL_ENQUIRIES,
  INITIAL_GOVT_EXPENSES,
  INITIAL_MATERIALS,
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_WORKERS,
} from '../data/initialData';
import {
  AppLanguage,
  BuildingProject,
  ClientEnquiry,
  ClientPayment,
  DailySiteLog,
  EngineerTask,
  EnquiryStatus,
  GovtExpense,
  MaterialPurchase,
  PortalMode,
  ProjectStage,
  TaskStatus,
  Worker,
} from '../types/builders';

interface ProjectLedgerSummary {
  totalLabourWages: number;
  totalFoodTeaSnacks: number;
  totalMaterialsCash: number;
  totalMaterialsUPI: number;
  totalMaterialsCreditPending: number;
  totalMaterialsCreditSettled: number;
  totalMaterialsAll: number;
  totalGovtExpenses: number;
  totalPlanningFee: number;
  totalSpentAll: number;
  totalClientPaid: number;
  balanceToReceive: number;
}

interface BuildersContextValue {
  portal: PortalMode;
  setPortal: (mode: PortalMode) => void;
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;

  enquiries: ClientEnquiry[];
  workers: Worker[];
  projects: BuildingProject[];
  tasks: EngineerTask[];
  dailyLogs: DailySiteLog[];
  materials: MaterialPurchase[];
  govtExpenses: GovtExpense[];

  addEnquiry: (enquiry: Omit<ClientEnquiry, 'id' | 'status' | 'createdAt'>) => void;
  updateEnquiryStatus: (id: string, status: EnquiryStatus) => void;
  convertEnquiryToProject: (enquiryId: string, engineerId: string) => void;

  addWorker: (worker: Omit<Worker, 'id' | 'joinedDate'>) => void;
  toggleAadhaarVerification: (workerId: string) => void;
  assignWorkerToProject: (workerId: string, projectId: string, engineerId?: string) => void;

  updateProjectStage: (projectId: string, stage: ProjectStage, progressPercent: number) => void;
  addClientPayment: (projectId: string, payment: Omit<ClientPayment, 'id'>) => void;

  addEngineerTask: (task: Omit<EngineerTask, 'id'>) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;

  addDailySiteLog: (log: Omit<DailySiteLog, 'id'>) => void;
  addMaterialPurchase: (purchase: Omit<MaterialPurchase, 'id'>) => void;
  settleMaterialCredit: (purchaseId: string, mode: 'Cash' | 'UPI') => void;
  addGovtExpense: (expense: Omit<GovtExpense, 'id'>) => void;

  getProjectSummary: (projectId: string) => ProjectLedgerSummary;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'ap_builders_demo_state_v1';

const BuildersContext = createContext<BuildersContextValue | null>(null);

export const BuildersProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [portal, setPortal] = useState<PortalMode>('public');
  const [language, setLanguage] = useState<AppLanguage>('en');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadStored = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // Ignore storage parse error
    }
    return null;
  };

  const stored = loadStored();

  const [enquiries, setEnquiries] = useState<ClientEnquiry[]>(stored?.enquiries || INITIAL_ENQUIRIES);
  const [workers, setWorkers] = useState<Worker[]>(stored?.workers || INITIAL_WORKERS);
  const [projects, setProjects] = useState<BuildingProject[]>(stored?.projects || INITIAL_PROJECTS);
  const [tasks, setTasks] = useState<EngineerTask[]>(stored?.tasks || INITIAL_TASKS);
  const [dailyLogs, setDailyLogs] = useState<DailySiteLog[]>(stored?.dailyLogs || INITIAL_DAILY_LOGS);
  const [materials, setMaterials] = useState<MaterialPurchase[]>(stored?.materials || INITIAL_MATERIALS);
  const [govtExpenses, setGovtExpenses] = useState<GovtExpense[]>(stored?.govtExpenses || INITIAL_GOVT_EXPENSES);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          enquiries,
          workers,
          projects,
          tasks,
          dailyLogs,
          materials,
          govtExpenses,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [enquiries, workers, projects, tasks, dailyLogs, materials, govtExpenses]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const addEnquiry = (enquiry: Omit<ClientEnquiry, 'id' | 'status' | 'createdAt'>) => {
    const newItem: ClientEnquiry = {
      ...enquiry,
      id: `enq-${Date.now()}`,
      status: 'New',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setEnquiries((prev) => [newItem, ...prev]);
    showToast('Enquiry submitted — now visible in Builders Admin');
  };

  const updateEnquiryStatus = (id: string, status: EnquiryStatus) => {
    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    showToast(`Enquiry status updated to ${status}`);
  };

  const convertEnquiryToProject = (enquiryId: string, engineerId: string) => {
    const target = enquiries.find((e) => e.id === enquiryId);
    if (!target) return;

    const newProject: BuildingProject = {
      id: `proj-${Date.now()}`,
      name: `${target.clientName.split(' ')[0]} ${target.projectType}`,
      clientName: target.clientName,
      clientPhone: target.phone,
      location: target.location,
      projectType: `${target.projectType} (${target.floors})`,
      builtUpSqFt: target.builtUpSqFt,
      assignedEngineerId: engineerId,
      agreementDate: new Date().toISOString().slice(0, 10),
      expectedHandoverDate: '2027-09-30',
      estimatedBudget: target.estimatedQuote,
      planningAndDesignFee: Math.round(target.estimatedQuote * 0.025),
      currentStage: 'Agreement Signed',
      progressPercent: 10,
      interiorSpec: `${target.finishTier} interior specification package`,
      exteriorSpec: `${target.finishTier} weatherproof exterior elevation`,
      clientPayments: [
        {
          id: `cp-${Date.now()}`,
          date: new Date().toISOString().slice(0, 10),
          milestone: 'Agreement Signing Token',
          amount: Math.round(target.estimatedQuote * 0.15),
          mode: 'Bank Transfer',
          reference: `ADV-${Math.floor(100000 + Math.random() * 900000)}`,
        },
      ],
    };

    setProjects((prev) => [newProject, ...prev]);
    setEnquiries((prev) => prev.map((e) => (e.id === enquiryId ? { ...e, status: 'Converted' } : e)));
    showToast(`Converted to project "${newProject.name}" & allocated to engineer`);
  };

  const addWorker = (worker: Omit<Worker, 'id' | 'joinedDate'>) => {
    const newWorker: Worker = {
      ...worker,
      id: `wrk-${Date.now()}`,
      joinedDate: new Date().toISOString().slice(0, 10),
      aadhaarVerifiedDate: worker.aadhaarVerified ? new Date().toISOString().slice(0, 10) : undefined,
    };
    setWorkers((prev) => [newWorker, ...prev]);
    showToast(`${worker.name} registered (${worker.aadhaarVerified ? 'Aadhaar Verified' : 'Verification Pending'})`);
  };

  const toggleAadhaarVerification = (workerId: string) => {
    setWorkers((prev) =>
      prev.map((w) =>
        w.id === workerId
          ? {
              ...w,
              aadhaarVerified: !w.aadhaarVerified,
              aadhaarVerifiedDate: !w.aadhaarVerified ? new Date().toISOString().slice(0, 10) : undefined,
            }
          : w
      )
    );
    showToast('Worker Aadhaar verification status updated');
  };

  const assignWorkerToProject = (workerId: string, projectId: string, engineerId?: string) => {
    setWorkers((prev) =>
      prev.map((w) =>
        w.id === workerId
          ? { ...w, assignedProjectId: projectId, assignedEngineerId: engineerId ?? w.assignedEngineerId }
          : w
      )
    );
    showToast('Worker site allocation updated');
  };

  const updateProjectStage = (projectId: string, stage: ProjectStage, progressPercent: number) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              currentStage: stage,
              progressPercent,
              actualHandoverDate: stage === 'Key Handover' ? new Date().toISOString().slice(0, 10) : p.actualHandoverDate,
            }
          : p
      )
    );
    showToast(`Project milestone updated to ${stage}`);
  };

  const addClientPayment = (projectId: string, payment: Omit<ClientPayment, 'id'>) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, clientPayments: [...p.clientPayments, { ...payment, id: `cp-${Date.now()}` }] }
          : p
      )
    );
    showToast('Client receipt recorded in project ledger');
  };

  const addEngineerTask = (task: Omit<EngineerTask, 'id'>) => {
    setTasks((prev) => [{ ...task, id: `tsk-${Date.now()}` }, ...prev]);
    showToast('Task assigned — synced to Engineer Mobile App');
  };

  const updateTaskStatus = (taskId: string, status: TaskStatus) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
    showToast(`Task marked as ${status} — reflected in Builders Admin`);
  };

  const addDailySiteLog = (log: Omit<DailySiteLog, 'id'>) => {
    setDailyLogs((prev) => [{ ...log, id: `log-${Date.now()}` }, ...prev]);
    showToast('Daily attendance, wages & tea/snacks logged to Admin ledger');
  };

  const addMaterialPurchase = (purchase: Omit<MaterialPurchase, 'id'>) => {
    setMaterials((prev) => [{ ...purchase, id: `mat-${Date.now()}` }, ...prev]);
    showToast(`Material purchase (${purchase.paymentMode}) synced to Admin`);
  };

  const settleMaterialCredit = (purchaseId: string, mode: 'Cash' | 'UPI') => {
    setMaterials((prev) =>
      prev.map((m) =>
        m.id === purchaseId
          ? {
              ...m,
              creditSettled: true,
              settledDate: new Date().toISOString().slice(0, 10),
              settledMode: mode,
            }
          : m
      )
    );
    showToast(`Vendor credit settled via ${mode}`);
  };

  const addGovtExpense = (expense: Omit<GovtExpense, 'id'>) => {
    setGovtExpenses((prev) => [{ ...expense, id: `gov-${Date.now()}` }, ...prev]);
    showToast('Government statutory fee added to project ledger');
  };

  const getProjectSummary = (projectId: string): ProjectLedgerSummary => {
    const proj = projects.find((p) => p.id === projectId);
    const logs = dailyLogs.filter((l) => l.projectId === projectId);
    const mats = materials.filter((m) => m.projectId === projectId);
    const govs = govtExpenses.filter((g) => g.projectId === projectId);

    const totalLabourWages = logs.reduce((acc, l) => acc + l.totalWagesPaid, 0);
    const totalFoodTeaSnacks = logs.reduce((acc, l) => acc + l.foodTeaSnacksCost, 0);

    const totalMaterialsCash = mats
      .filter((m) => m.paymentMode === 'Cash')
      .reduce((acc, m) => acc + m.amount, 0);
    const totalMaterialsUPI = mats
      .filter((m) => m.paymentMode === 'UPI')
      .reduce((acc, m) => acc + m.amount, 0);
    const totalMaterialsCreditPending = mats
      .filter((m) => m.paymentMode === 'Credit' && !m.creditSettled)
      .reduce((acc, m) => acc + m.amount, 0);
    const totalMaterialsCreditSettled = mats
      .filter((m) => m.paymentMode === 'Credit' && m.creditSettled)
      .reduce((acc, m) => acc + m.amount, 0);
    const totalMaterialsAll = mats.reduce((acc, m) => acc + m.amount, 0);

    const totalGovtExpenses = govs.reduce((acc, g) => acc + g.amount, 0);
    const totalPlanningFee = proj?.planningAndDesignFee || 0;

    const totalSpentAll =
      totalLabourWages + totalFoodTeaSnacks + totalMaterialsAll + totalGovtExpenses + totalPlanningFee;
    const totalClientPaid = proj ? proj.clientPayments.reduce((acc, c) => acc + c.amount, 0) : 0;
    const balanceToReceive = (proj?.estimatedBudget || 0) - totalClientPaid;

    return {
      totalLabourWages,
      totalFoodTeaSnacks,
      totalMaterialsCash,
      totalMaterialsUPI,
      totalMaterialsCreditPending,
      totalMaterialsCreditSettled,
      totalMaterialsAll,
      totalGovtExpenses,
      totalPlanningFee,
      totalSpentAll,
      totalClientPaid,
      balanceToReceive,
    };
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setEnquiries(INITIAL_ENQUIRIES);
    setWorkers(INITIAL_WORKERS);
    setProjects(INITIAL_PROJECTS);
    setTasks(INITIAL_TASKS);
    setDailyLogs(INITIAL_DAILY_LOGS);
    setMaterials(INITIAL_MATERIALS);
    setGovtExpenses(INITIAL_GOVT_EXPENSES);
    showToast('Demo dataset restored to initial state');
  };

  return (
    <BuildersContext.Provider
      value={{
        portal,
        setPortal,
        language,
        setLanguage,
        toastMessage,
        showToast,
        enquiries,
        workers,
        projects,
        tasks,
        dailyLogs,
        materials,
        govtExpenses,
        addEnquiry,
        updateEnquiryStatus,
        convertEnquiryToProject,
        addWorker,
        toggleAadhaarVerification,
        assignWorkerToProject,
        updateProjectStage,
        addClientPayment,
        addEngineerTask,
        updateTaskStatus,
        addDailySiteLog,
        addMaterialPurchase,
        settleMaterialCredit,
        addGovtExpense,
        getProjectSummary,
        resetDemoData,
      }}
    >
      {children}
    </BuildersContext.Provider>
  );
};

export function useBuilders() {
  const ctx = useContext(BuildersContext);
  if (!ctx) throw new Error('useBuilders must be used inside BuildersProvider');
  return ctx;
}
