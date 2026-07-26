import React, { useState } from 'react';
import { AppUser, TabType, UserRole } from '../types';
import { loadUsers, saveUsers, ALL_TAB_TYPES } from '../utils/storage';
import {
  Users,
  UserPlus,
  Key,
  ShieldCheck,
  CheckSquare,
  Square,
  Edit2,
  Trash2,
  UserCheck,
  UserX,
  X,
  Save,
  Lock,
  Sparkles,
  Eye,
  EyeOff,
} from 'lucide-react';

interface UserManagerSectionProps {
  currentUser: AppUser | null;
}

const TAB_LABELS: Record<TabType, { title: string; desc: string }> = {
  master_report: { title: 'التقرير الشامل لكل الأقسام', desc: 'عرض المصروفات والرواتب الكلية الموحدة' },
  reports: { title: 'أجور كادر الموقع (15 يوم)', desc: 'جدول رواتب كادر الموقع بالقسم' },
  engineers_admin: { title: 'الرواتب الشهرية للمهندسين للإداريين', desc: 'جدول الرواتب الشهرية المقطوعة' },
  attendance: { title: 'تسجيل الحضور اليومي', desc: 'تسجيل الحضور والغياب والساعات الإضافية' },
  expenses: { title: 'المصاريف والنثريات والجداول', desc: 'إدخال وجدول مصاريف المكتب والموقع' },
  finances: { title: 'السلف والخصومات والمكافآت', desc: 'تسجيل السلف المقترضة والعقوبات والبدلات' },
  employees: { title: 'سجل الموظفين والوظائف', desc: 'إضافة وتعديل بيانات الكادر' },
  settings: { title: 'الإعدادات العامة واليوزرية', desc: 'تغيير الأسعار والترويسة وإدارة المستخدمين' },
};

export const UserManagerSection: React.FC<UserManagerSectionProps> = ({ currentUser }) => {
  const [users, setUsers] = useState<AppUser[]>(() => loadUsers());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);

  // Form states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [role, setRole] = useState<UserRole>('custom');
  const [assignedTasks, setAssignedTasks] = useState<TabType[]>([
    'attendance',
    'employees',
  ]);
  const [active, setActive] = useState(true);
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});

  const isOwner = currentUser?.isOwner || currentUser?.role === 'owner';
  const isAssistantOwner = currentUser?.isAssistantOwner || currentUser?.role === 'assistant_owner';
  const canManageUsers = isOwner || isAssistantOwner;

  const resetForm = () => {
    setUsername('');
    setPassword('');
    setName('');
    setRoleTitle('');
    setRole('department_manager');
    setAssignedTasks(['attendance', 'employees']);
    setActive(true);
    setEditingUserId(null);
  };

  const handleOpenAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (u: AppUser) => {
    setEditingUserId(u.id);
    setUsername(u.username);
    setPassword(u.password);
    setName(u.name);
    setRoleTitle(u.roleTitle);
    setRole(u.role);
    setAssignedTasks(u.assignedTasks || []);
    setActive(u.active);
    setIsModalOpen(true);
  };

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    if (newRole === 'owner') {
      setRoleTitle('المالك الرئيسي للنظام (أونر)');
      setAssignedTasks([...ALL_TAB_TYPES]);
    } else if (newRole === 'assistant_owner') {
      setRoleTitle('مساعد المالك الرئيسي (نائب الأونر)');
      setAssignedTasks([...ALL_TAB_TYPES]);
    } else if (newRole === 'department_manager' && !roleTitle) {
      setRoleTitle('مدير قسم محدد');
    }
  };

  const toggleTask = (task: TabType) => {
    if (assignedTasks.includes(task)) {
      setAssignedTasks(assignedTasks.filter((t) => t !== task));
    } else {
      setAssignedTasks([...assignedTasks, task]);
    }
  };

  const selectAllTasks = () => {
    setAssignedTasks([...ALL_TAB_TYPES]);
  };

  const clearAllTasks = () => {
    setAssignedTasks([]);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim() || !name.trim()) {
      alert('يرجى ملء جميع الحقول المطلوبة (اسم المستخدم، كلمة المرور، والاسم الصريح)');
      return;
    }

    const isUserOwner = role === 'owner';
    const isUserAssistantOwner = role === 'assistant_owner';

    if (editingUserId) {
      // Update
      const updated = users.map((u) => {
        if (u.id === editingUserId) {
          return {
            ...u,
            username: username.trim(),
            password: password.trim(),
            name: name.trim(),
            roleTitle: roleTitle.trim() || (isUserOwner ? 'المالك الرئيسي' : isUserAssistantOwner ? 'مساعد الأونر' : 'مدير قسم'),
            role,
            assignedTasks: (isUserOwner || isUserAssistantOwner) ? ALL_TAB_TYPES : assignedTasks,
            active,
            isOwner: isUserOwner,
            isAssistantOwner: isUserAssistantOwner,
          };
        }
        return u;
      });
      setUsers(updated);
      saveUsers(updated);
    } else {
      // Create new user
      const newUser: AppUser = {
        id: `user-${Date.now()}`,
        username: username.trim(),
        password: password.trim(),
        name: name.trim(),
        roleTitle: roleTitle.trim() || (isUserOwner ? 'المالك الرئيسي' : isUserAssistantOwner ? 'مساعد الأونر' : 'مدير قسم'),
        role,
        assignedTasks: (isUserOwner || isUserAssistantOwner) ? ALL_TAB_TYPES : assignedTasks,
        active: true,
        isOwner: isUserOwner,
        isAssistantOwner: isUserAssistantOwner,
      };
      const updated = [...users, newUser];
      setUsers(updated);
      saveUsers(updated);
    }

    setIsModalOpen(false);
    resetForm();
  };

  const handleDeleteUser = (id: string) => {
    const userToDelete = users.find((u) => u.id === id);
    if (!userToDelete) return;

    if (userToDelete.isOwner) {
      alert('لا يمكن حذف حساب المالك الرئيسي للنظام (الأونر)');
      return;
    }

    if (userToDelete.isAssistantOwner && !isOwner) {
      alert('عذراً، فقط المالك الرئيسي (الأونر) يمكنه حذف حساب مساعد الأونر');
      return;
    }

    const updated = users.filter((u) => u.id !== id);
    setUsers(updated);
    saveUsers(updated);
  };

  const toggleUserStatus = (id: string) => {
    const updated = users.map((u) => {
      if (u.id === id) {
        if (u.isOwner) return u;
        return { ...u, active: !u.active };
      }
      return u;
    });
    setUsers(updated);
    saveUsers(updated);
  };

  const togglePasswordVisibility = (id: string) => {
    setShowPasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 sm:p-6 space-y-5 shadow-2xl dir-rtl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-orange-500/20 to-amber-500/20 text-orange-400 rounded-2xl border border-orange-500/30">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-black text-white">إدارة حسابات المستخدمين والمهام (المالك والمساعد)</h3>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              تحديد اسم المستخدم، كلمة المرور، والمهام المصرح بها لكل مستخدم من قبل مالك النظام والمساعد
            </p>
          </div>
        </div>

        {canManageUsers && (
          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2.5 bg-gradient-to-r from-orange-600 via-amber-600 to-orange-600 hover:from-orange-500 hover:to-amber-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-orange-600/20 flex items-center gap-2 cursor-pointer transition-all active:scale-95"
          >
            <UserPlus className="w-4 h-4" />
            <span>إضافة مستخدم جديد</span>
          </button>
        )}
      </div>

      {/* Quick Edit Current User Banner */}
      {currentUser && (
        <div className="bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 border border-amber-500/40 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center font-bold">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-black text-white flex items-center gap-2">
                <span>خانة التغيير السريع لبيانات دخولك ({currentUser.name})</span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-300">
                  حسابك الحالي
                </span>
              </div>
              <div className="text-[11px] text-zinc-400 font-bold mt-0.5">
                اسم المستخدم: <span className="text-amber-300 font-mono">{currentUser.username}</span> | كلمة المرور: <span className="text-emerald-400 font-mono">••••••••</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => handleOpenEditModal(currentUser)}
            className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>تعديل اليوزر والباسورد الآن</span>
          </button>
        </div>
      )}

      {/* Users Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {users.map((u) => {
          const isShowPass = !!showPasswords[u.id];

          return (
            <div
              key={u.id}
              className={`p-4 rounded-2xl border transition-all ${
                u.active
                  ? u.isOwner
                    ? 'bg-zinc-950/90 border-amber-500/50 shadow-lg shadow-amber-500/5 ring-1 ring-amber-500/30'
                    : u.isAssistantOwner
                    ? 'bg-zinc-950/80 border-orange-500/40 shadow-md ring-1 ring-orange-500/20'
                    : 'bg-zinc-950/70 border-zinc-800 hover:border-orange-500/50'
                  : 'bg-zinc-950/40 border-rose-900/40 opacity-75'
              }`}
            >
              {/* Card Header */}
              <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3 mb-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`p-2 rounded-xl border ${
                      u.isOwner
                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                        : u.isAssistantOwner
                        ? 'bg-orange-500/20 text-orange-400 border-orange-500/40'
                        : u.active
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                    }`}
                  >
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-black text-white">{u.name}</span>
                      {u.isOwner && (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/40">
                          👑 المالك الرئيسي
                        </span>
                      )}
                      {u.isAssistantOwner && (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-orange-500/20 text-orange-300 border border-orange-500/40">
                          🛡️ مساعد الأونر
                        </span>
                      )}
                      {!u.active && (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                          ⛔ معطل
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-orange-400 font-bold block">{u.roleTitle}</span>
                  </div>
                </div>

                {/* Actions for Owner & Assistant Owner */}
                {canManageUsers && (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEditModal(u)}
                      className="p-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-lg border border-zinc-800 transition-colors"
                      title="تعديل حساب المستخدم والصلاحيات"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    {!u.isOwner && (
                      <>
                        <button
                          onClick={() => toggleUserStatus(u.id)}
                          className={`p-1.5 rounded-lg border transition-colors ${
                            u.active
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20'
                              : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                          }`}
                          title={u.active ? 'تعطيل الحساب' : 'تفعيل الحساب'}
                        >
                          {u.active ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                        </button>

                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-lg transition-colors"
                          title="حذف حساب المستخدم"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Login Credentials Box */}
              <div className="bg-zinc-900/90 border border-zinc-800/90 rounded-xl p-2.5 mb-3 text-xs space-y-1.5">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="font-bold">اسم المستخدم (Login):</span>
                  <span className="font-mono font-bold text-amber-300 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">
                    {u.username}
                  </span>
                </div>

                <div className="flex items-center justify-between text-zinc-400">
                  <span className="font-bold">كلمة المرور (Password):</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-emerald-400 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">
                      {isShowPass ? u.password : '••••••••'}
                    </span>
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility(u.id)}
                      className="text-zinc-500 hover:text-zinc-300 p-0.5"
                    >
                      {isShowPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Assigned Tasks Badges */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-zinc-400 block">المهام الموجهة والتبويبات المسموحة:</span>
                <div className="flex flex-wrap gap-1">
                  {u.assignedTasks && u.assignedTasks.length > 0 ? (
                    u.assignedTasks.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-orange-500/10 text-orange-300 border border-orange-500/20"
                      >
                        {TAB_LABELS[t]?.title || t}
                      </span>
                    ))
                  ) : (
                    <span className="text-[10px] text-zinc-500 italic">لا توجد مهام موجهة حالياً</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create / Edit User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-zinc-900 border-2 border-orange-500/60 rounded-3xl p-6 w-full max-w-lg space-y-4 shadow-2xl text-right dir-rtl my-8">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2 text-white font-black text-sm">
                <UserPlus className="w-5 h-5 text-orange-400" />
                <span>{editingUserId ? 'تعديل بيانات وصلاحيات المستخدم' : 'إضافة مستخدم جديد للنظام'}</span>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-500 hover:text-white p-1 rounded-lg bg-zinc-950 border border-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-4">
              {/* Username & Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    اسم المستخدم (Username) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder=""
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 text-amber-300 font-mono font-bold text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    كلمة المرور (Password) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder=""
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 text-emerald-400 font-mono font-bold text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              {/* Role Selection Dropdown */}
              <div>
                <label className="block text-xs font-bold text-amber-400 mb-1">
                  نوع الحساب والدرجة الوظيفية *
                </label>
                <select
                  value={role}
                  onChange={(e) => handleRoleChange(e.target.value as UserRole)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-white font-bold text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500 cursor-pointer"
                >
                  <option value="owner">👑 المالك الرئيسي للنظام (أونر - جميع الصلاحيات)</option>
                  <option value="assistant_owner">🛡️ مساعد الأونر (نائب المالك - إدارة الحسابات والأقسام)</option>
                  <option value="department_manager">💼 مدير قسم (تحديد الأقسام المسموحة أدناه)</option>
                  <option value="custom">👤 مستخدم مخصص (تحديد الأقسام والتبويبات)</option>
                </select>
              </div>

              {/* Full Name & Job Title */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    الاسم الثلاثي أو التعريف *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: علي حسن جاسم"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 text-white font-bold text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    الصفة الوظيفية المظهرية
                  </label>
                  <input
                    type="text"
                    placeholder="مثال: محاسب الموقع والمالية"
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 text-white text-xs rounded-xl p-2.5 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              {/* Tasks Assignment Checkboxes */}
              <div className="space-y-2 pt-2 border-t border-zinc-800">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-orange-400">
                    تحديد المهام الموجهة والتبويبات المصرح بدخولها:
                  </label>

                  <div className="flex items-center gap-2 text-[10px]">
                    <button
                      type="button"
                      onClick={selectAllTasks}
                      className="text-amber-400 hover:underline"
                    >
                      تحديد الكل
                    </button>
                    <span className="text-zinc-600">|</span>
                    <button
                      type="button"
                      onClick={clearAllTasks}
                      className="text-zinc-400 hover:underline"
                    >
                      إلغاء الكل
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto p-1 bg-zinc-950 rounded-2xl border border-zinc-800">
                  {ALL_TAB_TYPES.map((task) => {
                    const isChecked = assignedTasks.includes(task);
                    const info = TAB_LABELS[task];

                    return (
                      <button
                        key={task}
                        type="button"
                        onClick={() => toggleTask(task)}
                        className={`p-2.5 rounded-xl border text-right transition-all flex items-start gap-2 cursor-pointer ${
                          isChecked
                            ? 'bg-orange-500/15 border-orange-500/50 text-white'
                            : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:bg-zinc-900'
                        }`}
                      >
                        <div className="mt-0.5">
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 text-orange-400 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-zinc-600 shrink-0" />
                          )}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white">{info.title}</div>
                          <div className="text-[10px] text-zinc-400 leading-tight mt-0.5">{info.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-3 border-t border-zinc-800">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-gradient-to-r from-orange-600 via-amber-600 to-orange-600 hover:from-orange-500 text-white font-black text-xs rounded-xl shadow-lg shadow-orange-600/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingUserId ? 'حفظ التعديلات' : 'إضافة المستخدم'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-3 bg-zinc-800 text-zinc-300 font-bold text-xs rounded-xl hover:bg-zinc-700 cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
