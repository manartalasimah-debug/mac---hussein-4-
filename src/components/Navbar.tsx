import React, { useState } from 'react';
import { AppSettings, BiWeeklyPeriod, AppUser, Employee, PayrollReportRow } from '../types';
import { Calendar, Building2, Printer, RefreshCw, PlusCircle, CheckCircle2, Award, Lock, UserCheck, LogOut, Bell, X, AlertTriangle } from 'lucide-react';
import { ReportAlertBanner } from './ReportAlertBanner';

interface NavbarProps {
  settings: AppSettings;
  activePeriod: BiWeeklyPeriod;
  periods: BiWeeklyPeriod[];
  currentUser: AppUser | null;
  onSelectPeriod: (period: BiWeeklyPeriod) => void;
  onOpenPrintModal: () => void;
  onResetData: () => void;
  onQuickAddEmployee: () => void;
  onQuickAddAdvance: () => void;
  onLockSystem?: () => void;
  onOpenProfileModal?: () => void;
  employees?: Employee[];
  reportRows?: PayrollReportRow[];
  onNavigateToEmployees?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  settings,
  activePeriod,
  periods,
  currentUser,
  onSelectPeriod,
  onOpenPrintModal,
  onResetData,
  onQuickAddEmployee,
  onQuickAddAdvance,
  onLockSystem,
  onOpenProfileModal,
  employees,
  reportRows,
  onNavigateToEmployees,
}) => {
  const [isAlertsModalOpen, setIsAlertsModalOpen] = useState(false);

  // Calculate active alerts count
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
  const isPeriodEndingSoon = daysUntilEnd <= 5;
  const unconfiguredSalaryEmpsCount = (employees || []).filter(
    (e) => e.active && (e.baseSalary <= 0 || e.dailyRate <= 0 || !e.baseSalary || !e.dailyRate)
  ).length;

  const totalAlertsCount = (isPeriodEndingSoon ? 1 : 0) + (unconfiguredSalaryEmpsCount > 0 ? 1 : 0);
  return (
    <header className="bg-zinc-900 border-b border-orange-500/20 text-white sticky top-0 z-40 backdrop-blur-md bg-opacity-95 shadow-xl shadow-black/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Company & App Brand */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-white shadow-lg shadow-orange-500/30 border border-orange-400/40">
              <Award className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-black text-white tracking-wide">
                  نظام الحضور والرواتب الدورية
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-500/20 text-orange-400 border border-orange-500/30">
                  كل أسبوعين
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 flex items-center gap-1.5 mt-0.5 font-medium">
                <Building2 className="w-3.5 h-3.5 text-orange-400" />
                <span>{settings.companyName}</span>
              </p>
            </div>
          </div>

          {/* Active Logged-in User Badge */}
          {currentUser && (
            <button
              onClick={onOpenProfileModal}
              className="flex items-center gap-2.5 bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 hover:bg-zinc-900 border border-amber-500/50 hover:border-amber-400 px-3.5 py-1.5 rounded-2xl text-xs transition-all cursor-pointer group shadow-md shadow-black/50"
              title="انقر لتغيير بيانات الحساب وكلمة المرور"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center font-bold shrink-0">
                <UserCheck className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-right">
                <div className="font-black text-amber-300 text-xs leading-tight flex items-center gap-1.5">
                  <span>{currentUser.name}</span>
                  {(currentUser.isOwner || currentUser.role === 'owner') && (
                    <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      👑 أونر
                    </span>
                  )}
                  {(currentUser.isAssistantOwner || currentUser.role === 'assistant_owner') && (
                    <span className="px-1.5 py-0.2 rounded-full text-[9px] font-black bg-orange-500/20 text-orange-300 border border-orange-500/40">
                      🛡️ مساعد أونر
                    </span>
                  )}
                  <span className="text-[10px] text-orange-400 opacity-80 group-hover:opacity-100">✏️</span>
                </div>
                <div className="text-[10px] text-zinc-400 font-bold leading-tight mt-0.5">
                  {currentUser.roleTitle} (اسم المستخدم: <span className="text-amber-300 font-mono">{currentUser.username}</span>)
                </div>
              </div>
            </button>
          )}
        </div>

        {/* Bi-weekly Period Selector & Quick Actions */}
        <div className="flex items-center gap-2 flex-wrap justify-center w-full md:w-auto">
          {/* Period selector dropdown */}
          <div className="flex items-center bg-zinc-950 border border-orange-500/30 rounded-xl px-2.5 py-1 text-xs text-orange-300">
            <Calendar className="w-3.5 h-3.5 ml-1.5 text-orange-400" />
            <span className="ml-1.5 font-bold hidden sm:inline text-zinc-400">الدورة:</span>
            <select
              value={activePeriod.id}
              onChange={(e) => {
                const p = periods.find((item) => item.id === e.target.value);
                if (p) onSelectPeriod(p);
              }}
              className="bg-transparent text-orange-400 font-bold focus:outline-none cursor-pointer py-1 text-xs"
            >
              {periods.map((period) => (
                <option key={period.id} value={period.id} className="bg-zinc-900 text-white">
                  {period.title}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Add Employee */}
          <button
            onClick={onQuickAddEmployee}
            className="px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1 border border-zinc-700/60 transition-all cursor-pointer"
            title="إضافة موظف جديد"
          >
            <PlusCircle className="w-3.5 h-3.5 text-orange-400" />
            <span className="hidden sm:inline">إضافة موظف</span>
          </button>

          {/* Quick Add Advance */}
          <button
            onClick={onQuickAddAdvance}
            className="px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1 border border-zinc-700/60 transition-all cursor-pointer"
            title="تسجيل سلفة مقترضة"
          >
            <PlusCircle className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">سلفة</span>
          </button>

          {/* Print Ready Report */}
          <button
            onClick={onOpenPrintModal}
            className="px-3 py-1.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-bold rounded-xl text-xs flex items-center gap-1 shadow-md shadow-orange-600/20 transition-all cursor-pointer active:scale-95 border border-orange-400/30"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>طباعة التقرير</span>
          </button>

          {/* Notification Alert Bell Button (Right beside account switch / lock) */}
          <button
            onClick={() => setIsAlertsModalOpen(true)}
            className={`relative h-8 w-8 sm:h-9 sm:w-9 rounded-xl transition-all cursor-pointer flex items-center justify-center border shrink-0 ${
              totalAlertsCount > 0
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 hover:bg-rose-500/30 shadow-md shadow-rose-950/50'
                : 'bg-zinc-800/90 text-zinc-300 border-zinc-700/60 hover:bg-zinc-700 hover:text-white'
            }`}
            title={totalAlertsCount > 0 ? `يوجد ${totalAlertsCount} تنبيهات عاجلة` : 'التنبيهات والإشعارات'}
          >
            <Bell className={`w-4 h-4 sm:w-5 sm:h-5 ${totalAlertsCount > 0 ? 'text-rose-400 animate-pulse' : 'text-amber-400'}`} />
            {totalAlertsCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-rose-600 text-white font-black text-[10px] rounded-full flex items-center justify-center px-1 border border-zinc-900 shadow-sm animate-bounce">
                {totalAlertsCount}
              </span>
            )}
          </button>

          {/* Lock / Logout System Button */}
          {onLockSystem && (
            <button
              onClick={onLockSystem}
              className="px-2.5 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
              title="تسجيل الخروج أو قفل النظام"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden sm:inline">تبديل حساب / قفل</span>
            </button>
          )}

          {/* Reset Demo Data button */}
          <button
            onClick={onResetData}
            className="p-1.5 text-zinc-400 hover:text-orange-400 hover:bg-zinc-800 rounded-xl transition-all cursor-pointer"
            title="إعادة تهيئة البيانات"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Notifications Alert Modal Modal */}
      {isAlertsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-950 border-2 border-rose-500/50 rounded-3xl w-full max-w-2xl p-5 shadow-2xl relative space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">تفاصيل التنبيهات والإشعارات الفورية</h3>
                  <p className="text-xs text-zinc-400">تابع المواعيد المتبقية والرواتب غير المعينة</p>
                </div>
              </div>
              <button
                onClick={() => setIsAlertsModalOpen(false)}
                className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {totalAlertsCount > 0 ? (
              <ReportAlertBanner
                activePeriod={activePeriod}
                reportRows={reportRows}
                employees={employees}
                onNavigateToEmployees={() => {
                  setIsAlertsModalOpen(false);
                  if (onNavigateToEmployees) onNavigateToEmployees();
                }}
              />
            ) : (
              <div className="py-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-white">لا توجد تنبيهات عاجلة حالياً</h4>
                <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                  جميع بيانات الموظفين مسجلة برواتب صحيحة، والدورة الحالية في موعدها المستقر.
                </p>
              </div>
            )}

            <div className="pt-3 border-t border-zinc-800 flex justify-end">
              <button
                onClick={() => setIsAlertsModalOpen(false)}
                className="px-5 py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                إغلاق التنبيهات
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
