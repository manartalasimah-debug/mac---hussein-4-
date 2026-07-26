import React, { useState } from 'react';
import { AppSettings, BiWeeklyPeriod, AppUser } from '../types';
import { UserManagerSection } from './UserManagerSection';
import {
  Settings,
  Building2,
  DollarSign,
  Clock,
  UserCheck,
  Calendar,
  Save,
  RotateCcw,
  Plus,
  Trash2,
} from 'lucide-react';

interface SettingsViewProps {
  settings: AppSettings;
  periods: BiWeeklyPeriod[];
  activePeriod: BiWeeklyPeriod;
  currentUser: AppUser | null;
  onSaveSettings: (settings: AppSettings) => void;
  onAddPeriod: (period: Omit<BiWeeklyPeriod, 'id'>) => void;
  onSelectPeriod: (period: BiWeeklyPeriod) => void;
  onResetData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  periods,
  activePeriod,
  currentUser,
  onSaveSettings,
  onAddPeriod,
  onSelectPeriod,
  onResetData,
}) => {
  const [formData, setFormData] = useState<AppSettings>(settings);

  // New period form state
  const [periodTitle, setPeriodTitle] = useState('');
  const [periodStart, setPeriodStart] = useState('');
  const [periodEnd, setPeriodEnd] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(formData);
    alert('تم حفظ الإعدادات والتخصيصات بنجاح!');
  };

  const handleCreatePeriod = (e: React.FormEvent) => {
    e.preventDefault();
    if (!periodTitle || !periodStart || !periodEnd) return;

    onAddPeriod({
      title: periodTitle,
      startDate: periodStart,
      endDate: periodEnd,
      status: 'active',
    });

    setPeriodTitle('');
    setPeriodStart('');
    setPeriodEnd('');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-orange-500/10 text-orange-400 rounded-xl border border-orange-500/20">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-black text-white">إعدادات المنظومة والتقارير</h3>
            <p className="text-xs text-zinc-400">
              تخصيص ترويسة التقارير الرسمية، وسعر العمل الإضافي، والدورات التقريرية (كل أسبوعين)
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Company Info & Financial Calculations Form */}
        <form onSubmit={handleSubmit} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 shadow-xl">
          <h4 className="text-sm font-black text-orange-400 flex items-center gap-2 border-b border-zinc-800 pb-3">
            <Building2 className="w-4 h-4" />
            <span>معلومات الشركة والترويسة المالية</span>
          </h4>

          <div>
            <label className="block text-xs font-bold text-zinc-300 mb-1">اسم المؤسسة أو الشركة *</label>
            <input
              type="text"
              required
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
              className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">اسم المدير العام</label>
              <input
                type="text"
                value={formData.managerName}
                onChange={(e) => setFormData({ ...formData, managerName: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">اسم المحاسب المسؤول</label>
              <input
                type="text"
                value={formData.accountantName}
                onChange={(e) => setFormData({ ...formData, accountantName: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">رمز العملة (مثل د.ع)</label>
              <input
                type="text"
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 text-orange-400 font-bold text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">
                سعر ساعة الإضافي ({formData.currency})
              </label>
              <input
                type="number"
                step="500"
                value={formData.overtimeHourlyRate}
                onChange={(e) => setFormData({ ...formData, overtimeHourlyRate: Number(e.target.value) })}
                className="w-full bg-zinc-950 border border-zinc-800 text-emerald-400 font-bold text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-300 mb-1">
              عدد أيام الشهر المعتمدة لحساب اليومية
            </label>
            <input
              type="number"
              value={formData.workingDaysPerMonth}
              onChange={(e) => setFormData({ ...formData, workingDaysPerMonth: Number(e.target.value) })}
              className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-amber-400 mb-1">
              كلمة مرور قفل ودخول النظام
            </label>
            <input
              type="password"
              value={formData.appPassword || ''}
              onChange={(e) => setFormData({ ...formData, appPassword: e.target.value })}
              placeholder=""
              className="w-full bg-zinc-950 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold rounded-xl p-2.5 focus:outline-none focus:border-amber-400"
            />
            <span className="text-[10px] text-zinc-500 block mt-1">
              تُستخدم كلمة المرور هذه لقفل الدخول إلى النظام لحماية سرية البيانات والرواتب.
            </span>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-orange-600/20 flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <Save className="w-4 h-4" />
            <span>حفظ الإعدادات</span>
          </button>
        </form>

        {/* Bi-weekly Period Creator Panel */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 shadow-xl">
          <h4 className="text-sm font-black text-orange-400 flex items-center gap-2 border-b border-zinc-800 pb-3">
            <Calendar className="w-4 h-4" />
            <span>إنشاء دورة أسبوعين تقريرية جديدة</span>
          </h4>

          <form onSubmit={handleCreatePeriod} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">
                عنوان الدورة (مثلاً: الدورة الأولى - أغسطس 2026)
              </label>
              <input
                type="text"
                required
                placeholder="أدخل اسم الدورة..."
                value={periodTitle}
                onChange={(e) => setPeriodTitle(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">تاريخ البداية (14 يوم)</label>
                <input
                  type="date"
                  required
                  value={periodStart}
                  onChange={(e) => setPeriodStart(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">تاريخ النهاية</label>
                <input
                  type="date"
                  required
                  value={periodEnd}
                  onChange={(e) => setPeriodEnd(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-orange-400 hover:text-orange-300 border border-zinc-700 font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة الدورة التقريرية</span>
            </button>
          </form>

          {/* List of existing periods */}
          <div className="pt-3 border-t border-zinc-800 space-y-2">
            <span className="text-xs font-bold text-zinc-400 block">الدورات المسجلة بالمنظومة:</span>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {periods.map((p) => (
                <div
                  key={p.id}
                  onClick={() => onSelectPeriod(p)}
                  className={`p-2.5 rounded-xl text-xs flex items-center justify-between cursor-pointer transition-all ${
                    activePeriod.id === p.id
                      ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40 font-bold'
                      : 'bg-zinc-950 text-zinc-300 border border-zinc-800 hover:bg-zinc-800'
                  }`}
                >
                  <span>{p.title}</span>
                  <span className="text-[10px] text-zinc-500 font-mono">
                    {p.startDate} - {p.endDate}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Reset System Button */}
          <div className="pt-4 border-t border-zinc-800">
            <button
              onClick={() => {
                onResetData();
              }}
              className="w-full py-2.5 bg-rose-950/40 hover:bg-rose-900 text-rose-300 border border-rose-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة ضبط المصنع واستعادة النموذج الأولي</span>
            </button>
          </div>
        </div>
      </div>

      {/* User Management Section (Owner Controlled) */}
      <UserManagerSection currentUser={currentUser} />
    </div>
  );
};
