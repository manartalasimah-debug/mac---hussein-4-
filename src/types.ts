/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AttendanceStatus = 'present' | 'absent' | 'leave' | 'off';

export interface Employee {
  id: string;
  serialNo: number; // التسلسل
  name: string; // الاسم
  position: string; // الوظيفة / القسم
  department: string; // القسم
  baseSalary: number; // المبلغ / الراتب الأساسي الشهري
  dailyRate: number; // أجر اليوم الواحد
  phone?: string;
  hireDate: string;
  active: boolean;
  staffType?: 'engineer_admin' | 'site_worker'; // تصنيف الكادر: مهندس/إداري أو كادر موقع
  photoUrl?: string; // صورة الموظف الشخصية
  residenceCardUrl?: string; // بطاقة السكن (صورة أو مستند أو نص)
  unifiedIdNumber?: string; // رقم أو مستند البطاقة الموحدة
  idCardNumber?: string; // رقم الهوية الوطنية / الأحوال الشخصية
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus; // حاضر | غائب | إجازة | عطلة
  checkIn?: string; // وقت الحضور
  checkOut?: string; // وقت الانصراف
  overtimeHours: number; // عدد ساعات الإضافي
  overtimeLocation?: string; // موقع العمل الإضافي
  overtimeNotes?: string; // تفاصيل وملاحظات الإدارة للعمل الإضافي
  notes?: string;
}

export interface AdvanceLoan {
  id: string;
  employeeId: string;
  date: string; // تاريخ السلفة
  amount: number; // المبلغ المقترض
  givenBy?: string; // عاطي السلفة / الجهة المانحة (مثال: م. حسين علاء - مدير الإدارة)
  deliveredBy?: string; // مسلم السلفة / القائم بالصرف (مثال: أمين الصندوق)
  purpose?: string; // الغرض من السلفة (مثال: مصاريف علاجية طارئة)
  repaymentDuration?: string; // مدة وطريقة تسديد السلفة (مثال: خصم بالقسم الحالي / 3 أقسام)
  notes?: string;
  periodId?: string; // الدورة التقريرية المقترنة
  deducted: boolean; // هل تم استقطاعها بالكامل
}

export interface Deduction {
  id: string;
  employeeId: string;
  date: string;
  amount: number; // مبلغ الاستقطاع
  reason: string; // سبب الاستقطاع
  periodId?: string;
}

export interface Bonus {
  id: string;
  employeeId: string;
  date: string;
  amount: number; // مبلغ المكافأة
  reason: string; // سبب المكافأة / البونص
  periodId?: string;
}

export interface BiWeeklyPeriod {
  id: string;
  title: string; // اسم القسم / الدورة (مثلاً: "القسم الأول (15 يوم)")
  startDate: string; // تاريخ البداية (YYYY-MM-DD)
  endDate: string; // تاريخ النهاية (YYYY-MM-DD)
  status: 'active' | 'closed' | 'draft';
  sectionType?: 'section_1' | 'section_2' | 'custom';
}

export interface PayrollReportRow {
  serialNo: number; // 1. التسلسل
  employeeId: string;
  employeeName: string; // 2. الاسم والصفة
  position: string;
  department: string;
  baseSalary: number; // 3. الراتب الأساسي
  advanceLoan: number; // 4. السلفة المقترضة
  daysAbsent: number; // 5. عدد أيام الغياب
  daysAttended: number; // 6. عدد أيام الحضور (من أصل 13 يوم عمل)
  overtimeAmount: number; // 7. الإضافي (مبلغ)
  overtimeHours: number; // ساعات الإضافي
  bonusAmount: number; // 8. المكافأة والتشجيع
  deductions: number; // 9. الاستقطاعات
  netSalary: number; // 10. صافي المستحق
  dailyRate: number;
}

export interface AppSettings {
  companyName: string;
  companySubTitle: string;
  refCodePrefix: string;
  adminManager: string; // مدير الإدارة
  projectsManager: string; // مدير المشاريع
  executionManager: string; // مدير التنفيذ
  managingDirector: string; // المدير المفوض
  accountantName: string;
  currency: string; // د.ع | $ ...
  overtimeHourlyRate: number; // سعر ساعة الإضافي
  workingDaysPerMonth: number; // عدد أيام العمل المعتمدة بالحساب (26 يوم عمل بدون الجمعة)
  reportBiWeeklyDays: number; // عدد أيام القسم (15 يوم)
  workingDaysPerSection: number; // عدد أيام العمل بالقسم (13 يوم عمل بدون الجمعة)
  appPassword?: string; // كلمة المرور الخاصة بقفل ودخول النظام
}

export type ExpenseCategory = 'office' | 'site';
export type ExpenseFrequency = 'daily' | 'weekly' | 'sectional';

export interface ExpenseTable {
  id: string;
  name: string;
  category: ExpenseCategory;
  description?: string;
}

export interface Expense {
  id: string;
  serialNo: number;
  category: ExpenseCategory; // 'office' = مصاريف داخل المكتب | 'site' = مصاريف مواقع
  frequency?: ExpenseFrequency; // 'daily' | 'weekly' | 'sectional'
  tableId?: string; // ID of the custom expense table
  tableName?: string; // Name of the sub-table
  title: string; // نوع المصاريف / البيان
  amount: number; // المبلغ
  date: string; // التاريخ
  spentBy?: string; // القائم بالصرف / المسلم
  receiptNo?: string; // رقم الفاتورة أو الوصل
  notes?: string; // ملاحظات التفاصيل
  periodId?: string; // الدورة / القسم التقريري
}

export interface MonthlyStaffPayrollRow {
  serialNo: number;
  employeeId: string;
  employeeName: string;
  position: string;
  department: string;
  monthlyBaseSalary: number; // الراتب الشهري الثابت
  advances: number; // السلف المقترضة
  deductions: number; // الاستقطاعات
  bonuses: number; // المكافآت والبدلات
  netMonthlyPay: number; // صافي الراتب الشهري المستحق
  paymentStatus: 'paid' | 'pending' | 'partially_paid'; // حالة الصرف
  notes?: string;
}

export type UserRole =
  | 'owner'
  | 'assistant_owner'
  | 'admin'
  | 'accountant'
  | 'attendance_clerk'
  | 'site_supervisor'
  | 'department_manager'
  | 'custom';

export interface AppUser {
  id: string;
  username: string; // اسم المستخدم المحدد من قبل المالك
  password: string; // كلمة المرور
  name: string; // الاسم الثلاثي / الوظيفي
  roleTitle: string; // الوصف أو الصفة الوظيفية
  role: UserRole;
  assignedTasks: TabType[]; // التبويبات والأقسام المصرح بها لهذا الحساب
  active: boolean; // هل الحساب مفعل أم معطل
  isOwner?: boolean; // هل هو المالك الرئيسي للنظام
  isAssistantOwner?: boolean; // هل هو مساعد المالك (أونر ثاني)
}

export type TabType =
  | 'master_report'
  | 'reports'
  | 'engineers_admin'
  | 'attendance'
  | 'finances'
  | 'expenses'
  | 'employees'
  | 'settings';
