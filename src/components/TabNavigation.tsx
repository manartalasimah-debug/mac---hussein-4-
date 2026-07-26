import React from 'react';
import {
  FileCheck,
  FileText,
  Briefcase,
  CalendarCheck,
  Users,
  Banknote,
  Receipt,
  Settings,
} from 'lucide-react';
import { TabType, AppUser } from '../types';

interface TabNavigationProps {
  activeTab: TabType;
  onChangeTab: (tab: TabType) => void;
  currentUser?: AppUser | null;
  reportCount?: number;
  employeeCount?: number;
  pendingLoanCount?: number;
  expensesCount?: number;
}

export const TabNavigation: React.FC<TabNavigationProps> = ({
  activeTab,
  onChangeTab,
  currentUser,
  employeeCount = 0,
  pendingLoanCount = 0,
  expensesCount = 0,
}) => {
  const allTabs = [
    {
      id: 'master_report' as TabType,
      label: 'التقرير الشامل لكل الأقسام',
      subtitle: 'تقرير تكاملي موحد (صرفيات، حضور، رواتب)',
      icon: FileCheck,
      badge: 'التقرير الكلي',
      badgeColor: 'bg-orange-500 text-black font-extrabold',
    },
    {
      id: 'reports' as TabType,
      label: 'أجور كادر الموقع (15 يوم)',
      subtitle: 'جدول الرواتب بالقسم (13 يوم عمل)',
      icon: FileText,
    },
    {
      id: 'engineers_admin' as TabType,
      label: 'الرواتب الشهرية للمهندسين والإداريين',
      subtitle: 'قسم معزول بالرواتب الشهري المقطوعة',
      icon: Briefcase,
      badge: 'قسم معزول',
      badgeColor: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
    },
    {
      id: 'attendance' as TabType,
      label: 'تسجيل الحضور اليومي',
      subtitle: 'جدول الدوام والساعات الإضافية',
      icon: CalendarCheck,
    },
    {
      id: 'expenses' as TabType,
      label: 'المصاريف والنثريات والجداول',
      subtitle: 'مصاريف المكتب والمواقف والجداول',
      icon: Receipt,
      count: expensesCount > 0 ? expensesCount : undefined,
    },
    {
      id: 'finances' as TabType,
      label: 'السلف المقترضة والخصومات',
      subtitle: 'إدارة القروض والبدلات والمكافآت',
      icon: Banknote,
      count: pendingLoanCount > 0 ? pendingLoanCount : undefined,
    },
    {
      id: 'employees' as TabType,
      label: 'سجل الموظفين والوظائف',
      subtitle: 'بيانات الكادر والتصنيفات',
      icon: Users,
      count: employeeCount,
    },
    {
      id: 'settings' as TabType,
      label: 'الإعدادات العامة',
      subtitle: 'ترويسة التقرير والأسعار',
      icon: Settings,
    },
  ];

  // Filter tabs if user is not Owner or Assistant Owner and has explicit assignedTasks
  const visibleTabs = allTabs.filter((tab) => {
    if (
      !currentUser ||
      currentUser.isOwner ||
      currentUser.isAssistantOwner ||
      currentUser.role === 'owner' ||
      currentUser.role === 'assistant_owner'
    ) {
      return true;
    }
    if (currentUser.assignedTasks && currentUser.assignedTasks.length > 0) {
      return currentUser.assignedTasks.includes(tab.id);
    }
    return true;
  });

  return (
    <div className="bg-zinc-900/80 border-b border-orange-500/20 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-2 overflow-x-auto py-2.5 no-scrollbar">
          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => onChangeTab(tab.id)}
                className={`relative group flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-orange-500/20 to-amber-500/10 text-orange-400 border border-orange-500/40 shadow-lg shadow-orange-950/40'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 border border-transparent'
                }`}
              >
                <div
                  className={`p-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-orange-500 text-black shadow-md shadow-orange-500/30'
                      : 'bg-zinc-800 text-zinc-400 group-hover:text-orange-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>

                <div className="text-right">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold tracking-tight">{tab.label}</span>
                    {tab.badge && (
                      <span className={`px-1.5 py-0.2 rounded text-[9px] ${tab.badgeColor}`}>
                        {tab.badge}
                      </span>
                    )}
                    {tab.count !== undefined && (
                      <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-zinc-800 text-orange-300 border border-orange-500/20">
                        {tab.count}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-medium text-zinc-500 block">
                    {tab.subtitle}
                  </span>
                </div>

                {isActive && (
                  <div className="absolute bottom-0 left-3 right-3 h-0.5 bg-gradient-to-r from-orange-500 to-amber-400 rounded-full" />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
