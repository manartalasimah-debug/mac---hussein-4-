import React, { useState } from 'react';
import { Employee, AdvanceLoan, Deduction, Bonus, BiWeeklyPeriod, AppSettings } from '../types';
import { formatCurrency } from '../utils/reportCalculator';
import {
  Banknote,
  PlusCircle,
  Award,
  Trash2,
  XCircle,
  Gift,
  Printer,
  X,
} from 'lucide-react';
import { MacLogo } from './MacLogo';

interface LoansAndDeductionsViewProps {
  employees: Employee[];
  advances: AdvanceLoan[];
  deductions: Deduction[];
  bonuses?: Bonus[];
  activePeriod: BiWeeklyPeriod;
  settings: AppSettings;
  onAddAdvance: (adv: Omit<AdvanceLoan, 'id'>) => void;
  onDeleteAdvance: (id: string) => void;
  onAddDeduction: (ded: Omit<Deduction, 'id'>) => void;
  onDeleteDeduction: (id: string) => void;
  onAddBonus?: (bon: Omit<Bonus, 'id'>) => void;
  onDeleteBonus?: (id: string) => void;
  quickEmployeeId?: string;
}

export const LoansAndDeductionsView: React.FC<LoansAndDeductionsViewProps> = ({
  employees,
  advances,
  deductions,
  bonuses = [],
  activePeriod,
  settings,
  onAddAdvance,
  onDeleteAdvance,
  onAddDeduction,
  onDeleteDeduction,
  onAddBonus,
  onDeleteBonus,
  quickEmployeeId,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'advances' | 'deductions' | 'bonuses'>('advances');

  // Advance Form State
  const [advEmpId, setAdvEmpId] = useState(quickEmployeeId || (employees[0]?.id || ''));
  const [advAmount, setAdvAmount] = useState<number>(50000);
  const [advDate, setAdvDate] = useState(new Date().toISOString().split('T')[0]);
  const [advGivenBy, setAdvGivenBy] = useState(settings.adminManager || 'م. حسين علاء - مدير الإدارة');
  const [advDeliveredBy, setAdvDeliveredBy] = useState('أمين الصندوق / المحاسب');
  const [advPurpose, setAdvPurpose] = useState('سلفة شخصية طارئة لمصاريف العمل');
  const [advRepaymentDuration, setAdvRepaymentDuration] = useState('خصم بالكامل في تقرير القسم الحالي');
  const [advNotes, setAdvNotes] = useState('');

  // Selected Advance for Printable Loan Voucher Modal
  const [selectedVoucherAdv, setSelectedVoucherAdv] = useState<AdvanceLoan | null>(null);

  // Deduction Form State
  const [dedEmpId, setDedEmpId] = useState(quickEmployeeId || (employees[0]?.id || ''));
  const [dedAmount, setDedAmount] = useState<number>(25000);
  const [dedDate, setDedDate] = useState(new Date().toISOString().split('T')[0]);
  const [dedReason, setDedReason] = useState('تأخير أو مخالفة تعليمات العمل');

  // Bonus Form State
  const [bonEmpId, setBonEmpId] = useState(quickEmployeeId || (employees[0]?.id || ''));
  const [bonAmount, setBonAmount] = useState<number>(50000);
  const [bonDate, setBonDate] = useState(new Date().toISOString().split('T')[0]);
  const [bonReason, setBonReason] = useState('مكافأة إنجاز وجودة بالعمل الميداني');

  const handleCreateAdvance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!advEmpId || advAmount <= 0) return;

    onAddAdvance({
      employeeId: advEmpId,
      amount: Number(advAmount),
      date: advDate,
      givenBy: advGivenBy || settings.adminManager || 'م. حسين علاء - مدير الإدارة',
      deliveredBy: advDeliveredBy || 'أمين الصندوق / المحاسب',
      purpose: advPurpose || 'سلفة شخصية طارئة لمصاريف العمل',
      repaymentDuration: advRepaymentDuration || 'خصم بالكامل في تقرير القسم الحالي',
      notes: advNotes,
      periodId: activePeriod.id,
      deducted: false,
    });

    setAdvNotes('');
    setAdvAmount(50000);
  };

  const handleCreateDeduction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dedEmpId || dedAmount <= 0) return;

    onAddDeduction({
      employeeId: dedEmpId,
      amount: Number(dedAmount),
      date: dedDate,
      reason: dedReason || 'استقطاع إداري',
      periodId: activePeriod.id,
    });

    setDedReason('');
    setDedAmount(25000);
  };

  const handleCreateBonus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bonEmpId || bonAmount <= 0 || !onAddBonus) return;

    onAddBonus({
      employeeId: bonEmpId,
      amount: Number(bonAmount),
      date: bonDate,
      reason: bonReason || 'مكافأة تشجيعية',
      periodId: activePeriod.id,
    });

    setBonReason('');
    setBonAmount(50000);
  };

  return (
    <div className="space-y-6">
      {/* View Header with Sub-tabs */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
            <Banknote className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-black text-white">إدارة السلف المقترضة والاستقطاعات ونظام المكافأة</h3>
            <p className="text-xs text-zinc-400">
              تسجيل المبالغ المقترضة والخصومات والمكافآت التشجيعية المضافة لتقرير الرواتب
            </p>
          </div>
        </div>

        {/* Subtab Toggle */}
        <div className="bg-zinc-950 border border-zinc-800 p-1 rounded-xl flex items-center text-xs font-bold gap-1">
          <button
            onClick={() => setActiveSubTab('advances')}
            className={`px-3 py-2 rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'advances'
                ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20 font-black'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            سجل السلف ({advances.length})
          </button>

          <button
            onClick={() => setActiveSubTab('deductions')}
            className={`px-3 py-2 rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'deductions'
                ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20 font-black'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            سجل الخصومات ({deductions.length})
          </button>

          <button
            onClick={() => setActiveSubTab('bonuses')}
            className={`px-3 py-2 rounded-lg transition-all cursor-pointer ${
              activeSubTab === 'bonuses'
                ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20 font-black'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            نظام المكافأة ({bonuses.length})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Panel (Left/Top) */}
        <div className="lg:col-span-1 bg-zinc-900 border border-zinc-800/80 rounded-2xl p-5 space-y-4 shadow-xl">
          {activeSubTab === 'advances' && (
            /* Add Advance Form */
            <form onSubmit={handleCreateAdvance} className="space-y-4">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm border-b border-zinc-800 pb-3">
                <PlusCircle className="w-4 h-4" />
                <span>تسجيل سلفة مقترضة جديدة</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">اختيار الموظف *</label>
                <select
                  value={advEmpId}
                  onChange={(e) => setAdvEmpId(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      #{emp.serialNo} - {emp.name} ({emp.position})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  تاريخ السلفة المقترضة *
                </label>
                <input
                  type="date"
                  required
                  value={advDate}
                  onChange={(e) => setAdvDate(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  مبلغ السلفة ({settings.currency}) *
                </label>
                <input
                  type="number"
                  step="5000"
                  required
                  value={advAmount}
                  onChange={(e) => setAdvAmount(Number(e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-800 text-amber-400 font-black text-sm rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  عاطي السلفة (الجهة المانحة / المسؤول) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="مثال: م. حسين علاء - مدير الإدارة"
                  value={advGivenBy}
                  onChange={(e) => setAdvGivenBy(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  مسلم السلفة (القائم بالصرف / الصندوق) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="مثال: أمين الصندوق / محاسب الموقع"
                  value={advDeliveredBy}
                  onChange={(e) => setAdvDeliveredBy(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  الغرض من السلفة *
                </label>
                <input
                  type="text"
                  required
                  placeholder="مثال: مصاريف علاجية طارئة / تنقلات عمل..."
                  value={advPurpose}
                  onChange={(e) => setAdvPurpose(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  مدة وطريقة تسديد السلفة *
                </label>
                <input
                  type="text"
                  required
                  placeholder="مثال: خصم بالكامل في تقرير القسم الحالي / على أقساط"
                  value={advRepaymentDuration}
                  onChange={(e) => setAdvRepaymentDuration(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">ملاحظات إضافية (اختياري)</label>
                <textarea
                  rows={2}
                  placeholder="تفاصيل إضافية عن السلفة التسليم نقدًا..."
                  value={advNotes}
                  onChange={(e) => setAdvNotes(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-amber-600/20 cursor-pointer transition-all"
              >
                + إدخال السلفة للموظف
              </button>
            </form>
          )}

          {activeSubTab === 'deductions' && (
            /* Add Deduction Form */
            <form onSubmit={handleCreateDeduction} className="space-y-4">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-sm border-b border-zinc-800 pb-3">
                <PlusCircle className="w-4 h-4" />
                <span>تسجيل استقطاع / خصم مال</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">اختيار الموظف *</label>
                <select
                  value={dedEmpId}
                  onChange={(e) => setDedEmpId(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-rose-500"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      #{emp.serialNo} - {emp.name} ({emp.position})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">تاريخ الخصم *</label>
                <input
                  type="date"
                  required
                  value={dedDate}
                  onChange={(e) => setDedDate(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  مبلغ الاستقطاع ({settings.currency}) *
                </label>
                <input
                  type="number"
                  step="5000"
                  required
                  value={dedAmount}
                  onChange={(e) => setDedAmount(Number(e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-800 text-rose-400 font-black text-sm rounded-xl p-2.5 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">سبب الخصم والاستقطاع *</label>
                <input
                  type="text"
                  required
                  placeholder="تأخير عن الموعد الرسمي، إتلاف معدات..."
                  value={dedReason}
                  onChange={(e) => setDedReason(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-rose-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-rose-600/20 cursor-pointer transition-all"
              >
                + خصم المبلغ واستقطاعه
              </button>
            </form>
          )}

          {activeSubTab === 'bonuses' && (
            /* Add Bonus Form */
            <form onSubmit={handleCreateBonus} className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm border-b border-zinc-800 pb-3">
                <Gift className="w-4 h-4" />
                <span>إضافة مكافأة وتشجيع مالي</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">اختيار الموظف *</label>
                <select
                  value={bonEmpId}
                  onChange={(e) => setBonEmpId(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-emerald-500"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      #{emp.serialNo} - {emp.name} ({emp.position})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">تاريخ المكافأة *</label>
                <input
                  type="date"
                  required
                  value={bonDate}
                  onChange={(e) => setBonDate(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  مبلغ المكافأة ({settings.currency}) *
                </label>
                <input
                  type="number"
                  step="5000"
                  required
                  value={bonAmount}
                  onChange={(e) => setBonAmount(Number(e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-800 text-emerald-400 font-black text-sm rounded-xl p-2.5 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">سبب المكافأة *</label>
                <input
                  type="text"
                  required
                  placeholder="سرعة إنجاز، جودة العمل، التزام عالي..."
                  value={bonReason}
                  onChange={(e) => setBonReason(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-black font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-600/20 cursor-pointer transition-all"
              >
                + منح المكافأة للموظف
              </button>
            </form>
          )}
        </div>

        {/* Data List Panel (Right/Main) */}
        <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl">
          {activeSubTab === 'advances' && (
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  <Banknote className="w-4 h-4 text-amber-400" />
                  <span>جدول كافة السُلف المقترضة بالمنظومة</span>
                </h4>
                <span className="text-xs text-zinc-400">
                  إجمالي المبالغ: {formatCurrency(advances.reduce((a, b) => a + b.amount, 0), settings.currency)}
                </span>
              </div>

              {advances.length === 0 ? (
                <div className="p-8 text-center text-zinc-500 text-xs">
                  لا توجد سُلف مقترضة مسجلة حتى الآن.
                </div>
              ) : (
                <div className="space-y-3">
                  {advances.map((adv) => {
                    const emp = employees.find((e) => e.id === adv.employeeId);

                    return (
                      <div
                        key={adv.id}
                        className="p-3.5 bg-zinc-950/70 border border-zinc-800 rounded-xl space-y-2.5 text-xs hover:border-amber-500/40 transition-all"
                      >
                        <div className="flex items-center justify-between gap-3 border-b border-zinc-800/80 pb-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 font-extrabold text-[10px]">
                              #{emp?.serialNo || 0}
                            </span>
                            <span className="font-extrabold text-white text-sm">{emp?.name || 'موظف غير معروف'}</span>
                            <span className="text-[11px] text-zinc-400">({emp?.position || 'كادر الموقع'})</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-amber-400 font-black text-base dir-ltr bg-amber-500/10 px-2.5 py-0.5 rounded-lg border border-amber-500/20">
                              {formatCurrency(adv.amount, settings.currency)}
                            </span>

                            <button
                              onClick={() => setSelectedVoucherAdv(adv)}
                              className="px-2.5 py-1.5 bg-zinc-800 hover:bg-amber-600 hover:text-black text-zinc-300 font-bold text-[11px] rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
                              title="معاينة وطباعة سند سلفة رسمي"
                            >
                              <span>طباعة سند</span>
                            </button>

                            <button
                              onClick={() => onDeleteAdvance(adv.id)}
                              className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                              title="حذف السلفة"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Detailed Loan Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] bg-zinc-900/80 p-2.5 rounded-lg border border-zinc-800/60 text-zinc-300">
                          <div>
                            <span className="text-zinc-500 block text-[10px]">عاطي السلفة:</span>
                            <span className="font-bold text-amber-300">{adv.givenBy || settings.adminManager || 'م. حسين علاء'}</span>
                          </div>
                          <div>
                            <span className="text-zinc-500 block text-[10px]">مسلم السلفة:</span>
                            <span className="font-bold text-zinc-200">{adv.deliveredBy || 'أمين الصندوق'}</span>
                          </div>
                          <div>
                            <span className="text-zinc-500 block text-[10px]">الغرض من السلفة:</span>
                            <span className="font-bold text-zinc-200">{adv.purpose || 'سلفة شخصية'}</span>
                          </div>
                          <div>
                            <span className="text-zinc-500 block text-[10px]">مدة وطريقة التسديد:</span>
                            <span className="font-bold text-emerald-400">{adv.repaymentDuration || 'خصم بالقسم الحالي'}</span>
                          </div>
                        </div>

                        {adv.notes && (
                          <div className="text-[10px] text-zinc-400 italic flex items-center gap-1">
                            <span>ملاحظات: {adv.notes}</span>
                            <span className="text-zinc-600">• التاريخ: {adv.date}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeSubTab === 'deductions' && (
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-rose-400" />
                  <span>جدول الخصومات والاستقطاعات</span>
                </h4>
                <span className="text-xs text-zinc-400">
                  إجمالي الخصومات: {formatCurrency(deductions.reduce((a, b) => a + b.amount, 0), settings.currency)}
                </span>
              </div>

              {deductions.length === 0 ? (
                <div className="p-8 text-center text-zinc-500 text-xs">
                  لا توجد استقطاعات مسجلة بالمنظومة حتى الآن.
                </div>
              ) : (
                <div className="divide-y divide-zinc-800/60">
                  {deductions.map((ded) => {
                    const emp = employees.find((e) => e.id === ded.employeeId);

                    return (
                      <div
                        key={ded.id}
                        className="py-3 flex items-center justify-between gap-3 text-xs hover:bg-zinc-800/40 px-2 rounded-xl"
                      >
                        <div>
                          <div className="font-bold text-white flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-zinc-800 text-orange-400 text-[10px]">
                              #{emp?.serialNo || 0}
                            </span>
                            <span>{emp?.name || 'موظف غير معروف'}</span>
                          </div>
                          <div className="text-[11px] text-zinc-400 mt-1 flex items-center gap-2">
                            <span>التاريخ: {ded.date}</span>
                            <span className="text-zinc-600">•</span>
                            <span className="text-rose-300">السبب: {ded.reason}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-rose-400 font-black text-sm dir-ltr">
                            - {formatCurrency(ded.amount, settings.currency)}
                          </span>

                          <button
                            onClick={() => onDeleteDeduction(ded.id)}
                            className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                            title="حذف الخصم"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeSubTab === 'bonuses' && (
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-400" />
                  <span>جدول المكافآت والتشجيع المالي</span>
                </h4>
                <span className="text-xs text-zinc-400">
                  إجمالي المكافآت: {formatCurrency(bonuses.reduce((a, b) => a + b.amount, 0), settings.currency)}
                </span>
              </div>

              {bonuses.length === 0 ? (
                <div className="p-8 text-center text-zinc-500 text-xs">
                  لا توجد مكافآت مسجلة بالمنظومة حتى الآن.
                </div>
              ) : (
                <div className="divide-y divide-zinc-800/60">
                  {bonuses.map((bon) => {
                    const emp = employees.find((e) => e.id === bon.employeeId);

                    return (
                      <div
                        key={bon.id}
                        className="py-3 flex items-center justify-between gap-3 text-xs hover:bg-zinc-800/40 px-2 rounded-xl"
                      >
                        <div>
                          <div className="font-bold text-white flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-zinc-800 text-orange-400 text-[10px]">
                              #{emp?.serialNo || 0}
                            </span>
                            <span>{emp?.name || 'موظف غير معروف'}</span>
                          </div>
                          <div className="text-[11px] text-zinc-400 mt-1 flex items-center gap-2">
                            <span>التاريخ: {bon.date}</span>
                            <span className="text-zinc-600">•</span>
                            <span className="text-emerald-300">السبب: {bon.reason}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-emerald-400 font-black text-sm dir-ltr">
                            + {formatCurrency(bon.amount, settings.currency)}
                          </span>

                          {onDeleteBonus && (
                            <button
                              onClick={() => onDeleteBonus(bon.id)}
                              className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                              title="حذف المكافأة"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Printable Loan Voucher Modal (سند صرف سلفة) */}
      {selectedVoucherAdv && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-start overflow-y-auto p-4 print:p-0 print:bg-white print:static print:overflow-visible">
          <div className="w-full max-w-3xl flex items-center justify-between mb-4 print:hidden bg-zinc-900 border border-amber-500/30 p-4 rounded-2xl shadow-xl">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl">
                <Printer className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white">معاينة سند صرف سلفة مالية (MAC)</h3>
                <p className="text-xs text-zinc-400">مستند رسمي يحتوي على كامل بيانات الآمر بالصرف والمستلم</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة السند (PDF)</span>
              </button>

              <button
                onClick={() => setSelectedVoucherAdv(null)}
                className="p-2 text-zinc-400 hover:text-white bg-zinc-800 rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Paper Voucher Document */}
          <div className="w-full max-w-3xl bg-white text-zinc-900 p-8 rounded-xl shadow-2xl space-y-6 dir-rtl print:shadow-none print:w-full print:p-0 font-sans border-2 border-zinc-800">
            {/* Voucher Header */}
            <div className="border-b-2 border-zinc-900 pb-4 flex items-start justify-between">
              <div className="text-right space-y-1">
                <h1 className="text-lg font-black text-zinc-900">
                  شركة منارة العاصمة للمقاولات العامة المحدودة
                </h1>
                <div className="text-xs font-black text-orange-600">
                  MAC / ENG.HUSSEIN
                </div>
                <div className="text-[11px] font-bold text-zinc-700">
                  سند صرف سلفة مالية مقترضة
                </div>
              </div>

              <div className="flex flex-col items-center">
                <MacLogo size="sm" showText={false} />
              </div>

              {/* Codes Stack on the Left */}
              <div className="text-left font-mono font-bold text-xs dir-ltr bg-zinc-50 border border-zinc-300 p-2 rounded-lg">
                <div className="text-orange-700 font-extrabold">PIN: MACP-2026-{activePeriod.sectionType === 'section_1' ? 'P1' : 'P2'}</div>
                <div>PN: MAC{selectedVoucherAdv.date.replace(/-/g, '')}-P22</div>
                <div>DATE: {selectedVoucherAdv.date}</div>
              </div>
            </div>

            {/* Voucher Details Table */}
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-300 p-3 rounded-lg flex items-center justify-between">
                <span className="font-extrabold text-sm text-amber-950">مبلغ السلفة المقترضة:</span>
                <span className="font-black text-xl text-amber-900 dir-ltr font-mono">
                  {formatCurrency(selectedVoucherAdv.amount, settings.currency)}
                </span>
              </div>

              {(() => {
                const emp = employees.find((e) => e.id === selectedVoucherAdv.employeeId);
                return (
                  <div className="grid grid-cols-2 gap-4 text-xs font-bold border border-zinc-300 p-4 rounded-lg bg-zinc-50">
                    <div>
                      <span className="text-zinc-500 block text-[11px]">المستلم للسلفة (الموظف):</span>
                      <span className="text-sm font-black text-zinc-900">
                        #{emp?.serialNo} - {emp?.name || 'غير محدد'}
                      </span>
                      <div className="text-[11px] text-zinc-600 font-normal">{emp?.position} ({emp?.department})</div>
                    </div>

                    <div>
                      <span className="text-zinc-500 block text-[11px]">عاطي السلفة (الجهة المانحة):</span>
                      <span className="text-sm font-black text-orange-800">
                        {selectedVoucherAdv.givenBy || settings.adminManager || 'م. حسين علاء'}
                      </span>
                    </div>

                    <div>
                      <span className="text-zinc-500 block text-[11px]">مسلم السلفة (أمين الصندوق):</span>
                      <span className="text-sm font-black text-zinc-800">
                        {selectedVoucherAdv.deliveredBy || 'أمين الصندوق / المحاسب'}
                      </span>
                    </div>

                    <div>
                      <span className="text-zinc-500 block text-[11px]">الغرض من السلفة:</span>
                      <span className="text-sm font-black text-zinc-800">
                        {selectedVoucherAdv.purpose || 'سلفة شخصية طارئة'}
                      </span>
                    </div>

                    <div className="col-span-2 border-t border-zinc-200 pt-2">
                      <span className="text-zinc-500 block text-[11px]">مدة وطريقة تسديد السلفة:</span>
                      <span className="text-xs font-black text-emerald-800">
                        {selectedVoucherAdv.repaymentDuration || 'خصم بالكامل في تقرير القسم الحالي'}
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Voucher Signatures */}
            <div className="pt-6 border-t-2 border-zinc-800 grid grid-cols-3 gap-4 text-center text-xs font-bold">
              <div className="p-3 border border-zinc-300 rounded-lg bg-zinc-50 space-y-4">
                <span className="text-zinc-500 block text-[10px]">توقيع الآمر بالصرف (المهندس)</span>
                <span className="font-black text-zinc-900">{selectedVoucherAdv.givenBy || settings.adminManager}</span>
                <div className="text-[10px] text-zinc-400">التوقيع: ...................</div>
              </div>

              <div className="p-3 border border-zinc-300 rounded-lg bg-zinc-50 space-y-4">
                <span className="text-zinc-500 block text-[10px]">توقيع مسلم السلفة (الصندوق)</span>
                <span className="font-black text-zinc-900">{selectedVoucherAdv.deliveredBy || 'أمين الصندوق'}</span>
                <div className="text-[10px] text-zinc-400">التوقيع: ...................</div>
              </div>

              <div className="p-3 border border-zinc-300 rounded-lg bg-zinc-50 space-y-4">
                <span className="text-zinc-500 block text-[10px]">توقيع المستلم (الموظف)</span>
                <span className="font-black text-zinc-900">
                  {employees.find((e) => e.id === selectedVoucherAdv.employeeId)?.name}
                </span>
                <div className="text-[10px] text-zinc-400">التوقيع: ...................</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
