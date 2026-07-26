import React from 'react';
import { PayrollReportRow, BiWeeklyPeriod, AppSettings } from '../types';
import { formatCurrency } from '../utils/reportCalculator';
import { Printer, X } from 'lucide-react';
import { MacLogo } from './MacLogo';

interface PrintableReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportRows: PayrollReportRow[];
  activePeriod: BiWeeklyPeriod;
  settings: AppSettings;
  payoutMode: 'half_month' | 'full_month';
}

export const PrintableReportModal: React.FC<PrintableReportModalProps> = ({
  isOpen,
  onClose,
  reportRows,
  activePeriod,
  settings,
  payoutMode,
}) => {
  if (!isOpen) return null;

  const totalNetSalary = reportRows.reduce((sum, r) => sum + r.netSalary, 0);
  const totalAdvances = reportRows.reduce((sum, r) => sum + r.advanceLoan, 0);
  const totalOvertime = reportRows.reduce((sum, r) => sum + r.overtimeAmount, 0);
  const totalBonuses = reportRows.reduce((sum, r) => sum + r.bonusAmount, 0);
  const totalDeductions = reportRows.reduce((sum, r) => sum + r.deductions, 0);
  const totalAttendedDays = reportRows.reduce((sum, r) => sum + r.daysAttended, 0);
  const totalAbsentDays = reportRows.reduce((sum, r) => sum + r.daysAbsent, 0);

  const handlePrint = () => {
    window.print();
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-start overflow-y-auto p-4 sm:p-6 print:p-0 print:bg-white print:static print:overflow-visible">
      {/* Top Action Bar (Hidden in Print) */}
      <div className="w-full max-w-5xl flex items-center justify-between mb-4 print:hidden bg-zinc-900 border border-orange-500/30 p-4 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-500/10 text-orange-400 rounded-xl">
            <Printer className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white">معاينة طباعة تقرير القسم والرواتب الرسمية (MAC)</h3>
            <p className="text-xs text-zinc-400">
              مستند جاهز للطباعة بـ 15 يوماً (13 يوم عمل بدون الجمعة) وتواقيق الإدارة الهندسية
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="px-5 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-orange-600/30 flex items-center gap-2 cursor-pointer transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة المستند الآن (PDF / Paper)</span>
          </button>

          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white bg-zinc-800 rounded-xl cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Official Document Paper Printable Box */}
      <div className="w-full max-w-5xl bg-white text-zinc-900 p-8 rounded-xl shadow-2xl space-y-6 dir-rtl print:shadow-none print:w-full print:p-0 print:m-0 font-sans border border-zinc-300">
        
        {/* Header with Centered Logo, Company Name & Left-aligned Codes */}
        <div className="border-b-2 border-zinc-900 pb-5 space-y-4">
          <div className="flex items-start justify-between gap-4">
            
            {/* Right side: Official Company Title */}
            <div className="text-right space-y-1">
              <h1 className="text-xl font-black text-zinc-900 leading-tight">
                شركة منارة العاصمة للمقاولات العامة المحدودة
              </h1>
              <div className="text-xs font-black text-orange-600 tracking-wider">
                MAC / ENG.HUSSEIN
              </div>
              <div className="text-[11px] font-bold text-zinc-600">
                جدول رواتب وحضور كادر الموقع والمهندسين
              </div>
            </div>

            {/* Center: MAC Logo Emblem */}
            <div className="flex flex-col items-center justify-center">
              <MacLogo size="md" showText={false} />
            </div>

            {/* Left side: Codes Stack (PIN, PN, DATE all strictly on the Left) */}
            <div className="text-left space-y-1 font-mono font-bold text-xs text-zinc-900 dir-ltr bg-zinc-50 border border-zinc-300 p-2.5 rounded-lg shadow-sm">
              <div className="text-orange-700 font-extrabold">
                <span className="text-zinc-500 font-normal">PIN: </span>
                MACP-2026-{activePeriod.sectionType === 'section_1' ? 'P1' : activePeriod.sectionType === 'section_2' ? 'P2' : 'PERIOD'}
              </div>
              <div>
                <span className="text-zinc-500 font-normal">PN: </span>
                MAC{todayStr.replace(/-/g, '')}-P22
              </div>
              <div>
                <span className="text-zinc-500 font-normal">DATE: </span>
                {todayStr}
              </div>
            </div>
          </div>

          <div className="text-center pt-3 border-t border-zinc-200">
            <h2 className="text-lg font-black text-zinc-900">
              جدول رواتب وحضور القسم الأول (15 يوم)
            </h2>
            <div className="text-xs font-bold text-zinc-700 mt-1 flex items-center justify-center gap-4">
              <span className="bg-orange-100 text-orange-800 px-3 py-0.5 rounded-full border border-orange-300 font-extrabold">
                عدد أيام القسم الأول: 15 يوم (13 يوم عمل + عطلة الجمعة)
              </span>
              <span>الفترة: من {activePeriod.startDate} إلى {activePeriod.endDate}</span>
            </div>
          </div>
        </div>

        {/* Official 10-Column Printable Table */}
        <table className="w-full text-right border-collapse border-2 border-zinc-950 text-xs">
          <thead>
            <tr className="bg-zinc-800 text-white font-black text-[11px] border-b-2 border-zinc-950">
              <th className="p-2 border-2 border-zinc-950 text-center w-8">#</th>
              <th className="p-2 border-2 border-zinc-950">الاسم والصفة الوظيفية</th>
              <th className="p-2 border-2 border-zinc-950 text-left">الراتب الأساسي</th>
              <th className="p-2 border-2 border-zinc-950 text-left">السلفة المقترضة</th>
              <th className="p-2 border-2 border-zinc-950 text-center">أيام الغياب</th>
              <th className="p-2 border-2 border-zinc-950 text-center">أيام الحضور (من 13)</th>
              <th className="p-2 border-2 border-zinc-950 text-left">الإضافي</th>
              <th className="p-2 border-2 border-zinc-950 text-left bg-emerald-950 text-emerald-300">المكافأة / البونص</th>
              <th className="p-2 border-2 border-zinc-950 text-left">الاستقطاعات</th>
              <th className="p-2 border-2 border-zinc-950 text-left bg-zinc-900 text-orange-400 font-extrabold">
                صافي المستحق
              </th>
            </tr>
          </thead>
          <tbody className="font-bold text-zinc-950">
            {reportRows.map((row) => (
              <tr key={row.employeeId} className="border-b-2 border-zinc-950 text-zinc-950 hover:bg-zinc-50 even:bg-zinc-100/70">
                <td className="p-2 border-2 border-zinc-950 text-center font-black bg-zinc-100">
                  {row.serialNo}
                </td>
                <td className="p-2 border-2 border-zinc-950 font-black">
                  <div>{row.employeeName}</div>
                  <div className="text-[10px] text-zinc-600 font-bold">{row.position}</div>
                </td>
                <td className="p-2 border-2 border-zinc-950 text-left dir-ltr font-mono font-bold">
                  {formatCurrency(row.baseSalary, settings.currency)}
                </td>
                <td className="p-2 border-2 border-zinc-950 text-left dir-ltr font-mono font-bold text-amber-900">
                  {row.advanceLoan > 0 ? formatCurrency(row.advanceLoan, '') : '-'}
                </td>
                <td className="p-2 border-2 border-zinc-950 text-center font-black text-red-800">
                  {row.daysAbsent}
                </td>
                <td className="p-2 border-2 border-zinc-950 text-center font-black text-emerald-900">
                  {row.daysAttended} / 13
                </td>
                <td className="p-2 border-2 border-zinc-950 text-left dir-ltr font-mono font-bold text-emerald-900">
                  {row.overtimeAmount > 0 ? formatCurrency(row.overtimeAmount, '') : '-'}
                </td>
                <td className="p-2 border-2 border-zinc-950 text-left dir-ltr font-mono font-bold text-emerald-900 bg-emerald-50">
                  {row.bonusAmount > 0 ? formatCurrency(row.bonusAmount, '') : '-'}
                </td>
                <td className="p-2 border-2 border-zinc-950 text-left dir-ltr font-mono font-bold text-red-800">
                  {row.deductions > 0 ? formatCurrency(row.deductions, '') : '-'}
                </td>
                <td className="p-2 border-2 border-zinc-950 text-left dir-ltr font-mono font-black text-sm bg-orange-100 text-orange-950">
                  {formatCurrency(row.netSalary, settings.currency)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-zinc-950 text-white font-black text-xs border-t-4 border-zinc-950">
              <td colSpan={2} className="p-2.5 text-right border border-zinc-800">
                إجمالي التقرير النهائي ({reportRows.length} موظف):
              </td>
              <td className="p-2.5 text-left dir-ltr font-mono border border-zinc-800">
                {formatCurrency(
                  reportRows.reduce((s, r) => s + r.baseSalary, 0),
                  settings.currency
                )}
              </td>
              <td className="p-2.5 text-left dir-ltr font-mono text-amber-300 border border-zinc-800">
                {formatCurrency(totalAdvances, settings.currency)}
              </td>
              <td className="p-2.5 text-center text-red-300 border border-zinc-800">{totalAbsentDays}</td>
              <td className="p-2.5 text-center text-emerald-300 border border-zinc-800">{totalAttendedDays}</td>
              <td className="p-2.5 text-left dir-ltr font-mono text-emerald-300 border border-zinc-800">
                {formatCurrency(totalOvertime, settings.currency)}
              </td>
              <td className="p-2.5 text-left dir-ltr font-mono text-emerald-300 border border-zinc-800">
                {formatCurrency(totalBonuses, settings.currency)}
              </td>
              <td className="p-2.5 text-left dir-ltr font-mono text-red-300 border border-zinc-800">
                {formatCurrency(totalDeductions, settings.currency)}
              </td>
              <td className="p-2.5 text-left dir-ltr font-mono font-extrabold text-base bg-orange-600 text-white border border-orange-500">
                {formatCurrency(totalNetSalary, settings.currency)}
              </td>
            </tr>
          </tfoot>
        </table>

        {/* Engineers Official Signatures Block (Required 4 Signatures) */}
        <div className="pt-6 border-t-2 border-zinc-800 space-y-4">
          <h4 className="text-xs font-black text-zinc-900 text-center underline">
            مصادقة وتوقيع الهيئة الهندسية الإشرافية (شركة منارة العاصمة للمقاولات العامة المحدودة)
          </h4>

          <div className="grid grid-cols-4 gap-4 text-center text-xs font-bold text-zinc-800">
            {/* 1. مدير الإدارة */}
            <div className="p-3 border border-zinc-300 rounded-lg bg-zinc-50 space-y-6">
              <div>
                <span className="text-[10px] text-zinc-500 block">مدير الإدارة</span>
                <span className="font-extrabold text-zinc-900 text-xs">{settings.adminManager || 'المهندس حسين علاء'}</span>
              </div>
              <div className="border-t border-dashed border-zinc-400 pt-2 text-[10px] text-zinc-400">
                التوقيع والختم: ......................
              </div>
            </div>

            {/* 2. مدير المشاريع */}
            <div className="p-3 border border-zinc-300 rounded-lg bg-zinc-50 space-y-6">
              <div>
                <span className="text-[10px] text-zinc-500 block">مدير المشاريع</span>
                <span className="font-extrabold text-zinc-900 text-xs">{settings.projectsManager || 'المهندس طه وليد'}</span>
              </div>
              <div className="border-t border-dashed border-zinc-400 pt-2 text-[10px] text-zinc-400">
                التوقيع والختم: ......................
              </div>
            </div>

            {/* 3. مدير التنفيذ */}
            <div className="p-3 border border-zinc-300 rounded-lg bg-zinc-50 space-y-6">
              <div>
                <span className="text-[10px] text-zinc-500 block">مدير التنفيذ</span>
                <span className="font-extrabold text-zinc-900 text-xs">{settings.executionManager || 'المهندس يحيى محمد'}</span>
              </div>
              <div className="border-t border-dashed border-zinc-400 pt-2 text-[10px] text-zinc-400">
                التوقيع والختم: ......................
              </div>
            </div>

            {/* 4. المدير المفوض */}
            <div className="p-3 border border-zinc-300 rounded-lg bg-zinc-50 space-y-6">
              <div>
                <span className="text-[10px] text-zinc-500 block">المدير المفوض</span>
                <span className="font-extrabold text-zinc-900 text-xs">{settings.managingDirector || 'المهندس محمد الوائلي'}</span>
              </div>
              <div className="border-t border-dashed border-zinc-400 pt-2 text-[10px] text-zinc-400">
                التوقيع والختم: ......................
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
