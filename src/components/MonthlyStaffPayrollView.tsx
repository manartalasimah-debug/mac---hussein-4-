import React, { useState } from 'react';
import { Employee, AdvanceLoan, Deduction, Bonus, AppSettings, MonthlyStaffPayrollRow } from '../types';
import { formatCurrency } from '../utils/reportCalculator';
import {
  Users,
  Printer,
  Search,
  CheckCircle2,
  Clock,
  DollarSign,
  Building2,
  HardHat,
  Award,
  MinusCircle,
  FileSpreadsheet,
  X,
  Briefcase,
  Layers,
  QrCode,
} from 'lucide-react';
import { MacLogo } from './MacLogo';

interface MonthlyStaffPayrollViewProps {
  employees: Employee[];
  advances: AdvanceLoan[];
  deductions: Deduction[];
  bonuses: Bonus[];
  settings: AppSettings;
  onOpenAdvanceModal: (empId: string) => void;
  onOpenDeductionModal: (empId: string) => void;
  onOpenBonusModal: (empId: string) => void;
  onOpenQrModal?: (employee: Employee) => void;
}

export const MonthlyStaffPayrollView: React.FC<MonthlyStaffPayrollViewProps> = ({
  employees,
  advances,
  deductions,
  bonuses,
  settings,
  onOpenAdvanceModal,
  onOpenDeductionModal,
  onOpenBonusModal,
  onOpenQrModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [paidStatuses, setPaidStatuses] = useState<Record<string, 'paid' | 'pending' | 'partially_paid'>>({});

  // Filter only Engineers & Admin staff (or positions/departments containing مهندس, إدارة, حسابات, مدير)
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

  // Calculate monthly rows for engineers & admin staff
  const staffRows: MonthlyStaffPayrollRow[] = engineerAdminStaff.map((emp, idx) => {
    const empAdvances = advances.filter((a) => a.employeeId === emp.id).reduce((s, a) => s + a.amount, 0);
    const empDeductions = deductions.filter((d) => d.employeeId === emp.id).reduce((s, d) => s + d.amount, 0);
    const empBonuses = bonuses.filter((b) => b.employeeId === emp.id).reduce((s, b) => s + b.amount, 0);

    const netMonthlyPay = Math.max(0, emp.baseSalary + empBonuses - empAdvances - empDeductions);
    const status = paidStatuses[emp.id] || 'pending';

    return {
      serialNo: idx + 1,
      employeeId: emp.id,
      employeeName: emp.name,
      position: emp.position,
      department: emp.department,
      monthlyBaseSalary: emp.baseSalary,
      advances: empAdvances,
      deductions: empDeductions,
      bonuses: empBonuses,
      netMonthlyPay,
      paymentStatus: status,
    };
  });

  const filteredRows = staffRows.filter((r) =>
    r.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalBaseSalary = filteredRows.reduce((sum, r) => sum + r.monthlyBaseSalary, 0);
  const totalAdvances = filteredRows.reduce((sum, r) => sum + r.advances, 0);
  const totalDeductions = filteredRows.reduce((sum, r) => sum + r.deductions, 0);
  const totalBonuses = filteredRows.reduce((sum, r) => sum + r.bonuses, 0);
  const totalNetPayable = filteredRows.reduce((sum, r) => sum + r.netMonthlyPay, 0);

  const toggleStatus = (empId: string) => {
    setPaidStatuses((prev) => ({
      ...prev,
      [empId]: prev[empId] === 'paid' ? 'pending' : 'paid',
    }));
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-zinc-900 via-zinc-900 to-amber-950/40 border border-amber-500/30 p-5 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold mb-1">
            <Briefcase className="w-3.5 h-3.5" />
            <span>قسم معزول: كادر المهندسين والموظفين الإداريين</span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white">
            الرواتب الشهرية الثابتة للكادر الهندسي والإداري
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            ترتيب وجدولة خاصة بالرواتب الشهرية المقطوعة للمهندسين، مدراء المشاريع، المحاسبين والإداريين
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowPrintModal(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-black text-xs rounded-xl shadow-lg flex items-center gap-2 transition-all cursor-pointer border border-amber-400/30"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة تقرير رواتب المهندسين الرسمي</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-bold">
            <span>عدد الكادر الهندسي والإداري</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-black text-white">{filteredRows.length} موظف ومهندس</div>
          <p className="text-[11px] text-zinc-500">رواتب مقطوعة شهرية ثابتة</p>
        </div>

        <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-bold">
            <span>مجموع الرواتب الأساسية</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-black text-amber-400 dir-ltr">
            {formatCurrency(totalBaseSalary, settings.currency)}
          </div>
          <p className="text-[11px] text-zinc-500">قبل الاستقطاعات والمكافآت</p>
        </div>

        <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-bold">
            <span>السلف والخصومات والبدلات</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-black text-emerald-400 dir-ltr">
            +{formatCurrency(totalBonuses, '')} / -{formatCurrency(totalAdvances + totalDeductions, '')}
          </div>
          <p className="text-[11px] text-zinc-500">السلف المستقطعة والبدلات التقديرية</p>
        </div>

        <div className="bg-zinc-900/90 border border-amber-500/40 p-4 rounded-2xl space-y-1 bg-gradient-to-br from-amber-950/20 to-zinc-900">
          <div className="flex items-center justify-between text-zinc-300 text-xs font-bold">
            <span>صافي المستحق الشهري للكادر</span>
            <div className="p-2 rounded-xl bg-orange-500/20 text-orange-400">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-orange-400 dir-ltr">
            {formatCurrency(totalNetPayable, settings.currency)}
          </div>
          <p className="text-[11px] text-amber-300">المبلغ النهائي الصافي المعتمد للصرف</p>
        </div>
      </div>

      {/* Main Table Section */}
      <div className="bg-zinc-900/90 border border-zinc-800 p-5 rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <h3 className="text-sm font-black text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-400" />
            <span>جدول كشف الرواتب الشهرية لكادر المهندسين والإدارة</span>
          </h3>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute right-3 top-2.5 text-zinc-500" />
            <input
              type="text"
              placeholder="بحث بالاسم، الوظيفة، أو القسم..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 pr-9 pl-3 py-2 text-xs text-white rounded-xl focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto border border-zinc-800 rounded-xl">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-zinc-950 text-zinc-300 text-xs font-black border-b border-zinc-800">
                <th className="p-3 text-center w-10 border-l border-zinc-800/60">#</th>
                <th className="p-3 border-l border-zinc-800/60">الاسم والصفة الهندسية / الإدارية</th>
                <th className="p-3 border-l border-zinc-800/60 text-left">الراتب الشهري الثابت</th>
                <th className="p-3 border-l border-zinc-800/60 text-left text-amber-400">السلف الذمية</th>
                <th className="p-3 border-l border-zinc-800/60 text-left text-emerald-400">المكافآت والبدلات</th>
                <th className="p-3 border-l border-zinc-800/60 text-left text-rose-400">الاستقطاعات</th>
                <th className="p-3 border-l border-zinc-800/60 text-left text-orange-400 bg-orange-950/20 font-extrabold">
                  صافي الراتب المستحق
                </th>
                <th className="p-3 text-center border-l border-zinc-800/60">حالة الصرف</th>
                <th className="p-3 text-center w-32">إجراءات سريعة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 text-xs font-medium">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-zinc-500 font-bold">
                    لا يوجد كادر إداري أو مهندسين مطابق للبحث.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr key={row.employeeId} className="hover:bg-zinc-800/40 transition-colors">
                    <td className="p-3 text-center font-bold text-zinc-400 bg-zinc-950/40 border-l border-zinc-800/60">
                      {row.serialNo}
                    </td>

                    <td className="p-3 border-l border-zinc-800/60">
                      <div className="font-black text-white text-sm">{row.employeeName}</div>
                      <div className="text-[11px] text-amber-400/90 font-bold mt-0.5">
                        {row.position} • <span className="text-zinc-400">{row.department}</span>
                      </div>
                    </td>

                    <td className="p-3 border-l border-zinc-800/60 text-left dir-ltr font-mono font-bold text-zinc-200">
                      {formatCurrency(row.monthlyBaseSalary, settings.currency)}
                    </td>

                    <td className="p-3 border-l border-zinc-800/60 text-left dir-ltr font-mono font-bold text-amber-400">
                      {row.advances > 0 ? formatCurrency(row.advances, '') : '—'}
                    </td>

                    <td className="p-3 border-l border-zinc-800/60 text-left dir-ltr font-mono font-bold text-emerald-400">
                      {row.bonuses > 0 ? formatCurrency(row.bonuses, '') : '—'}
                    </td>

                    <td className="p-3 border-l border-zinc-800/60 text-left dir-ltr font-mono font-bold text-rose-400">
                      {row.deductions > 0 ? formatCurrency(row.deductions, '') : '—'}
                    </td>

                    <td className="p-3 border-l border-zinc-800/60 text-left dir-ltr font-mono font-black text-sm text-orange-400 bg-orange-950/10">
                      {formatCurrency(row.netMonthlyPay, settings.currency)}
                    </td>

                    <td className="p-3 text-center border-l border-zinc-800/60">
                      <button
                        onClick={() => toggleStatus(row.employeeId)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black inline-flex items-center gap-1 transition-all cursor-pointer ${
                          row.paymentStatus === 'paid'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                            : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                        }`}
                      >
                        {row.paymentStatus === 'paid' ? (
                          <>
                            <CheckCircle2 className="w-3 h-3" />
                            <span>تم الصرف</span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-3 h-3" />
                            <span>قيد الانتظار</span>
                          </>
                        )}
                      </button>
                    </td>

                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        {onOpenQrModal && (
                          <button
                            onClick={() => {
                              const emp = employees.find((e) => e.id === row.employeeId);
                              if (emp) onOpenQrModal(emp);
                            }}
                            className="p-1 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded"
                            title="الباركود الإلكتروني"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => onOpenAdvanceModal(row.employeeId)}
                          className="px-2 py-1 text-[10px] bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 rounded border border-amber-500/30 font-bold"
                          title="إضافة سلفة"
                        >
                          + سلفة
                        </button>
                        <button
                          onClick={() => onOpenBonusModal(row.employeeId)}
                          className="px-2 py-1 text-[10px] bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 rounded border border-emerald-500/30 font-bold"
                          title="إضافة مكافأة"
                        >
                          + بدلات
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {filteredRows.length > 0 && (
              <tfoot>
                <tr className="bg-zinc-950 font-black text-xs text-white border-t border-zinc-800">
                  <td colSpan={2} className="p-3 text-right">
                    إجمالي رواتب المهندسين والإداريين:
                  </td>
                  <td className="p-3 text-left dir-ltr font-mono">{formatCurrency(totalBaseSalary, settings.currency)}</td>
                  <td className="p-3 text-left dir-ltr font-mono text-amber-400">{formatCurrency(totalAdvances, '')}</td>
                  <td className="p-3 text-left dir-ltr font-mono text-emerald-400">{formatCurrency(totalBonuses, '')}</td>
                  <td className="p-3 text-left dir-ltr font-mono text-rose-400">{formatCurrency(totalDeductions, '')}</td>
                  <td className="p-3 text-left dir-ltr font-mono text-orange-400 text-sm bg-orange-950/20">
                    {formatCurrency(totalNetPayable, settings.currency)}
                  </td>
                  <td colSpan={2}></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Official Printable Engineers & Admin Salary Report Modal */}
      {showPrintModal && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-start overflow-y-auto p-4 print:p-0 print:bg-white print:static print:overflow-visible">
          {/* Top Bar */}
          <div className="w-full max-w-5xl flex items-center justify-between mb-4 print:hidden bg-zinc-900 border border-amber-500/30 p-4 rounded-2xl shadow-xl">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl">
                <Printer className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white">
                  معاينة طباعة تقرير رواتب المهندسين والموظفين الإداريين
                </h3>
                <p className="text-xs text-zinc-400">
                  جدول مصادق رسمي يتضمن كودات اليسار وجداول مثخنة التحديد للمصادقة الإدارية
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة المستند (PDF)</span>
              </button>

              <button
                onClick={() => setShowPrintModal(false)}
                className="p-2 text-zinc-400 hover:text-white bg-zinc-800 rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Printable Document Box */}
          <div className="w-full max-w-5xl bg-white text-zinc-950 p-8 rounded-xl shadow-2xl space-y-6 dir-rtl print:shadow-none print:w-full print:p-0 font-sans border-4 border-zinc-950">
            {/* Header with LEFT CODES */}
            <div className="border-b-4 border-zinc-950 pb-4 space-y-3">
              <div className="flex items-start justify-between gap-4">
                {/* Right side: Company Header */}
                <div className="text-right space-y-1">
                  <h1 className="text-xl font-black text-zinc-950 leading-tight">
                    شركة منارة العاصمة للمقاولات العامة المحدودة
                  </h1>
                  <div className="text-xs font-black text-orange-600 tracking-wider">
                    MAC / ENG.HUSSEIN
                  </div>
                  <div className="text-xs font-black text-zinc-800">
                    كشف الرواتب الشهرية والمستحقات المقطوعة للكادر الهندسي والإداري
                  </div>
                </div>

                {/* Center: Emblem Logo */}
                <div className="flex flex-col items-center justify-center">
                  <MacLogo size="md" showText={false} />
                </div>

                {/* Left side: Codes Stack (PIN, PN, DATE strictly on the LEFT) */}
                <div className="text-left space-y-1 font-mono font-bold text-xs text-zinc-950 dir-ltr bg-zinc-100 border-2 border-zinc-950 p-2.5 rounded-lg shadow-sm">
                  <div className="text-orange-700 font-extrabold">
                    <span className="text-zinc-600 font-bold">PIN: </span>
                    MACP-2026-ENG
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
                <span>تاريخ إصدار المستند: {todayStr}</span>
                <span>إجمالي الكادر الهندسي والإداري المدرج: {filteredRows.length} شخص</span>
              </div>
            </div>

            {/* Thickened 2px Border Table */}
            <table className="w-full text-right border-collapse border-2 border-zinc-950 text-xs">
              <thead>
                <tr className="bg-zinc-200 text-zinc-950 font-black border-b-2 border-zinc-950 text-[11px]">
                  <th className="p-2.5 text-center w-10 border-l-2 border-zinc-950 border-b-2">#</th>
                  <th className="p-2.5 border-l-2 border-zinc-950 border-b-2">الاسم والصفة الهندسية / الإدارية</th>
                  <th className="p-2.5 text-left border-l-2 border-zinc-950 border-b-2">الراتب الشهري الثابت</th>
                  <th className="p-2.5 text-left border-l-2 border-zinc-950 border-b-2">السلف الذمية</th>
                  <th className="p-2.5 text-left border-l-2 border-zinc-950 border-b-2">المكافآت والبدلات</th>
                  <th className="p-2.5 text-left border-l-2 border-zinc-950 border-b-2">الاستقطاعات</th>
                  <th className="p-2.5 text-left bg-orange-200 text-orange-950 font-black w-32 border-b-2 border-zinc-950">
                    صافي الراتب المستحق ({settings.currency})
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-zinc-950 text-xs font-bold text-zinc-950">
                {filteredRows.map((row) => (
                  <tr key={row.employeeId} className="even:bg-zinc-100">
                    <td className="p-2 text-center font-black text-zinc-950 bg-zinc-100 border-l-2 border-zinc-950">
                      {row.serialNo}
                    </td>
                    <td className="p-2 border-l-2 border-zinc-950 font-black">
                      <div>{row.employeeName}</div>
                      <div className="text-[10px] text-zinc-700 font-bold">
                        {row.position} — {row.department}
                      </div>
                    </td>
                    <td className="p-2 text-left border-l-2 border-zinc-950 font-mono">
                      {formatCurrency(row.monthlyBaseSalary, settings.currency)}
                    </td>
                    <td className="p-2 text-left border-l-2 border-zinc-950 font-mono text-amber-900">
                      {row.advances > 0 ? formatCurrency(row.advances, '') : '—'}
                    </td>
                    <td className="p-2 text-left border-l-2 border-zinc-950 font-mono text-emerald-900">
                      {row.bonuses > 0 ? formatCurrency(row.bonuses, '') : '—'}
                    </td>
                    <td className="p-2 text-left border-l-2 border-zinc-950 font-mono text-rose-900">
                      {row.deductions > 0 ? formatCurrency(row.deductions, '') : '—'}
                    </td>
                    <td className="p-2 text-left font-black dir-ltr text-orange-950 bg-orange-100/80 border-l-2 border-zinc-950">
                      {formatCurrency(row.netMonthlyPay, settings.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-zinc-950 text-white font-black text-xs border-t-4 border-zinc-950">
                  <td colSpan={6} className="p-3 text-right">
                    إجمالي صافي مستحقات كادر المهندسين والإدارة:
                  </td>
                  <td className="p-3 text-left dir-ltr text-orange-300 font-black text-sm bg-orange-950">
                    {formatCurrency(totalNetPayable, settings.currency)}
                  </td>
                </tr>
              </tfoot>
            </table>

            {/* Signatures */}
            <div className="pt-8 border-t-2 border-zinc-950 space-y-4">
              <h4 className="text-xs font-black text-zinc-950 text-center underline">
                مصادقة وتوقيع الإدارة العامة (شركة منارة العاصمة للمقاولات العامة المحدودة)
              </h4>

              <div className="grid grid-cols-2 gap-8 text-center text-xs font-black text-zinc-950">
                <div className="p-4 border-2 border-zinc-950 rounded-xl bg-zinc-50 space-y-5">
                  <span className="text-zinc-700 block text-xs font-black">مدير الإدارة</span>
                  <div className="font-black text-sm text-zinc-950">{settings.adminManager || 'المهندس حسين علاء'}</div>
                  <div className="pt-4 border-t-2 border-zinc-950 text-xs text-zinc-600 font-mono">
                    التوقيع: ...................................
                  </div>
                </div>

                <div className="p-4 border-2 border-zinc-950 rounded-xl bg-zinc-50 space-y-5">
                  <span className="text-zinc-700 block text-xs font-black">المدير المفوض</span>
                  <div className="font-black text-sm text-zinc-950">{settings.managingDirector || 'المهندس محمد الوائلي'}</div>
                  <div className="pt-4 border-t-2 border-zinc-950 text-xs text-zinc-600 font-mono">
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
