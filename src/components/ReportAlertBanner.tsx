import React from 'react';
import { BiWeeklyPeriod, Employee, PayrollReportRow } from '../types';
import { AlertTriangle, Clock, UserX, UserCheck, ArrowLeft, ShieldAlert } from 'lucide-react';

interface ReportAlertBannerProps {
  activePeriod: BiWeeklyPeriod;
  reportRows?: PayrollReportRow[];
  employees?: Employee[];
  onNavigateToEmployees?: () => void;
}

export const ReportAlertBanner: React.FC<ReportAlertBannerProps> = ({
  activePeriod,
  reportRows,
  employees,
  onNavigateToEmployees,
}) => {
  // 1. Calculate days until period end date
  const calculateDaysUntilEnd = (endDateStr: string): number => {
    if (!endDateStr) return 999;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const parts = endDateStr.split('-');
    let endDate: Date;
    if (parts.length === 3) {
      endDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    } else {
      endDate = new Date(endDateStr);
    }
    endDate.setHours(0, 0, 0, 0);

    const diffTime = endDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const daysUntilEnd = calculateDaysUntilEnd(activePeriod?.endDate || '');
  const isPeriodEndingSoon = daysUntilEnd <= 5; // Triggered if 5 days or fewer remaining (or overdue)

  // 2. Identify employees without proper salary set (baseSalary <= 0 || dailyRate <= 0)
  const unconfiguredSalaryEmps: { id: string; name: string; position: string; department: string }[] = [];

  if (employees && employees.length > 0) {
    employees
      .filter((e) => e.active && (e.baseSalary <= 0 || e.dailyRate <= 0 || !e.baseSalary || !e.dailyRate))
      .forEach((e) => {
        unconfiguredSalaryEmps.push({
          id: e.id,
          name: e.name,
          position: e.position,
          department: e.department,
        });
      });
  } else if (reportRows && reportRows.length > 0) {
    reportRows
      .filter((r) => r.baseSalary <= 0 || r.dailyRate <= 0 || !r.baseSalary || !r.dailyRate)
      .forEach((r) => {
        unconfiguredSalaryEmps.push({
          id: r.employeeId,
          name: r.employeeName,
          position: r.position,
          department: r.department,
        });
      });
  }

  const hasSalaryAlert = unconfiguredSalaryEmps.length > 0;

  // If neither alert is active, don't display anything
  if (!isPeriodEndingSoon && !hasSalaryAlert) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-rose-950 via-red-950 to-rose-900 border-2 border-rose-500/80 rounded-2xl p-5 shadow-2xl shadow-rose-950/60 text-white relative overflow-hidden my-4 animate-fadeIn">
      {/* Background glow effect */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 space-y-4">
        {/* Banner Header */}
        <div className="flex items-center justify-between border-b border-rose-800/60 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/40 shadow-inner">
              <AlertTriangle className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <span>تنبيهات الإدارة والتقارير العاجلة</span>
              </h3>
              <p className="text-xs text-rose-200 mt-0.5">
                تنبيهات فورية لتجنب أخطاء الاحتساب واقتراب المواعيد النهائية للقسم
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isPeriodEndingSoon && (
              <span className="px-3 py-1 rounded-xl text-xs font-black bg-rose-500/30 text-rose-200 border border-rose-400/50 flex items-center gap-1.5 shadow-md">
                <Clock className="w-4 h-4 text-rose-300" />
                <span>
                  متبقي {daysUntilEnd > 0 ? `${daysUntilEnd} أيام` : daysUntilEnd === 0 ? 'اليوم فقط' : `منتهية منذ ${Math.abs(daysUntilEnd)} أيام`}
                </span>
              </span>
            )}
            {hasSalaryAlert && (
              <span className="px-3 py-1 rounded-xl text-xs font-black bg-rose-500/30 text-rose-200 border border-rose-400/50 flex items-center gap-1.5 shadow-md">
                <UserX className="w-4 h-4 text-rose-300" />
                <span>{unconfiguredSalaryEmps.length} موظف بدون راتب</span>
              </span>
            )}
          </div>
        </div>

        {/* Content Alerts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Alert 1: Period End Date Approaching */}
          {isPeriodEndingSoon && (
            <div className="bg-rose-900/50 border border-rose-500/50 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-black text-rose-300">
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                <span>اقتراب موعد نهاية الفترة الحالية (قبل 5 أيام)</span>
              </div>
              <p className="text-xs text-rose-100 font-medium leading-relaxed">
                {daysUntilEnd > 1 && (
                  <>
                    ⚠️ تنبيه عاجل: متبقي <strong className="text-amber-300 underline font-black">{daysUntilEnd} أيام</strong> على نهاية الفترة الحالية (<strong className="text-white">{activePeriod.endDate}</strong>). يرجى التأكد من توثيق جميع سجلات الحضور والإضافي قبل الإغلاق وصرف المستحقات.
                  </>
                )}
                {daysUntilEnd === 1 && (
                  <>
                    ⚠️ تنبيه هام جداً: متبقي <strong className="text-amber-300 underline font-black">يوم واحد فقط</strong> على نهاية الفترة الحالية (<strong className="text-white">{activePeriod.endDate}</strong>)!
                  </>
                )}
                {daysUntilEnd === 0 && (
                  <>
                    🚨 تنبيه حاسم: <strong className="text-amber-300 underline font-black">اليوم هو اليوم الأخير</strong> للفترة الحالية (<strong className="text-white">{activePeriod.endDate}</strong>)! يرجى اعتماد الجدول وإغلاق الفترة.
                  </>
                )}
                {daysUntilEnd < 0 && (
                  <>
                    🚨 تنبيه متأخر: انتهت الفترة الحالية منذ <strong className="text-amber-300 underline font-black">{Math.abs(daysUntilEnd)} أيام</strong> (<strong className="text-white">{activePeriod.endDate}</strong>)، ولم يتم إغلاق الدورة بعد!
                  </>
                )}
              </p>
            </div>
          )}

          {/* Alert 2: Unconfigured Salaries */}
          {hasSalaryAlert && (
            <div className="bg-rose-900/50 border border-rose-500/50 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-black text-rose-300">
                <div className="flex items-center gap-2">
                  <UserX className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>موظفون لم يتم تعيين رواتبهم بشكل صحيح ({unconfiguredSalaryEmps.length})</span>
                </div>
              </div>

              <p className="text-xs text-rose-100 font-medium">
                تنبيه: تم رصد موظفين بأجر يومي أو راتب أساسي صفر (0 د.ع) مما يتسبب في احتساب استحقاق خاطئ:
              </p>

              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                {unconfiguredSalaryEmps.map((emp) => (
                  <span
                    key={emp.id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-950 border border-rose-500/60 text-white text-[11px] font-bold shadow-sm"
                  >
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                    <span>{emp.name}</span>
                    <span className="text-[10px] text-rose-300 font-mono">({emp.position || 'غير محدد'})</span>
                  </span>
                ))}
              </div>

              {onNavigateToEmployees && (
                <button
                  onClick={onNavigateToEmployees}
                  className="w-full mt-2 py-2 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-bold text-xs rounded-lg shadow-md shadow-rose-950 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 border border-rose-400/40"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>الانتقال فوراً لإدارة الموظفين وتعديل الرواتب ⚙️</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
