import React, { useState } from 'react';
import {
  PayrollReportRow,
  BiWeeklyPeriod,
  AppSettings,
  Expense,
  ExpenseTable,
  Employee,
  AdvanceLoan,
  Deduction,
  Bonus,
  AttendanceRecord,
} from '../types';
import { formatCurrency } from '../utils/reportCalculator';
import {
  FileCheck,
  Printer,
  Building2,
  HardHat,
  Receipt,
  Users,
  DollarSign,
  CalendarCheck,
  Briefcase,
  Layers,
  Banknote,
  Check,
  X,
  PieChart,
  TrendingUp,
  UserCheck,
  ShieldCheck,
  CheckSquare,
} from 'lucide-react';
import { MacLogo } from './MacLogo';
import { AttendanceTrendsChart } from './AttendanceTrendsChart';
import { ReportAlertBanner } from './ReportAlertBanner';

interface ComprehensiveMasterReportViewProps {
  reportRows: PayrollReportRow[];
  activePeriod: BiWeeklyPeriod;
  settings: AppSettings;
  expenses: Expense[];
  expenseTables: ExpenseTable[];
  employees: Employee[];
  advances: AdvanceLoan[];
  deductions: Deduction[];
  bonuses: Bonus[];
  attendanceRecords: AttendanceRecord[];
}

export const ComprehensiveMasterReportView: React.FC<ComprehensiveMasterReportViewProps> = ({
  reportRows,
  activePeriod,
  settings,
  expenses,
  expenseTables,
  employees,
  advances,
  deductions,
  bonuses,
  attendanceRecords,
}) => {
  const [showPrintModal, setShowPrintModal] = useState(false);

  // 1. Field Workers Payroll Totals
  const totalFieldBaseSalary = reportRows.reduce((sum, r) => sum + r.baseSalary, 0);
  const totalFieldAdvances = reportRows.reduce((sum, r) => sum + r.advanceLoan, 0);
  const totalFieldOvertime = reportRows.reduce((sum, r) => sum + r.overtimeAmount, 0);
  const totalFieldBonuses = reportRows.reduce((sum, r) => sum + r.bonusAmount, 0);
  const totalFieldDeductions = reportRows.reduce((sum, r) => sum + r.deductions, 0);
  const totalFieldNetPayroll = reportRows.reduce((sum, r) => sum + r.netSalary, 0);

  // 2. Engineers & Admin Monthly Payroll Totals
  const engineerAdminStaff = employees.filter((e) => {
    if (e.staffType === 'engineer_admin') return true;
    const pos = (e.position + ' ' + e.department).toLowerCase();
    return (
      pos.includes('مهندس') ||
      pos.includes('إدارة') ||
      pos.includes('ادارة') ||
      pos.includes('حسابات') ||
      pos.includes('مدير') ||
      pos.includes('محاسب') ||
      pos.includes('مشرف')
    );
  });

  const totalEngBaseSalary = engineerAdminStaff.reduce((s, e) => s + e.baseSalary, 0);
  const totalEngAdvances = engineerAdminStaff.reduce((s, e) => {
    return s + advances.filter((a) => a.employeeId === e.id).reduce((sum, a) => sum + a.amount, 0);
  }, 0);
  const totalEngBonuses = engineerAdminStaff.reduce((s, e) => {
    return s + bonuses.filter((b) => b.employeeId === e.id).reduce((sum, b) => sum + b.amount, 0);
  }, 0);
  const totalEngDeductions = engineerAdminStaff.reduce((s, e) => {
    return s + deductions.filter((d) => d.employeeId === e.id).reduce((sum, d) => sum + d.amount, 0);
  }, 0);
  const totalEngNetPayroll = Math.max(0, totalEngBaseSalary + totalEngBonuses - totalEngAdvances - totalEngDeductions);

  // 3. Expenses Totals
  const totalOfficeExpenses = expenses.filter((e) => e.category === 'office').reduce((sum, e) => sum + e.amount, 0);
  const totalSiteExpenses = expenses.filter((e) => e.category === 'site').reduce((sum, e) => sum + e.amount, 0);
  const grandTotalExpenses = totalOfficeExpenses + totalSiteExpenses;

  // 4. Attendance Totals
  const totalAttendedDays = reportRows.reduce((sum, r) => sum + r.daysAttended, 0);
  const totalAbsentDays = reportRows.reduce((sum, r) => sum + r.daysAbsent, 0);
  const totalOvertimeHours = reportRows.reduce((sum, r) => sum + r.overtimeHours, 0);

  // 5. Total Advances Overall
  const grandTotalAdvances = advances.reduce((s, a) => s + a.amount, 0);

  // 6. Grand Master Company Outflow Needed
  const grandMasterCompanyOutflow = totalFieldNetPayroll + totalEngNetPayroll + grandTotalExpenses;

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner Header & Actions */}
      <div className="bg-gradient-to-r from-zinc-900 via-zinc-900 to-orange-950/60 border border-orange-500/40 p-5 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-bold mb-1">
            <FileCheck className="w-3.5 h-3.5" />
            <span>شركة منارة العاصمة للمقاولات العامة المحدودة</span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white">
            التقرير الشامل التكاملي لجميع الأقسام والمصاريف والرواتب
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            كشف موحد وشامل يستعرض كافة المخرجات المالية للنثريات، الحضور، أجور كادر الموقع، ورواتب المهندسين
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowPrintModal(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-black text-xs rounded-xl shadow-lg flex items-center gap-2 transition-all cursor-pointer border border-orange-400/30"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة التقرير الشامل التكاملي الموحد</span>
          </button>
        </div>
      </div>

      {/* Grand Master Liquidity Hero Banner */}
      <div className="bg-zinc-900 border-2 border-orange-500/40 rounded-2xl p-6 shadow-2xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-orange-950/30 space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-zinc-800 pb-4 gap-4">
          <div>
            <div className="text-xs font-bold text-orange-400">إجمالي السيولة النقدية الشاملة المطلوبة الصرف للشركة</div>
            <div className="text-3xl md:text-4xl font-black text-orange-400 dir-ltr mt-1">
              {formatCurrency(grandMasterCompanyOutflow, settings.currency)}
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              (مجموع صافي أجور الموقع + صافي رواتب المهندسين + إجمالي المصاريف والنثريات)
            </p>
          </div>

          <div className="flex items-center gap-2 bg-zinc-950 p-3 rounded-xl border border-zinc-800 text-xs font-bold text-zinc-300">
            <Building2 className="w-4 h-4 text-amber-400" />
            <span>المعاملات المالية المصادقة للدورة التقريرية: {activePeriod.title}</span>
          </div>
        </div>

        {/* 4 Primary Master Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {/* Section 1: Field Staff Payroll */}
          <div className="bg-zinc-950/80 border border-zinc-800 p-4 rounded-xl space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-400">
              <span>صافي أجور كادر الموقع (15 يوم)</span>
              <HardHat className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-lg font-black text-amber-400 dir-ltr">
              {formatCurrency(totalFieldNetPayroll, settings.currency)}
            </div>
            <p className="text-[10px] text-zinc-500">عدد الكادر: {reportRows.length} موظف وفني</p>
          </div>

          {/* Section 2: Engineers & Admin Payroll */}
          <div className="bg-zinc-950/80 border border-zinc-800 p-4 rounded-xl space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-400">
              <span>صافي رواتب المهندسين والإداريين</span>
              <Briefcase className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-lg font-black text-blue-400 dir-ltr">
              {formatCurrency(totalEngNetPayroll, settings.currency)}
            </div>
            <p className="text-[10px] text-zinc-500">عدد المهندسين والكادر: {engineerAdminStaff.length} شخص</p>
          </div>

          {/* Section 3: Expenses */}
          <div className="bg-zinc-950/80 border border-zinc-800 p-4 rounded-xl space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-400">
              <span>إجمالي النثريات والمصاريف</span>
              <Receipt className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-lg font-black text-emerald-400 dir-ltr">
              {formatCurrency(grandTotalExpenses, settings.currency)}
            </div>
            <p className="text-[10px] text-zinc-500">
              مكتب: {formatCurrency(totalOfficeExpenses, '')} | موقع: {formatCurrency(totalSiteExpenses, '')}
            </p>
          </div>

          {/* Section 4: Loans Ledger */}
          <div className="bg-zinc-950/80 border border-zinc-800 p-4 rounded-xl space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-400">
              <span>إجمالي السلف المستقطعة الذمية</span>
              <Banknote className="w-4 h-4 text-rose-400" />
            </div>
            <div className="text-lg font-black text-rose-400 dir-ltr">
              {formatCurrency(grandTotalAdvances, settings.currency)}
            </div>
            <p className="text-[10px] text-zinc-500">تم استقطاعها من مستحقات العاملين</p>
          </div>
        </div>
      </div>

      {/* Bi-Weekly Attendance Trends Chart Section (Recharts) */}
      <AttendanceTrendsChart
        attendanceRecords={attendanceRecords}
        employees={employees}
        activePeriod={activePeriod}
      />

      {/* Comprehensive Section-by-Section Breakdown */}
      <div className="space-y-6">
        {/* Section A: Field Workers Payroll Breakdown */}
        <div className="bg-zinc-900/90 border border-zinc-800 p-5 rounded-2xl space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <HardHat className="w-4 h-4 text-amber-400" />
              <span>1. تفاصيل أجور ورواتب كادر الموقع والعمالة (15 يوم)</span>
            </h3>
            <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
              الصافي: {formatCurrency(totalFieldNetPayroll, settings.currency)}
            </span>
          </div>

          <div className="overflow-x-auto border border-zinc-800 rounded-xl">
            <table className="w-full text-right border-collapse text-xs">
              <thead>
                <tr className="bg-zinc-950 text-zinc-300 font-black border-b border-zinc-800">
                  <th className="p-2.5 text-center w-10 border-l border-zinc-800/60">#</th>
                  <th className="p-2.5 border-l border-zinc-800/60">الاسم والصفة</th>
                  <th className="p-2.5 text-left border-l border-zinc-800/60">الأساسي</th>
                  <th className="p-2.5 text-left border-l border-zinc-800/60 text-amber-400">السلفة</th>
                  <th className="p-2.5 text-center border-l border-zinc-800/60">الغياب</th>
                  <th className="p-2.5 text-center border-l border-zinc-800/60">العمل (من 13)</th>
                  <th className="p-2.5 text-left border-l border-zinc-800/60 text-emerald-400">الإضافي</th>
                  <th className="p-2.5 text-left border-l border-zinc-800/60 text-emerald-300">البونص</th>
                  <th className="p-2.5 text-left border-l border-zinc-800/60 text-rose-400">الخصم</th>
                  <th className="p-2.5 text-left font-black text-orange-400 bg-orange-950/20">صافي المستحق</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60 font-medium">
                {reportRows.map((row) => (
                  <tr key={row.employeeId} className="hover:bg-zinc-800/40">
                    <td className="p-2 text-center font-bold text-zinc-400 border-l border-zinc-800/60">{row.serialNo}</td>
                    <td className="p-2 border-l border-zinc-800/60">
                      <div className="font-bold text-white">{row.employeeName}</div>
                      <div className="text-[10px] text-zinc-400">{row.position}</div>
                    </td>
                    <td className="p-2 text-left dir-ltr font-mono border-l border-zinc-800/60">{formatCurrency(row.baseSalary, '')}</td>
                    <td className="p-2 text-left dir-ltr font-mono text-amber-400 border-l border-zinc-800/60">{row.advanceLoan > 0 ? formatCurrency(row.advanceLoan, '') : '-'}</td>
                    <td className="p-2 text-center text-rose-400 border-l border-zinc-800/60">{row.daysAbsent}</td>
                    <td className="p-2 text-center text-emerald-400 border-l border-zinc-800/60">{row.daysAttended}/13</td>
                    <td className="p-2 text-left dir-ltr font-mono text-emerald-400 border-l border-zinc-800/60">{row.overtimeAmount > 0 ? formatCurrency(row.overtimeAmount, '') : '-'}</td>
                    <td className="p-2 text-left dir-ltr font-mono text-emerald-300 border-l border-zinc-800/60">{row.bonusAmount > 0 ? formatCurrency(row.bonusAmount, '') : '-'}</td>
                    <td className="p-2 text-left dir-ltr font-mono text-rose-400 border-l border-zinc-800/60">{row.deductions > 0 ? formatCurrency(row.deductions, '') : '-'}</td>
                    <td className="p-2 text-left dir-ltr font-mono font-black text-orange-400 bg-orange-950/10">{formatCurrency(row.netSalary, settings.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section B: Engineers & Admin Monthly Payroll Breakdown */}
        <div className="bg-zinc-900/90 border border-zinc-800 p-5 rounded-2xl space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-blue-400" />
              <span>2. تفاصيل الرواتب الشهرية لكادر المهندسين والموظفين الإداريين</span>
            </h3>
            <span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/20">
              الصافي: {formatCurrency(totalEngNetPayroll, settings.currency)}
            </span>
          </div>

          <div className="overflow-x-auto border border-zinc-800 rounded-xl">
            <table className="w-full text-right border-collapse text-xs">
              <thead>
                <tr className="bg-zinc-950 text-zinc-300 font-black border-b border-zinc-800">
                  <th className="p-2.5 text-center w-10 border-l border-zinc-800/60">#</th>
                  <th className="p-2.5 border-l border-zinc-800/60">اسم المهندس / الموظف</th>
                  <th className="p-2.5 border-l border-zinc-800/60">الدرجة / الوظيفة</th>
                  <th className="p-2.5 text-left border-l border-zinc-800/60">الراتب الثابت الشهري</th>
                  <th className="p-2.5 text-left border-l border-zinc-800/60 text-amber-400">السلف الذمية</th>
                  <th className="p-2.5 text-left border-l border-zinc-800/60 text-emerald-400">البدلات والمكافآت</th>
                  <th className="p-2.5 text-left font-black text-blue-400 bg-blue-950/20">صافي المستحق</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60 font-medium">
                {engineerAdminStaff.map((emp, idx) => {
                  const empAdvances = advances.filter((a) => a.employeeId === emp.id).reduce((s, a) => s + a.amount, 0);
                  const empBonuses = bonuses.filter((b) => b.employeeId === emp.id).reduce((s, b) => s + b.amount, 0);
                  const empDeductions = deductions.filter((d) => d.employeeId === emp.id).reduce((s, d) => s + d.amount, 0);
                  const net = Math.max(0, emp.baseSalary + empBonuses - empAdvances - empDeductions);

                  return (
                    <tr key={emp.id} className="hover:bg-zinc-800/40">
                      <td className="p-2 text-center font-bold text-zinc-400 border-l border-zinc-800/60">{idx + 1}</td>
                      <td className="p-2 border-l border-zinc-800/60 font-bold text-white">{emp.name}</td>
                      <td className="p-2 border-l border-zinc-800/60 text-zinc-300">{emp.position}</td>
                      <td className="p-2 text-left dir-ltr font-mono border-l border-zinc-800/60">{formatCurrency(emp.baseSalary, '')}</td>
                      <td className="p-2 text-left dir-ltr font-mono text-amber-400 border-l border-zinc-800/60">{empAdvances > 0 ? formatCurrency(empAdvances, '') : '-'}</td>
                      <td className="p-2 text-left dir-ltr font-mono text-emerald-400 border-l border-zinc-800/60">{empBonuses > 0 ? formatCurrency(empBonuses, '') : '-'}</td>
                      <td className="p-2 text-left dir-ltr font-mono font-black text-blue-400 bg-blue-950/10">{formatCurrency(net, settings.currency)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section C: Expenses & Custom Tables Breakdown */}
        <div className="bg-zinc-900/90 border border-zinc-800 p-5 rounded-2xl space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <Receipt className="w-4 h-4 text-emerald-400" />
              <span>3. تفاصيل حركة النثريات والمصاريف والجداول الفرعية المخصصة</span>
            </h3>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
              إجمالي المصاريف: {formatCurrency(grandTotalExpenses, settings.currency)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Custom tables listing summary */}
            <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-2">
              <div className="text-xs font-black text-white border-b border-zinc-800 pb-2">
                ملخص الجداول التشغيلية المخصصة:
              </div>
              <div className="space-y-1.5 text-xs font-medium">
                {expenseTables.map((tbl) => {
                  const tblTotal = expenses.filter((e) => e.tableId === tbl.id).reduce((s, e) => s + e.amount, 0);
                  return (
                    <div key={tbl.id} className="flex items-center justify-between p-2 rounded-lg bg-zinc-900">
                      <span className="text-zinc-300 font-bold">{tbl.name}</span>
                      <span className="font-mono text-amber-400 font-bold dir-ltr">
                        {formatCurrency(tblTotal, settings.currency)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* General category summary */}
            <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-2">
              <div className="text-xs font-black text-white border-b border-zinc-800 pb-2">
                تصنيف المصاريف بحسب الموقع والمكتب:
              </div>
              <div className="space-y-2 text-xs font-bold">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-300">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    <span>مصاريف ونثريات داخل المكتب الرئيسي</span>
                  </div>
                  <span className="font-mono dir-ltr">{formatCurrency(totalOfficeExpenses, settings.currency)}</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300">
                  <div className="flex items-center gap-2">
                    <HardHat className="w-4 h-4" />
                    <span>مصاريف وقود وتجهيزات مواقع العمل</span>
                  </div>
                  <span className="font-mono dir-ltr">{formatCurrency(totalSiteExpenses, settings.currency)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Dedicated Section for Expenses & Tasks Management */}
          <div className="mt-4 pt-4 border-t border-zinc-800 bg-gradient-to-r from-zinc-950 via-zinc-950 to-amber-950/30 p-4 rounded-xl border border-amber-500/30 space-y-3">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2 border-b border-zinc-800/80 pb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-white flex items-center gap-2">
                    <span>قسم إدارة المصاريف والنثريات</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                      المتابعة المالية والجداول التشغيلية
                    </span>
                  </h4>
                  <p className="text-[11px] text-zinc-400">
                    المهام المسندة والتفاصيل المالية المستقلة لإدارة النثريات والجداول المخصصة
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>إجمالي القسم المستقل: {formatCurrency(grandTotalExpenses, settings.currency)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              {/* Assigned Tasks Summary */}
              <div className="lg:col-span-2 bg-zinc-900/90 p-3 rounded-lg border border-zinc-800 space-y-2">
                <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>المهام والمسؤوليات المباشرة:</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] font-medium text-zinc-300">
                  <div className="flex items-start gap-1.5 bg-zinc-950/80 p-2 rounded border border-zinc-800">
                    <span className="text-amber-400 font-bold">•</span>
                    <span>إدارة كافة نثريات وضيافة وتجهيزات المقر الرئيسي للمكتب.</span>
                  </div>
                  <div className="flex items-start gap-1.5 bg-zinc-950/80 p-2 rounded border border-zinc-800">
                    <span className="text-amber-400 font-bold">•</span>
                    <span>تدقيق فواتير وسجلات وقود ومواد المشاريع ومواقع العمل.</span>
                  </div>
                  <div className="flex items-start gap-1.5 bg-zinc-950/80 p-2 rounded border border-zinc-800">
                    <span className="text-amber-400 font-bold">•</span>
                    <span>إنشاء واعتماد وتدقيق الجداول التشغيلية المخصصة.</span>
                  </div>
                  <div className="flex items-start gap-1.5 bg-zinc-950/80 p-2 rounded border border-zinc-800">
                    <span className="text-amber-400 font-bold">•</span>
                    <span>رفع المطابقات الدورية وتنسيق السيولة مع مدير الإدارة.</span>
                  </div>
                </div>
              </div>

              {/* Managed Totals Breakdown */}
              <div className="bg-zinc-900/90 p-3 rounded-lg border border-amber-500/30 space-y-2 flex flex-col justify-between">
                <div className="text-xs font-black text-white border-b border-zinc-800 pb-1">
                  الإجماليات المعتمدة للقسم:
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-zinc-400">مكتب رئيسي:</span>
                    <span className="font-mono font-bold text-blue-400 dir-ltr">{formatCurrency(totalOfficeExpenses, settings.currency)}</span>
                  </div>
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-zinc-400">مواقع العمل:</span>
                    <span className="font-mono font-bold text-amber-400 dir-ltr">{formatCurrency(totalSiteExpenses, settings.currency)}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs pt-1.5 border-t border-zinc-800 font-black">
                    <span className="text-zinc-200">الإجمالي المدار:</span>
                    <span className="font-mono text-orange-400 dir-ltr">{formatCurrency(grandTotalExpenses, settings.currency)}</span>
                  </div>
                </div>
                <div className="text-[10px] text-emerald-400 bg-emerald-500/10 p-1.5 rounded text-center border border-emerald-500/20 font-bold">
                  مصادق ومدقق بنسبة 100%
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Official Master Comprehensive Report Print Modal */}
      {showPrintModal && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-start overflow-y-auto p-4 print:p-0 print:bg-white print:static print:overflow-visible">
          {/* Top Bar */}
          <div className="w-full max-w-5xl flex items-center justify-between mb-4 print:hidden bg-zinc-900 border border-orange-500/30 p-4 rounded-2xl shadow-xl">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-500/10 text-orange-400 rounded-xl">
                <Printer className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white">
                  معاينة طباعة التقرير الشامل الموحد لجميع الأقسام والمصاريف (MAC)
                </h3>
                <p className="text-xs text-zinc-400">
                  مستند مصادق رسمي يتضمن كودات اليسار وجداول مثخنة عالية التحديد وتواقيق الإدارة الهندسية
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة التقرير التكاملي الشامل (PDF)</span>
              </button>

              <button
                onClick={() => setShowPrintModal(false)}
                className="p-2 text-zinc-400 hover:text-white bg-zinc-800 rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Printable Document Page Sheet */}
          <div className="w-full max-w-5xl bg-white text-zinc-950 p-8 rounded-xl shadow-2xl space-y-6 dir-rtl print:shadow-none print:w-full print:p-0 font-sans border-4 border-zinc-950">
            {/* Header: Company Title Right, Logo Center, Codes strictly on LEFT */}
            <div className="border-b-4 border-zinc-950 pb-4 space-y-3">
              <div className="flex items-start justify-between gap-4">
                {/* Right side: Official Company Header */}
                <div className="text-right space-y-1">
                  <h1 className="text-2xl font-black text-zinc-950 leading-tight">
                    شركة منارة العاصمة للمقاولات العامة المحدودة
                  </h1>
                  <div className="text-xs font-black text-orange-600 tracking-wider">
                    MAC / ENG.HUSSEIN
                  </div>
                  <div className="text-xs font-black text-zinc-800">
                    التقرير الشامل الموحد لكافة الأقسام (المصاريف، الحضور، أجور الموقع، وراتب المهندسين)
                  </div>
                </div>

                {/* Center: MAC Emblem Logo */}
                <div className="flex flex-col items-center justify-center">
                  <MacLogo size="md" showText={false} />
                </div>

                {/* Left side: Codes Stack (PIN, PN, DATE all strictly on the LEFT) */}
                <div className="text-left space-y-1 font-mono font-bold text-xs text-zinc-950 dir-ltr bg-zinc-100 border-2 border-zinc-950 p-2.5 rounded-lg shadow-sm">
                  <div className="text-orange-700 font-extrabold">
                    <span className="text-zinc-600 font-bold">PIN: </span>
                    MACP-2026-MASTER
                  </div>
                  <div>
                    <span className="text-zinc-600 font-bold">PN: </span>
                    MAC{todayStr.replace(/-/g, '')}-P22
                  </div>
                  <div>
                    <span className="text-zinc-600 font-bold">DATE: </span>
                    {todayStr}
                  </div>
                </div>
              </div>

              <div className="text-center pt-3 border-t-2 border-zinc-950 flex items-center justify-between text-xs font-black text-zinc-900">
                <span>الفترة التقريرية العامة: {activePeriod.title}</span>
                <span>تاريخ المصادقة: {todayStr}</span>
              </div>
            </div>

            {/* Summary Reconciliation Block */}
            <div className="border-2 border-zinc-950 p-4 rounded-xl bg-zinc-50 space-y-2">
              <div className="text-xs font-black text-zinc-950 underline border-b-2 border-zinc-950 pb-1">
                البيان المالي الشامل الموحد للسيولة المطلوبة:
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-black text-zinc-900">
                <div>1. صافي أجور الموقع: {formatCurrency(totalFieldNetPayroll, settings.currency)}</div>
                <div>2. صافي رواتب المهندسين: {formatCurrency(totalEngNetPayroll, settings.currency)}</div>
                <div>3. إجمالي النثريات: {formatCurrency(grandTotalExpenses, settings.currency)}</div>
                <div className="text-orange-700 font-black underline">
                  إجمالي السيولة الكلية: {formatCurrency(grandMasterCompanyOutflow, settings.currency)}
                </div>
              </div>
            </div>

            {/* Table A: Field Staff Payroll */}
            <div className="space-y-2">
              <h4 className="text-xs font-black text-zinc-950 underline">
                أولاً: كشف أجور ورواتب كادر الموقع والعمالة (15 يوم)
              </h4>
              <table className="w-full text-right border-collapse border-2 border-zinc-950 text-xs">
                <thead>
                  <tr className="bg-zinc-200 text-zinc-950 font-black border-b-2 border-zinc-950 text-[11px]">
                    <th className="p-2 text-center w-8 border-l-2 border-zinc-950">#</th>
                    <th className="p-2 border-l-2 border-zinc-950">الاسم والصفة</th>
                    <th className="p-2 text-left border-l-2 border-zinc-950">الأساسي</th>
                    <th className="p-2 text-left border-l-2 border-zinc-950">السلفة</th>
                    <th className="p-2 text-center border-l-2 border-zinc-950">الغياب</th>
                    <th className="p-2 text-center border-l-2 border-zinc-950">العمل (13)</th>
                    <th className="p-2 text-left border-l-2 border-zinc-950">الإضافي</th>
                    <th className="p-2 text-left border-l-2 border-zinc-950">البونص</th>
                    <th className="p-2 text-left border-l-2 border-zinc-950">الخصم</th>
                    <th className="p-2 text-left bg-orange-200 text-orange-950 font-black w-28">صافي المستحق</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-zinc-950 text-xs font-bold text-zinc-950">
                  {reportRows.map((r) => (
                    <tr key={r.employeeId} className="even:bg-zinc-100">
                      <td className="p-1.5 text-center font-black border-l-2 border-zinc-950">{r.serialNo}</td>
                      <td className="p-1.5 border-l-2 border-zinc-950 font-black">{r.employeeName}</td>
                      <td className="p-1.5 text-left border-l-2 border-zinc-950 dir-ltr font-mono">{formatCurrency(r.baseSalary, '')}</td>
                      <td className="p-1.5 text-left border-l-2 border-zinc-950 dir-ltr font-mono text-amber-900">{r.advanceLoan > 0 ? formatCurrency(r.advanceLoan, '') : '-'}</td>
                      <td className="p-1.5 text-center border-l-2 border-zinc-950 text-red-700">{r.daysAbsent}</td>
                      <td className="p-1.5 text-center border-l-2 border-zinc-950 text-emerald-800">{r.daysAttended}</td>
                      <td className="p-1.5 text-left border-l-2 border-zinc-950 dir-ltr font-mono text-emerald-800">{r.overtimeAmount > 0 ? formatCurrency(r.overtimeAmount, '') : '-'}</td>
                      <td className="p-1.5 text-left border-l-2 border-zinc-950 dir-ltr font-mono text-emerald-800">{r.bonusAmount > 0 ? formatCurrency(r.bonusAmount, '') : '-'}</td>
                      <td className="p-1.5 text-left border-l-2 border-zinc-950 dir-ltr font-mono text-red-700">{r.deductions > 0 ? formatCurrency(r.deductions, '') : '-'}</td>
                      <td className="p-1.5 text-left font-black dir-ltr text-orange-950 bg-orange-100/80">{formatCurrency(r.netSalary, settings.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Table B: Engineers Payroll */}
            <div className="space-y-2">
              <h4 className="text-xs font-black text-zinc-950 underline">
                ثانياً: كشف الرواتب الشهرية لكادر المهندسين والإدارة
              </h4>
              <table className="w-full text-right border-collapse border-2 border-zinc-950 text-xs">
                <thead>
                  <tr className="bg-zinc-200 text-zinc-950 font-black border-b-2 border-zinc-950 text-[11px]">
                    <th className="p-2 text-center w-8 border-l-2 border-zinc-950">#</th>
                    <th className="p-2 border-l-2 border-zinc-950">اسم المهندس / الموظف</th>
                    <th className="p-2 border-l-2 border-zinc-950">الصفة الوظيفية</th>
                    <th className="p-2 text-left border-l-2 border-zinc-950">الراتب الثابت</th>
                    <th className="p-2 text-left border-l-2 border-zinc-950">السلف المستقطعة</th>
                    <th className="p-2 text-left border-l-2 border-zinc-950">البدلات والبونص</th>
                    <th className="p-2 text-left bg-blue-200 text-blue-950 font-black w-28">صافي الراتب المستحق</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-zinc-950 text-xs font-bold text-zinc-950">
                  {engineerAdminStaff.map((emp, idx) => {
                    const empAdvances = advances.filter((a) => a.employeeId === emp.id).reduce((s, a) => s + a.amount, 0);
                    const empBonuses = bonuses.filter((b) => b.employeeId === emp.id).reduce((s, b) => s + b.amount, 0);
                    const empDeductions = deductions.filter((d) => d.employeeId === emp.id).reduce((s, d) => s + d.amount, 0);
                    const net = Math.max(0, emp.baseSalary + empBonuses - empAdvances - empDeductions);

                    return (
                      <tr key={emp.id} className="even:bg-zinc-100">
                        <td className="p-1.5 text-center font-black border-l-2 border-zinc-950">{idx + 1}</td>
                        <td className="p-1.5 border-l-2 border-zinc-950 font-black">{emp.name}</td>
                        <td className="p-1.5 border-l-2 border-zinc-950">{emp.position}</td>
                        <td className="p-1.5 text-left border-l-2 border-zinc-950 dir-ltr font-mono">{formatCurrency(emp.baseSalary, '')}</td>
                        <td className="p-1.5 text-left border-l-2 border-zinc-950 dir-ltr font-mono text-amber-900">{empAdvances > 0 ? formatCurrency(empAdvances, '') : '-'}</td>
                        <td className="p-1.5 text-left border-l-2 border-zinc-950 dir-ltr font-mono text-emerald-900">{empBonuses > 0 ? formatCurrency(empBonuses, '') : '-'}</td>
                        <td className="p-1.5 text-left font-black dir-ltr text-blue-950 bg-blue-100/80">{formatCurrency(net, settings.currency)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Table C: Expenses Summary */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-zinc-950 underline">
                ثالثاً: كشف النثريات والمصاريف التشغيلية
              </h4>
              <table className="w-full text-right border-collapse border-2 border-zinc-950 text-xs">
                <thead>
                  <tr className="bg-zinc-200 text-zinc-950 font-black border-b-2 border-zinc-950 text-[11px]">
                    <th className="p-2 border-l-2 border-zinc-950">بيان المصاريف / اسم الجدول الفرعي</th>
                    <th className="p-2 border-l-2 border-zinc-950">التصنيف الرئيسي</th>
                    <th className="p-2 text-left bg-emerald-200 text-emerald-950 font-black w-36">المبلغ الإجمالي ({settings.currency})</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-zinc-950 text-xs font-bold text-zinc-950">
                  {expenseTables.map((tbl) => {
                    const tblTotal = expenses.filter((e) => e.tableId === tbl.id).reduce((s, e) => s + e.amount, 0);
                    return (
                      <tr key={tbl.id} className="even:bg-zinc-100">
                        <td className="p-2 border-l-2 border-zinc-950 font-black">{tbl.name}</td>
                        <td className="p-2 border-l-2 border-zinc-950">{tbl.category === 'office' ? 'داخل المكتب الرئيسي' : 'مصاريف موقع العمل'}</td>
                        <td className="p-2 text-left font-mono font-bold text-emerald-950 bg-emerald-50">{formatCurrency(tblTotal, settings.currency)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Dedicated Printable Expenses Management Summary */}
              <div className="border-2 border-zinc-950 p-3 rounded-xl bg-amber-50/80 space-y-2 text-xs">
                <div className="flex items-center justify-between font-black text-zinc-950 border-b border-zinc-950 pb-1">
                  <span>تفاصيل المهام والإجماليات المعتمدة لقسم المصاريف:</span>
                  <span className="font-mono dir-ltr text-amber-950 text-xs">
                    إجمالي مصاريف القسم: {formatCurrency(grandTotalExpenses, settings.currency)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] font-bold text-zinc-900">
                  <div>• إدارة ونثريات المقر الرئيسي والمكتب: <span className="font-mono text-zinc-950 dir-ltr">{formatCurrency(totalOfficeExpenses, settings.currency)}</span></div>
                  <div>• مصاريف وتجهيزات مواقع العمل الميدانية: <span className="font-mono text-zinc-950 dir-ltr">{formatCurrency(totalSiteExpenses, settings.currency)}</span></div>
                  <div>• تدقيق ومصادقة قوائم فواتير الوقود والآليات والمستلزمات.</div>
                  <div>• إدارة واعتماد الجداول المخصصة وإقفال حساباتها بانتظام.</div>
                </div>
              </div>
            </div>

            {/* Signatures Block: Admin Manager & Managing Director */}
            <div className="pt-6 border-t-2 border-zinc-950 space-y-4">
              <h4 className="text-xs font-black text-zinc-950 text-center underline">
                مصادقة وتوقيع الإدارة العامة (شركة منارة العاصمة للمقاولات العامة المحدودة)
              </h4>

              <div className="grid grid-cols-2 gap-6 text-center text-xs font-black text-zinc-950 max-w-2xl mx-auto">
                {/* 1. مدير الإدارة */}
                <div className="p-4 border-2 border-zinc-950 rounded-xl bg-zinc-50 space-y-4">
                  <span className="text-zinc-700 block text-xs font-black">مدير الإدارة</span>
                  <div className="font-black text-sm text-zinc-950">{settings.adminManager || 'المهندس حسين علاء'}</div>
                  <div className="pt-3 border-t-2 border-zinc-950 text-xs text-zinc-600 font-mono">
                    التوقيع: ...................................
                  </div>
                </div>

                {/* 2. المدير المفوض */}
                <div className="p-4 border-2 border-zinc-950 rounded-xl bg-zinc-50 space-y-4">
                  <span className="text-zinc-700 block text-xs font-black">المدير المفوض</span>
                  <div className="font-black text-sm text-zinc-950">{settings.managingDirector || 'المهندس محمد الوائلي'}</div>
                  <div className="pt-3 border-t-2 border-zinc-950 text-xs text-zinc-600 font-mono">
                    التوقيع: ...................................
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
