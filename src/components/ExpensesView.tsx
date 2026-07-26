import React, { useState } from 'react';
import { Expense, ExpenseCategory, ExpenseFrequency, ExpenseTable, AppSettings, BiWeeklyPeriod } from '../types';
import { formatCurrency } from '../utils/reportCalculator';
import {
  Receipt,
  PlusCircle,
  Building2,
  HardHat,
  Search,
  Printer,
  Trash2,
  Edit2,
  X,
  Check,
  DollarSign,
  Calendar,
  Layers,
  FolderPlus,
  Clock,
  Filter,
  UserCheck,
  ShieldCheck,
  CheckSquare,
  Briefcase,
} from 'lucide-react';
import { MacLogo } from './MacLogo';

interface ExpensesViewProps {
  expenses: Expense[];
  expenseTables: ExpenseTable[];
  activePeriod: BiWeeklyPeriod;
  settings: AppSettings;
  onAddExpense: (expense: Omit<Expense, 'id' | 'serialNo'>) => void;
  onUpdateExpense: (expense: Expense) => void;
  onDeleteExpense: (id: string) => void;
  onAddExpenseTable: (table: Omit<ExpenseTable, 'id'>) => void;
  onUpdateExpenseTable: (table: ExpenseTable) => void;
  onDeleteExpenseTable: (id: string) => void;
}

export const ExpensesView: React.FC<ExpensesViewProps> = ({
  expenses,
  expenseTables,
  activePeriod,
  settings,
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense,
  onAddExpenseTable,
  onUpdateExpenseTable,
  onDeleteExpenseTable,
}) => {
  // Filters State
  const [filterCategory, setFilterCategory] = useState<'all' | ExpenseCategory>('all');
  const [filterFrequency, setFilterFrequency] = useState<'all' | ExpenseFrequency>('all');
  const [filterTableId, setFilterTableId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal states
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [showTableModal, setShowTableModal] = useState(false);

  // New Table Form State
  const [newTableName, setNewTableName] = useState('');
  const [newTableCategory, setNewTableCategory] = useState<ExpenseCategory>('office');
  const [newTableDesc, setNewTableDesc] = useState('');

  // Expense Form State
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [category, setCategory] = useState<ExpenseCategory>('office');
  const [frequency, setFrequency] = useState<ExpenseFrequency>('daily');
  const [selectedTableId, setSelectedTableId] = useState<string>('');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [spentBy, setSpentBy] = useState(settings.accountantName || 'أمين الصندوق / المحاسب');
  const [receiptNo, setReceiptNo] = useState('');
  const [notes, setNotes] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  // Reset Expense Form
  const resetExpenseForm = () => {
    setEditingExpense(null);
    setCategory('office');
    setFrequency('daily');
    setSelectedTableId('');
    setTitle('');
    setAmount('');
    setDate(new Date().toISOString().split('T')[0]);
    setSpentBy(settings.accountantName || 'أمين الصندوق / المحاسب');
    setReceiptNo('');
    setNotes('');
  };

  // Populate form for editing expense
  const handleEditExpenseClick = (exp: Expense) => {
    setEditingExpense(exp);
    setCategory(exp.category);
    setFrequency(exp.frequency || 'daily');
    setSelectedTableId(exp.tableId || '');
    setTitle(exp.title);
    setAmount(exp.amount);
    setDate(exp.date);
    setSpentBy(exp.spentBy || '');
    setReceiptNo(exp.receiptNo || '');
    setNotes(exp.notes || '');
  };

  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount || Number(amount) <= 0) return;

    const matchedTable = expenseTables.find((t) => t.id === selectedTableId);
    const tableName = matchedTable ? matchedTable.name : 'جدول المصاريف العامة';

    if (editingExpense) {
      onUpdateExpense({
        ...editingExpense,
        category,
        frequency,
        tableId: selectedTableId || undefined,
        tableName,
        title,
        amount: Number(amount),
        date,
        spentBy,
        receiptNo,
        notes,
      });
    } else {
      onAddExpense({
        category,
        frequency,
        tableId: selectedTableId || undefined,
        tableName,
        title,
        amount: Number(amount),
        date,
        spentBy,
        receiptNo,
        notes,
        periodId: activePeriod.id,
      });
    }

    resetExpenseForm();
  };

  // Handle Adding New Custom Table
  const handleCreateTableSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableName) return;

    onAddExpenseTable({
      name: newTableName,
      category: newTableCategory,
      description: newTableDesc,
    });

    setNewTableName('');
    setNewTableDesc('');
    setShowTableModal(false);
  };

  // Filtered Expenses Logic
  const filteredExpenses = expenses.filter((exp) => {
    const matchesCategory = filterCategory === 'all' || exp.category === filterCategory;
    const matchesFrequency = filterFrequency === 'all' || exp.frequency === filterFrequency;
    const matchesTable = filterTableId === 'all' || exp.tableId === filterTableId;
    const matchesSearch =
      exp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (exp.spentBy && exp.spentBy.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (exp.receiptNo && exp.receiptNo.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (exp.tableName && exp.tableName.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesFrequency && matchesTable && matchesSearch;
  });

  // Calculate Totals
  const totalOffice = expenses
    .filter((e) => e.category === 'office')
    .reduce((sum, e) => sum + e.amount, 0);

  const totalSite = expenses
    .filter((e) => e.category === 'site')
    .reduce((sum, e) => sum + e.amount, 0);

  const grandTotal = totalOffice + totalSite;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner Header & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-zinc-900/90 border border-zinc-800 p-5 rounded-2xl">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold mb-1">
            <Receipt className="w-3.5 h-3.5" />
            <span>شركة منارة العاصمة للمقاولات العامة المحدودة</span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white">
            قسم المصاريف والنثريات والجداول المخصصة
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            إدارة المصاريف اليومية والأسبوعية، وإنشاء وتعديل الجداول التشغيلية والمالية
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowTableModal(true)}
            className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-amber-400 border border-amber-500/30 font-bold text-xs rounded-xl shadow flex items-center gap-2 transition-all cursor-pointer"
          >
            <FolderPlus className="w-4 h-4" />
            <span>إضافة جدول مصاريف جديد</span>
          </button>

          <button
            onClick={() => setShowPrintModal(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-black text-xs rounded-xl shadow-lg flex items-center gap-2 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة تقرير النثريات والمصاريف</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-zinc-900/80 border border-zinc-800 p-4 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-bold">
            <span>مصاريف داخل المكتب</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-black text-blue-400 dir-ltr">
            {formatCurrency(totalOffice, settings.currency)}
          </div>
          <p className="text-[11px] text-zinc-500">نثريات وضيافة وأدوات المكتب الرئيسي</p>
        </div>

        <div className="bg-zinc-900/80 border border-zinc-800 p-4 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-bold">
            <span>مصاريف مواقع العمل</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <HardHat className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-black text-amber-400 dir-ltr">
            {formatCurrency(totalSite, settings.currency)}
          </div>
          <p className="text-[11px] text-zinc-500">وقود ومعدات وتجهيزات المشاريع</p>
        </div>

        <div className="bg-zinc-900/80 border border-zinc-800 p-4 rounded-2xl space-y-1">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-bold">
            <span>عدد الجداول المخصصة</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl font-black text-emerald-400">
            {expenseTables.length} جدول متاح
          </div>
          <p className="text-[11px] text-zinc-500">تقسيم المصاريف بحسب نوع الجدول</p>
        </div>

        <div className="bg-zinc-900/80 border border-orange-500/30 p-4 rounded-2xl space-y-1 bg-gradient-to-br from-orange-950/20 to-zinc-900">
          <div className="flex items-center justify-between text-zinc-300 text-xs font-bold">
            <span>إجمالي النثريات الكلي</span>
            <div className="p-2 rounded-xl bg-orange-500/20 text-orange-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-orange-400 dir-ltr">
            {formatCurrency(grandTotal, settings.currency)}
          </div>
          <p className="text-[11px] text-zinc-400">مجموع كافة البنود المسجلة</p>
        </div>
      </div>

      {/* Dedicated Management & Assigned Tasks Section */}
      <div className="bg-gradient-to-r from-zinc-900 via-zinc-900 to-amber-950/40 border-2 border-amber-500/40 p-5 rounded-2xl shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-zinc-800 pb-3 gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-white">قسم إدارة المصاريف والنثريات</h3>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                  المتابعة المالية والجداول التشغيلية
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                جدول المهام الإدارية والتنفيذية المسندة والتفاصيل الإجمالية المستقلة للسيولة والموازنات
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-zinc-300 bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-800">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>حالة القسم: قسم مصادق ومدقق رسمياً</span>
          </div>
        </div>

        {/* Tasks Grid + Separate Totals */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-1">
          {/* Assigned Tasks Card */}
          <div className="lg:col-span-2 bg-zinc-950/90 border border-zinc-800 p-4 rounded-xl space-y-3">
            <div className="text-xs font-black text-amber-400 flex items-center gap-2 border-b border-zinc-800 pb-2">
              <CheckSquare className="w-4 h-4 text-amber-400" />
              <span>المهام الإدارية والتنفيذية المسندة لقسم المصاريف والنثريات:</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-bold text-zinc-300">
              <div className="flex items-start gap-2 bg-zinc-900/90 p-2.5 rounded-lg border border-zinc-800">
                <span className="text-amber-400 font-mono font-black text-xs">1.</span>
                <span>الإشراف الكامل على نثريات وتجهيزات المقر الرئيسي للمكتب والمستلزمات اللوجستية.</span>
              </div>
              <div className="flex items-start gap-2 bg-zinc-900/90 p-2.5 rounded-lg border border-zinc-800">
                <span className="text-amber-400 font-mono font-black text-xs">2.</span>
                <span>تدقيق ومراجعة قوائم فواتير الوقود وصيانة الآليات والمواد الميدانية لمواقع العمل.</span>
              </div>
              <div className="flex items-start gap-2 bg-zinc-900/90 p-2.5 rounded-lg border border-zinc-800">
                <span className="text-amber-400 font-mono font-black text-xs">3.</span>
                <span>تأسيس وإعادة هيكلة الجداول التشغيلية الفرعية المخصصة وإغلاق حساباتها الدورية.</span>
              </div>
              <div className="flex items-start gap-2 bg-zinc-900/90 p-2.5 rounded-lg border border-zinc-800">
                <span className="text-amber-400 font-mono font-black text-xs">4.</span>
                <span>التنسيق المباشر مع إدارة المهندس حسين علاء والمدير المفوض لترشيد وتدقيق الموازنة.</span>
              </div>
            </div>
          </div>

          {/* Separate Managed Totals Card */}
          <div className="bg-zinc-950/90 border border-amber-500/40 p-4 rounded-xl space-y-3 flex flex-col justify-between">
            <div className="text-xs font-black text-white flex items-center justify-between border-b border-zinc-800 pb-2">
              <span>إجمالي الموازنة المدار المباشر</span>
              <DollarSign className="w-4 h-4 text-amber-400" />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400 font-medium">نثريات المكتب الرئيسي:</span>
                <span className="font-mono font-bold text-blue-400 dir-ltr">{formatCurrency(totalOffice, settings.currency)}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400 font-medium">مستلزمات المواقع الميدانية:</span>
                <span className="font-mono font-bold text-amber-400 dir-ltr">{formatCurrency(totalSite, settings.currency)}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-400 font-medium">عدد الفواتير والسجلات:</span>
                <span className="font-mono font-bold text-emerald-400">{expenses.length} بند مصادق</span>
              </div>
              <div className="flex justify-between items-center text-xs pt-2 border-t border-zinc-800 font-black">
                <span className="text-zinc-200">صافي الموازنة تحت الإدارة:</span>
                <span className="font-mono text-orange-400 text-sm dir-ltr">{formatCurrency(grandTotal, settings.currency)}</span>
              </div>
            </div>

            <div className="text-[10px] text-amber-300 font-bold bg-amber-500/10 p-2 rounded-lg border border-amber-500/20 text-center">
              قسم معتمد بالكامل ومطابق للسجلات المالية
            </div>
          </div>
        </div>
      </div>

      {/* Main Container: Entry Form + Tables Management */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Entry Form */}
        <div className="lg:col-span-1 bg-zinc-900/90 border border-zinc-800 p-5 rounded-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2 text-white font-black text-sm">
              <PlusCircle className="w-4 h-4 text-amber-400" />
              <span>{editingExpense ? 'تعديل بند مصاريف' : 'تسجيل مصاريف جديدة'}</span>
            </div>
            {editingExpense && (
              <button
                onClick={resetExpenseForm}
                className="text-xs text-zinc-400 hover:text-white bg-zinc-800 px-2 py-1 rounded-lg"
              >
                إلغاء
              </button>
            )}
          </div>

          <form onSubmit={handleExpenseSubmit} className="space-y-3.5">
            {/* Category selection */}
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">
                تصنيف الموقع / المكتب *
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCategory('office')}
                  className={`p-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    category === 'office'
                      ? 'bg-blue-500/20 border-blue-500 text-blue-300'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>داخل المكتب</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCategory('site')}
                  className={`p-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    category === 'site'
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  <HardHat className="w-3.5 h-3.5" />
                  <span>مصاريف مواقع</span>
                </button>
              </div>
            </div>

            {/* Frequency selection: Daily / Weekly / Sectional */}
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">
                دورية الصرف (يومية / أسبوعية / قسم) *
              </label>
              <div className="grid grid-cols-3 gap-1.5 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
                <button
                  type="button"
                  onClick={() => setFrequency('daily')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    frequency === 'daily'
                      ? 'bg-amber-500 text-zinc-950 shadow'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  يومية
                </button>
                <button
                  type="button"
                  onClick={() => setFrequency('weekly')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    frequency === 'weekly'
                      ? 'bg-amber-500 text-zinc-950 shadow'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  أسبوعية
                </button>
                <button
                  type="button"
                  onClick={() => setFrequency('sectional')}
                  className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    frequency === 'sectional'
                      ? 'bg-amber-500 text-zinc-950 shadow'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  قسم/دورة
                </button>
              </div>
            </div>

            {/* Select Table Destination */}
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">
                تخصيص للجدول الفرعي *
              </label>
              <select
                value={selectedTableId}
                onChange={(e) => setSelectedTableId(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
              >
                <option value="">جدول عام (افتراضي)</option>
                {expenseTables.map((tbl) => (
                  <option key={tbl.id} value={tbl.id}>
                    {tbl.name} ({tbl.category === 'office' ? 'مكتب' : 'موقع'})
                  </option>
                ))}
              </select>
            </div>

            {/* Title */}
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">
                نوع المصاريف / البيان *
              </label>
              <input
                type="text"
                required
                placeholder="مثال: ضيافة، وقود، صيانة مولدة..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Amount */}
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">
                المبلغ ({settings.currency}) *
              </label>
              <input
                type="number"
                required
                min={1}
                placeholder="أدخل مبلغ المصاريف"
                value={amount}
                onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 dir-ltr font-bold text-amber-400"
              />
            </div>

            {/* Date */}
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">تاريخ الصرف *</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Spent By */}
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">
                القائم بالصرف / المسلم
              </label>
              <input
                type="text"
                placeholder="مثال: أمين الصندوق / المهندس المشرف"
                value={spentBy}
                onChange={(e) => setSpentBy(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Receipt No */}
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">
                رقم الوصل / الفاتورة (إن وجد)
              </label>
              <input
                type="text"
                placeholder="مثال: REC-2026-001"
                value={receiptNo}
                onChange={(e) => setReceiptNo(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 dir-ltr"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-bold text-zinc-300 mb-1">ملاحظات تفصيلية</label>
              <textarea
                rows={2}
                placeholder="تفاصيل إضافية..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-black text-xs rounded-xl shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>{editingExpense ? 'حفظ تعديلات البند' : 'إضافة المصاريف للجدول'}</span>
            </button>
          </form>
        </div>

        {/* Display Panel with Custom Tables & Filters */}
        <div className="lg:col-span-2 space-y-4">
          {/* Custom Tables Selector Bar */}
          <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-400" />
                <span>اختيار جدول العرض المخصص:</span>
              </span>
              <button
                onClick={() => setShowTableModal(true)}
                className="text-[11px] text-amber-400 hover:underline font-bold flex items-center gap-1 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>جدول جديد</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setFilterTableId('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  filterTableId === 'all'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
                    : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
                }`}
              >
                جميع الجداول ({expenses.length})
              </button>

              {expenseTables.map((tbl) => {
                const count = expenses.filter((e) => e.tableId === tbl.id).length;
                return (
                  <div key={tbl.id} className="relative group inline-flex items-center">
                    <button
                      onClick={() => setFilterTableId(tbl.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                        filterTableId === tbl.id
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
                          : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
                      }`}
                    >
                      <span>{tbl.name}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-zinc-800 text-zinc-300 font-mono">
                        {count}
                      </span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteExpenseTable(tbl.id);
                      }}
                      title="حذف هذا الجدول المخصص"
                      className="p-1 text-rose-400/80 hover:text-rose-300 hover:bg-rose-950/60 rounded cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Filtering Controls (Category & Frequency) */}
          <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              {/* Filter Category */}
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value as any)}
                className="bg-zinc-950 border border-zinc-800 text-zinc-300 text-xs rounded-xl p-2 font-bold focus:outline-none focus:border-amber-500"
              >
                <option value="all">كل التصانيف (مكتب + موقع)</option>
                <option value="office">مصاريف داخل المكتب</option>
                <option value="site">مصاريف موقع العمل</option>
              </select>

              {/* Filter Frequency */}
              <select
                value={filterFrequency}
                onChange={(e) => setFilterFrequency(e.target.value as any)}
                className="bg-zinc-950 border border-zinc-800 text-zinc-300 text-xs rounded-xl p-2 font-bold focus:outline-none focus:border-amber-500"
              >
                <option value="all">كافة الدوريات (يومية/أسبوعية/قسم)</option>
                <option value="daily">مصاريف يومية</option>
                <option value="weekly">مصاريف أسبوعية</option>
                <option value="sectional">مصاريف قسم/دورة</option>
              </select>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 absolute right-3 top-2.5 text-zinc-500" />
              <input
                type="text"
                placeholder="بحث في البيان والقائم بالصرف..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 pr-8 pl-3 py-2 text-xs text-white rounded-xl focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Expenses Table */}
          <div className="bg-zinc-900/90 border border-zinc-800 p-5 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-white">
                {filterTableId === 'all'
                  ? 'عرض جميع المصاريف والنثريات'
                  : expenseTables.find((t) => t.id === filterTableId)?.name || 'جدول مصاريف مخصص'}
              </h3>
              <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                المجموع: {formatCurrency(filteredExpenses.reduce((s, e) => s + e.amount, 0), settings.currency)}
              </span>
            </div>

            <div className="overflow-x-auto border border-zinc-800 rounded-xl">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="bg-zinc-950 text-zinc-300 text-xs font-black border-b border-zinc-800">
                    <th className="p-3 text-center w-10 border-l border-zinc-800/60">#</th>
                    <th className="p-3 border-l border-zinc-800/60">الجدول والتصنيف</th>
                    <th className="p-3 border-l border-zinc-800/60">نوع المصاريف / البيان</th>
                    <th className="p-3 text-center border-l border-zinc-800/60">الدورية والتاريخ</th>
                    <th className="p-3 border-l border-zinc-800/60">القائم بالصرف</th>
                    <th className="p-3 text-left border-l border-zinc-800/60 text-amber-300 bg-amber-950/20">
                      المبلغ
                    </th>
                    <th className="p-3 text-center w-20">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 text-xs font-medium">
                  {filteredExpenses.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-zinc-500 font-bold">
                        لا توجد مصاريف مطابقة للجدول أو الفلتر المحدد.
                      </td>
                    </tr>
                  ) : (
                    filteredExpenses.map((exp, idx) => (
                      <tr key={exp.id} className="hover:bg-zinc-800/40 transition-colors">
                        <td className="p-3 text-center font-bold text-zinc-400 bg-zinc-950/40 border-l border-zinc-800/60">
                          {idx + 1}
                        </td>

                        <td className="p-3 border-l border-zinc-800/60">
                          <div className="font-bold text-white text-xs">
                            {exp.tableName || 'جدول عام'}
                          </div>
                          <div className="mt-1 flex items-center gap-1">
                            {exp.category === 'office' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.2 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] font-bold">
                                <Building2 className="w-2.5 h-2.5" />
                                <span>مكتب</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.2 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold">
                                <HardHat className="w-2.5 h-2.5" />
                                <span>موقع</span>
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="p-3 border-l border-zinc-800/60">
                          <div className="font-bold text-white text-sm">{exp.title}</div>
                          {exp.notes && <div className="text-[11px] text-zinc-400 mt-0.5">{exp.notes}</div>}
                          {exp.receiptNo && (
                            <div className="text-[10px] text-amber-400 font-mono mt-0.5">
                              وصل: {exp.receiptNo}
                            </div>
                          )}
                        </td>

                        <td className="p-3 text-center border-l border-zinc-800/60">
                          <span className="inline-block px-2 py-0.5 bg-zinc-800 text-zinc-300 text-[10px] rounded-md font-bold mb-1">
                            {exp.frequency === 'daily'
                              ? 'يومية'
                              : exp.frequency === 'weekly'
                              ? 'أسبوعية'
                              : 'قسم/دورة'}
                          </span>
                          <div className="text-zinc-400 font-mono text-[11px]">{exp.date}</div>
                        </td>

                        <td className="p-3 border-l border-zinc-800/60 text-zinc-300">
                          {exp.spentBy || '—'}
                        </td>

                        <td className="p-3 text-left border-l border-zinc-800/60 bg-amber-950/10 font-black text-amber-400 dir-ltr text-sm">
                          {formatCurrency(exp.amount, settings.currency)}
                        </td>

                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => handleEditExpenseClick(exp)}
                              className="p-1.5 text-zinc-400 hover:text-amber-400 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                              title="تعديل البند"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onDeleteExpense(exp.id)}
                              className="p-1.5 text-zinc-400 hover:text-rose-400 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                              title="حذف البند"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                {filteredExpenses.length > 0 && (
                  <tfoot>
                    <tr className="bg-zinc-950 font-black text-xs text-white border-t border-zinc-800">
                      <td colSpan={5} className="p-3 text-right">
                        إجمالي الجدول المعروض:
                      </td>
                      <td className="p-3 text-left text-orange-400 dir-ltr text-sm bg-orange-500/10 border-l border-orange-500/30">
                        {formatCurrency(
                          filteredExpenses.reduce((sum, e) => sum + e.amount, 0),
                          settings.currency
                        )}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Modal for Creating New Custom Expense Table */}
      {showTableModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl max-w-md w-full space-y-4 text-right">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <FolderPlus className="w-4 h-4 text-amber-400" />
                <span>إنشاء جدول مصاريف مخصص جديد</span>
              </h3>
              <button
                onClick={() => setShowTableModal(false)}
                className="p-1 text-zinc-400 hover:text-white rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTableSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  اسم الجدول المخصص *
                </label>
                <input
                  type="text"
                  required
                  placeholder="مثال: جدول صيانة الآليات والمعدات / جدول الضيافة..."
                  value={newTableName}
                  onChange={(e) => setNewTableName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  التصنيف الرئيسي *
                </label>
                <select
                  value={newTableCategory}
                  onChange={(e) => setNewTableCategory(e.target.value as ExpenseCategory)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500 font-bold"
                >
                  <option value="office">مصاريف داخل المكتب الرئيسي</option>
                  <option value="site">مصاريف موقع العمل والمشاريع</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">وصف أو هدف الجدول</label>
                <textarea
                  rows={2}
                  placeholder="توضيح موجز لنوع المصاريف المدرجة بهذا الجدول..."
                  value={newTableDesc}
                  onChange={(e) => setNewTableDesc(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl shadow"
                >
                  إضافة الجدول
                </button>
                <button
                  type="button"
                  onClick={() => setShowTableModal(false)}
                  className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-xs rounded-xl"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Printable Expense Report Modal with Thickened Borders & Left Codes Header */}
      {showPrintModal && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-start overflow-y-auto p-4 print:p-0 print:bg-white print:static print:overflow-visible">
          {/* Top Printable Bar */}
          <div className="w-full max-w-4xl flex items-center justify-between mb-4 print:hidden bg-zinc-900 border border-amber-500/30 p-4 rounded-2xl shadow-xl">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl">
                <Printer className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white">
                  معاينة تقرير المصاريف والنثريات الرسمي (شركة منارة العاصمة)
                </h3>
                <p className="text-xs text-zinc-400">
                  مستند مصادق رسمي يتضمن كودات اليسار وجداول مثخنة عالية التحديد مع التوقيعات القانونية
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة التقرير (PDF)</span>
              </button>

              <button
                onClick={() => setShowPrintModal(false)}
                className="p-2 text-zinc-400 hover:text-white bg-zinc-800 rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Printable Document Sheet */}
          <div className="w-full max-w-4xl bg-white text-zinc-950 p-8 rounded-xl shadow-2xl space-y-6 dir-rtl print:shadow-none print:w-full print:p-0 font-sans border-4 border-zinc-950">
            {/* Header: Company Title Right, Logo Center, Codes strictly on LEFT */}
            <div className="border-b-4 border-zinc-950 pb-4">
              <div className="flex items-start justify-between gap-4">
                {/* Right side: Official Company Header */}
                <div className="text-right space-y-1">
                  <h1 className="text-xl font-black text-zinc-950 leading-tight">
                    شركة منارة العاصمة للمقاولات العامة المحدودة
                  </h1>
                  <div className="text-xs font-black text-orange-600 tracking-wider">
                    MAC / ENG.HUSSEIN
                  </div>
                  <div className="text-xs font-black text-zinc-800">
                    تقرير كشف المصاريف والنثريات التشغيلية (المكتب والموقع)
                  </div>
                </div>

                {/* Center: MAC Emblem Logo */}
                <div className="flex flex-col items-center justify-center">
                  <MacLogo size="md" showText={false} />
                </div>

                {/* Left side: Codes Stack (PIN, PN, DATE strictly formatted on the Left) */}
                <div className="text-left space-y-1 font-mono font-bold text-xs text-zinc-950 dir-ltr bg-zinc-100 border-2 border-zinc-950 p-2.5 rounded-lg shadow-sm">
                  <div className="text-orange-700 font-extrabold">
                    <span className="text-zinc-600 font-bold">PIN: </span>
                    MACP-2026-EXP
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

              <div className="text-center pt-3 mt-3 border-t-2 border-zinc-950 flex items-center justify-between text-xs font-black text-zinc-900">
                <span>الفترة التقريرية: {activePeriod.title}</span>
                <span>عدد البنود المدرجة بالتقرير: {filteredExpenses.length} بند</span>
              </div>
            </div>

            {/* Printable Expenses Table with Thickened Lines (border-2 border-zinc-950) */}
            <table className="w-full text-right border-collapse border-2 border-zinc-950 text-xs">
              <thead>
                <tr className="bg-zinc-200 text-zinc-950 font-black border-b-2 border-zinc-950 text-[11px]">
                  <th className="p-2.5 text-center w-10 border-l-2 border-zinc-950 border-b-2">#</th>
                  <th className="p-2.5 border-l-2 border-zinc-950 border-b-2 w-28">الجدول والتصنيف</th>
                  <th className="p-2.5 border-l-2 border-zinc-950 border-b-2">نوع المصاريف / البيان</th>
                  <th className="p-2.5 text-center border-l-2 border-zinc-950 border-b-2 w-24">الدورية والتاريخ</th>
                  <th className="p-2.5 border-l-2 border-zinc-950 border-b-2">القائم بالصرف</th>
                  <th className="p-2.5 text-left border-l-2 border-zinc-950 border-b-2 w-24">رقم الوصل</th>
                  <th className="p-2.5 text-left bg-orange-200 text-orange-950 font-black w-28 border-b-2 border-zinc-950">
                    المبلغ ({settings.currency})
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-zinc-950 text-xs font-bold text-zinc-950">
                {filteredExpenses.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-zinc-600 font-black">
                      لا توجد مصاريف مسجلة مطابقة للتقرير.
                    </td>
                  </tr>
                ) : (
                  filteredExpenses.map((exp, idx) => (
                    <tr key={exp.id} className="even:bg-zinc-100">
                      <td className="p-2 text-center font-black text-zinc-950 bg-zinc-100 border-l-2 border-zinc-950">
                        {idx + 1}
                      </td>
                      <td className="p-2 border-l-2 border-zinc-950 font-black">
                        <div>{exp.tableName || 'جدول عام'}</div>
                        <div className="text-[10px] text-zinc-600 font-bold">
                          {exp.category === 'office' ? 'داخل المكتب' : 'مصاريف موقع'}
                        </div>
                      </td>
                      <td className="p-2 border-l-2 border-zinc-950">
                        <div className="font-black text-zinc-950 text-xs">{exp.title}</div>
                        {exp.notes && <div className="text-[10px] text-zinc-700 font-bold">{exp.notes}</div>}
                      </td>
                      <td className="p-2 text-center border-l-2 border-zinc-950 font-mono text-[11px]">
                        <div>{exp.frequency === 'daily' ? 'يومية' : exp.frequency === 'weekly' ? 'أسبوعية' : 'قسم/دورة'}</div>
                        <div className="text-zinc-600">{exp.date}</div>
                      </td>
                      <td className="p-2 border-l-2 border-zinc-950 font-bold">{exp.spentBy || '—'}</td>
                      <td className="p-2 text-left border-l-2 border-zinc-950 font-mono text-[10px]">
                        {exp.receiptNo || '—'}
                      </td>
                      <td className="p-2 text-left font-black dir-ltr text-orange-950 bg-orange-100/80 border-l-2 border-zinc-950">
                        {formatCurrency(exp.amount, settings.currency)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr className="bg-zinc-950 text-white font-black text-xs border-t-4 border-zinc-950">
                  <td colSpan={6} className="p-3 text-right">
                    إجمالي النثريات والمصاريف الكلي بالجدول:
                  </td>
                  <td className="p-3 text-left dir-ltr text-orange-300 font-black text-sm bg-orange-950">
                    {formatCurrency(
                      filteredExpenses.reduce((s, e) => s + e.amount, 0),
                      settings.currency
                    )}
                  </td>
                </tr>
              </tfoot>
            </table>

            {/* Managed Tasks Summary Box in Print */}
            <div className="border-2 border-zinc-950 p-3.5 rounded-xl bg-amber-50/60 space-y-2">
              <div className="text-xs font-black text-zinc-950 underline flex items-center justify-between">
                <span>مصادقة قسم المصاريف والجداول الفرعية المخصصة:</span>
                <span className="font-mono dir-ltr text-amber-950 font-bold">
                  إجمالي القسم: {formatCurrency(filteredExpenses.reduce((s, e) => s + e.amount, 0), settings.currency)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] font-bold text-zinc-900">
                <div>• إشراف وتدقيق كامل نثريات المقر الرئيسي للمكتب والمستلزمات.</div>
                <div>• مراجعة واعتماد قوائم وقود ومستلزمات مواقع العمل الميدانية.</div>
                <div>• تأسيس وضبط كشوفات الجداول الفرعية المستقلة وإقفالها.</div>
                <div>• ترشيد ومطابقة الموازنة بالتنسيق مع الإدارة العامة للشركة.</div>
              </div>
            </div>

            {/* Signatures at Bottom: Admin Manager & Managing Director */}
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
