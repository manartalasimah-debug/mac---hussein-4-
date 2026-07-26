import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Employee, AppSettings } from '../types';
import { formatCurrency } from '../utils/reportCalculator';
import { EmployeeA4BarcodesModal } from './EmployeeA4BarcodesModal';

const AM_LOGO_TRANSPARENT_DATA_URI = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg viewBox="0 0 300 380" fill="none" xmlns="http://www.w3.org/2000/svg" width="300" height="380">
  <g stroke="#ca6312" stroke-width="26" stroke-linecap="square" stroke-linejoin="miter">
    <line x1="95" y1="75" x2="205" y2="75" />
    <line x1="115" y1="75" x2="105" y2="215" />
    <line x1="185" y1="75" x2="195" y2="215" />
    <line x1="110" y1="148" x2="190" y2="148" />
    <polyline points="68,155 150,242 232,155" />
    <polyline points="68,155 56,305 106,305 106,245" />
    <polyline points="232,155 244,305 194,305 194,245" />
  </g>
</svg>
`)}`;
import {
  Users,
  UserPlus,
  Search,
  Edit2,
  Trash2,
  Phone,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  XCircle,
  X,
  Plus,
  QrCode,
  Camera,
  FileText,
  CreditCard,
  Home,
  Upload,
  Eye,
  User,
  ShieldCheck,
  ImageIcon,
  Printer,
} from 'lucide-react';

interface EmployeeManagerViewProps {
  employees: Employee[];
  settings: AppSettings;
  onAddEmployee: (employee: Omit<Employee, 'id'>) => void;
  onUpdateEmployee: (employee: Employee) => void;
  onDeleteEmployee: (id: string) => void;
  isAddModalOpen: boolean;
  onCloseAddModal: () => void;
  onOpenAddModal: () => void;
  onOpenQrModal?: (employee: Employee) => void;
}

export const EmployeeManagerView: React.FC<EmployeeManagerViewProps> = ({
  employees,
  settings,
  onAddEmployee,
  onUpdateEmployee,
  onDeleteEmployee,
  isAddModalOpen,
  onCloseAddModal,
  onOpenAddModal,
  onOpenQrModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);
  const [isA4ModalOpen, setIsA4ModalOpen] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    serialNo: employees.length + 1,
    name: '',
    position: '',
    department: 'الهندسة والإنشاءات',
    baseSalary: 1000000,
    phone: '',
    hireDate: new Date().toISOString().split('T')[0],
    photoUrl: '',
    idCardNumber: '',
    unifiedIdNumber: '',
    residenceCardUrl: '',
  });

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    fieldKey: 'photoUrl' | 'residenceCardUrl' | 'unifiedIdNumber' | 'idCardNumber'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('حجم الملف كبير جداً (أكثر من 5 ميجابايت). يرجى رفع صورة أو ملف بحجم أصغر.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        const result = reader.result;
        setFormData((prev) => ({ ...prev, [fieldKey]: result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const dailyRate = Math.round(formData.baseSalary / settings.workingDaysPerMonth);

    let savedEmployee: Employee;

    if (editingEmployee) {
      savedEmployee = {
        ...editingEmployee,
        serialNo: formData.serialNo,
        name: formData.name,
        position: formData.position,
        department: formData.department,
        baseSalary: Number(formData.baseSalary),
        dailyRate,
        phone: formData.phone,
        hireDate: formData.hireDate,
        photoUrl: formData.photoUrl,
        idCardNumber: formData.idCardNumber,
        unifiedIdNumber: formData.unifiedIdNumber,
        residenceCardUrl: formData.residenceCardUrl,
      };
      onUpdateEmployee(savedEmployee);
      setEditingEmployee(null);
    } else {
      savedEmployee = {
        id: `emp_${Date.now()}`,
        serialNo: Number(formData.serialNo),
        name: formData.name,
        position: formData.position,
        department: formData.department,
        baseSalary: Number(formData.baseSalary),
        dailyRate,
        phone: formData.phone,
        hireDate: formData.hireDate,
        photoUrl: formData.photoUrl,
        idCardNumber: formData.idCardNumber,
        unifiedIdNumber: formData.unifiedIdNumber,
        residenceCardUrl: formData.residenceCardUrl,
        active: true,
      };
      onAddEmployee(savedEmployee);
    }

    // Auto open & activate updated Barcode for this employee
    if (onOpenQrModal) {
      onOpenQrModal(savedEmployee);
    }

    // Reset form
    setFormData({
      serialNo: employees.length + 2,
      name: '',
      position: '',
      department: 'الهندسة والإنشاءات',
      baseSalary: 1000000,
      phone: '',
      hireDate: new Date().toISOString().split('T')[0],
      photoUrl: '',
      idCardNumber: '',
      unifiedIdNumber: '',
      residenceCardUrl: '',
    });
    onCloseAddModal();
  };

  const startEdit = (emp: Employee) => {
    setEditingEmployee(emp);
    setFormData({
      serialNo: emp.serialNo,
      name: emp.name,
      position: emp.position,
      department: emp.department,
      baseSalary: emp.baseSalary,
      phone: emp.phone || '',
      hireDate: emp.hireDate || new Date().toISOString().split('T')[0],
      photoUrl: emp.photoUrl || '',
      idCardNumber: emp.idCardNumber || '',
      unifiedIdNumber: emp.unifiedIdNumber || '',
      residenceCardUrl: emp.residenceCardUrl || '',
    });
    onOpenAddModal();
  };

  const filtered = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.idCardNumber && e.idCardNumber.includes(searchQuery)) ||
      (e.unifiedIdNumber && e.unifiedIdNumber.includes(searchQuery)) ||
      e.serialNo.toString().includes(searchQuery)
  );

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-orange-500/10 text-orange-400 rounded-xl border border-orange-500/20">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-black text-white">سجل الكادر والموظفين</h3>
            <p className="text-xs text-zinc-400">
              إدارة بيانات الموظفين، الصور، والمستندات الثبوتية ({employees.length} موظف مسجل)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto flex-wrap sm:flex-nowrap">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 absolute right-3.5 top-3.5 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="البحث بالاسم، الهوية، التسلسل..."
              className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl pr-10 pl-4 py-2.5 focus:outline-none focus:border-orange-500"
            />
          </div>

          <button
            onClick={() => setIsA4ModalOpen(true)}
            className="px-3.5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-orange-400 hover:text-amber-300 font-bold text-xs rounded-xl border border-orange-500/40 shadow-md flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap active:scale-95"
            title="طباعة 10 باركودات بالورقة A4 تضم كافة التفاصيل"
          >
            <Printer className="w-4 h-4 text-orange-400" />
            <span>طباعة A4 (10 باركودات)</span>
          </button>

          <button
            onClick={() => {
              setEditingEmployee(null);
              setFormData({
                serialNo: employees.length + 1,
                name: '',
                position: '',
                department: 'الهندسة والإنشاءات',
                baseSalary: 1000000,
                phone: '',
                hireDate: new Date().toISOString().split('T')[0],
                photoUrl: '',
                idCardNumber: '',
                unifiedIdNumber: '',
                residenceCardUrl: '',
              });
              onOpenAddModal();
            }}
            className="px-4 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-orange-600/20 flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" />
            <span>إضافة موظف جديد</span>
          </button>
        </div>
      </div>

      {/* Employees Barcode Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((emp) => {
          const qrTextPayload = [
            `🏢 ${settings.companyName}`,
            `👤 اسم الموظف: ${emp.name}`,
            `🆔 الرقم الوظيفي: #${emp.serialNo}`,
            `💼 الوظيفة: ${emp.position}`,
            `🏗️ القسم: ${emp.department}`,
            `💰 الأجر اليومي: ${formatCurrency(emp.dailyRate, settings.currency)}`,
            `💵 الراتب الأساسي: ${formatCurrency(emp.baseSalary, settings.currency)}`,
            `📞 الهاتف: ${emp.phone || 'غير مسجل'}`,
            `📅 تاريخ المباشرة: ${emp.hireDate || 'غير محدد'}`,
          ].join('\n');

          return (
            <div
              key={emp.id}
              className="bg-zinc-900 border-2 border-zinc-800 hover:border-orange-500/60 rounded-3xl p-5 space-y-4 shadow-xl shadow-black/50 transition-all relative group flex flex-col justify-between"
            >
              {/* Card Top Info Header */}
              <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-lg bg-orange-500/10 text-orange-400 border border-orange-500/30 font-black text-xs">
                    #{emp.serialNo}
                  </span>
                  <span className="text-[11px] text-zinc-400 font-bold">{emp.department}</span>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      emp.active
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-zinc-800 text-zinc-500'
                    }`}
                  >
                    {emp.active ? 'نشط' : 'غير نشط'}
                  </span>
                </div>
              </div>

              {/* Framed Barcode Section (إطار الباركود) */}
              <div
                onClick={() => onOpenQrModal && onOpenQrModal(emp)}
                className="bg-zinc-950 border-2 border-orange-500/40 rounded-2xl p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:border-orange-400 transition-all group/barcode relative shadow-inner"
                title="انقر لمشاهدة تفاصيل الموظف والطباعة الفردية"
              >
                {/* QR Barcode Box */}
                <div className="p-3 bg-white rounded-xl border-2 border-zinc-300 shadow-md transition-transform group-hover/barcode:scale-105">
                  <QRCodeSVG
                    value={qrTextPayload}
                    size={135}
                    bgColor="#FFFFFF"
                    fgColor="#ca6312"
                    level="H"
                    includeMargin={true}
                    imageSettings={{
                      src: AM_LOGO_TRANSPARENT_DATA_URI,
                      x: undefined,
                      y: undefined,
                      height: 38,
                      width: 30,
                      excavate: true,
                    }}
                  />
                </div>

                {/* Employee Name UNDERNEATH BARCODE (اسفل كل باركورد اسم كل موظف) */}
                <div className="mt-3 text-center space-y-0.5 w-full">
                  <h4 className="text-base font-black text-amber-300 tracking-wide border-t border-zinc-800/80 pt-2">
                    {emp.name}
                  </h4>
                  <p className="text-xs font-bold text-orange-400">{emp.position}</p>
                </div>

                {/* Hover scan indicator */}
                <span className="text-[10px] text-zinc-400 font-bold mt-1 group-hover/barcode:text-orange-300 flex items-center gap-1">
                  <QrCode className="w-3 h-3 text-orange-400" />
                  <span>ماسح الباركود يأخذك للتفاصيل</span>
                </span>
              </div>

              {/* Work Details List (تفاصيل عملهم) */}
              <div className="space-y-2 pt-2 border-t border-zinc-800 text-xs bg-zinc-950/40 p-3 rounded-xl border border-zinc-800/60">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400 flex items-center gap-1.5 font-medium">
                    <Briefcase className="w-3.5 h-3.5 text-orange-400" />
                    <span>الراتب الأساسي:</span>
                  </span>
                  <span className="text-amber-300 font-black">
                    {formatCurrency(emp.baseSalary, settings.currency)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-zinc-400 font-medium">أجر اليوم الواحد:</span>
                  <span className="text-zinc-200 font-mono font-bold">
                    {formatCurrency(emp.dailyRate, settings.currency)}
                  </span>
                </div>

                {emp.phone && (
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400 flex items-center gap-1.5 font-medium">
                      <Phone className="w-3.5 h-3.5 text-orange-400" />
                      <span>الهاتف:</span>
                    </span>
                    <span className="text-zinc-300 font-mono">{emp.phone}</span>
                  </div>
                )}
              </div>

              {/* Document Info Cards / Badges */}
              {(emp.idCardNumber || emp.unifiedIdNumber || emp.residenceCardUrl) && (
                <div className="pt-2 border-t border-zinc-800/80 space-y-1.5 text-[11px]">
                  <div className="text-[10px] font-bold text-orange-400 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span>الوائق والمستندات الثبوتية:</span>
                  </div>

                  {emp.idCardNumber && (
                    <div className="flex items-center justify-between bg-zinc-950/60 px-2.5 py-1 rounded-lg border border-zinc-800">
                      <span className="text-zinc-400 flex items-center gap-1">
                        <CreditCard className="w-3 h-3 text-emerald-400" />
                        <span>رقم الهوية:</span>
                      </span>
                      {emp.idCardNumber.startsWith('data:image') || emp.idCardNumber.startsWith('http') ? (
                        <button
                          onClick={() => setPreviewImage({ url: emp.idCardNumber!, title: `رقم الهوية: ${emp.name}` })}
                          className="text-emerald-400 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>معاينة الهوية</span>
                        </button>
                      ) : (
                        <span className="text-emerald-400 font-mono font-bold">{emp.idCardNumber}</span>
                      )}
                    </div>
                  )}

                  {emp.unifiedIdNumber && (
                    <div className="flex items-center justify-between bg-zinc-950/60 px-2.5 py-1 rounded-lg border border-zinc-800">
                      <span className="text-zinc-400 flex items-center gap-1">
                        <FileText className="w-3 h-3 text-amber-400" />
                        <span>البطاقة الموحدة:</span>
                      </span>
                      {emp.unifiedIdNumber.startsWith('data:image') || emp.unifiedIdNumber.startsWith('http') ? (
                        <button
                          onClick={() => setPreviewImage({ url: emp.unifiedIdNumber!, title: `البطاقة الموحدة: ${emp.name}` })}
                          className="text-amber-400 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>معاينة الموحدة</span>
                        </button>
                      ) : (
                        <span className="text-amber-300 font-mono font-bold">{emp.unifiedIdNumber}</span>
                      )}
                    </div>
                  )}

                  {emp.residenceCardUrl && (
                    <div className="flex items-center justify-between bg-zinc-950/60 px-2.5 py-1 rounded-lg border border-zinc-800">
                      <span className="text-zinc-400 flex items-center gap-1">
                        <Home className="w-3 h-3 text-sky-400" />
                        <span>بطاقة السكن:</span>
                      </span>
                      {emp.residenceCardUrl.startsWith('data:image') || emp.residenceCardUrl.startsWith('http') ? (
                        <button
                          onClick={() => setPreviewImage({ url: emp.residenceCardUrl!, title: `بطاقة السكن: ${emp.name}` })}
                          className="text-sky-400 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>معاينة بطاقة السكن</span>
                        </button>
                      ) : (
                        <span className="text-sky-300 font-mono font-bold">{emp.residenceCardUrl}</span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-zinc-800">
                <button
                  onClick={() => onOpenQrModal && onOpenQrModal(emp)}
                  className="px-3 py-1.5 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                  title="عرض وتنزيل الباركود للعمال والموظفين"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>معاينة وتنزيل الباركود</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => startEdit(emp)}
                    className="p-2 text-zinc-400 hover:text-orange-400 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                    title="تعديل"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteEmployee(emp.id)}
                    className="p-2 text-zinc-400 hover:text-rose-400 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                    title="حذف الموظف فوراً"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* A4 Printable Barcodes Sheet Modal (10 Barcodes per A4 Page) */}
      <EmployeeA4BarcodesModal
        isOpen={isA4ModalOpen}
        onClose={() => setIsA4ModalOpen(false)}
        employees={employees}
        settings={settings}
        onOpenQrModal={onOpenQrModal}
      />

      {/* Modal Add / Edit Employee */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto dir-rtl">
          <div className="bg-zinc-900 border border-orange-500/40 rounded-3xl w-full max-w-xl p-6 space-y-5 shadow-2xl animate-fade-in relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={onCloseAddModal}
              className="absolute left-4 top-4 text-zinc-400 hover:text-white p-1.5 rounded-xl bg-zinc-800 cursor-pointer border border-zinc-700"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 border-b border-zinc-800 pb-3">
              <div className="p-3 bg-orange-500/10 text-orange-400 rounded-2xl border border-orange-500/20">
                <UserPlus className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">
                  {editingEmployee ? 'تعديل بيانات وصور الموظف' : 'إضافة موظف جديد للنظام'}
                </h3>
                <p className="text-xs text-zinc-400">
                  إدخال الاسم والوظيفة، والوثائق الرسمية (الصورة الشخصية، بطاقة السكن، البطاقة الموحدة، رقم الهوية)
                </p>
              </div>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {/* Basic Fields Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1"># التسلسل</label>
                  <input
                    type="number"
                    required
                    value={formData.serialNo}
                    onChange={(e) => setFormData({ ...formData, serialNo: Number(e.target.value) })}
                    className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">تاريخ المباشرة</label>
                  <input
                    type="date"
                    value={formData.hireDate}
                    onChange={(e) => setFormData({ ...formData, hireDate: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">الاسم الثلاثي المكتمل *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500 font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">الصفة والوظيفة *</label>
                  <input
                    type="text"
                    required
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">القسم / الإدارة</label>
                  <input
                    type="text"
                    required
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    الراتب الشهري الأساسي ({settings.currency}) *
                  </label>
                  <input
                    type="number"
                    step="10000"
                    required
                    value={formData.baseSalary}
                    onChange={(e) => setFormData({ ...formData, baseSalary: Number(e.target.value) })}
                    className="w-full bg-zinc-950 border border-zinc-800 text-orange-400 font-bold text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">رقم الهاتف</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              {/* 📸 Document & Photo Upload Fields Section */}
              <div className="pt-3 border-t border-zinc-800 space-y-4">
                <h4 className="text-xs font-black text-amber-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-orange-400" />
                  <span>الصور والمستندات الثبوتية المطلوبة للموظف:</span>
                </h4>

                {/* 1. Employee Photo Field */}
                <div className="bg-zinc-950/80 p-3 rounded-2xl border border-zinc-800 space-y-2">
                  <label className="block text-xs font-bold text-zinc-200 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Camera className="w-4 h-4 text-orange-400" />
                      <span>1. صورة الموظف الشخصية:</span>
                    </span>
                    {formData.photoUrl && (
                      <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> تم إضافة الصورة
                      </span>
                    )}
                  </label>

                  <div className="flex items-center gap-3">
                    {formData.photoUrl && (
                      <img
                        src={formData.photoUrl}
                        alt="الموظف"
                        className="w-12 h-12 rounded-xl object-cover border border-orange-500"
                      />
                    )}
                    <label className="flex-1 cursor-pointer bg-zinc-900 border border-dashed border-zinc-700 hover:border-orange-500 px-3 py-2 rounded-xl text-xs font-bold text-zinc-300 flex items-center justify-center gap-2 transition-colors">
                      <Upload className="w-3.5 h-3.5 text-orange-400" />
                      <span>{formData.photoUrl ? 'تغيير صورة الموظف' : 'رفع صورة الموظف من الجهاز'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, 'photoUrl')}
                        className="hidden"
                      />
                    </label>
                    {formData.photoUrl && (
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, photoUrl: '' })}
                        className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
                        title="حذف الصورة"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* 2. Residence Card Field (بطاقة السكن) */}
                <div className="bg-zinc-950/80 p-3 rounded-2xl border border-zinc-800 space-y-2">
                  <label className="block text-xs font-bold text-zinc-200 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Home className="w-4 h-4 text-sky-400" />
                      <span>2. بطاقة السكن (رقم أو صورة):</span>
                    </span>
                    {formData.residenceCardUrl && (
                      <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> تم المرفق
                      </span>
                    )}
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={formData.residenceCardUrl.startsWith('data:') ? '' : formData.residenceCardUrl}
                      onChange={(e) => setFormData({ ...formData, residenceCardUrl: e.target.value })}
                      placeholder="رقم بطاقة السكن..."
                      className="bg-zinc-900 border border-zinc-700 text-white text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-sky-500"
                    />

                    <label className="cursor-pointer bg-zinc-900 border border-dashed border-zinc-700 hover:border-sky-500 px-3 py-2 rounded-xl text-xs font-bold text-zinc-300 flex items-center justify-center gap-2 transition-colors">
                      <Upload className="w-3.5 h-3.5 text-sky-400" />
                      <span>رفع صورة بطاقة السكن</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, 'residenceCardUrl')}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* 3. Unified ID Card Field (البطاقة الموحدة) */}
                <div className="bg-zinc-950/80 p-3 rounded-2xl border border-zinc-800 space-y-2">
                  <label className="block text-xs font-bold text-zinc-200 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-amber-400" />
                      <span>3. البطاقة الموحدة (رقم أو صورة):</span>
                    </span>
                    {formData.unifiedIdNumber && (
                      <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> تم المرفق
                      </span>
                    )}
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={formData.unifiedIdNumber.startsWith('data:') ? '' : formData.unifiedIdNumber}
                      onChange={(e) => setFormData({ ...formData, unifiedIdNumber: e.target.value })}
                      placeholder="رقم البطاقة الموحدة..."
                      className="bg-zinc-900 border border-zinc-700 text-amber-300 font-mono font-bold text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
                    />

                    <label className="cursor-pointer bg-zinc-900 border border-dashed border-zinc-700 hover:border-amber-500 px-3 py-2 rounded-xl text-xs font-bold text-zinc-300 flex items-center justify-center gap-2 transition-colors">
                      <Upload className="w-3.5 h-3.5 text-amber-400" />
                      <span>رفع صورة الموحدة</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, 'unifiedIdNumber')}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* 4. ID Card Number Field (رقم الهوية) */}
                <div className="bg-zinc-950/80 p-3 rounded-2xl border border-zinc-800 space-y-2">
                  <label className="block text-xs font-bold text-zinc-200 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-emerald-400" />
                      <span>4. رقم الهوية الوطنية / الأحوال:</span>
                    </span>
                    {formData.idCardNumber && (
                      <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> تم المرفق
                      </span>
                    )}
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={formData.idCardNumber.startsWith('data:') ? '' : formData.idCardNumber}
                      onChange={(e) => setFormData({ ...formData, idCardNumber: e.target.value })}
                      placeholder="رقم الهوية الشخصية..."
                      className="bg-zinc-900 border border-zinc-700 text-emerald-400 font-mono font-bold text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
                    />

                    <label className="cursor-pointer bg-zinc-900 border border-dashed border-zinc-700 hover:border-emerald-500 px-3 py-2 rounded-xl text-xs font-bold text-zinc-300 flex items-center justify-center gap-2 transition-colors">
                      <Upload className="w-3.5 h-3.5 text-emerald-400" />
                      <span>رفع صورة الهوية</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, 'idCardNumber')}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={onCloseAddModal}
                  className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-orange-600/20 cursor-pointer"
                >
                  {editingEmployee ? 'تحديث بيانات الموظف والوثائق' : 'حفظ الموظف الجديد'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Image Preview Modal Lightbox */}
      {previewImage && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 dir-rtl">
          <div className="bg-zinc-900 border border-orange-500/50 rounded-3xl max-w-2xl w-full p-4 space-y-3 relative shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
              <h4 className="text-xs font-black text-white flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-orange-400" />
                <span>{previewImage.title}</span>
              </h4>
              <button
                onClick={() => setPreviewImage(null)}
                className="p-1 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center justify-center max-h-[70vh] overflow-hidden rounded-2xl bg-black">
              <img
                src={previewImage.url}
                alt={previewImage.title}
                className="max-h-[70vh] w-auto object-contain rounded-2xl"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
