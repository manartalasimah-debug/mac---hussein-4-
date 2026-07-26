import {
  Employee,
  AttendanceRecord,
  AdvanceLoan,
  Deduction,
  Bonus,
  BiWeeklyPeriod,
  PayrollReportRow,
  AppSettings,
} from '../types';

export const calculateBiWeeklyReport = (
  employees: Employee[],
  attendance: AttendanceRecord[],
  advances: AdvanceLoan[],
  deductions: Deduction[],
  bonuses: Bonus[] = [],
  period: BiWeeklyPeriod,
  settings: AppSettings,
  payoutMode: 'half_month' | 'full_month' = 'half_month'
): PayrollReportRow[] => {
  const startDate = new Date(period.startDate);
  const endDate = new Date(period.endDate);

  return employees
    .filter((emp) => emp.active)
    .sort((a, b) => a.serialNo - b.serialNo)
    .map((emp) => {
      // Filter attendance records for this employee within period dates
      const empAttendance = attendance.filter((att) => {
        if (att.employeeId !== emp.id) return false;
        const attDate = new Date(att.date);
        return attDate >= startDate && attDate <= endDate;
      });

      // Count attended & absent days
      let daysAttended = 0;
      let daysAbsent = 0;
      let totalOvertimeHours = 0;

      empAttendance.forEach((att) => {
        if (att.status === 'present') {
          daysAttended++;
        } else if (att.status === 'absent') {
          daysAbsent++;
        }
        totalOvertimeHours += att.overtimeHours || 0;
      });

      // Overtime financial calculation
      const overtimeAmount = totalOvertimeHours * settings.overtimeHourlyRate;

      // Filter advances for this employee in this period
      const empAdvances = advances.filter((adv) => {
        if (adv.employeeId !== emp.id) return false;
        if (adv.periodId && adv.periodId === period.id) return true;
        const advDate = new Date(adv.date);
        return advDate >= startDate && advDate <= endDate;
      });
      const totalAdvanceLoan = empAdvances.reduce((sum, a) => sum + a.amount, 0);

      // Filter deductions
      const empDeductions = deductions.filter((ded) => {
        if (ded.employeeId !== emp.id) return false;
        if (ded.periodId && ded.periodId === period.id) return true;
        const dedDate = new Date(ded.date);
        return dedDate >= startDate && dedDate <= endDate;
      });
      const customDeductionsSum = empDeductions.reduce((sum, d) => sum + d.amount, 0);

      // Filter bonuses / rewards
      const empBonuses = bonuses.filter((bon) => {
        if (bon.employeeId !== emp.id) return false;
        if (bon.periodId && bon.periodId === period.id) return true;
        const bonDate = new Date(bon.date);
        return bonDate >= startDate && bonDate <= endDate;
      });
      const bonusAmount = empBonuses.reduce((sum, b) => sum + b.amount, 0);

      // Daily rate based on 26 working days in a month (excluding Fridays)
      const workingDays = settings.workingDaysPerMonth || 26;
      const dailyRate = emp.dailyRate || Math.round(emp.baseSalary / workingDays);

      // Absence deduction
      const absenceDeduction = daysAbsent * dailyRate;
      const totalDeductions = customDeductionsSum + absenceDeduction;

      // Calculate base entitlement (15-day section = baseSalary / 2)
      const baseEntitlement = payoutMode === 'half_month' ? Math.round(emp.baseSalary / 2) : emp.baseSalary;

      // Net total formula with Bonus
      const netSalary = Math.max(
        0,
        baseEntitlement + overtimeAmount + bonusAmount - totalAdvanceLoan - totalDeductions
      );

      return {
        serialNo: emp.serialNo,
        employeeId: emp.id,
        employeeName: emp.name,
        position: emp.position,
        department: emp.department,
        baseSalary: emp.baseSalary,
        advanceLoan: totalAdvanceLoan,
        daysAbsent,
        daysAttended,
        overtimeAmount,
        overtimeHours: totalOvertimeHours,
        bonusAmount,
        deductions: totalDeductions,
        netSalary,
        dailyRate,
      };
    });
};

// Formatter helpers
export const formatCurrency = (amount: number, currency: string = 'د.ع') => {
  return new Intl.NumberFormat('ar-IQ').format(Math.round(amount)) + ' ' + currency;
};

export const formatArabicNumber = (num: number) => {
  return new Intl.NumberFormat('ar-IQ').format(num);
};

// CSV Export Helper with UTF-8 BOM for Microsoft Excel compatibility
export const exportReportToCSV = (
  rows: PayrollReportRow[],
  periodTitle: string,
  settings: AppSettings
) => {
  const headers = [
    'التسلسل (#)',
    'اسم الموظف',
    'الوظيفة',
    'الراتب الأساسي',
    'السلفة المقترضة',
    'أيام الغياب',
    'أيام الحضور (من 13)',
    'الإضافي (مبلغ)',
    'ساعات الإضافي',
    'المكافأة والتشجيع',
    'الاستقطاعات',
    'صافي المستحق',
  ];

  const csvRows = rows.map((r) => [
    r.serialNo,
    `"${r.employeeName.replace(/"/g, '""')}"`,
    `"${r.position.replace(/"/g, '""')}"`,
    r.baseSalary,
    r.advanceLoan,
    r.daysAbsent,
    r.daysAttended,
    r.overtimeAmount,
    r.overtimeHours,
    r.bonusAmount,
    r.deductions,
    r.netSalary,
  ]);

  const csvContent =
    '\uFEFF' + // UTF-8 BOM
    `تقرير الحضور والغياب والرواتب - ${settings.companyName}\n` +
    `اسم القسم/الدورة: ${periodTitle}\n\n` +
    [headers.join(','), ...csvRows.map((e) => e.join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `تقرير_الحضور_والرواتب_${periodTitle.replace(/\s+/g, '_')}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
