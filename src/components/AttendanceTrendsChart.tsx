import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { AttendanceRecord, Employee, BiWeeklyPeriod } from '../types';
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  TrendingUp,
  Calendar,
  BarChart3,
  PieChart as PieIcon,
  Activity,
  Award,
} from 'lucide-react';

interface AttendanceTrendsChartProps {
  attendanceRecords: AttendanceRecord[];
  employees: Employee[];
  activePeriod: BiWeeklyPeriod;
}

export const AttendanceTrendsChart: React.FC<AttendanceTrendsChartProps> = ({
  attendanceRecords,
  employees,
  activePeriod,
}) => {
  const [chartType, setChartType] = useState<'attendance' | 'overtime' | 'distribution'>('attendance');

  const activeEmployees = useMemo(() => {
    return employees.filter((e) => e.active);
  }, [employees]);

  // Generate daily trend data across activePeriod
  const dailyTrendsData = useMemo(() => {
    if (!activePeriod?.startDate || !activePeriod?.endDate) return [];

    const start = new Date(activePeriod.startDate);
    const end = new Date(activePeriod.endDate);
    const result = [];

    // Loop day by day
    const curr = new Date(start);
    while (curr <= end) {
      const dateStr = curr.toISOString().split('T')[0];

      // Format date for Arabic label
      const dayName = new Intl.DateTimeFormat('ar-IQ', { weekday: 'short' }).format(curr);
      const dayNum = curr.getDate();
      const monthNum = curr.getMonth() + 1;
      const displayLabel = `${dayName} ${dayNum}/${monthNum}`;

      // Filter attendance records for this date
      const dayRecords = attendanceRecords.filter((r) => r.date === dateStr);

      let present = 0;
      let absent = 0;
      let leave = 0;
      let off = 0;
      let overtimeHours = 0;

      activeEmployees.forEach((emp) => {
        const rec = dayRecords.find((r) => r.employeeId === emp.id);
        if (rec) {
          if (rec.status === 'present') present++;
          else if (rec.status === 'absent') absent++;
          else if (rec.status === 'leave') leave++;
          else if (rec.status === 'off') off++;

          overtimeHours += rec.overtimeHours || 0;
        } else {
          // Default logic if no explicit record
          if (curr.getDay() === 5) {
            off++;
          } else {
            present++;
          }
        }
      });

      const totalWorked = present + absent + leave;
      const attendanceRate = totalWorked > 0 ? Math.round((present / (present + absent)) * 100) || 100 : 100;

      result.push({
        date: dateStr,
        displayLabel,
        present,
        absent,
        leave,
        off,
        overtimeHours: Number(overtimeHours.toFixed(1)),
        attendanceRate,
      });

      curr.setDate(curr.getDate() + 1);
    }

    return result;
  }, [activePeriod, attendanceRecords, activeEmployees]);

  // Totals for summary metrics
  const totals = useMemo(() => {
    let totalPresent = 0;
    let totalAbsent = 0;
    let totalLeave = 0;
    let totalOff = 0;
    let totalOvertime = 0;

    dailyTrendsData.forEach((d) => {
      totalPresent += d.present;
      totalAbsent += d.absent;
      totalLeave += d.leave;
      totalOff += d.off;
      totalOvertime += d.overtimeHours;
    });

    const totalRecords = totalPresent + totalAbsent;
    const avgRate = totalRecords > 0 ? Math.round((totalPresent / totalRecords) * 100) : 100;

    // Find highest & lowest attendance days
    let maxPresentDay = dailyTrendsData[0];
    let minPresentDay = dailyTrendsData[0];

    dailyTrendsData.forEach((d) => {
      if (d.off === activeEmployees.length) return; // skip full weekend off
      if (!maxPresentDay || d.present > maxPresentDay.present) maxPresentDay = d;
      if (!minPresentDay || d.present < minPresentDay.present) minPresentDay = d;
    });

    return {
      totalPresent,
      totalAbsent,
      totalLeave,
      totalOff,
      totalOvertime: Number(totalOvertime.toFixed(1)),
      avgRate,
      maxPresentDay,
      minPresentDay,
    };
  }, [dailyTrendsData, activeEmployees.length]);

  // Pie chart data
  const pieData = useMemo(() => {
    return [
      { name: 'حاضر', value: totals.totalPresent, color: '#10b981' },
      { name: 'غائب', value: totals.totalAbsent, color: '#ef4444' },
      { name: 'إجازة', value: totals.totalLeave, color: '#3b82f6' },
      { name: 'عطلة جمعة', value: totals.totalOff, color: '#6b7280' },
    ].filter((item) => item.value > 0);
  }, [totals]);

  // Custom RTL Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-zinc-950 border border-zinc-700 p-3 rounded-xl shadow-2xl dir-rtl text-right text-xs space-y-1.5 z-50">
          <p className="font-black text-amber-400 border-b border-zinc-800 pb-1 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>{label}</span>
          </p>
          {payload.map((p: any, idx: number) => (
            <div key={idx} className="flex items-center justify-between gap-4 font-bold" style={{ color: p.color }}>
              <span>{p.name}:</span>
              <span className="font-mono dir-ltr">{p.value} {p.name.includes('إضافي') ? 'ساعة' : 'شخص'}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-xl space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-orange-600/30 to-amber-500/20 text-orange-400 border border-orange-500/30">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <span>مخطط اتجاهات الحضور والانضباط للقسم الحالية</span>
              <span className="px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 text-[10px] font-bold border border-orange-500/30">
                15 يوم
              </span>
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              رسم بياني تفاعلي يحلل معدلات الحضور، الغياب، والإضافي اليومي لجميع الموظفين
            </p>
          </div>
        </div>

        {/* View Switcher Buttons */}
        <div className="flex items-center bg-zinc-950 p-1 rounded-xl border border-zinc-800 self-stretch sm:self-auto">
          <button
            onClick={() => setChartType('attendance')}
            className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              chartType === 'attendance'
                ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>مسار الحضور</span>
          </button>

          <button
            onClick={() => setChartType('overtime')}
            className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              chartType === 'overtime'
                ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>ساعات الإضافي</span>
          </button>

          <button
            onClick={() => setChartType('distribution')}
            className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              chartType === 'distribution'
                ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <PieIcon className="w-3.5 h-3.5" />
            <span>توزيع الحضور</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Attendance Rate */}
        <div className="bg-zinc-950/80 border border-zinc-800 p-3.5 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-zinc-400">
            <span>نسبة الانضباط والحضور</span>
            <UserCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 dir-ltr">{totals.avgRate}%</div>
          <p className="text-[10px] text-zinc-500 truncate">إجمالي الحضور: {totals.totalPresent} يوم عمل</p>
        </div>

        {/* Absences Count */}
        <div className="bg-zinc-950/80 border border-zinc-800 p-3.5 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-zinc-400">
            <span>إجمالي أيام الغياب</span>
            <UserX className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-400 dir-ltr">{totals.totalAbsent}</div>
          <p className="text-[10px] text-zinc-500 truncate">الإجازات الرسمية: {totals.totalLeave} يوم</p>
        </div>

        {/* Overtime Hours */}
        <div className="bg-zinc-950/80 border border-zinc-800 p-3.5 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-zinc-400">
            <span>ساعات الإضافي الكلية</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 dir-ltr">{totals.totalOvertime}</div>
          <p className="text-[10px] text-zinc-500 truncate">ساعات العمل المنجزة خارج الدوام</p>
        </div>

        {/* Active Staff */}
        <div className="bg-zinc-950/80 border border-zinc-800 p-3.5 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-zinc-400">
            <span>الكادر الفعلي المسجل</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black text-blue-400 dir-ltr">{activeEmployees.length}</div>
          <p className="text-[10px] text-zinc-500 truncate">موظف وفني في الدورة الحالية</p>
        </div>
      </div>

      {/* Main Recharts Render Box */}
      <div className="bg-zinc-950/90 border border-zinc-800/80 p-4 rounded-xl">
        {chartType === 'attendance' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-400 px-1">
              <span>المخطط المساحي للحضور والغياب اليومي (15 يوم)</span>
              <div className="flex items-center gap-4 text-[11px]">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  <span>حاضر</span>
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                  <span>غائب</span>
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                  <span>إجازة</span>
                </span>
              </div>
            </div>

            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyTrendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorAbsent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorLeave" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="displayLabel" stroke="#a1a1aa" fontSize={11} tickLine={false} />
                  <YAxis stroke="#a1a1aa" fontSize={11} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="present"
                    name="حاضر"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorPresent)"
                  />
                  <Area
                    type="monotone"
                    dataKey="absent"
                    name="غائب"
                    stroke="#ef4444"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorAbsent)"
                  />
                  <Area
                    type="monotone"
                    dataKey="leave"
                    name="إجازة"
                    stroke="#3b82f6"
                    strokeWidth={1.5}
                    fillOpacity={1}
                    fill="url(#colorLeave)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {chartType === 'overtime' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-400 px-1">
              <span>مخطط ساعات العمل الإضافي اليومية للقسم</span>
              <span className="text-amber-400 font-mono font-bold text-[11px]">
                إجمالي الإضافي: {totals.totalOvertime} ساعة
              </span>
            </div>

            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyTrendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="displayLabel" stroke="#a1a1aa" fontSize={11} tickLine={false} />
                  <YAxis stroke="#a1a1aa" fontSize={11} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="overtimeHours" name="ساعات الإضافي" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {chartType === 'distribution' && (
          <div className="space-y-2">
            <div className="text-xs font-bold text-zinc-400 px-1 text-center">
              التوزيع النسبي الإجمالي لسجلات الحضور والغياب خلال الدورة
            </div>

            <div className="h-72 w-full flex flex-col md:flex-row items-center justify-center gap-6">
              <div className="w-full md:w-1/2 h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={95}
                      paddingAngle={4}
                      dataKey="value"
                      label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} stroke="#18181b" strokeWidth={2} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Legend List */}
              <div className="w-full md:w-1/3 space-y-2 text-xs font-bold">
                {pieData.map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-900 border border-zinc-800">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></span>
                      <span className="text-zinc-200">{item.name}</span>
                    </div>
                    <span className="font-mono text-zinc-300">{item.value} سجل</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
