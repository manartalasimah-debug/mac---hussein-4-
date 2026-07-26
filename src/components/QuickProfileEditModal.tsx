import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppUser } from '../types';
import { loadUsers, saveUsers, saveCurrentUser } from '../utils/storage';
import {
  UserCheck,
  KeyRound,
  User,
  CheckCircle2,
  X,
  Save,
  Eye,
  EyeOff,
  Sparkles,
  Lock,
} from 'lucide-react';

interface QuickProfileEditModalProps {
  currentUser: AppUser | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateCurrentUser: (user: AppUser) => void;
}

export const QuickProfileEditModal: React.FC<QuickProfileEditModalProps> = ({
  currentUser,
  isOpen,
  onClose,
  onUpdateCurrentUser,
}) => {
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (currentUser) {
      setUsername(currentUser.username || '');
      setName(currentUser.name || '');
      setPassword(currentUser.password || '');
    }
  }, [currentUser, isOpen]);

  if (!isOpen || !currentUser) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const newUsername = username.trim();
    const newName = name.trim();
    const newPassword = password.trim();

    if (!newUsername || !newPassword || !newName) {
      setErrorMessage('يرجى ملء جميع الخانات (اسم المستخدم، الاسم الصريح، وكلمة المرور)');
      return;
    }

    // Load users list
    const users = loadUsers();
    
    // Check if username taken by another user
    const isTaken = users.some(
      (u) => u.id !== currentUser.id && u.username.toLowerCase() === newUsername.toLowerCase()
    );

    if (isTaken) {
      setErrorMessage('اسم المستخدم هذا مستخدم بالفعل بحساب آخر، يرجى اختيار اسم آخر.');
      return;
    }

    const updatedUser: AppUser = {
      ...currentUser,
      username: newUsername,
      name: newName,
      password: newPassword,
    };

    // Update in users array
    const updatedUsers = users.map((u) => (u.id === currentUser.id ? updatedUser : u));
    saveUsers(updatedUsers);

    // Save as current user
    saveCurrentUser(updatedUser);
    onUpdateCurrentUser(updatedUser);

    setSuccessMessage('تم تغيير اسم المستخدم وكلمة المرور بنجاح وترسيتها!');

    setTimeout(() => {
      setSuccessMessage('');
      onClose();
    }, 1500);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 dir-rtl">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-zinc-900 border-2 border-orange-500/60 rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl text-right relative overflow-hidden"
        >
          {/* Subtle Glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 blur-2xl rounded-full pointer-events-none"></div>

          {/* Modal Header */}
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-xl bg-orange-500/20 text-orange-400 border border-orange-500/30">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white">تغيير اسم المستخدم وكلمة المرور</h3>
                <p className="text-[11px] text-orange-400 font-bold">تعديل سريع وسلس لبيانات الدخول الشخصية</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="text-zinc-500 hover:text-white p-1.5 rounded-xl bg-zinc-950 border border-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Display Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-orange-400" />
                <span>الاسم الصريح / الوظيفي:</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder=""
                className="w-full bg-zinc-950 border-2 border-zinc-800 focus:border-orange-500 text-white px-4 py-2.5 rounded-2xl text-sm font-bold outline-none transition-all"
              />
            </div>

            {/* Username */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>اسم المستخدم (Login Username):</span>
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder=""
                className="w-full bg-zinc-950 border-2 border-zinc-800 focus:border-amber-500 text-amber-300 font-mono font-bold px-4 py-2.5 rounded-2xl text-sm outline-none transition-all"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-emerald-400" />
                <span>كلمة المرور الجديدة (Password):</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder=""
                  className="w-full bg-zinc-950 border-2 border-zinc-800 focus:border-emerald-500 text-emerald-400 font-mono font-bold pl-10 pr-4 py-2.5 rounded-2xl text-sm outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {errorMessage && (
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold text-center">
                {errorMessage}
              </div>
            )}

            {successMessage && (
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold text-center flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{successMessage}</span>
              </div>
            )}

            <div className="flex items-center gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 bg-gradient-to-r from-orange-600 via-amber-600 to-orange-600 hover:from-orange-500 hover:to-amber-500 text-white font-black text-xs rounded-2xl shadow-lg shadow-orange-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>حفظ التعديلات الآن</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-3 bg-zinc-800 text-zinc-300 font-bold text-xs rounded-2xl hover:bg-zinc-700 transition-colors cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
