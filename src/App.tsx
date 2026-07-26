import React, { useState, useEffect, useMemo } from 'react';
import {
  Employee,
  AttendanceRecord,
  AdvanceLoan,
  Deduction,
  Bonus,
  BiWeeklyPeriod,
  AppSettings,
  AttendanceStatus,
  Expense,
  ExpenseTable,
  TabType,
  AppUser,
} from './types';
import {
  loadSettings,
  saveSettings,
  loadEmployees,
  saveEmployees,
  loadPeriods,
  savePeriods,
  loadAttendance,
  saveAttendance,
  loadAdvances,
  saveAdvances,
  loadDeductions,
  saveDeductions,
  loadBonuses,
  saveBonuses,
  loadExpenses,
  saveExpenses,
  loadExpenseTables,
  saveExpenseTables,
  resetToDefaultData,
  loadCurrentUser,
  saveCurrentUser,
  subscribeRealtimeSync,
} from './utils/storage';
import { calculateBiWeeklyReport } from './utils/reportCalculator';
import { Navbar } from './components/Navbar';
import { TabNavigation } from './components/TabNavigation';
import { BiWeeklyReportView } from './components/BiWeeklyReportView';
import { DailyAttendanceView } from './components/DailyAttendanceView';
import { EmployeeManagerView } from './components/EmployeeManagerView';
import { LoansAndDeductionsView } from './components/LoansAndDeductionsView';
import { ExpensesView } from './components/ExpensesView';
import { PrintableReportModal } from './components/PrintableReportModal';
import { SettingsView } from './components/SettingsView';
import { MonthlyStaffPayrollView } from './components/MonthlyStaffPayrollView';
import { ComprehensiveMasterReportView } from './components/ComprehensiveMasterReportView';
import { EmployeeQRCodeModal } from './components/EmployeeQRCodeModal';
import { AuthLockScreen } from './components/AuthLockScreen';
import { QuickProfileEditModal } from './components/QuickProfileEditModal';

export default function App() {
  // Current Authenticated User state
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => loadCurrentUser());

  // Profile Modal State
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Load initial persistent state
  const [settings, setSettingsState] = useState<AppSettings>(() => loadSettings());
  const [periods, setPeriodsState] = useState<BiWeeklyPeriod[]>(() => loadPeriods());
  const [activePeriod, setActivePeriod] = useState<BiWeeklyPeriod>(
    () => periods.find((p) => p.status === 'active') || periods[0]
  );
  const [employees, setEmployeesState] = useState<Employee[]>(() => loadEmployees());
  const [attendanceRecords, setAttendanceState] = useState<AttendanceRecord[]>(() =>
    loadAttendance(employees, periods)
  );
  const [advances, setAdvancesState] = useState<AdvanceLoan[]>(() => loadAdvances());
  const [deductions, setDeductionsState] = useState<Deduction[]>(() => loadDeductions());
  const [bonuses, setBonusesState] = useState<Bonus[]>(() => loadBonuses());
  const [expenses, setExpensesState] = useState<Expense[]>(() => loadExpenses());
  const [expenseTables, setExpenseTablesState] = useState<ExpenseTable[]>(() => loadExpenseTables());

  // UI state
  const [isLocked, setIsLocked] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('master_report');
  const [payoutMode, setPayoutMode] = useState<'half_month' | 'full_month'>('half_month');
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [isAddEmpModalOpen, setIsAddEmpModalOpen] = useState(false);
  const [quickLoanEmpId, setQuickLoanEmpId] = useState<string | undefined>(undefined);
  const [selectedQrEmployeeId, setSelectedQrEmployeeId] = useState<string | null>(null);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  // Subscribe to Realtime Cross-User / Cross-Tab Cloud Sync
  useEffect(() => {
    const unsubscribe = subscribeRealtimeSync(() => {
      // Reload all state variables from unified storage
      const loadedEmps = loadEmployees();
      const loadedPers = loadPeriods();
      setSettingsState(loadSettings());
      setPeriodsState(loadedPers);
      setEmployeesState(loadedEmps);
      setAttendanceState(loadAttendance(loadedEmps, loadedPers));
      setAdvancesState(loadAdvances());
      setDeductionsState(loadDeductions());
      setBonusesState(loadBonuses());
      setExpensesState(loadExpenses());
      setExpenseTablesState(loadExpenseTables());
      setCurrentUser(loadCurrentUser());
    });
    return () => unsubscribe();
  }, []);

  const selectedQrEmployee = employees.find((e) => e.id === selectedQrEmployeeId) || null;

  const handleUnlockUser = (user: AppUser) => {
    setCurrentUser(user);
    saveCurrentUser(user);
    setIsLocked(false);

    // If user has specific assigned tasks, ensure activeTab is among them
    if (!user.isOwner && user.role !== 'owner' && user.assignedTasks && user.assignedTasks.length > 0) {
      if (!user.assignedTasks.includes(activeTab)) {
        setActiveTab(user.assignedTasks[0]);
      }
    }
  };

  const handleOpenQrModal = (emp: Employee) => {
    setSelectedQrEmployeeId(emp.id);
    setIsQrModalOpen(true);
  };

  const handleOpenQrModalById = (empId: string) => {
    if (empId) {
      setSelectedQrEmployeeId(empId);
      setIsQrModalOpen(true);
    }
  };

  // Sync state changes with localStorage
  const updateSettings = (newSettings: AppSettings) => {
    setSettingsState(newSettings);
    saveSettings(newSettings);
  };

  const updateEmployees = (newEmployees: Employee[]) => {
    setEmployeesState(newEmployees);
    saveEmployees(newEmployees);
  };

  const updateAttendance = (newAttendance: AttendanceRecord[]) => {
    setAttendanceState(newAttendance);
    saveAttendance(newAttendance);
  };

  const updateAdvances = (newAdvances: AdvanceLoan[]) => {
    setAdvancesState(newAdvances);
    saveAdvances(newAdvances);
  };

  const updateDeductions = (newDeductions: Deduction[]) => {
    setDeductionsState(newDeductions);
    saveDeductions(newDeductions);
  };

  const updateBonuses = (newBonuses: Bonus[]) => {
    setBonusesState(newBonuses);
    saveBonuses(newBonuses);
  };

  const updateExpenses = (newExpenses: Expense[]) => {
    setExpensesState(newExpenses);
    saveExpenses(newExpenses);
  };

  const updateExpenseTables = (newTables: ExpenseTable[]) => {
    setExpenseTablesState(newTables);
    saveExpenseTables(newTables);
  };

  const updatePeriods = (newPeriods: BiWeeklyPeriod[]) => {
    setPeriodsState(newPeriods);
    savePeriods(newPeriods);
  };

  // Calculate Section / Bi-weekly report rows with Bonuses
  const reportRows = useMemo(() => {
    return calculateBiWeeklyReport(
      employees,
      attendanceRecords,
      advances,
      deductions,
      bonuses,
      activePeriod,
      settings,
      payoutMode
    );
  }, [employees, attendanceRecords, advances, deductions, bonuses, activePeriod, settings, payoutMode]);

  // Handlers for Attendance
  const handleUpdateAttendanceRecord = (updatedRecord: AttendanceRecord) => {
    const exists = attendanceRecords.some((r) => r.id === updatedRecord.id);
    let newRecords: AttendanceRecord[];

    if (exists) {
      newRecords = attendanceRecords.map((r) => (r.id === updatedRecord.id ? updatedRecord : r));
    } else {
      newRecords = [...attendanceRecords, updatedRecord];
    }
    updateAttendance(newRecords);
  };

  const handleBatchUpdateAttendance = (date: string, status: AttendanceStatus) => {
    const newRecords = [...attendanceRecords];

    employees.forEach((emp) => {
      const existingIdx = newRecords.findIndex((r) => r.employeeId === emp.id && r.date === date);

      if (existingIdx >= 0) {
        newRecords[existingIdx] = {
          ...newRecords[existingIdx],
          status,
          overtimeHours: status === 'present' ? newRecords[existingIdx].overtimeHours : 0,
        };
      } else {
        newRecords.push({
          id: `att-${emp.id}-${date}`,
          employeeId: emp.id,
          date,
          status,
          overtimeHours: 0,
        });
      }
    });

    updateAttendance(newRecords);
  };

  // Handlers for Employees
  const handleAddEmployee = (empData: Omit<Employee, 'id'>) => {
    const newEmp: Employee = {
      ...empData,
      id: `emp-${Date.now()}`,
    };
    updateEmployees([...employees, newEmp]);
  };

  const handleUpdateEmployee = (updatedEmp: Employee) => {
    updateEmployees(employees.map((e) => (e.id === updatedEmp.id ? updatedEmp : e)));
  };

  const handleDeleteEmployee = (id: string) => {
    updateEmployees(employees.filter((e) => e.id !== id));
    updateAttendance(attendanceRecords.filter((a) => a.employeeId !== id));
    updateAdvances(advances.filter((a) => a.employeeId !== id));
    updateDeductions(deductions.filter((d) => d.employeeId !== id));
    updateBonuses(bonuses.filter((b) => b.employeeId !== id));
  };

  // Handlers for Loans, Deductions & Bonuses
  const handleAddAdvance = (advData: Omit<AdvanceLoan, 'id'>) => {
    const newAdv: AdvanceLoan = {
      ...advData,
      id: `adv-${Date.now()}`,
    };
    updateAdvances([...advances, newAdv]);
  };

  const handleDeleteAdvance = (id: string) => {
    updateAdvances(advances.filter((a) => a.id !== id));
  };

  const handleAddDeduction = (dedData: Omit<Deduction, 'id'>) => {
    const newDed: Deduction = {
      ...dedData,
      id: `ded-${Date.now()}`,
    };
    updateDeductions([...deductions, newDed]);
  };

  const handleDeleteDeduction = (id: string) => {
    updateDeductions(deductions.filter((d) => d.id !== id));
  };

  const handleAddBonus = (bonData: Omit<Bonus, 'id'>) => {
    const newBon: Bonus = {
      ...bonData,
      id: `bon-${Date.now()}`,
    };
    updateBonuses([...bonuses, newBon]);
  };

  const handleDeleteBonus = (id: string) => {
    updateBonuses(bonuses.filter((b) => b.id !== id));
  };

  // Handlers for Expenses
  const handleAddExpense = (expData: Omit<Expense, 'id' | 'serialNo'>) => {
    const newExp: Expense = {
      ...expData,
      id: `exp-${Date.now()}`,
      serialNo: expenses.length + 1,
    };
    updateExpenses([...expenses, newExp]);
  };

  const handleUpdateExpense = (updatedExp: Expense) => {
    updateExpenses(expenses.map((e) => (e.id === updatedExp.id ? updatedExp : e)));
  };

  const handleDeleteExpense = (id: string) => {
    updateExpenses(expenses.filter((e) => e.id !== id));
  };

  // Handlers for Expense Custom Tables
  const handleAddExpenseTable = (tblData: Omit<ExpenseTable, 'id'>) => {
    const newTbl: ExpenseTable = {
      ...tblData,
      id: `tbl-${Date.now()}`,
    };
    updateExpenseTables([...expenseTables, newTbl]);
  };

  const handleUpdateExpenseTable = (updatedTbl: ExpenseTable) => {
    updateExpenseTables(expenseTables.map((t) => (t.id === updatedTbl.id ? updatedTbl : t)));
  };

  const handleDeleteExpenseTable = (id: string) => {
    updateExpenseTables(expenseTables.filter((t) => t.id !== id));
    updateExpenses(expenses.filter((e) => e.tableId !== id));
  };

  // Handlers for Periods
  const handleAddPeriod = (periodData: Omit<BiWeeklyPeriod, 'id'>) => {
    const newP: BiWeeklyPeriod = {
      ...periodData,
      id: `period-${Date.now()}`,
    };
    const updated = [...periods, newP];
    updatePeriods(updated);
    setActivePeriod(newP);
  };

  if (isLocked) {
    return <AuthLockScreen settings={settings} onUnlock={handleUnlockUser} />;
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans dir-rtl select-none pb-12">
      {/* Top Header Navbar */}
      <Navbar
        settings={settings}
        activePeriod={activePeriod}
        periods={periods}
        currentUser={currentUser}
        onSelectPeriod={setActivePeriod}
        onOpenPrintModal={() => setIsPrintModalOpen(true)}
        onResetData={resetToDefaultData}
        onQuickAddEmployee={() => {
          setActiveTab('employees');
          setIsAddEmpModalOpen(true);
        }}
        onQuickAddAdvance={() => {
          setActiveTab('finances');
        }}
        onLockSystem={() => setIsLocked(true)}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
        employees={employees}
        reportRows={reportRows}
        onNavigateToEmployees={() => setActiveTab('employees')}
      />

      {/* Main Tab Bar */}
      <TabNavigation
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        currentUser={currentUser}
        employeeCount={employees.length}
        pendingLoanCount={advances.length}
        expensesCount={expenses.length}
      />

      {/* Main View Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Tab 0: 📊 Comprehensive Master Report for ALL Sections */}
        {activeTab === 'master_report' && (
          <ComprehensiveMasterReportView
            reportRows={reportRows}
            activePeriod={activePeriod}
            settings={settings}
            expenses={expenses}
            expenseTables={expenseTables}
            employees={employees}
            advances={advances}
            deductions={deductions}
            bonuses={bonuses}
            attendanceRecords={attendanceRecords}
          />
        )}

        {/* Tab 1: 📊 Ready Bi-Weekly / Section Report */}
        {activeTab === 'reports' && (
          <BiWeeklyReportView
            reportRows={reportRows}
            activePeriod={activePeriod}
            settings={settings}
            payoutMode={payoutMode}
            onChangePayoutMode={setPayoutMode}
            onOpenPrintModal={() => setIsPrintModalOpen(true)}
            onOpenAdvanceModalForEmp={(empId) => {
              setQuickLoanEmpId(empId);
              setActiveTab('finances');
            }}
            onOpenDeductionModalForEmp={(empId) => {
              setQuickLoanEmpId(empId);
              setActiveTab('finances');
            }}
            onOpenQrModal={handleOpenQrModalById}
            employees={employees}
            onNavigateToEmployees={() => setActiveTab('employees')}
          />
        )}

        {/* Tab 1.5: 💼 Engineers & Admin Monthly Payroll */}
        {activeTab === 'engineers_admin' && (
          <MonthlyStaffPayrollView
            employees={employees}
            advances={advances}
            deductions={deductions}
            bonuses={bonuses}
            settings={settings}
            onOpenAdvanceModal={(empId) => {
              setQuickLoanEmpId(empId);
              setActiveTab('finances');
            }}
            onOpenDeductionModal={(empId) => {
              setQuickLoanEmpId(empId);
              setActiveTab('finances');
            }}
            onOpenBonusModal={(empId) => {
              setQuickLoanEmpId(empId);
              setActiveTab('finances');
            }}
            onOpenQrModal={handleOpenQrModal}
          />
        )}

        {/* Tab 2: 📅 Daily Attendance Sheet */}
        {activeTab === 'attendance' && (
          <DailyAttendanceView
            employees={employees}
            attendanceRecords={attendanceRecords}
            activePeriod={activePeriod}
            onUpdateAttendanceRecord={handleUpdateAttendanceRecord}
            onBatchUpdateAttendance={handleBatchUpdateAttendance}
            onOpenQrModal={handleOpenQrModal}
          />
        )}

        {/* Tab 3: 👥 Employees Roster */}
        {activeTab === 'employees' && (
          <EmployeeManagerView
            employees={employees}
            settings={settings}
            onAddEmployee={handleAddEmployee}
            onUpdateEmployee={handleUpdateEmployee}
            onDeleteEmployee={handleDeleteEmployee}
            isAddModalOpen={isAddEmpModalOpen}
            onCloseAddModal={() => setIsAddEmpModalOpen(false)}
            onOpenAddModal={() => setIsAddEmpModalOpen(true)}
            onOpenQrModal={handleOpenQrModal}
          />
        )}

        {/* Tab 4: 💰 Advances, Deductions & Bonuses */}
        {activeTab === 'finances' && (
          <LoansAndDeductionsView
            employees={employees}
            advances={advances}
            deductions={deductions}
            bonuses={bonuses}
            activePeriod={activePeriod}
            settings={settings}
            onAddAdvance={handleAddAdvance}
            onDeleteAdvance={handleDeleteAdvance}
            onAddDeduction={handleAddDeduction}
            onDeleteDeduction={handleDeleteDeduction}
            onAddBonus={handleAddBonus}
            onDeleteBonus={handleDeleteBonus}
            quickEmployeeId={quickLoanEmpId}
          />
        )}

        {/* Tab 5: 🧾 Expenses & Petty Cash */}
        {activeTab === 'expenses' && (
          <ExpensesView
            expenses={expenses}
            expenseTables={expenseTables}
            activePeriod={activePeriod}
            settings={settings}
            onAddExpense={handleAddExpense}
            onUpdateExpense={handleUpdateExpense}
            onDeleteExpense={handleDeleteExpense}
            onAddExpenseTable={handleAddExpenseTable}
            onUpdateExpenseTable={handleUpdateExpenseTable}
            onDeleteExpenseTable={handleDeleteExpenseTable}
          />
        )}

        {/* Tab 6: ⚙️ Settings */}
        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            periods={periods}
            activePeriod={activePeriod}
            currentUser={currentUser}
            onSaveSettings={updateSettings}
            onAddPeriod={handleAddPeriod}
            onSelectPeriod={setActivePeriod}
            onResetData={resetToDefaultData}
          />
        )}
      </main>

      {/* Official Copyright & Rights Footer */}
      <footer className="bg-zinc-950 border-t border-zinc-800/80 py-4 text-center text-xs text-zinc-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-zinc-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>نظام الحضور والرواتب والمصاريف المعتمد</span>
            <span className="text-zinc-600">|</span>
            <span className="text-amber-400 font-black">جميع الحقوق محفوظة ومسجلة حصريا عند المهندس حسين علاء</span>
          </div>
          <div className="text-zinc-500 text-[11px] font-mono">
            شركة منارة العاصمة للمقاولات العامة المحدودة © 2026
          </div>
        </div>
      </footer>

      {/* Quick Profile Edit Modal */}
      <QuickProfileEditModal
        currentUser={currentUser}
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        onUpdateCurrentUser={(updated) => {
          setCurrentUser(updated);
        }}
      />

      {/* Official Print Ready Report Modal */}
      <PrintableReportModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        reportRows={reportRows}
        activePeriod={activePeriod}
        settings={settings}
        payoutMode={payoutMode}
      />

      {/* Official Employee Digital QR Code Modal */}
      <EmployeeQRCodeModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        employee={selectedQrEmployee}
        attendanceRecords={attendanceRecords}
        advances={advances}
        deductions={deductions}
        bonuses={bonuses}
        settings={settings}
        activePeriod={activePeriod}
      />
    </div>
  );
}
