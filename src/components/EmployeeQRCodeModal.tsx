import React, { useState, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Employee,
  AttendanceRecord,
  AdvanceLoan,
  Deduction,
  Bonus,
  AppSettings,
  BiWeeklyPeriod,
} from '../types';
import { formatCurrency } from '../utils/reportCalculator';
import { MacLogo } from './MacLogo';
import {
  QrCode,
  X,
  Printer,
  Download,
  Copy,
  Check,
  Building2,
  Calendar,
  Briefcase,
  Phone,
  DollarSign,
  UserCheck,
  UserX,
  Clock,
  ShieldCheck,
  MapPin,
  FileText,
  User,
  CheckCircle2,
  Award,
  Sparkles,
} from 'lucide-react';

// High-resolution transparent SVG data URI of AM Monogram logo for QR code center overlay
const COMPANY_LOGO_DATA_URI = `data:image/svg+xml;utf8,${encodeURIComponent(`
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

interface EmployeeQRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee | null;
  attendanceRecords: AttendanceRecord[];
  advances: AdvanceLoan[];
  deductions: Deduction[];
  bonuses: Bonus[];
  settings: AppSettings;
  activePeriod?: BiWeeklyPeriod;
}

export const EmployeeQRCodeModal: React.FC<EmployeeQRCodeModalProps> = ({
  isOpen,
  onClose,
  employee,
  attendanceRecords,
  advances,
  deductions,
  bonuses,
  settings,
  activePeriod,
}) => {
  const [copied, setCopied] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !employee) return null;

  // Filter records for this employee
  const empAttendance = attendanceRecords.filter((r) => r.employeeId === employee.id);
  const empLoans = advances.filter((a) => a.employeeId === employee.id);
  const empDeductions = deductions.filter((d) => d.employeeId === employee.id);
  const empBonuses = bonuses.filter((b) => b.employeeId === employee.id);

  // Attendance Calculations
  const presentDays = empAttendance.filter((r) => r.status === 'present').length;
  const absentDays = empAttendance.filter((r) => r.status === 'absent').length;
  const leaveDays = empAttendance.filter((r) => r.status === 'leave').length;

  // Overtime Details & Location
  const overtimeRecords = empAttendance.filter((r) => (r.overtimeHours || 0) > 0);
  const totalOvertimeHours = empAttendance.reduce((sum, r) => sum + (r.overtimeHours || 0), 0);
  const overtimeHourlyRate = Math.round(employee.dailyRate / 8);
  const overtimeAmount = totalOvertimeHours * overtimeHourlyRate;

  // Collect unique overtime locations
  const overtimeLocationsList = Array.from(
    new Set(
      overtimeRecords
        .map((r) => r.overtimeLocation)
        .filter((loc): loc is string => Boolean(loc && loc.trim()))
    )
  );
  const overtimeLocationsFormatted =
    overtimeLocationsList.length > 0
      ? overtimeLocationsList.join(' ، ')
      : `${employee.department} - موقع العمل الميداني الرئيسي`;

  // Collect unique overtime notes added by management
  const overtimeNotesList = Array.from(
    new Set(
      overtimeRecords
        .map((r) => r.overtimeNotes)
        .filter((n): n is string => Boolean(n && n.trim()))
    )
  );

  // Financial Calculations
  const totalLoans = empLoans.reduce((sum, l) => sum + l.amount, 0);
  const totalDeductionsAmount = empDeductions.reduce((sum, d) => sum + d.amount, 0);
  const totalBonusesAmount = empBonuses.reduce((sum, b) => sum + b.amount, 0);

  const earnedFromDays = presentDays * employee.dailyRate;
  const netPay = earnedFromDays + overtimeAmount + totalBonusesAmount - totalLoans - totalDeductionsAmount;

  // Formatted barcode QR Payload: Human-readable text card optimized for camera scanning
  const barcodePayload = [
    `🏢 ${settings.companyName}`,
    `👤 الموظف: ${employee.name} (رقم #${employee.serialNo}) - ${employee.position}`,
    `----------------------------------------`,
    `📊 [بيانات الحضور والغياب]`,
    `• أيام الحضور: ${presentDays} يوم | أيام الغياب: ${absentDays} يوم | الإجازات: ${leaveDays} يوم`,
    `----------------------------------------`,
    `⏰ [ساعات وموقع العمل الإضافي - تعديل الإدارة]`,
    `• ساعات الإضافي: ${totalOvertimeHours} ساعة (${formatCurrency(overtimeAmount, settings.currency)})`,
    `• موقع العمل الإضافي: ${overtimeLocationsFormatted}`,
    ...(overtimeNotesList.length > 0
      ? [`• ملاحظات الإدارة للإضافي: ${overtimeNotesList.join(' | ')}`]
      : []),
    `----------------------------------------`,
    `💰 [الاستقطاعات والسلف والخصومات]`,
    `• إجمالي السلف: ${formatCurrency(totalLoans, settings.currency)} (${empLoans.length} سلفة)`,
    `• الخصومات والجزاءات: ${formatCurrency(totalDeductionsAmount, settings.currency)}`,
    `• المكافآت والبدلات: ${formatCurrency(totalBonusesAmount, settings.currency)}`,
    `💵 صافي المستحق المعتمد: ${formatCurrency(Math.max(0, netPay), settings.currency)}`,
    `----------------------------------------`,
    `✍️ [التصديق والاعتماد الإداري الرسميين]`,
    `المدير المفوض: المهندس سعدي الوائلي`,
    `مدير المشاريع: المهندس طه وليد`,
    `المدير التنفيذي: المهندس يحيى محمد`,
    `مدير الإدارة: المهندس حسين علاء`,
  ].join('\n');

  const handleCopyData = () => {
    navigator.clipboard.writeText(barcodePayload);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrintCard = () => {
    window.print();
  };

  const handleDownloadQR = () => {
    const svgElement = document.getElementById('employee-qr-code-svg');
    if (!svgElement) return;

    const svgData = new XMLSerializer().serializeToString(svgElement);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = 500;
      canvas.height = 500;
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 500, 500);
        ctx.drawImage(img, 25, 25, 450, 450);
        const pngFile = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.download = `QR_${employee.serialNo}_${employee.name.replace(/\s+/g, '_')}.png`;
        downloadLink.href = pngFile;
        downloadLink.click();
      }
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      {/* Container */}
      <div className="bg-zinc-950 border-2 border-orange-500/40 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl relative my-auto">
        {/* Top Decorative Bar */}
        <div className="h-2 bg-gradient-to-r from-orange-600 via-amber-500 to-orange-600"></div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute left-4 top-5 z-10 text-zinc-400 hover:text-white p-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-orange-500/50 transition-all cursor-pointer print:hidden"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-5 sm:p-7 space-y-5" ref={printRef}>
          {/* Header 1: Company Logo & Title */}
          <div className="bg-gradient-to-b from-zinc-900 via-zinc-900 to-zinc-950 border border-zinc-800 rounded-2xl p-4 text-center space-y-2 relative overflow-hidden">
            <div className="absolute inset-0 bg-orange-500/5 pointer-events-none"></div>

            <div className="flex flex-col items-center justify-center gap-2">
              <MacLogo size="md" showText={true} />
              <div className="space-y-0.5 pt-1">
                <h2 className="text-base sm:text-lg font-black text-white tracking-wide">
                  {settings.companyName}
                </h2>
                <p className="text-xs text-orange-400 font-bold">
                  {settings.companySubTitle}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>بطاقة وسجل الباركود الرقمي المعتمد للموظف</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Employee Info Header & QR Code Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            {/* Left/Top: QR Code Box */}
            <div className="md:col-span-5 flex flex-col items-center justify-center p-4 bg-gradient-to-b from-zinc-900 to-zinc-950 border-2 border-orange-500/50 rounded-2xl space-y-2.5 shadow-xl relative group">
              <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-orange-500"></div>
              <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-orange-500"></div>
              <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-orange-500"></div>
              <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-orange-500"></div>

              <div className="text-center space-y-0.5">
                <span className="text-[10px] font-black uppercase text-orange-400 tracking-wider">
                  رمز الباركود الذكي (QR)
                </span>
                <h3 className="text-xs font-black text-white">الرمز الإلكتروني الرسمي</h3>
              </div>

              {/* QR Code Canvas */}
              <div className="p-2.5 bg-white border-2 border-orange-500 rounded-2xl shadow-xl flex items-center justify-center relative">
                <QRCodeSVG
                  id="employee-qr-code-svg"
                  value={barcodePayload}
                  size={160}
                  bgColor="#FFFFFF"
                  fgColor="#ca6312"
                  level="H"
                  includeMargin={true}
                  imageSettings={{
                    src: COMPANY_LOGO_DATA_URI,
                    x: undefined,
                    y: undefined,
                    height: 44,
                    width: 35,
                    excavate: true,
                  }}
                />
              </div>

              <div className="text-center space-y-0.5">
                <div className="text-xs font-black text-amber-400 font-mono">
                  ID: MAC-EMP-{employee.serialNo.toString().padStart(3, '0')}
                </div>
                <p className="text-[10px] text-zinc-300 font-bold bg-orange-500/10 px-2 py-0.5 rounded-full border border-orange-500/20">
                  معتمد ومحدث فوري
                </p>
              </div>
            </div>

            {/* Right: Employee Identity Details */}
            <div className="md:col-span-7 space-y-3">
              <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/30 flex items-center justify-center font-black text-sm font-mono">
                      #{employee.serialNo}
                    </span>
                    <div>
                      <h3 className="text-base font-black text-white">{employee.name}</h3>
                      <p className="text-xs text-orange-400 font-bold mt-0.5">{employee.position}</p>
                    </div>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      employee.active
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}
                  >
                    {employee.active ? 'كادر نشط' : 'غير نشط'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-2 bg-zinc-950 p-2 rounded-lg border border-zinc-800/80">
                    <Building2 className="w-3.5 h-3.5 text-orange-400" />
                    <div>
                      <span className="text-[10px] text-zinc-500 block">القسم / الإدارة:</span>
                      <span className="font-bold text-zinc-200">{employee.department}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 bg-zinc-950 p-2 rounded-lg border border-zinc-800/80">
                    <Phone className="w-3.5 h-3.5 text-orange-400" />
                    <div>
                      <span className="text-[10px] text-zinc-500 block">رقم الهاتف:</span>
                      <span className="font-mono font-bold text-zinc-200">{employee.phone || 'غير مسجل'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Attendance Stats Pill */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-zinc-900 border border-zinc-800 p-2 rounded-xl">
                  <span className="text-[10px] text-zinc-400 block font-medium">أيام الحضور</span>
                  <span className="text-sm font-black text-emerald-400 font-mono">{presentDays} يوم</span>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 p-2 rounded-xl">
                  <span className="text-[10px] text-zinc-400 block font-medium">أيام الغياب</span>
                  <span className="text-sm font-black text-rose-400 font-mono">{absentDays} يوم</span>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 p-2 rounded-xl">
                  <span className="text-[10px] text-zinc-400 block font-medium">أيام الإجازة</span>
                  <span className="text-sm font-black text-blue-400 font-mono">{leaveDays} يوم</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section: Overtime Details & Location (موقع العمل الإضافي وتعديلات الإدارة) */}
          <div className="bg-zinc-900/90 border border-orange-500/30 p-4 rounded-2xl space-y-3 relative">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
              <h4 className="text-xs font-black text-amber-400 flex items-center gap-2">
                <Clock className="w-4 h-4 text-orange-400" />
                <span>تفاصيل وموقع العمل الإضافي (المعدلة من الإدارة):</span>
              </h4>
              <span className="text-xs font-black text-orange-400 font-mono bg-orange-500/10 px-2.5 py-0.5 rounded-full border border-orange-500/20">
                {totalOvertimeHours} ساعة إضافي ({formatCurrency(overtimeAmount, settings.currency)})
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {/* Overtime Work Location */}
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 space-y-1">
                <div className="flex items-center gap-1.5 text-orange-400 font-bold text-[11px]">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>موقع العمل الإضافي المعتمد:</span>
                </div>
                <p className="text-xs font-bold text-white pt-0.5 leading-relaxed">
                  {overtimeLocationsFormatted}
                </p>
              </div>

              {/* Overtime Management Details & Notes */}
              <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 space-y-1">
                <div className="flex items-center gap-1.5 text-amber-400 font-bold text-[11px]">
                  <FileText className="w-3.5 h-3.5" />
                  <span>ملاحظات وتفاصيل الإدارة المعتمدة:</span>
                </div>
                {overtimeNotesList.length > 0 ? (
                  <ul className="text-xs text-zinc-200 font-medium space-y-1 pt-0.5">
                    {overtimeNotesList.map((note, idx) => (
                      <li key={idx} className="flex items-start gap-1">
                        <span className="text-orange-400 font-bold">•</span>
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-zinc-400 pt-0.5">
                    تم اعتماد ساعات الإضافي الميدانية بموجب أمر الإدارة والمهندس المشرف
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Section: Deductions, Loans & Financial Summary (الاستقطاعات، السلف والصافي) */}
          <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
              <h4 className="text-xs font-black text-amber-400 flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                <span>الاستقطاعات، السلف وصافي المستحق المعتمد:</span>
              </h4>
              <span className="text-[10px] text-zinc-400 font-mono">
                عملة الحساب: {settings.currency}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 space-y-1">
                <span className="text-[10px] text-zinc-400 block">إجمالي السلف:</span>
                <span className="text-xs font-black text-rose-400 font-mono dir-ltr block">
                  {formatCurrency(totalLoans, settings.currency)}
                </span>
                <span className="text-[9px] text-zinc-500 block">{empLoans.length} سلفة مسجلة</span>
              </div>

              <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 space-y-1">
                <span className="text-[10px] text-zinc-400 block">الاستقطاعات والجزاءات:</span>
                <span className="text-xs font-black text-orange-400 font-mono dir-ltr block">
                  {formatCurrency(totalDeductionsAmount, settings.currency)}
                </span>
                <span className="text-[9px] text-zinc-500 block">{empDeductions.length} خصم مسجل</span>
              </div>

              <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 space-y-1 col-span-2 sm:col-span-1">
                <span className="text-[10px] text-zinc-400 block">المكافآت والبدلات:</span>
                <span className="text-xs font-black text-emerald-400 font-mono dir-ltr block">
                  {formatCurrency(totalBonusesAmount, settings.currency)}
                </span>
                <span className="text-[9px] text-zinc-500 block">{empBonuses.length} بونص مسجل</span>
              </div>
            </div>

            {/* Net Pay Highlight Box */}
            <div className="bg-gradient-to-r from-amber-950/40 via-zinc-950 to-amber-950/40 border-2 border-amber-500/50 p-3 rounded-xl flex items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-black text-amber-300 block">
                  صافي المستحق النهائي المسجل بالباركود:
                </span>
                <span className="text-[10px] text-zinc-400">
                  (أجر الحضور + الإضافي + المكافآت) - (السلف + الاستقطاعات)
                </span>
              </div>

              <div className="text-left font-mono font-black text-base sm:text-lg text-emerald-400 dir-ltr bg-zinc-950 px-4 py-1.5 rounded-xl border border-emerald-500/30">
                {formatCurrency(Math.max(0, netPay), settings.currency)}
              </div>
            </div>
          </div>

          {/* Section: Official Management Signatures Hierarchy (التصديق والهيكل الإداري) */}
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
              <h4 className="text-xs font-black text-amber-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>الاعتمادات والتواضيع الإدارية الرسمية:</span>
              </h4>
              <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                مصدق ومعتمد رسمياً
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
              {/* 1. المدير المفوض */}
              <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 text-center space-y-1">
                <span className="text-[10px] text-zinc-400 font-bold block">المدير المفوض:</span>
                <span className="text-xs font-black text-amber-300 block">المهندس سعدي الوائلي</span>
                <div className="text-[9px] text-zinc-500 pt-1 font-mono">توقيع واعتماد</div>
              </div>

              {/* 2. مدير المشاريع */}
              <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 text-center space-y-1">
                <span className="text-[10px] text-zinc-400 font-bold block">مدير المشاريع:</span>
                <span className="text-xs font-black text-white block">المهندس طه وليد</span>
                <div className="text-[9px] text-zinc-500 pt-1 font-mono">توقيع واعتماد</div>
              </div>

              {/* 3. المدير التنفيذي */}
              <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 text-center space-y-1">
                <span className="text-[10px] text-zinc-400 font-bold block">المدير التنفيذي:</span>
                <span className="text-xs font-black text-white block">المهندس يحيى محمد</span>
                <div className="text-[9px] text-zinc-500 pt-1 font-mono">توقيع واعتماد</div>
              </div>

              {/* 4. مدير الإدارة */}
              <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 text-center space-y-1">
                <span className="text-[10px] text-zinc-400 font-bold block">مدير الإدارة:</span>
                <span className="text-xs font-black text-orange-400 block">المهندس حسين علاء</span>
                <div className="text-[9px] text-zinc-500 pt-1 font-mono">توقيع واعتماد</div>
              </div>
            </div>
          </div>

          {/* Action Buttons: Print, Download, Copy Payload */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-800 print:hidden">
            <div className="text-[11px] text-zinc-400 font-medium">
              جميع الحقوق محفوظة ومسجلة باسم المهندس حسين © 2026
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyData}
                className="px-3.5 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-orange-500/40 text-zinc-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-orange-400" />}
                <span>{copied ? 'تم النسخ' : 'نسخ النص الباركودي'}</span>
              </button>

              <button
                onClick={handleDownloadQR}
                className="px-3.5 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-orange-500/40 text-zinc-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4 text-amber-400" />
                <span>تنزيل الباركود (PNG)</span>
              </button>

              <button
                onClick={handlePrintCard}
                className="px-4 py-2 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-lg shadow-orange-600/20 transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>طباعة بطاقة الباركود</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
