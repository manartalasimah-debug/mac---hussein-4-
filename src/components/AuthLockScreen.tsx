import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MacLogo } from './MacLogo';
import { AppSettings, AppUser } from '../types';
import { loadUsers } from '../utils/storage';
import {
  Lock,
  Unlock,
  Eye,
  EyeOff,
  ShieldCheck,
  Clock,
  Calendar,
  KeyRound,
  ArrowRight,
  AlertCircle,
  Building2,
  Award,
  User,
  UserCheck,
  Fingerprint,
  History,
  RotateCcw,
  CheckCircle2,
  X,
  Sparkles,
} from 'lucide-react';

interface AuthLockScreenProps {
  settings: AppSettings;
  onUnlock: (user: AppUser) => void;
}

interface LastLoginData {
  id: string;
  userName: string;
  roleTitle: string;
  timestamp: string;
}

const LAST_LOGIN_STORAGE_KEY = 'manara_last_login_info';

export const AuthLockScreen: React.FC<AuthLockScreenProps> = ({ settings, onUnlock }) => {
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isShaking, setIsShaking] = useState(false);

  // Users state loaded dynamically
  const [users, setUsers] = useState<AppUser[]>(() => loadUsers());

  // Last 6 Logins Record State
  const [loginHistory, setLoginHistory] = useState<LastLoginData[]>([]);

  // Reset Last Login Modal State
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetPasswordInput, setResetPasswordInput] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');

  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // Live Time and Date states
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Reload users when component mounts
  useEffect(() => {
    setUsers(loadUsers());
  }, []);

  // Load last login history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LAST_LOGIN_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setLoginHistory(parsed.slice(0, 6));
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Format Time
  const formattedTime = currentTime.toLocaleTimeString('ar-IQ', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  // Format Date
  const formattedDate = currentTime.toLocaleDateString('ar-IQ', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const uInput = usernameInput.trim().toLowerCase();
    const pInput = passwordInput.trim();

    if (!pInput) {
      setErrorMessage('يرجى إدخال كلمة المرور');
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 600);
      return;
    }

    const currentUsers = loadUsers();
    let matchedUser: AppUser | undefined;

    // First check if user credentials match even if disabled
    let candidateUser: AppUser | undefined;
    if (uInput) {
      candidateUser = currentUsers.find(
        (u) =>
          (u.username.toLowerCase() === uInput || u.name.toLowerCase().includes(uInput)) &&
          u.password === pInput
      );
    } else {
      candidateUser = currentUsers.find((u) => u.password === pInput);
    }

    if (candidateUser && !candidateUser.active) {
      setErrorMessage('عذراً، هذا الحساب معطل حالياً بقرار من إدارة النظام (الأونر)');
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 600);
      return;
    }

    matchedUser = candidateUser && candidateUser.active ? candidateUser : undefined;

    // Fallback for default owner password if custom settings exists
    if (!matchedUser && (pInput === '1234566' || pInput === '12345667' || pInput === settings.appPassword)) {
      matchedUser = currentUsers.find((u) => u.isOwner && u.active) || currentUsers[0];
    }

    if (matchedUser) {
      setErrorMessage('');

      // Save new Login Record (keep last 6)
      const newRecord: LastLoginData = {
        id: Date.now().toString(),
        userName: matchedUser.name,
        roleTitle: matchedUser.roleTitle,
        timestamp: `${currentTime.toLocaleDateString('ar-IQ')} - ${currentTime.toLocaleTimeString('ar-IQ', { hour: '2-digit', minute: '2-digit', hour12: true })}`,
      };
      const updatedHistory = [newRecord, ...loginHistory].slice(0, 6);
      setLoginHistory(updatedHistory);
      try {
        localStorage.setItem(LAST_LOGIN_STORAGE_KEY, JSON.stringify(updatedHistory));
      } catch {
        // ignore
      }

      onUnlock(matchedUser);
    } else {
      setErrorMessage('اسم المستخدم أو كلمة المرور غير صحيحة');
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 600);
    }
  };

  // Quick Unlock via clicking logo
  const handleLogoClick = () => {
    if (passwordRef.current) {
      passwordRef.current.focus();
    }
  };

  // Handle Last Login Reset
  const handleResetLastLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (resetPasswordInput.trim() === '12345') {
      try {
        localStorage.removeItem(LAST_LOGIN_STORAGE_KEY);
      } catch {
        // ignore
      }
      setLoginHistory([]);
      setResetError('');
      setResetSuccess('تم ترسيت وإعادة ضبط سجل عمليات الدخول بنجاح!');
      setTimeout(() => {
        setResetSuccess('');
        setShowResetModal(false);
        setResetPasswordInput('');
      }, 1500);
    } else {
      setResetError('كلمة المرور غير صحيحة');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-zinc-950 flex flex-col justify-between items-center p-4 sm:p-8 overflow-y-auto select-none dir-rtl">
      {/* Background Animated Gradient Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-orange-950/20 via-zinc-950 to-zinc-950 pointer-events-none"></div>

      {/* Glow Effect */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-orange-600/10 blur-[120px] rounded-full pointer-events-none"></div>

      {/* Top Header: Real-time Date & Time Bar */}
      <div className="w-full max-w-4xl flex flex-col sm:flex-row items-center justify-between gap-4 z-10 border-b border-zinc-800/80 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400 shadow-md">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-black text-white">{settings.companyName}</h1>
            <p className="text-xs text-orange-400 font-bold">{settings.companySubTitle}</p>
          </div>
        </div>

        {/* Real-time Clock & Calendar */}
        <div className="flex items-center gap-3 bg-zinc-900/90 border border-zinc-800 px-4 py-2 rounded-2xl shadow-xl">
          <div className="flex items-center gap-2 text-orange-400 font-mono font-black text-sm dir-ltr">
            <Clock className="w-4 h-4 text-orange-500 animate-pulse" />
            <span>{formattedTime}</span>
          </div>
          <span className="text-zinc-700">|</span>
          <div className="flex items-center gap-2 text-zinc-300 font-bold text-xs">
            <Calendar className="w-4 h-4 text-amber-400" />
            <span>{formattedDate}</span>
          </div>
        </div>
      </div>

      {/* Main Center Login Card */}
      <div className="my-auto w-full max-w-md z-10 space-y-5 pt-4 pb-4">
        {/* Header Logo & Title - Pure logo without background container */}
        <div className="flex flex-col items-center text-center space-y-3">
          <button
            type="button"
            onClick={handleLogoClick}
            className="relative group cursor-pointer focus:outline-none transition-transform hover:scale-105 active:scale-95"
            title="انقر على الشعار لإدخال كلمة المرور"
          >
            {/* Pure, standalone logo with crisp drop shadow and zero background box */}
            <div className="p-2 flex items-center justify-center drop-shadow-[0_10px_25px_rgba(234,88,12,0.35)]">
              <MacLogo size="lg" showText={false} />
            </div>
          </button>

          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide">
              نظام الحضور والرواتب والمصاريف
            </h2>
            <p className="text-xs text-orange-400 font-extrabold tracking-wide">
              {settings.companyName}
            </p>
          </div>
        </div>

        {/* Modern Form with Username and Password inputs */}
        <motion.div
          animate={{
            scale: isShaking ? 0.98 : 1,
          }}
          transition={{ duration: 0.2 }}
          className={`relative bg-zinc-900/95 backdrop-blur-xl border-2 transition-all duration-300 rounded-3xl p-6 shadow-2xl ${
            isShaking ? 'border-rose-500 animate-bounce' : 'border-orange-500/60 shadow-orange-500/10'
          }`}
        >
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-orange-500/20 border border-orange-500/40 text-orange-400 flex items-center justify-center font-bold">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-black text-white block">تسجيل الدخول</span>
                <span className="text-[10px] text-zinc-400 font-bold">أدخل اسم المستخدم وكلمة المرور المخصصة لك</span>
              </div>
            </div>

            <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
              مستخدمين محددين
            </span>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {/* 1. Username Field with Integrated Dropdown Inside the Frame */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-orange-400" />
                <span>اسم المستخدم:</span>
              </label>

              <div className="relative flex items-center bg-zinc-950 border-2 border-zinc-800 rounded-2xl focus-within:border-orange-500 transition-all overflow-hidden p-1">
                <input
                  ref={usernameRef}
                  type="text"
                  value={usernameInput}
                  onChange={(e) => {
                    setUsernameInput(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder="أدخل اسم المستخدم أو اختر من القائمة..."
                  className="w-full bg-transparent text-amber-300 px-3 py-1.5 text-sm font-bold outline-none placeholder:text-zinc-600"
                />

                {users.filter((u) => u.active).length > 0 && (
                  <div className="shrink-0 pl-1 border-r border-zinc-800">
                    <select
                      value={
                        users.find(
                          (u) =>
                            u.username.toLowerCase() === usernameInput.trim().toLowerCase() ||
                            u.name.toLowerCase() === usernameInput.trim().toLowerCase()
                        )?.username || ''
                      }
                      onChange={(e) => {
                        if (e.target.value) {
                          setUsernameInput(e.target.value);
                          setErrorMessage('');
                          if (passwordRef.current) {
                            passwordRef.current.focus();
                          }
                        }
                      }}
                      className="bg-zinc-900 text-amber-300 text-xs font-bold border border-zinc-700/80 rounded-xl px-2.5 py-1.5 outline-none cursor-pointer hover:bg-zinc-800 hover:border-amber-500/50 transition-all"
                    >
                      <option value="">اختر مستخدم ▾</option>
                      {users
                        .filter((u) => u.active)
                        .map((u) => (
                          <option key={u.id} value={u.username} className="bg-zinc-900 text-white">
                            {u.name} ({u.roleTitle || u.username})
                          </option>
                        ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Selected User Highlight Badge */}
            {(() => {
              const matchedUser = users.find(
                (u) =>
                  u.active &&
                  (u.username.toLowerCase() === usernameInput.trim().toLowerCase() ||
                    u.name.toLowerCase() === usernameInput.trim().toLowerCase())
              );
              if (!matchedUser) return null;

              return (
                <div className="flex items-center gap-2.5 bg-amber-500/10 border border-amber-500/30 p-2.5 rounded-2xl text-xs">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center justify-center font-bold shrink-0">
                    {matchedUser.isOwner || matchedUser.role === 'owner'
                      ? '👑'
                      : matchedUser.isAssistantOwner || matchedUser.role === 'assistant_owner'
                      ? '🛡️'
                      : '💼'}
                  </div>
                  <div className="text-right flex-1 min-w-0">
                    <div className="font-black text-amber-300 truncate">
                      {matchedUser.name}
                    </div>
                    <div className="text-[10px] text-zinc-400 font-bold truncate">
                      {matchedUser.roleTitle} (اسم المستخدم: <span className="text-amber-400 font-mono">{matchedUser.username}</span>)
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* 2. Password Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                <span>كلمة المرور:</span>
              </label>
              <div className="relative">
                <input
                  ref={passwordRef}
                  type={showPassword ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  placeholder=""
                  className="w-full bg-zinc-950 border-2 border-zinc-800 focus:border-orange-500 text-white pl-10 pr-4 py-2.5 rounded-2xl text-sm font-bold font-mono outline-none transition-all placeholder:text-zinc-600"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  title={showPassword ? 'إخفاء' : 'إظهار'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/30 text-rose-400 px-3 py-2 rounded-xl text-xs font-bold"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </motion.div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-orange-600 via-amber-600 to-orange-600 hover:from-orange-500 hover:to-amber-500 text-white font-black text-sm rounded-2xl shadow-lg shadow-orange-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer group active:scale-[0.99]"
            >
              <span>دخول النظام والمهام المخصصة</span>
              <ArrowRight className="w-4 h-4 rotate-180 group-hover:-translate-x-1 transition-transform" />
            </button>
          </form>
        </motion.div>

        {/* Last Logins History Box */}
        <div className="bg-zinc-900/80 border border-zinc-800/80 p-3.5 rounded-2xl space-y-2 text-xs">
          <div className="flex items-center justify-between text-zinc-400 font-bold border-b border-zinc-800/60 pb-2">
            <span className="flex items-center gap-1.5 text-amber-400">
              <History className="w-4 h-4 text-orange-400" />
              <span>سجل آخر عمليات دخول المستخدمين:</span>
            </span>

            <button
              type="button"
              onClick={() => {
                setShowResetModal(true);
                setResetError('');
                setResetSuccess('');
                setResetPasswordInput('');
              }}
              className="text-[11px] text-zinc-400 hover:text-amber-400 bg-zinc-950 border border-zinc-800 hover:border-amber-500/50 px-2.5 py-1 rounded-xl transition-all flex items-center gap-1 cursor-pointer"
              title="إعادة ضبط وتصفير سجل عمليات الدخول"
            >
              <RotateCcw className="w-3 h-3 text-orange-400" />
              <span>إعادة ترسيت</span>
            </button>
          </div>

          <div className="space-y-1.5 max-h-40 overflow-y-auto pt-0.5">
            {loginHistory.length > 0 ? (
              loginHistory.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="flex items-center justify-between bg-zinc-950/60 p-2 rounded-xl border border-zinc-800/60 text-[11px]"
                >
                  <div className="flex items-center gap-2 text-white font-bold">
                    <span className="w-4 h-4 rounded-full bg-orange-500/20 border border-orange-500/40 text-orange-400 text-[10px] flex items-center justify-center font-mono">
                      {idx + 1}
                    </span>
                    <User className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate max-w-[140px]">{item.userName}</span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-zinc-400 dir-ltr">
                    {item.timestamp}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-zinc-500 font-bold italic text-center py-2">
                لا يوجد سجل دخول سابق
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal for Resetting Logins */}
      <AnimatePresence>
        {showResetModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-900 border-2 border-orange-500/50 rounded-3xl p-6 w-full max-w-sm space-y-4 shadow-2xl text-right"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div className="flex items-center gap-2 text-amber-400 font-black text-sm">
                  <RotateCcw className="w-4 h-4 text-orange-400" />
                  <span>تأكيد ترسيت سجل الدخول</span>
                </div>
                <button
                  onClick={() => setShowResetModal(false)}
                  className="text-zinc-500 hover:text-white p-1 rounded-lg bg-zinc-950 border border-zinc-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-zinc-300 font-bold leading-relaxed">
                لإلغاء وتصفير سجل عمليات الدخول، يرجى إدخال كلمة مرور الترسيت الخاصة (12345):
              </p>

              <form onSubmit={handleResetLastLogin} className="space-y-3">
                <input
                  type="password"
                  value={resetPasswordInput}
                  onChange={(e) => {
                    setResetPasswordInput(e.target.value);
                    if (resetError) setResetError('');
                  }}
                  placeholder="أدخل رمز الترسيت..."
                  autoFocus
                  className="w-full bg-zinc-950 border-2 border-zinc-800 focus:border-amber-500 text-white px-4 py-2.5 rounded-xl text-center text-sm font-bold font-mono tracking-widest outline-none"
                />

                {resetError && (
                  <div className="text-[11px] text-rose-400 font-bold bg-rose-500/10 p-2 rounded-xl border border-rose-500/20 text-center">
                    {resetError}
                  </div>
                )}

                {resetSuccess && (
                  <div className="text-[11px] text-emerald-400 font-bold bg-emerald-500/10 p-2 rounded-xl border border-emerald-500/20 text-center flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{resetSuccess}</span>
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 text-white font-black text-xs rounded-xl shadow-md hover:from-orange-500 hover:to-amber-500 cursor-pointer"
                  >
                    تأكيد الترسيت
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowResetModal(false)}
                    className="px-4 py-2.5 bg-zinc-800 text-zinc-300 font-bold text-xs rounded-xl hover:bg-zinc-700 cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Bottom Footer: Official Copyright Rights - Eng. Hussein Alaa */}
      <div className="w-full max-w-4xl text-center z-10 border-t border-zinc-800/80 pt-4 space-y-2">
        <div className="inline-flex flex-wrap items-center justify-center gap-2 bg-zinc-900/80 border border-zinc-800 px-4 py-2 rounded-2xl text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          <span className="font-black text-amber-400 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-orange-400 inline" />
            جميع الحقوق محفوظة ومسجلة حصريا عند المهندس حسين علاء
          </span>
          <span className="text-zinc-600 hidden sm:inline">|</span>
          <span className="text-zinc-400 font-bold">
            شركة منارة العاصمة للمقاولات العامة المحدودة © 2026
          </span>
        </div>
      </div>
    </div>
  );
};
