import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Employee, AppSettings } from '../types';
import { formatCurrency } from '../utils/reportCalculator';
import { Printer, X, QrCode, Building2, User, Phone, Briefcase, Award } from 'lucide-react';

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

interface EmployeeA4BarcodesModalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: Employee[];
  settings: AppSettings;
  onOpenQrModal?: (employee: Employee) => void;
}

export const EmployeeA4BarcodesModal: React.FC<EmployeeA4BarcodesModalProps> = ({
  isOpen,
  onClose,
  employees,
  settings,
  onOpenQrModal,
}) => {
  if (!isOpen) return null;

  // Filter active employees
  const activeEmps = employees.filter((e) => e.active);

  // Group employees into pages of 10 cards per A4 page
  const pageSize = 10;
  const pages: Employee[][] = [];
  for (let i = 0; i < activeEmps.length; i += pageSize) {
    pages.push(activeEmps.slice(i, i + pageSize));
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto print:p-0 print:bg-white print:fixed print:inset-0 print:z-[9999]">
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #a4-print-area, #a4-print-area * {
            visibility: visible;
          }
          #a4-print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
            color: black !important;
          }
          .a4-page-break {
            page-break-after: always;
            break-after: page;
          }
        }
      `}</style>

      <div className="bg-zinc-950 border-2 border-orange-500/40 rounded-3xl w-full max-w-5xl overflow-hidden shadow-2xl relative my-auto max-h-[92vh] flex flex-col print:border-none print:shadow-none print:max-h-none print:w-full print:bg-white">
        {/* Modal Header (Hidden on print) */}
        <div className="p-4 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-orange-500/20 text-orange-400 rounded-xl border border-orange-500/30">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">طباعة كروت الباركود على ورقة A4 (10 بطاقات بالورقة)</h3>
              <p className="text-xs text-zinc-400">
                تأخذك الباركودات مباشرة لتفاصيل الموظف وتعمل مع أي ماسح دون الخروج من التطبيق ({activeEmps.length} موظف / {pages.length} صفحات)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-orange-600/20 flex items-center gap-2 cursor-pointer transition-all active:scale-95 border border-orange-400/40"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة ورقة A4 الآن</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white rounded-xl transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Print & Preview Scroll Area */}
        <div id="a4-print-area" className="p-6 overflow-y-auto space-y-8 print:p-2 print:space-y-0 print:overflow-visible">
          {pages.length === 0 ? (
            <div className="text-center py-12 text-zinc-400">لا يوجد موظفون مسجلون حالياً</div>
          ) : (
            pages.map((pageEmps, pageIdx) => (
              <div
                key={pageIdx}
                className="bg-white text-black p-6 rounded-2xl shadow-xl max-w-[210mm] mx-auto min-h-[297mm] flex flex-col justify-between print:p-4 print:shadow-none print:w-[210mm] print:min-h-[297mm] a4-page-break border border-zinc-300"
                style={{ pageBreakAfter: pageIdx < pages.length - 1 ? 'always' : 'auto' }}
              >
                {/* A4 Sheet Header */}
                <div className="flex items-center justify-between border-b-2 border-orange-600 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-orange-600 text-white flex items-center justify-center font-black">
                      MAC
                    </div>
                    <div>
                      <h2 className="text-sm font-black text-black">{settings.companyName}</h2>
                      <p className="text-[10px] text-zinc-600 font-bold">سجل كادر العمل والموظفين الرسميين - بطاقات الباركود</p>
                    </div>
                  </div>
                  <div className="text-left text-[10px] text-zinc-500 font-bold">
                    <div>صفحة {pageIdx + 1} من {pages.length}</div>
                    <div>العدد: {pageEmps.length} / 10</div>
                  </div>
                </div>

                {/* 10 Employee Barcode Cards Grid (2 cols x 5 rows) */}
                <div className="grid grid-cols-2 gap-3 flex-1">
                  {pageEmps.map((emp) => {
                    const qrTextPayload = [
                      `🏢 ${settings.companyName}`,
                      `👤 اسم الموظف: ${emp.name}`,
                      `🆔 الرقم الوظيفي: #${emp.serialNo}`,
                      `💼 الوظيفة: ${emp.position}`,
                      `🏗️ القسم: ${emp.department}`,
                      `💰 الأجر اليومي: ${formatCurrency(emp.dailyRate, settings.currency)}`,
                      `📞 الهاتف: ${emp.phone || 'غير مسجل'}`,
                      `📅 تاريخ المباشرة: ${emp.hireDate || 'غير محدد'}`,
                    ].join('\n');

                    return (
                      <div
                        key={emp.id}
                        onClick={() => onOpenQrModal && onOpenQrModal(emp)}
                        className="border-2 border-zinc-900 rounded-xl p-3 bg-zinc-50 flex flex-col items-center justify-between text-center relative hover:bg-orange-50 transition-colors cursor-pointer group shadow-sm"
                        title="انقر لمشاهدة تفاصيل الموظف في البرنامج"
                      >
                        {/* Company Sub Header inside Card */}
                        <div className="w-full border-b border-zinc-300 pb-1 flex items-center justify-between text-[9px] text-zinc-600 font-bold">
                          <span>{settings.companyName}</span>
                          <span className="font-mono bg-zinc-200 px-1 rounded text-zinc-800">#{emp.serialNo}</span>
                        </div>

                        {/* Centered Barcode / QR Code Frame */}
                        <div className="my-2 p-2 bg-white rounded-lg border border-zinc-300 shadow-inner flex flex-col items-center justify-center">
                          <QRCodeSVG
                            value={qrTextPayload}
                            size={105}
                            bgColor="#FFFFFF"
                            fgColor="#ca6312"
                            level="H"
                            includeMargin={true}
                            imageSettings={{
                              src: AM_LOGO_TRANSPARENT_DATA_URI,
                              x: undefined,
                              y: undefined,
                              height: 30,
                              width: 24,
                              excavate: true,
                            }}
                          />
                        </div>

                        {/* Employee Name UNDERNEATH BARCODE (اسفل كل باركورد اسم كل موظف) */}
                        <div className="w-full space-y-0.5">
                          <h4 className="text-xs font-black text-black border-t border-zinc-300 pt-1 leading-tight">
                            {emp.name}
                          </h4>
                          <p className="text-[11px] font-extrabold text-orange-700 leading-tight">
                            {emp.position}
                          </p>
                          <div className="text-[9px] text-zinc-600 flex items-center justify-center gap-2 pt-0.5">
                            <span>القسم: {emp.department}</span>
                            {emp.phone && <span>• {emp.phone}</span>}
                          </div>
                        </div>

                        {/* Outer Frame Badge */}
                        <div className="absolute top-1 left-1 opacity-0 group-hover:opacity-100 transition-opacity text-[8px] bg-orange-600 text-white px-1 rounded font-bold print:hidden">
                          معاينة
                        </div>
                      </div>
                    );
                  })}

                  {/* Empty placeholders if less than 10 on final page */}
                  {Array.from({ length: pageSize - pageEmps.length }).map((_, emptyIdx) => (
                    <div
                      key={`empty_${emptyIdx}`}
                      className="border-2 border-dashed border-zinc-300 rounded-xl p-3 flex items-center justify-center text-zinc-300 text-xs font-bold"
                    >
                      بطاقة خالية
                    </div>
                  ))}
                </div>

                {/* A4 Sheet Footer */}
                <div className="border-t border-zinc-300 pt-2 mt-3 flex items-center justify-between text-[9px] text-zinc-500 font-bold">
                  <span>تم الإصدار بواسطة نظام إدارة الكادر والرواتب - {settings.companyName}</span>
                  <span>الرمز البرمجي مشفر بالتفاصيل الكاملة</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
