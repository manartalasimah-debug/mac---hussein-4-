import { Employee, AttendanceRecord, AdvanceLoan, Deduction, Bonus, BiWeeklyPeriod, AppSettings, Expense, ExpenseTable, AppUser, TabType } from '../types';
import { saveToCloudFirestore, subscribeCloudState } from '../lib/firebase';

const STORAGE_KEYS = {
  EMPLOYEES: 'attendance_app_employees_v2',
  ATTENDANCE: 'attendance_app_records_v2',
  ADVANCES: 'attendance_app_advances_v2',
  DEDUCTIONS: 'attendance_app_deductions_v2',
  BONUSES: 'attendance_app_bonuses_v2',
  PERIODS: 'attendance_app_periods_v2',
  SETTINGS: 'attendance_app_settings_v2',
  EXPENSES: 'attendance_app_expenses_v2',
  EXPENSE_TABLES: 'attendance_app_expense_tables_v2',
  USERS: 'attendance_app_users_v2',
  CURRENT_USER: 'attendance_app_current_user_v2',
};

// Real-time Cloud Synchronization Broadcast Helper
const syncChannel = typeof window !== 'undefined' && 'BroadcastChannel' in window ? new BroadcastChannel('mac_cloud_realtime_sync') : null;

export const notifyRealtimeSync = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('mac_cloud_data_updated'));
    if (syncChannel) {
      syncChannel.postMessage({ type: 'DATA_UPDATED', timestamp: Date.now() });
    }
  }
};

export const subscribeRealtimeSync = (onDataUpdate: () => void) => {
  if (typeof window === 'undefined') return () => {};

  const handleCustomEvent = () => onDataUpdate();
  const handleStorageEvent = (e: StorageEvent) => {
    if (e.key && Object.values(STORAGE_KEYS).includes(e.key)) {
      onDataUpdate();
    }
  };

  window.addEventListener('mac_cloud_data_updated', handleCustomEvent);
  window.addEventListener('storage', handleStorageEvent);

  if (syncChannel) {
    syncChannel.onmessage = () => onDataUpdate();
  }

  // Subscribe to Cloud Firestore changes across all devices
  const unsubscribeFirestore = subscribeCloudState((cloudData) => {
    if (!cloudData) return;
    let updated = false;

    if (cloudData.settings) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(cloudData.settings));
      updated = true;
    }
    if (cloudData.employees) {
      localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(cloudData.employees));
      updated = true;
    }
    if (cloudData.periods) {
      localStorage.setItem(STORAGE_KEYS.PERIODS, JSON.stringify(cloudData.periods));
      updated = true;
    }
    if (cloudData.attendance) {
      localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(cloudData.attendance));
      updated = true;
    }
    if (cloudData.advances) {
      localStorage.setItem(STORAGE_KEYS.ADVANCES, JSON.stringify(cloudData.advances));
      updated = true;
    }
    if (cloudData.deductions) {
      localStorage.setItem(STORAGE_KEYS.DEDUCTIONS, JSON.stringify(cloudData.deductions));
      updated = true;
    }
    if (cloudData.bonuses) {
      localStorage.setItem(STORAGE_KEYS.BONUSES, JSON.stringify(cloudData.bonuses));
      updated = true;
    }
    if (cloudData.expenses) {
      localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(cloudData.expenses));
      updated = true;
    }
    if (cloudData.expenseTables) {
      localStorage.setItem(STORAGE_KEYS.EXPENSE_TABLES, JSON.stringify(cloudData.expenseTables));
      updated = true;
    }
    if (cloudData.users) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(cloudData.users));
      updated = true;
    }

    if (updated) {
      onDataUpdate();
    }
  });

  return () => {
    window.removeEventListener('mac_cloud_data_updated', handleCustomEvent);
    window.removeEventListener('storage', handleStorageEvent);
    if (unsubscribeFirestore) unsubscribeFirestore();
  };
};

export const ALL_TAB_TYPES: TabType[] = [
  'master_report',
  'reports',
  'engineers_admin',
  'attendance',
  'finances',
  'expenses',
  'employees',
  'settings',
];

export const DEFAULT_USERS: AppUser[] = [
  {
    id: 'user-owner',
    username: 'mohammed',
    password: '1234566',
    name: 'المهندس محمد الوائلي',
    roleTitle: 'المالك الرئيسي للنظام (أونر)',
    role: 'owner',
    assignedTasks: ALL_TAB_TYPES,
    active: true,
    isOwner: true,
  },
  {
    id: 'user-assistant-owner',
    username: 'assistant',
    password: '1234566',
    name: 'مساعد أونر النظام',
    roleTitle: 'نائب المالك ومساعد إدارة الحسابات والشركات',
    role: 'assistant_owner',
    assignedTasks: ALL_TAB_TYPES,
    active: true,
    isAssistantOwner: true,
  },
  {
    id: 'user-pm',
    username: 'taha',
    password: '12345677',
    name: 'المهندس طه وليد',
    roleTitle: 'مدير قسم المشاريع والإنشاءات',
    role: 'department_manager',
    assignedTasks: ['master_report', 'reports', 'engineers_admin', 'attendance', 'finances', 'expenses', 'employees'],
    active: true,
  },
  {
    id: 'user-accountant',
    username: 'accountant',
    password: '123456',
    name: 'محاسب المشروع الرئيسي',
    roleTitle: 'مدير قسم المالية والسلف والمصروفات',
    role: 'department_manager',
    assignedTasks: ['finances', 'expenses', 'reports', 'master_report'],
    active: true,
  },
  {
    id: 'user-clerk',
    username: 'clerk',
    password: '123456',
    name: 'مسؤول تسجيل الحضور الميداني',
    roleTitle: 'مدير قسم الحضور والغياب والإضافي اليومي',
    role: 'department_manager',
    assignedTasks: ['attendance', 'employees'],
    active: true,
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  companyName: 'شركة منارة العاصمة للمقاولات العامة المحدودة',
  companySubTitle: 'MAC / ENG.MOHAMMED',
  refCodePrefix: 'MACP-2026',
  adminManager: 'المهندس محمد الوائلي',
  projectsManager: 'المهندس طه وليد',
  executionManager: 'المهندس يحيى محمد',
  managingDirector: 'المهندس سعدي الوائلي',
  accountantName: 'محاسب المشروع',
  currency: 'د.ع',
  overtimeHourlyRate: 10000, // 10,000 د.ع لكل ساعة إضافي
  workingDaysPerMonth: 26, // 26 يوم عمل فعلي في الشهر بدون الجمعة
  reportBiWeeklyDays: 15, // 15 يوم بالقسم
  workingDaysPerSection: 13, // 13 يوم عمل بالقسم بدون الجمعة
  appPassword: '1234566', // كلمة المرور الافتراضية لقفل النظام
};

export const DEFAULT_PERIODS: BiWeeklyPeriod[] = [
  {
    id: 'period-1',
    title: 'القسم الأول (15 يوم) - من 1 إلى 15 يوليو',
    startDate: '2026-07-01',
    endDate: '2026-07-15',
    status: 'closed',
    sectionType: 'section_1',
  },
  {
    id: 'period-2',
    title: 'القسم الثاني (15 يوم) - من 16 إلى 30 يوليو',
    startDate: '2026-07-16',
    endDate: '2026-07-30',
    status: 'active',
    sectionType: 'section_2',
  },
];

export const DEFAULT_EMPLOYEES: Employee[] = [
  {
    id: 'emp-1',
    serialNo: 1,
    name: 'أحمد حسين علي',
    position: 'مهندس تنفيذ موقع',
    department: 'الهندسة والإنشاءات',
    baseSalary: 1500000,
    dailyRate: 57692, // 1,500,000 / 26
    phone: '07701234567',
    hireDate: '2024-01-15',
    active: true,
  },
  {
    id: 'emp-2',
    serialNo: 2,
    name: 'محمد علاء جاسم',
    position: 'فني كهرباء ومعدات',
    department: 'الصيانة والتشغيل',
    baseSalary: 1200000,
    dailyRate: 46153,
    phone: '07809876543',
    hireDate: '2024-03-01',
    active: true,
  },
  {
    id: 'emp-3',
    serialNo: 3,
    name: 'مصطفى قاسم كاظم',
    position: 'مشرف شبكات وموقع',
    department: 'الهندسة والإنشاءات',
    baseSalary: 1100000,
    dailyRate: 42307,
    phone: '07715554433',
    hireDate: '2024-05-10',
    active: true,
  },
  {
    id: 'emp-4',
    serialNo: 4,
    name: 'علي رضا الحيدري',
    position: 'محاسب مالي رئيسي',
    department: 'الحسابات والمالية',
    baseSalary: 1400000,
    dailyRate: 53846,
    phone: '07502221100',
    hireDate: '2023-11-20',
    active: true,
  },
  {
    id: 'emp-5',
    serialNo: 5,
    name: 'حسين فاضل عبد',
    position: 'سائق آليات ثقيلة',
    department: 'الخدمات واللوجستية',
    baseSalary: 900000,
    dailyRate: 34615,
    phone: '07813332211',
    hireDate: '2024-02-01',
    active: true,
  },
  {
    id: 'emp-6',
    serialNo: 6,
    name: 'عمر خالد الدوري',
    position: 'مراقب جودة وسلامة',
    department: 'إدارة الجودة',
    baseSalary: 1050000,
    dailyRate: 40384,
    phone: '07724449988',
    hireDate: '2024-04-12',
    active: true,
  },
  {
    id: 'emp-7',
    serialNo: 7,
    name: 'سجاد عباس الساعدي',
    position: 'مسؤول تجهيز ومخازن',
    department: 'المخازن',
    baseSalary: 850000,
    dailyRate: 32692,
    phone: '07826665544',
    hireDate: '2024-06-01',
    active: true,
  },
  {
    id: 'emp-8',
    serialNo: 8,
    name: 'حسن حميد البصري',
    position: 'مسؤول السلامة المهنية',
    department: 'إدارة الجودة',
    baseSalary: 1300000,
    dailyRate: 50000,
    phone: '07737778899',
    hireDate: '2023-09-15',
    active: true,
  },
];

export const generateSampleAttendanceAndFinances = (
  employees: Employee[],
  period: BiWeeklyPeriod
) => {
  const attendance: AttendanceRecord[] = [];
  const advances: AdvanceLoan[] = [];
  const deductions: Deduction[] = [];
  const bonuses: Bonus[] = [];

  const startDate = new Date(period.startDate);

  employees.forEach((emp, empIdx) => {
    // Advances
    if (empIdx === 0) {
      advances.push({
        id: `adv-1`,
        employeeId: emp.id,
        date: '2026-07-18',
        amount: 100000,
        givenBy: 'م. حسين علاء - مدير الإدارة',
        deliveredBy: 'أحمد المحاسب - أمين الصندوق',
        purpose: 'سلفة طارئة لشراء مستلزمات علاجية',
        repaymentDuration: 'خصم دفعة واحدة بالقسم الحالي',
        notes: 'تم التسليم نقدًا بقرار إداري',
        periodId: period.id,
        deducted: false,
      });
    } else if (empIdx === 1) {
      advances.push({
        id: `adv-2`,
        employeeId: emp.id,
        date: '2026-07-16',
        amount: 50000,
        givenBy: 'م. طه وليد - مدير المشاريع',
        deliveredBy: 'أمين الصندوق بالموقع',
        purpose: 'سلفة مصاريف تنقل وموقع',
        repaymentDuration: 'خصم بالقسم الحالي',
        notes: 'سلفة شخصية',
        periodId: period.id,
        deducted: false,
      });
    }

    // Bonuses / Rewards (نظام المكافأة)
    if (empIdx === 0) {
      bonuses.push({
        id: `bon-1`,
        employeeId: emp.id,
        date: '2026-07-22',
        amount: 75000,
        reason: 'مكافأة إنجاز العمل الميداني قبل الموعد',
        periodId: period.id,
      });
    } else if (empIdx === 3) {
      bonuses.push({
        id: `bon-2`,
        employeeId: emp.id,
        date: '2026-07-20',
        amount: 100000,
        reason: 'مكافأة تميز في جودة التدقيق المالي',
        periodId: period.id,
      });
    }

    // Deductions
    if (empIdx === 2) {
      deductions.push({
        id: `ded-1`,
        employeeId: emp.id,
        date: '2026-07-21',
        amount: 25000,
        reason: 'تأخير عن الدوام بدون عذر',
        periodId: period.id,
      });
    }

    // Generate 15 calendar days (excluding Fridays which are off)
    for (let day = 0; day < 15; day++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + day);
      const dateStr = currentDate.toISOString().split('T')[0];

      // Day of week (0 = Sun, 5 = Fri)
      const dayOfWeek = currentDate.getDay();
      let status: 'present' | 'absent' | 'leave' | 'off' = 'present';
      let overtime = 0;

      if (dayOfWeek === 5) {
        // Friday is Friday Off (عطلة الجمعة)
        status = 'off';
      } else {
        // Mock absences
        if (empIdx === 2 && day === 4) status = 'absent';
        if (empIdx === 4 && (day === 2 || day === 9)) status = 'absent';
        if (empIdx === 5 && day === 7) status = 'leave';

        // Overtime hours mock
        if (empIdx === 0 && (day === 2 || day === 5)) overtime = 2.5;
        if (empIdx === 1 && (day === 1 || day === 8)) overtime = 3;
        if (empIdx === 3 && (day === 4 || day === 10)) overtime = 4;
        if (empIdx === 6 && day % 3 === 0) overtime = 2;
      }

      attendance.push({
        id: `att-${emp.id}-${dateStr}`,
        employeeId: emp.id,
        date: dateStr,
        status,
        checkIn: status === 'present' ? '08:00' : undefined,
        checkOut: status === 'present' ? (overtime > 0 ? '19:00' : '16:00') : undefined,
        overtimeHours: overtime,
      });
    }
  });

  return { attendance, advances, deductions, bonuses };
};

export const loadUsers = (): AppUser[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    if (raw) {
      let parsed: AppUser[] = JSON.parse(raw);
      let modified = false;

      // Migrate old owner if still exists
      parsed = parsed.map((u) => {
        if (u.isOwner || u.role === 'owner') {
          if (u.username === 'hussein' || u.password === '12345667' || u.name === 'المهندس حسين علاء') {
            modified = true;
            return {
              ...u,
              username: 'mohammed',
              password: '1234566',
              name: 'المهندس محمد الوائلي',
            };
          }
        }
        return u;
      });

      // Ensure Assistant Owner exists
      const hasAssistantOwner = parsed.some((u) => u.isAssistantOwner || u.role === 'assistant_owner');
      if (!hasAssistantOwner) {
        parsed.push({
          id: 'user-assistant-owner',
          username: 'assistant',
          password: '1234566',
          name: 'مساعد أونر النظام',
          roleTitle: 'نائب المالك ومساعد إدارة الحسابات والشركات',
          role: 'assistant_owner',
          assignedTasks: ALL_TAB_TYPES,
          active: true,
          isAssistantOwner: true,
        });
        modified = true;
      }

      if (modified) {
        saveUsers(parsed);
      }
      return parsed;
    }
  } catch (e) {}
  saveUsers(DEFAULT_USERS);
  return DEFAULT_USERS;
};

export const saveUsers = (users: AppUser[]) => {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  saveToCloudFirestore('users', users);
  notifyRealtimeSync();
};

export const loadCurrentUser = (): AppUser | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return null;
};

export const saveCurrentUser = (user: AppUser | null) => {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
};

// Storage Loaders & Savers
export const loadSettings = (): AppSettings => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return raw ? JSON.parse(raw) : DEFAULT_SETTINGS;
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = (settings: AppSettings) => {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  saveToCloudFirestore('settings', settings);
  notifyRealtimeSync();
};

export const loadEmployees = (): Employee[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EMPLOYEES);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  saveEmployees(DEFAULT_EMPLOYEES);
  return DEFAULT_EMPLOYEES;
};

export const saveEmployees = (employees: Employee[]) => {
  localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
  saveToCloudFirestore('employees', employees);
  notifyRealtimeSync();
};

export const loadPeriods = (): BiWeeklyPeriod[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PERIODS);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  savePeriods(DEFAULT_PERIODS);
  return DEFAULT_PERIODS;
};

export const savePeriods = (periods: BiWeeklyPeriod[]) => {
  localStorage.setItem(STORAGE_KEYS.PERIODS, JSON.stringify(periods));
  saveToCloudFirestore('periods', periods);
  notifyRealtimeSync();
};

export const loadAttendance = (employees: Employee[], periods: BiWeeklyPeriod[]): AttendanceRecord[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  
  // Seed initial data
  const { attendance, advances, deductions, bonuses } = generateSampleAttendanceAndFinances(
    employees,
    periods[1] || periods[0]
  );
  saveAttendance(attendance);
  saveAdvances(advances);
  saveDeductions(deductions);
  saveBonuses(bonuses);
  return attendance;
};

export const saveAttendance = (records: AttendanceRecord[]) => {
  localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(records));
  saveToCloudFirestore('attendance', records);
  notifyRealtimeSync();
};

export const loadAdvances = (): AdvanceLoan[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ADVANCES);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return [];
};

export const saveAdvances = (advances: AdvanceLoan[]) => {
  localStorage.setItem(STORAGE_KEYS.ADVANCES, JSON.stringify(advances));
  saveToCloudFirestore('advances', advances);
  notifyRealtimeSync();
};

export const loadDeductions = (): Deduction[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DEDUCTIONS);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return [];
};

export const saveDeductions = (deductions: Deduction[]) => {
  localStorage.setItem(STORAGE_KEYS.DEDUCTIONS, JSON.stringify(deductions));
  saveToCloudFirestore('deductions', deductions);
  notifyRealtimeSync();
};

export const loadBonuses = (): Bonus[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BONUSES);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return [];
};

export const saveBonuses = (bonuses: Bonus[]) => {
  localStorage.setItem(STORAGE_KEYS.BONUSES, JSON.stringify(bonuses));
  saveToCloudFirestore('bonuses', bonuses);
  notifyRealtimeSync();
};

export const DEFAULT_EXPENSE_TABLES: ExpenseTable[] = [
  {
    id: 'tbl-office-daily',
    name: 'جدول النثريات والضيافة اليومية للمكتب',
    category: 'office',
    description: 'المصاريف اليومية للمكتب الرئيسي، الضيافة، المطبوعات والمستلزمات',
  },
  {
    id: 'tbl-site-fuel',
    name: 'جدول وقود وصيانة المولدة والمعدات بالموقع',
    category: 'site',
    description: 'شراء كاز، صيانة مولدات الآليات والمواقع',
  },
  {
    id: 'tbl-site-purchases',
    name: 'جدول التجهيزات والمشتريات الميدانية الطارئة',
    category: 'site',
    description: 'أدوات سلامة، صيانة آليات ومستلزمات أسبوعية',
  },
];

export const loadExpenseTables = (): ExpenseTable[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EXPENSE_TABLES);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  saveExpenseTables(DEFAULT_EXPENSE_TABLES);
  return DEFAULT_EXPENSE_TABLES;
};

export const saveExpenseTables = (tables: ExpenseTable[]) => {
  localStorage.setItem(STORAGE_KEYS.EXPENSE_TABLES, JSON.stringify(tables));
  saveToCloudFirestore('expenseTables', tables);
  notifyRealtimeSync();
};

export const DEFAULT_EXPENSES: Expense[] = [
  {
    id: 'exp-1',
    serialNo: 1,
    category: 'office',
    frequency: 'daily',
    tableId: 'tbl-office-daily',
    tableName: 'جدول النثريات والضيافة اليومية للمكتب',
    title: 'مستلزمات وضيافة المكتب الرئيسي',
    amount: 125000,
    date: '2026-07-18',
    spentBy: 'أحمد المحاسب - أمين الصندوق',
    receiptNo: 'REC-2026-041',
    notes: 'شراء ضيافة وأحبار طباعة وتقارير للمكتب الرئيسي',
    periodId: 'period-2',
  },
  {
    id: 'exp-2',
    serialNo: 2,
    category: 'site',
    frequency: 'weekly',
    tableId: 'tbl-site-fuel',
    tableName: 'جدول وقود وصيانة المولدة والمعدات بالموقع',
    title: 'وقود وصيانة مولدة الموقع رقم 1',
    amount: 350000,
    date: '2026-07-19',
    spentBy: 'م. طه وليد - مدير المشاريع',
    receiptNo: 'REC-2026-098',
    notes: 'تجهيز كاز لمولدة الموقع وتغيير فلاتر وزيت',
    periodId: 'period-2',
  },
  {
    id: 'exp-3',
    serialNo: 3,
    category: 'site',
    frequency: 'weekly',
    tableId: 'tbl-site-purchases',
    tableName: 'جدول التجهيزات والمشتريات الميدانية الطارئة',
    title: 'شراء أدوات سلامة ومعدات موقع طارئة',
    amount: 220000,
    date: '2026-07-20',
    spentBy: 'مصطفى - مشرف الموقع',
    receiptNo: 'REC-2026-104',
    notes: 'خوذ وسترات سلامة لكادر الموقع الإضافي',
    periodId: 'period-2',
  },
];

export const loadExpenses = (): Expense[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EXPENSES);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  saveExpenses(DEFAULT_EXPENSES);
  return DEFAULT_EXPENSES;
};

export const saveExpenses = (expenses: Expense[]) => {
  localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
  saveToCloudFirestore('expenses', expenses);
  notifyRealtimeSync();
};

// Reset All Data helper
export const resetToDefaultData = () => {
  localStorage.removeItem(STORAGE_KEYS.EMPLOYEES);
  localStorage.removeItem(STORAGE_KEYS.ATTENDANCE);
  localStorage.removeItem(STORAGE_KEYS.ADVANCES);
  localStorage.removeItem(STORAGE_KEYS.DEDUCTIONS);
  localStorage.removeItem(STORAGE_KEYS.BONUSES);
  localStorage.removeItem(STORAGE_KEYS.PERIODS);
  localStorage.removeItem(STORAGE_KEYS.SETTINGS);
  localStorage.removeItem(STORAGE_KEYS.EXPENSES);
  localStorage.removeItem(STORAGE_KEYS.EXPENSE_TABLES);
  window.location.reload();
};
