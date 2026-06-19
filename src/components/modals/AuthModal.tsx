'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Phone,
  Lock,
  User,
  Eye,
  EyeOff,
  Check,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';
import { useStore } from '@/store';

type AuthMode = 'login' | 'register';

export default function AuthModal() {
  const { showAuthModal, closeAuthModal, login, register, theme, showToast } = useStore();
  const [mode, setMode] = useState<AuthMode>('login');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  // States
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [countryCode, setCountryCode] = useState('+964');
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);

  const countries = [
    { code: '+964', name: 'Iraq', flag: '🇮🇶' },
    { code: '+971', name: 'UAE', flag: '🇦🇪' },
    { code: '+962', name: 'Jordan', flag: '🇯🇴' },
    { code: '+961', name: 'Lebanon', flag: '🇱🇧' },
    { code: '+1', name: 'USA', flag: '🇺🇸' },
  ];

  // Password strength calculation
  const [pwStrength, setPwStrength] = useState<{
    score: number;
    label: string;
    color: string;
  }>({ score: 0, label: 'Weak', color: 'bg-rose-500 shadow-rose-500/20' });

  useEffect(() => {
    if (!password) {
      setPwStrength({ score: 0, label: 'Weak', color: 'bg-rose-500 shadow-rose-500/20' });
      return;
    }

    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    let label = 'Weak';
    let color = 'bg-rose-500 shadow-rose-500/20';

    if (score === 2) {
      label = 'Fair';
      color = 'bg-orange-500 shadow-orange-500/20';
    } else if (score === 3) {
      label = 'Strong';
      color = 'bg-amber-500 shadow-amber-500/20';
    } else if (score === 4) {
      label = 'Unbreakable';
      color = 'bg-emerald-500 shadow-emerald-500/20';
    }

    setPwStrength({ score, label, color });
  }, [password]);

  // Form submit backend integration
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Validations
    if (mode === 'login') {
      if (!phone.trim()) {
        setErrorMsg('Please enter your phone number.');
        return;
      }
      if (!password) {
        setErrorMsg('Please enter your password.');
        return;
      }
    } else {
      if (!username.trim()) {
        setErrorMsg('Please choose a username.');
        return;
      }
      if (!phone.trim()) {
        setErrorMsg('Please enter your phone number.');
        return;
      }
      if (!password) {
        setErrorMsg('Please set a password.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
      if (!acceptTerms) {
        setErrorMsg('You must accept the Terms & Conditions.');
        return;
      }
    }

    setIsLoading(true);
    let success = false;
    try {
      if (mode === 'login') {
        success = await login(phone, password, countryCode);
      } else {
        success = await register(username, phone, password, countryCode);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed');
    }
    setIsLoading(false);

    if (success) {
      closeAuthModal();
    } else if (!errorMsg) {
      setErrorMsg(mode === 'login' ? 'Invalid credentials or login failed.' : 'Registration failed.');
    }
  };

  const switchMode = (newMode: AuthMode) => {
    setErrorMsg('');
    setMode(newMode);
  };

  return (
    <AnimatePresence>
      {showAuthModal && (
        <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4">

          {/* Backdrop Blur Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAuthModal}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
          />

          {/* Modal content */}
          <motion.div
            initial={{ y: '100%', scale: 0.95 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: '100%', scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            style={{
              backdropFilter: 'url(#heavy-refraction) blur(20px)',
              WebkitBackdropFilter: 'url(#heavy-refraction) blur(20px)',
            }}
            className={`relative w-full sm:max-w-lg rounded-t-[32px] sm:rounded-[32px] p-6 space-y-5 max-h-[90vh] overflow-y-auto border transition-all duration-300 shadow-2xl ${theme === 'light'
                ? 'bg-white/90 border-slate-200 shadow-slate-200/40 text-slate-800'
                : 'bg-[#0a0b12]/80 border-white/[0.12] shadow-black/80 text-white'
              }`}
          >
            {/* Top iOS drag line indicator on mobile */}
            <div className={`w-10 h-1 rounded-full mx-auto sm:hidden ${theme === 'light' ? 'bg-slate-300' : 'bg-white/20'
              }`} />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-500" />
                <h2 className="text-xl font-bold tracking-tight">
                  {mode === 'login' ? 'Welcome Back' : 'Create Account'}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeAuthModal}
                className={`p-2 rounded-full transition-colors ${theme === 'light' ? 'hover:bg-slate-100' : 'hover:bg-white/[0.08]'
                  }`}
              >
                <X className="w-5 h-5 opacity-60" />
              </button>
            </div>

            {/* Inline Error messages inside glass */}
            <AnimatePresence>
              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`p-3 rounded-2xl border flex items-center gap-2.5 text-xs font-semibold ${theme === 'light'
                      ? 'bg-rose-50 border-rose-250 text-rose-700'
                      : 'bg-rose-950/20 border-rose-900/40 text-rose-450'
                    }`}
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Username (Register Only) */}
              <AnimatePresence>
                {mode === 'register' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-1.5 overflow-hidden"
                  >
                    <label className="text-xs font-semibold px-1 opacity-60">Username</label>
                    <div className={`flex items-center px-4 rounded-full border transition-all duration-300 ${theme === 'light'
                        ? 'bg-slate-100/60 border-slate-200 focus-within:border-indigo-500 focus-within:bg-white'
                        : 'bg-white/[0.04] border-white/[0.08] focus-within:border-white/[0.25] focus-within:bg-white/[0.08]'
                      }`}>
                      <User className="w-4 h-4 opacity-40 mr-3" />
                      <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Choose a username"
                        className="flex-1 bg-transparent py-3 text-sm placeholder:text-slate-450/40 outline-none"
                        style={{ color: theme === 'light' ? '#0f172a' : '#ffffff' }}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Phone number */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold px-1 opacity-60">Phone Number</label>

                <div className="flex gap-2">
                  {/* Selector */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                      className={`flex items-center gap-1 px-3 py-3 rounded-full border transition-all ${theme === 'light'
                          ? 'bg-slate-100/60 border-slate-200 text-slate-800'
                          : 'bg-white/[0.04] border-white/[0.08] text-white hover:bg-white/[0.08]'
                        }`}
                    >
                      <span className="text-sm">{countries.find(c => c.code === countryCode)?.flag}</span>
                      <span className="text-xs font-bold">{countryCode}</span>
                      <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                    </button>

                    <AnimatePresence>
                      {showCountryDropdown && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className={`absolute left-0 mt-2 w-32 border rounded-2xl shadow-xl overflow-hidden z-20 ${theme === 'light'
                              ? 'bg-white border-slate-200'
                              : 'bg-[#0f101a] border-white/[0.1]'
                            }`}
                        >
                          {countries.map((c) => (
                            <button
                              key={c.code}
                              type="button"
                              onClick={() => {
                                setCountryCode(c.code);
                                setShowCountryDropdown(false);
                              }}
                              className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-left hover:bg-indigo-650 hover:text-white transition-colors ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'
                                }`}
                            >
                              <span>{c.flag}</span>
                              <span>{c.code}</span>
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className={`flex-1 flex items-center px-4 rounded-full border transition-all duration-300 ${theme === 'light'
                      ? 'bg-slate-100/60 border-slate-200 focus-within:border-indigo-500 focus-within:bg-white'
                      : 'bg-white/[0.04] border-white/[0.08] focus-within:border-white/[0.25] focus-within:bg-white/[0.08]'
                    }`}>
                    <Phone className="w-4 h-4 opacity-40 mr-3" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="770 000 0000"
                      className="flex-1 bg-transparent py-3 text-sm placeholder:text-slate-450/40 outline-none"
                      style={{ color: theme === 'light' ? '#0f172a' : '#ffffff' }}
                    />
                  </div>
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center px-1">
                  <label className="text-xs font-semibold opacity-60">Password</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => showToast('Reset instructions sent to your phone.', 'info')}
                      className="text-[10px] font-semibold text-indigo-500 hover:underline"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>

                <div className={`flex items-center px-4 rounded-full border transition-all duration-300 ${theme === 'light'
                    ? 'bg-slate-100/60 border-slate-200 focus-within:border-indigo-500 focus-within:bg-white'
                    : 'bg-white/[0.04] border-white/[0.08] focus-within:border-white/[0.25] focus-within:bg-white/[0.08]'
                  }`}>
                  <Lock className="w-4 h-4 opacity-40 mr-3" />
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="flex-1 bg-transparent py-3 text-sm placeholder:text-slate-450/40 outline-none"
                    style={{ color: theme === 'light' ? '#0f172a' : '#ffffff' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="p-1 opacity-60 hover:opacity-100 transition-opacity"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password (Register Only) */}
              <AnimatePresence>
                {mode === 'register' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-1.5 overflow-hidden"
                  >
                    <label className="text-xs font-semibold px-1 opacity-60">Confirm Password</label>
                    <div className={`flex items-center px-4 rounded-full border transition-all duration-300 ${theme === 'light'
                        ? 'bg-slate-100/60 border-slate-200 focus-within:border-indigo-500 focus-within:bg-white'
                        : 'bg-white/[0.04] border-white/[0.08] focus-within:border-white/[0.25] focus-within:bg-white/[0.08]'
                      }`}>
                      <Lock className="w-4 h-4 opacity-40 mr-3" />
                      <input
                        type={showConfirmPw ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm password"
                        className="flex-1 bg-transparent py-3 text-sm placeholder:text-slate-450/40 outline-none"
                        style={{ color: theme === 'light' ? '#0f172a' : '#ffffff' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPw(!showConfirmPw)}
                        className="p-1 opacity-60 hover:opacity-100 transition-opacity"
                      >
                        {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Strength Meter (Register Only) */}
              <AnimatePresence>
                {mode === 'register' && password && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-2 overflow-hidden px-1 pt-1"
                  >
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="opacity-40">Password Strength</span>
                      <span className={`font-bold transition-all ${pwStrength.score <= 1 ? 'text-rose-500' :
                          pwStrength.score === 2 ? 'text-orange-500' :
                            pwStrength.score === 3 ? 'text-amber-500' : 'text-emerald-500'
                        }`}>{pwStrength.label}</span>
                    </div>

                    <div className="grid grid-cols-4 gap-1.5 h-1">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`h-full rounded-full transition-all duration-300 ${pwStrength.score >= step
                              ? pwStrength.color
                              : (theme === 'light' ? 'bg-slate-200' : 'bg-white/[0.08]')
                            }`}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Checkboxes */}
              <div className="pt-1 flex items-center justify-between">
                {mode === 'login' ? (
                  <label className="flex items-center gap-2.5 cursor-pointer group">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="sr-only"
                      />
                      <div className={`w-[22px] h-[22px] rounded-lg border flex items-center justify-center transition-all ${rememberMe
                          ? 'bg-indigo-650 border-indigo-650'
                          : (theme === 'light' ? 'bg-slate-100 border-slate-250' : 'bg-white/[0.04] border-white/[0.08] hover:bg-white/[0.08]')
                        }`}>
                        <Check className={`w-3.5 h-3.5 text-white transition-opacity ${rememberMe ? 'opacity-100' : 'opacity-0'
                          }`} />
                      </div>
                    </div>
                    <span className="text-xs font-semibold opacity-70">Remember this device</span>
                  </label>
                ) : (
                  <label className="flex items-center gap-2.5 cursor-pointer group">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={acceptTerms}
                        onChange={(e) => setAcceptTerms(e.target.checked)}
                        className="sr-only"
                      />
                      <div className={`w-[22px] h-[22px] rounded-lg border flex items-center justify-center transition-all ${acceptTerms
                          ? 'bg-indigo-650 border-indigo-650'
                          : (theme === 'light' ? 'bg-slate-100 border-slate-250' : 'bg-white/[0.04] border-white/[0.08] hover:bg-white/[0.08]')
                        }`}>
                        <Check className={`w-3.5 h-3.5 text-white transition-opacity ${acceptTerms ? 'opacity-100' : 'opacity-0'
                          }`} />
                      </div>
                    </div>
                    <span className="text-xs font-semibold opacity-70 leading-tight">
                      I accept the <span className="text-indigo-500 hover:underline">Terms & Conditions</span>
                    </span>
                  </label>
                )}
              </div>

              {/* Submit Securely Button */}
              <motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                disabled={isLoading}
                className="w-full relative mt-4 py-4 rounded-full bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold text-sm tracking-wide shadow-lg shadow-indigo-500/20 hover:brightness-110 active:brightness-95 transition-all overflow-hidden flex items-center justify-center gap-2 group cursor-pointer"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />

                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Verifying credentials...</span>
                  </div>
                ) : (
                  <>
                    <span>{mode === 'login' ? 'Sign In Securely' : 'Complete Registration'}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </>
                )}
              </motion.button>
            </form>

            {/* Mode switch */}
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className={`w-full h-px ${theme === 'light' ? 'bg-slate-200' : 'bg-white/[0.08]'}`} />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest">
                <span className={`px-3 ${theme === 'light' ? 'bg-white/95 text-slate-400' : 'bg-[#151624] text-white/30'
                  }`}>Or Switch Mode</span>
              </div>
            </div>

            <div className="text-center">
              {mode === 'login' ? (
                <p className="text-xs opacity-60">
                  New to the platform?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                    className="font-bold text-indigo-500 hover:text-indigo-650 transition-colors ml-0.5"
                  >
                    Create an account
                  </button>
                </p>
              ) : (
                <p className="text-xs opacity-60">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-bold text-indigo-500 hover:text-indigo-650 transition-colors ml-0.5"
                  >
                    Sign in
                  </button>
                </p>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
