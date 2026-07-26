import React, { useState } from 'react';
import { PayrollReportRow, BiWeeklyPeriod, AppSettings, Employee } from '../types';
import { ReportAlertBanner } from './ReportAlertBanner';
import {
  formatCurrency,
  formatArabicNumber,
  exportReportToCSV,
} from '../utils/reportCalculator';
import {
  Search,
  Download,
  Printer,
  SlidersHorizontal,
  Banknote,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  PlusCircle,
  HelpCircle,
  AlertTriangle,
  ChevronDown,
  QrCode,
} from 'lucide-react';

interface BiWeeklyReportViewProps {
  reportRows: PayrollReportRow[];
  activePeriod: BiWeeklyPeriod;
  settings: AppSettings;
  payoutMode: 'half_month' | 'full_month';
  onChangePayoutMode: (mode: 'half_month' | 'full_month') => void;
  onOpenPrintModal: () => void;
  onOpenAdvanceModalForEmp: (empId: string) => void;
  onOpenDeductionModalForEmp: (empId: string) => void;
  onOpenQrModal?: (empId: string) => void;
  employees?: Employee[];
  onNavigateToEmployees?: () => void;
}

export const BiWeeklyReportView: React.FC<BiWeeklyReportViewProps> = ({
  reportRows,
  activePeriod,
  settings,
  payoutMode,
  onChangePayoutMode,
  onOpenPrintModal,
  onOpenAdvanceModalForEmp,
  onOpenDeductionModalForEmp,
  onOpenQrModal,
  employees,
  onNavigateToEmployees,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('ALL');

  // Filter departments
  const departments = Array.from(new Set(reportRows.map((r) => r.department)));

  // Filtered rows
  const filteredRows = reportRows.filter((row) => {
    const matchesSearch =
      row.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.serialNo.toString().includes(searchQuery);

    const matchesDept =
      selectedDepartment === 'ALL' || row.department === selectedDepartment;

    return matchesSearch && matchesDept;
  });

  // Aggregate stats
  const totalNetSalary = filteredRows.reduce((sum, r) => sum + r.netSalary, 0);
  const totalAdvances = filteredRows.reduce((sum, r) => sum + r.advanceLoan, 0);
  const totalOvertime = filteredRows.reduce((sum, r) => sum + r.overtimeAmount, 0);
  const totalOvertimeHours = filteredRows.reduce((sum, r) => sum + r.overtimeHours, 0);
  const totalBonuses = filteredRows.reduce((sum, r) => sum + (r.bonusAmount || 0), 0);
  const totalDeductions = filteredRows.reduce((sum, r) => sum + r.deductions, 0);
  const totalAttendedDays = filteredRows.reduce((sum, r) => sum + r.daysAttended, 0);
  const totalAbsentDays = filteredRows.reduce((sum, r) => sum + r.daysAbsent, 0);

  // Attendance rate
  const totalExpectedDays = totalAttendedDays + totalAbsentDays;
  const attendancePercentage =
    totalExpectedDays > 0 ? Math.round((totalAttendedDays / totalExpectedDays) * 100) : 100;

  return (
    <div className="space-y-6">
      {/* Top Banner Alert / Period Info */}
      <div className="bg-gradient-to-r from-zinc-900 via-zinc-900 to-orange-950/40 border border-orange-500/30 rounded-2xl p-5 shadow-xl shadow-orange-950/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 text-xs font-bold">
              <Clock className="w-3.5 h-3.5" />
              <span>شركة منارة العاصمة للمقاولات العامة المحدودة (MAC)</span>
            </div>
            <h2 className="text-xl md:text-2xl font-black text-white">
              {activePeriod.title.includes('القسم الأول') ? 'جدول رواتب وحضور القسم الأول (15 يوم)' : activePeriod.title.includes('القسم الثاني') ? 'جدول رواتب وحضور القسم الثاني (15 يوم)' : activePeriod.title}
            </h2>
            <p className="text-xs text-zinc-400 flex items-center gap-2 flex-wrap">
              <span>تاريخ التقرير: من {activePeriod.startDate} إلى {activePeriod.endDate}</span>
              <span className="text-orange-500">•</span>
              <span className="text-amber-400 font-bold">عدد أيام القسم: 15 يوم (13 يوم عمل)</span>
            </p>
          </div>

          <div className="flex items-center gap-3 self-stretch md:self-auto justify-end">
            {/* Payout calculation mode toggle */}
            <div className="bg-zinc-950 border border-zinc-800 p-1 rounded-xl flex items-center text-xs font-bold text-zinc-400">
              <button
                onClick={() => onChangePayoutMode('half_month')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  payoutMode === 'half_month'
                    ? 'bg-orange-500 text-black shadow-md shadow-orange-500/30 font-black'
                    : 'hover:text-white'
                }`}
              >
                استحقاق أسبوعين (نصف شهر)
              </button>
              <button
                onClick={() => onChangePayoutMode('full_month')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  payoutMode === 'full_month'
                    ? 'bg-orange-500 text-black shadow-md shadow-orange-500/30 font-black'
                    : 'hover:text-white'
                }`}
              >
                الراتب الكامل الشهري
              </button>
            </div>

            <button
              onClick={() => exportReportToCSV(filteredRows, activePeriod.title, settings)}
              className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white font-bold rounded-xl text-xs flex items-center gap-2 border border-zinc-700 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4 text-orange-400" />
              <span>تصدير CSV / Excel</span>
            </button>

            <button
              onClick={onOpenPrintModal}
              className="px-4 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-orange-600/20 transition-all cursor-pointer border border-orange-400/30"
            >
              <Printer className="w-4 h-4" />
              <span>معاينة للطباعة</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Net Payroll */}
        <div className="bg-zinc-900 border border-orange-500/30 rounded-2xl p-4 shadow-lg shadow-black/40 relative overflow-hidden group hover:border-orange-500/60 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400">صافي المبالغ المستحقة</span>
            <div className="p-2.5 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/20">
              <Banknote className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white tracking-tight text-orange-400">
              {formatCurrency(totalNetSalary, settings.currency)}
            </div>
            <p className="text-[11px] text-zinc-500 mt-1">
              مجموع صافي رواتب الموظفين بعد الخصم والإضافي والسلف
            </p>
          </div>
        </div>

        {/* Total Advances */}
        <div className="bg-zinc-900 border border-amber-500/30 rounded-2xl p-4 shadow-lg shadow-black/40 relative overflow-hidden group hover:border-amber-500/60 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400">إجمالي السلف المقترضة</span>
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Banknote className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-amber-300 tracking-tight">
              {formatCurrency(totalAdvances, settings.currency)}
            </div>
            <p className="text-[11px] text-zinc-500 mt-1">
              إجمالي المبالغ المستقطعة كـ سُلف خلال أسبوعين
            </p>
          </div>
        </div>

        {/* Total Overtime */}
        <div className="bg-zinc-900 border border-emerald-500/30 rounded-2xl p-4 shadow-lg shadow-black/40 relative overflow-hidden group hover:border-emerald-500/60 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400">إجمالي مبالغ الإضافي</span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-emerald-400 tracking-tight">
              {formatCurrency(totalOvertime, settings.currency)}
            </div>
            <p className="text-[11px] text-zinc-500 mt-1">
              مجموع {totalOvertimeHours} ساعة عمل إضافية بالدورة
            </p>
          </div>
        </div>

        {/* Attendance Rate */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 shadow-lg shadow-black/40 relative overflow-hidden group hover:border-orange-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400">نسبة الانضباط والحضور</span>
            <div className="p-2.5 rounded-xl bg-zinc-800 text-zinc-300">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="text-2xl font-black text-white tracking-tight">
              %{attendancePercentage}
            </div>
            <div className="text-xs text-zinc-400 font-bold">
              {totalAttendedDays} يوم حضور / {totalAbsentDays} غياب
            </div>
          </div>
          <div className="w-full bg-zinc-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-orange-500 to-emerald-400 h-full rounded-full"
              style={{ width: `${attendancePercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute right-3.5 top-3.5 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="البحث باسم الموظف، التسلسل، الوظيفة..."
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-orange-500 text-white placeholder-zinc-500 text-xs rounded-xl pr-10 pl-4 py-2.5 focus:outline-none transition-all"
          />
        </div>

        {/* Department Filter */}
        <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto">
          <SlidersHorizontal className="w-4 h-4 text-orange-400 flex-shrink-0" />
          <span className="text-xs font-bold text-zinc-400 flex-shrink-0">القسم:</span>
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-orange-500 cursor-pointer"
          >
            <option value="ALL">جميع الأقسام ({reportRows.length})</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
          <span className="text-xs text-zinc-500 flex-shrink-0 font-medium">
            عرض {filteredRows.length} من أصل {reportRows.length} موظف
          </span>
        </div>
      </div>

      {/* Main Bi-Weekly Ready Report Table (Required 9 Columns) */}
      <div className="bg-zinc-900 border border-orange-500/20 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden">
        <div className="px-5 py-4 bg-zinc-950/80 border-b border-orange-500/20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500 animate-pulse" />
            <h3 className="text-sm font-black text-white">
              جدول تقرير الحضور والرواتب الدورية - كل أسبوعين
            </h3>
          </div>
          <span className="text-[11px] text-orange-400 font-bold bg-orange-500/10 border border-orange-500/20 px-2.5 py-1 rounded-lg">
            نموذج تقارير جاهزة ومحسوبة تلقائياً
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-zinc-950 text-zinc-300 text-xs font-black border-b border-zinc-800 tracking-wider">
                <th className="p-3 text-center w-12 border-l border-zinc-800/60">
                  # التسلسل
                </th>
                <th className="p-3 border-l border-zinc-800/60">الاسم الثلاثي والوظيفة</th>
                <th className="p-3 text-left border-l border-zinc-800/60">
                  المبلغ (الراتب)
                </th>
                <th className="p-3 text-left border-l border-zinc-800/60 bg-amber-950/20 text-amber-300">
                  السلفة المقترضة
                </th>
                <th className="p-3 text-center border-l border-zinc-800/60 bg-red-950/20 text-red-300">
                  عدد أيام الغياب
                </th>
                <th className="p-3 text-center border-l border-zinc-800/60 bg-emerald-950/20 text-emerald-300">
                  عدد أيام الحضور
                </th>
                <th className="p-3 text-left border-l border-zinc-800/60 bg-blue-950/20 text-blue-300">
                  الإضافي
                </th>
                <th className="p-3 text-left border-l border-zinc-800/60 bg-emerald-950/30 text-emerald-300">
                  المكافأة
                </th>
                <th className="p-3 text-left border-l border-zinc-800/60 bg-red-950/30 text-rose-300">
                  الاستقطاعات
                </th>
                <th className="p-3 text-left bg-orange-500/20 text-orange-300 font-black">
                  صافي المستحق
                </th>
                <th className="p-3 text-center w-24">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 text-xs font-medium">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={11} className="p-8 text-center text-zinc-500 font-medium">
                    لا توجد بيانات مطابقة للبحث أو الفلتر المحدد.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr
                    key={row.employeeId}
                    className="hover:bg-zinc-800/50 transition-colors group"
                  >
                    {/* 1. التسلسل */}
                    <td className="p-3 text-center font-bold text-zinc-400 bg-zinc-950/40 border-l border-zinc-800/60">
                      {row.serialNo}
                    </td>

                    {/* 2. الاسم */}
                    <td className="p-3 border-l border-zinc-800/60">
                      <div className="font-bold text-white text-sm">{row.employeeName}</div>
                      <div className="text-[11px] text-zinc-400 mt-0.5 flex items-center gap-1.5">
                        <span>{row.position}</span>
                        <span className="text-zinc-600">•</span>
                        <span className="text-orange-400/80">{row.department}</span>
                      </div>
                    </td>

                    {/* 3. المبلغ (الراتب) */}
                    <td className="p-3 text-left border-l border-zinc-800/60 font-semibold text-zinc-200 dir-ltr">
                      <div>{formatCurrency(row.baseSalary, settings.currency)}</div>
                      <div className="text-[10px] text-zinc-500">
                        {payoutMode === 'half_month'
                          ? `استحقاق أسبوعين: ${formatCurrency(row.baseSalary / 2, '')}`
                          : `اليومي: ${formatCurrency(row.dailyRate, '')}`}
                      </div>
                    </td>

                    {/* 4. السلفة المقترضة */}
                    <td className="p-3 text-left border-l border-zinc-800/60 bg-amber-950/10 font-bold dir-ltr">
                      {row.advanceLoan > 0 ? (
                        <span className="text-amber-400 font-extrabold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                          - {formatCurrency(row.advanceLoan, settings.currency)}
                        </span>
                      ) : (
                        <span className="text-zinc-600">0 {settings.currency}</span>
                      )}
                    </td>

                    {/* 5. عدد أيام الغياب */}
                    <td className="p-3 text-center border-l border-zinc-800/60 bg-red-950/10">
                      {row.daysAbsent > 0 ? (
                        <span className="inline-flex items-center gap-1 font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{row.daysAbsent} أيام</span>
                        </span>
                      ) : (
                        <span className="text-zinc-500">0</span>
                      )}
                    </td>

                    {/* 6. عدد أيام الحضور */}
                    <td className="p-3 text-center border-l border-zinc-800/60 bg-emerald-950/10">
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{row.daysAttended} أيام</span>
                      </span>
                    </td>

                    {/* 7. الإضافي */}
                    <td className="p-3 text-left border-l border-zinc-800/60 bg-blue-950/10 font-bold dir-ltr">
                      {row.overtimeAmount > 0 ? (
                        <div>
                          <div className="text-emerald-400 font-bold">
                            + {formatCurrency(row.overtimeAmount, settings.currency)}
                          </div>
                          <div className="text-[10px] text-blue-300 font-normal">
                            ({row.overtimeHours} ساعة عمل)
                          </div>
                        </div>
                      ) : (
                        <span className="text-zinc-600">0 {settings.currency}</span>
                      )}
                    </td>

                    {/* 8. المكافأة */}
                    <td className="p-3 text-left border-l border-zinc-800/60 bg-emerald-950/20 font-bold dir-ltr">
                      {row.bonusAmount && row.bonusAmount > 0 ? (
                        <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-extrabold">
                          + {formatCurrency(row.bonusAmount, settings.currency)}
                        </span>
                      ) : (
                        <span className="text-zinc-600">0 {settings.currency}</span>
                      )}
                    </td>

                    {/* 9. الاستقطاعات */}
                    <td className="p-3 text-left border-l border-zinc-800/60 bg-red-950/20 font-bold dir-ltr">
                      {row.deductions > 0 ? (
                        <span className="text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                          - {formatCurrency(row.deductions, settings.currency)}
                        </span>
                      ) : (
                        <span className="text-zinc-600">0 {settings.currency}</span>
                      )}
                    </td>

                    {/* 10. صافي المستحق */}
                    <td className="p-3 text-left font-black text-sm bg-orange-500/10 text-orange-400 dir-ltr border-l border-orange-500/30">
                      <div className="text-orange-400 font-black text-base">
                        {formatCurrency(row.netSalary, settings.currency)}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="p-2 text-center">
                      <div className="flex items-center justify-center gap-1">
                        {onOpenQrModal && (
                          <button
                            onClick={() => onOpenQrModal(row.employeeId)}
                            className="p-1 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded"
                            title="عرض وتنزيل باركود الموظف"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => onOpenAdvanceModalForEmp(row.employeeId)}
                          className="px-2 py-1 bg-amber-950/40 text-amber-300 hover:bg-amber-800 hover:text-white rounded text-[10px] font-bold border border-amber-500/30 transition-all cursor-pointer"
                          title="إضافة سلفة مقترضة لهذا الموظف"
                        >
                          + سلفة
                        </button>
                        <button
                          onClick={() => onOpenDeductionModalForEmp(row.employeeId)}
                          className="px-2 py-1 bg-rose-950/40 text-rose-300 hover:bg-rose-800 hover:text-white rounded text-[10px] font-bold border border-rose-500/30 transition-all cursor-pointer"
                          title="إضافة استقطاع أو خصم"
                        >
                          + استقطاع
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>

            {/* Table Footer Summary Totals */}
            <tfoot>
              <tr className="bg-zinc-950 font-black text-xs text-white border-t-2 border-orange-500/40">
                <td colSpan={2} className="p-4 text-right text-orange-400 text-sm">
                  المجموع الكلي للتقرير ({filteredRows.length} موظف):
                </td>
                <td className="p-4 text-left text-zinc-300 dir-ltr">
                  {formatCurrency(
                    filteredRows.reduce((sum, r) => sum + r.baseSalary, 0),
                    settings.currency
                  )}
                </td>
                <td className="p-4 text-left text-amber-400 dir-ltr bg-amber-950/30">
                  {formatCurrency(totalAdvances, settings.currency)}
                </td>
                <td className="p-4 text-center text-rose-400 bg-red-950/30">
                  {totalAbsentDays} أيام
                </td>
                <td className="p-4 text-center text-emerald-400 bg-emerald-950/30">
                  {totalAttendedDays} أيام
                </td>
                <td className="p-4 text-left text-emerald-400 dir-ltr bg-blue-950/30">
                  {formatCurrency(totalOvertime, settings.currency)}
                </td>
                <td className="p-4 text-left text-emerald-400 dir-ltr bg-emerald-950/30">
                  {formatCurrency(totalBonuses, settings.currency)}
                </td>
                <td className="p-4 text-left text-rose-400 dir-ltr bg-red-950/40">
                  {formatCurrency(totalDeductions, settings.currency)}
                </td>
                <td className="p-4 text-left text-orange-400 font-extrabold text-lg dir-ltr bg-orange-500/20 border-l border-orange-500/40">
                  {formatCurrency(totalNetSalary, settings.currency)}
                </td>
                <td className="p-4 bg-zinc-950"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Explanatory Calculation Guide Box */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4 text-xs text-zinc-400 space-y-2">
        <div className="flex items-center gap-2 text-orange-400 font-bold text-sm">
          <HelpCircle className="w-4 h-4" />
          <span>آلية الحساب المعادلة الرياضية للتقرير الدوري:</span>
        </div>
        <p className="leading-relaxed">
          • <strong className="text-zinc-200">صافي المستحق</strong> = (استحقاق الدورة الدورية
          {payoutMode === 'half_month' ? ' = الراتب الأساسي ÷ 2' : ' = الراتب الأساسي كامل'}) +
          (مبلغ ساعات العمل الإضافي) - (السلفة المقترضة) - (الاستقطاعات والخصومات والتأخيرات + خصم أيام الغياب [عدد الغياب × أجر اليوم]).
        </p>
      </div>
    </div>
  );
};
