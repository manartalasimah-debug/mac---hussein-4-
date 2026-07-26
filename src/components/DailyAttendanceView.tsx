import React, { useState } from 'react';
import {
  Employee,
  AttendanceRecord,
  BiWeeklyPeriod,
  AttendanceStatus,
} from '../types';
import {
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Coffee,
  CheckCheck,
  UserCheck,
  Search,
  Filter,
  Save,
  Grid,
  List,
  QrCode,
  MapPin,
  FileText,
} from 'lucide-react';
import { AttendanceTrendsChart } from './AttendanceTrendsChart';

interface DailyAttendanceViewProps {
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  activePeriod: BiWeeklyPeriod;
  onUpdateAttendanceRecord: (record: AttendanceRecord) => void;
  onBatchUpdateAttendance: (date: string, status: AttendanceStatus) => void;
  onOpenQrModal?: (employee: Employee) => void;
}

export const DailyAttendanceView: React.FC<DailyAttendanceViewProps> = ({
  employees,
  attendanceRecords,
  activePeriod,
  onUpdateAttendanceRecord,
  onBatchUpdateAttendance,
  onOpenQrModal,
}) => {
  // Generate 14 dates array for active period
  const getDatesInPeriod = (): string[] => {
    const dates: string[] = [];
    const start = new Date(activePeriod.startDate);
    for (let i = 0; i < 14; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  };

  const periodDates = getDatesInPeriod();
  const [selectedDate, setSelectedDate] = useState<string>(periodDates[0] || activePeriod.startDate);
  const [viewMode, setViewMode] = useState<'single_day' | 'matrix_14days'>('single_day');
  const [searchQuery, setSearchQuery] = useState('');

  // Get records for selected single date
  const recordsForSelectedDate = attendanceRecords.filter((r) => r.date === selectedDate);

  // Helper to get status or default record for an employee on a date
  const getRecord = (empId: string, date: string): AttendanceRecord => {
    const found = attendanceRecords.find((r) => r.employeeId === empId && r.date === date);
    if (found) return found;
    return {
      id: `att-${empId}-${date}`,
      employeeId: empId,
      date,
      status: 'present',
      overtimeHours: 0,
    };
  };

  // Filter employees
  const filteredEmployees = employees.filter((emp) =>
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.position.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Bi-Weekly Attendance Trends Recharts Chart */}
      <AttendanceTrendsChart
        attendanceRecords={attendanceRecords}
        employees={employees}
        activePeriod={activePeriod}
      />

      {/* View Switcher & Date Picker Bar */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Date Selector Strip (14 Days) */}
        <div className="w-full md:w-auto overflow-x-auto py-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-orange-400 flex items-center gap-1.5 pl-2 flex-shrink-0">
              <Calendar className="w-4 h-4" />
              <span>أيام أسبوعين الدورة:</span>
            </span>
            {periodDates.map((dateStr, idx) => {
              const isSelected = selectedDate === dateStr;
              const dateObj = new Date(dateStr);
              const dayName = dateObj.toLocaleDateString('ar-IQ', { weekday: 'short' });

              return (
                <button
                  key={dateStr}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`px-3 py-2 rounded-xl text-center flex-shrink-0 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-orange-500 text-black font-black shadow-lg shadow-orange-500/30'
                      : 'bg-zinc-950 text-zinc-400 hover:bg-zinc-800 hover:text-white border border-zinc-800/80'
                  }`}
                >
                  <div className="text-[10px] opacity-80">{dayName}</div>
                  <div className="text-xs font-bold mt-0.5">يوم {idx + 1}</div>
                  <div className="text-[9px] opacity-70">{dateStr.slice(5)}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-2 self-stretch md:self-auto justify-end">
          <div className="bg-zinc-950 border border-zinc-800 p-1 rounded-xl flex items-center text-xs font-bold text-zinc-400">
            <button
              onClick={() => setViewMode('single_day')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'single_day'
                  ? 'bg-orange-500 text-black shadow-md shadow-orange-500/30 font-black'
                  : 'hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>تسجيل يوم محدد</span>
            </button>
            <button
              onClick={() => setViewMode('matrix_14days')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'matrix_14days'
                  ? 'bg-orange-500 text-black shadow-md shadow-orange-500/30 font-black'
                  : 'hover:text-white'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>شبكة الـ 14 يوماً</span>
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'single_day' ? (
        /* Single Day Detailed Attendance View */
        <div className="space-y-4">
          {/* Header Controls for Single Day */}
          <div className="bg-zinc-900 border border-orange-500/20 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-orange-500/10 text-orange-400 rounded-xl border border-orange-500/20">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white">
                  دفتر كشف الحضور والغياب ليوم: {selectedDate}
                </h3>
                <p className="text-xs text-zinc-400">
                  حدد حالة الموظف وساعات الإضافي المحسوبة لهذا اليوم
                </p>
              </div>
            </div>

            {/* Quick Batch Action Buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => onBatchUpdateAttendance(selectedDate, 'present')}
                className="px-3.5 py-2 bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 rounded-xl text-xs font-bold border border-emerald-500/30 flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <CheckCheck className="w-4 h-4 text-emerald-400" />
                <span>تسجيل جميع الموظفين حضور</span>
              </button>

              <button
                onClick={() => onBatchUpdateAttendance(selectedDate, 'off')}
                className="px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl text-xs font-bold border border-zinc-700 flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Coffee className="w-4 h-4 text-amber-400" />
                <span>تعيين اليوم عطلة رسمية</span>
              </button>
            </div>
          </div>

          {/* Search Employee Bar */}
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 absolute right-3.5 top-3.5 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="البحث باسم الموظف في هذا اليوم..."
              className="w-full bg-zinc-900 border border-zinc-800 text-white text-xs rounded-xl pr-10 pl-4 py-2.5 focus:outline-none focus:border-orange-500"
            />
          </div>

          {/* List of Employees for Selected Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEmployees.map((emp) => {
              const rec = getRecord(emp.id, selectedDate);

              return (
                <div
                  key={emp.id}
                  className={`bg-zinc-900 border rounded-2xl p-4 space-y-3.5 transition-all ${
                    rec.status === 'present'
                      ? 'border-emerald-500/30 shadow-md shadow-emerald-950/10'
                      : rec.status === 'absent'
                      ? 'border-rose-500/40 bg-rose-950/10'
                      : rec.status === 'leave'
                      ? 'border-amber-500/30 bg-amber-950/10'
                      : 'border-zinc-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-zinc-800 text-orange-400 text-[10px] font-bold">
                          #{emp.serialNo}
                        </span>
                        <h4 className="text-sm font-bold text-white">{emp.name}</h4>
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-0.5">{emp.position}</p>
                    </div>

                    {onOpenQrModal && (
                      <button
                        onClick={() => onOpenQrModal(emp)}
                        className="p-1.5 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded-lg transition-colors cursor-pointer"
                        title="الباركود الإلكتروني"
                      >
                        <QrCode className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Status Toggle Buttons */}
                  <div className="grid grid-cols-4 gap-1.5 p-1 bg-zinc-950 rounded-xl border border-zinc-800">
                    {/* Present Button */}
                    <button
                      onClick={() =>
                        onUpdateAttendanceRecord({
                          ...rec,
                          status: 'present',
                        })
                      }
                      className={`py-2 rounded-lg text-xs font-bold flex flex-col items-center justify-center transition-all cursor-pointer ${
                        rec.status === 'present'
                          ? 'bg-emerald-500 text-black font-black shadow-md shadow-emerald-500/20'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 mb-0.5" />
                      <span>حاضر</span>
                    </button>

                    {/* Absent Button */}
                    <button
                      onClick={() =>
                        onUpdateAttendanceRecord({
                          ...rec,
                          status: 'absent',
                          overtimeHours: 0,
                        })
                      }
                      className={`py-2 rounded-lg text-xs font-bold flex flex-col items-center justify-center transition-all cursor-pointer ${
                        rec.status === 'absent'
                          ? 'bg-rose-500 text-white font-black shadow-md shadow-rose-500/20'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <XCircle className="w-3.5 h-3.5 mb-0.5" />
                      <span>غائب</span>
                    </button>

                    {/* Leave Button */}
                    <button
                      onClick={() =>
                        onUpdateAttendanceRecord({
                          ...rec,
                          status: 'leave',
                        })
                      }
                      className={`py-2 rounded-lg text-xs font-bold flex flex-col items-center justify-center transition-all cursor-pointer ${
                        rec.status === 'leave'
                          ? 'bg-amber-500 text-black font-black shadow-md shadow-amber-500/20'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5 mb-0.5" />
                      <span>إجازة</span>
                    </button>

                    {/* Off Button */}
                    <button
                      onClick={() =>
                        onUpdateAttendanceRecord({
                          ...rec,
                          status: 'off',
                        })
                      }
                      className={`py-2 rounded-lg text-xs font-bold flex flex-col items-center justify-center transition-all cursor-pointer ${
                        rec.status === 'off'
                          ? 'bg-zinc-700 text-white font-black'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Coffee className="w-3.5 h-3.5 mb-0.5" />
                      <span>عطلة</span>
                    </button>
                  </div>

                  {/* Overtime Input (If Present) */}
                  {rec.status === 'present' && (
                    <div className="space-y-2 pt-2 border-t border-zinc-800/80">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-orange-400" />
                          <span>ساعات الإضافي:</span>
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              onUpdateAttendanceRecord({
                                ...rec,
                                overtimeHours: Math.max(0, (rec.overtimeHours || 0) - 0.5),
                              })
                            }
                            className="w-7 h-7 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-sm cursor-pointer"
                          >
                            -
                          </button>
                          <span className="font-mono font-bold text-sm text-orange-400 w-12 text-center bg-zinc-950 py-1 rounded border border-zinc-800">
                            {rec.overtimeHours || 0} س
                          </span>
                          <button
                            onClick={() =>
                              onUpdateAttendanceRecord({
                                ...rec,
                                overtimeHours: (rec.overtimeHours || 0) + 0.5,
                              })
                            }
                            className="w-7 h-7 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-sm cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Overtime Details (Location & Notes set by management) */}
                      {(rec.overtimeHours || 0) > 0 && (
                        <div className="space-y-1.5 bg-zinc-950/70 p-2 rounded-xl border border-zinc-800/80 mt-2">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-400">
                            <MapPin className="w-3 h-3 text-orange-400" />
                            <span>موقع تفاصيل العمل الإضافي:</span>
                          </div>
                          <input
                            type="text"
                            value={rec.overtimeLocation || ''}
                            onChange={(e) =>
                              onUpdateAttendanceRecord({
                                ...rec,
                                overtimeLocation: e.target.value,
                              })
                            }
                            placeholder="حدد موقع العمل الإضافي (مثال: موقع المشروع الرئيسي)..."
                            className="w-full bg-zinc-900 border border-zinc-800 text-white text-[11px] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-orange-500"
                          />

                          <input
                            type="text"
                            value={rec.overtimeNotes || ''}
                            onChange={(e) =>
                              onUpdateAttendanceRecord({
                                ...rec,
                                overtimeNotes: e.target.value,
                              })
                            }
                            placeholder="ملاحظات وتفاصيل الإدارة للإضافي..."
                            className="w-full bg-zinc-900 border border-zinc-800 text-zinc-300 text-[10px] rounded-lg px-2.5 py-1 focus:outline-none focus:border-orange-500"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* 14-Day Matrix Overview */
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
          <div className="p-4 bg-zinc-950 border-b border-zinc-800 flex items-center justify-between">
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <Grid className="w-4 h-4 text-orange-400" />
              <span>مصفوفة الحضور الشاملة لأيام الأسبوعين (14 يوماً)</span>
            </h3>
            <span className="text-xs text-zinc-400">
              اضغط على أي خلية لتغيير الحالة فوراً (حاضر / غائب / إجازة / عطلة)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-center border-collapse">
              <thead>
                <tr className="bg-zinc-950 text-zinc-400 text-[11px] font-bold border-b border-zinc-800">
                  <th className="p-3 text-right pr-4 sticky right-0 bg-zinc-950 z-10 w-44">
                    اسم الموظف
                  </th>
                  {periodDates.map((d, i) => (
                    <th key={d} className="p-2 border-r border-zinc-800/60 min-w-16">
                      <div className="text-orange-400 font-black">يوم {i + 1}</div>
                      <div className="text-[9px] text-zinc-500">{d.slice(5)}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60 text-xs">
                {filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-zinc-800/40">
                    <td className="p-3 text-right pr-4 font-bold text-white sticky right-0 bg-zinc-900 border-l border-zinc-800 shadow-md">
                      <div>{emp.name}</div>
                      <div className="text-[10px] text-zinc-500 font-normal">{emp.position}</div>
                    </td>
                    {periodDates.map((d) => {
                      const rec = getRecord(emp.id, d);

                      // Cycle status on click
                      const nextStatusMap: Record<AttendanceStatus, AttendanceStatus> = {
                        present: 'absent',
                        absent: 'leave',
                        leave: 'off',
                        off: 'present',
                      };

                      return (
                        <td
                          key={d}
                          onClick={() =>
                            onUpdateAttendanceRecord({
                              ...rec,
                              status: nextStatusMap[rec.status],
                            })
                          }
                          className="p-1 border-r border-zinc-800/40 cursor-pointer select-none transition-colors hover:brightness-125"
                        >
                          <div
                            className={`p-2 rounded-xl text-[10px] font-bold flex flex-col items-center justify-center ${
                              rec.status === 'present'
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : rec.status === 'absent'
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                : rec.status === 'leave'
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                : 'bg-zinc-800 text-zinc-500'
                            }`}
                          >
                            <span>
                              {rec.status === 'present' && 'حاضر'}
                              {rec.status === 'absent' && 'غائب'}
                              {rec.status === 'leave' && 'إجازة'}
                              {rec.status === 'off' && 'عطلة'}
                            </span>
                            {rec.overtimeHours > 0 && (
                              <span className="text-[8px] bg-orange-500 text-black px-1 rounded font-black mt-0.5">
                                +{rec.overtimeHours}س
                              </span>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
