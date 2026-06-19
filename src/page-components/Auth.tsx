'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Phone,
    Lock,
    User,
    Eye,
    EyeOff,
    Check,
    AlertCircle,
    ArrowRight,
    ShieldCheck,
    ChevronDown,
    ChevronLeft
} from 'lucide-react';
import { useStore } from '@/store';
import { useRouter } from 'next/navigation';

type AuthMode = 'login' | 'register';

export default function Auth() {
    const { login, register, theme, showToast } = useStore();
    const router = useRouter();

    const [mode, setMode] = useState<AuthMode>('login');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [username, setUsername] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [showConfirmPw, setShowConfirmPw] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [acceptTerms, setAcceptTerms] = useState(false);

    // Custom states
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

    // Password Strength Calculation (UI-only)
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

    // Form validations & handling
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg('');

        // Field Validations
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
            router.back();
        } else if (!errorMsg) {
            setErrorMsg(mode === 'login' ? 'Invalid credentials or login failed.' : 'Registration failed.');
        }
    };

    const switchMode = (newMode: AuthMode) => {
        setErrorMsg('');
        setMode(newMode);
    };

    return (
        <div className={`min-h-screen w-full flex items-center justify-center p-4 md:p-8 relative overflow-hidden transition-colors duration-300 ${theme === 'light' ? 'bg-slate-50' : 'bg-[#07080e]'
            }`}>

            {/* iOS 26 — Ambient breathing orbs */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
                {/* Top-left primary orb */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{
                        opacity: [0.18, 0.28, 0.18],
                        scale: [1, 1.08, 1],
                        x: [0, 18, -8, 0],
                        y: [0, -22, 14, 0],
                    }}
                    transition={{
                        opacity: { duration: 8, repeat: Infinity, ease: 'easeInOut' },
                        scale: { duration: 10, repeat: Infinity, ease: 'easeInOut' },
                        x: { duration: 14, repeat: Infinity, ease: 'easeInOut' },
                        y: { duration: 14, repeat: Infinity, ease: 'easeInOut' },
                        default: { delay: 0.4 }
                    }}
                    className="absolute -top-[15%] -left-[8%] w-[55vw] h-[55vw] rounded-full bg-gradient-to-tr from-indigo-500/30 to-violet-500/15 blur-[120px]"
                />
                {/* Bottom-right secondary orb */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{
                        opacity: [0.14, 0.22, 0.14],
                        scale: [1, 1.06, 1],
                        x: [0, -14, 10, 0],
                        y: [0, 18, -10, 0],
                    }}
                    transition={{
                        opacity: { duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 2 },
                        scale: { duration: 11, repeat: Infinity, ease: 'easeInOut', delay: 2 },
                        x: { duration: 16, repeat: Infinity, ease: 'easeInOut', delay: 2 },
                        y: { duration: 16, repeat: Infinity, ease: 'easeInOut', delay: 2 },
                        default: { delay: 0.6 }
                    }}
                    className="absolute -bottom-[12%] -right-[8%] w-[48vw] h-[48vw] rounded-full bg-gradient-to-bl from-blue-500/25 to-cyan-400/10 blur-[110px]"
                />
                {/* Centre accent orb */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{
                        opacity: [0.08, 0.14, 0.08],
                        x: [0, 10, -12, 0],
                        y: [0, 12, 8, 0],
                    }}
                    transition={{
                        opacity: { duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 1 },
                        x: { duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 1 },
                        y: { duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 1 },
                        default: { delay: 0.8 }
                    }}
                    className="absolute top-[35%] left-[25%] w-[22vw] h-[22vw] rounded-full bg-purple-400/20 blur-[80px]"
                />
            </div>

            {/* iOS 26 — Card entrance: smooth upward fade, no bounce */}
            <motion.div
                initial={{ opacity: 0, y: 28, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{
                    duration: 0.52,
                    ease: [0.25, 0.46, 0.45, 0.94], // iOS easeOut curve
                }}
                className="w-full max-w-md z-10 relative"
            >
                {/* Glass Glow Accent Shadow */}
                <div className="absolute -inset-1.5 bg-gradient-to-r from-indigo-500/20 to-blue-500/20 rounded-[36px] blur-2xl opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />

                {/* Main Card */}
                <div
                    style={{
                        backdropFilter: 'url(#heavy-refraction) blur(24px)',
                        WebkitBackdropFilter: 'url(#heavy-refraction) blur(24px)',
                    }}
                    className={`relative rounded-[32px] p-8 border transition-all duration-300 shadow-2xl ${theme === 'light'
                            ? 'bg-white/75 border-slate-200/80 shadow-slate-200/30'
                            : 'bg-[#0a0b12]/60 border-white/[0.12] shadow-black/80'
                        }`}
                >
                    {/* Top Subtle Edge Highlight */}
                    <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent" />

                    {/* Back Button */}
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className={`absolute top-6 left-6 flex items-center gap-1.5 text-xs font-semibold transition-all hover:scale-105 active:scale-95 ${
                            theme === 'light' ? 'text-slate-400 hover:text-slate-700' : 'text-white/30 hover:text-white/70'
                        }`}
                    >
                        <ChevronLeft className="w-4 h-4" />
                        Back
                    </button>

                    {/* Welcome / Header Section */}
                    <div className="text-center mb-8">
                        <div
                            className={`w-12 h-12 rounded-2xl mx-auto mb-4 flex items-center justify-center border shadow-inner ${theme === 'light'
                                    ? 'bg-slate-100 border-slate-200/60 text-slate-800'
                                    : 'bg-white/[0.06] border-white/[0.1] text-white'
                                }`}
                        >
                            <ShieldCheck className="w-6 h-6 text-indigo-500 animate-pulse" />
                        </div>

                        <h2 className={`text-2xl font-bold tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
                        </h2>
                        <p className={`text-xs mt-1.5 ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>
                            {mode === 'login'
                                ? 'Sign in to access your dashboard'
                                : 'Get started with your security credentials'}
                        </p>
                    </div>

                    {/* Form Content */}
                    <form onSubmit={handleSubmit} className="space-y-4">

                        {/* Inline Error State Box */}
                        <AnimatePresence mode="wait">
                            {errorMsg && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className={`p-3.5 rounded-2xl border flex items-center gap-2.5 text-xs font-semibold ${theme === 'light'
                                            ? 'bg-rose-50 border-rose-250 text-rose-700'
                                            : 'bg-rose-950/20 border-rose-900/40 text-rose-400'
                                        }`}
                                >
                                    <AlertCircle className="w-4 h-4 shrink-0" />
                                    <span>{errorMsg}</span>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Username Field (Register Only) */}
                        <AnimatePresence>
                            {mode === 'register' && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="space-y-1.5 overflow-hidden"
                                >
                                    <label className={`text-xs font-semibold px-1 ${theme === 'light' ? 'text-slate-500' : 'text-white/60'
                                        }`}>Username</label>
                                    <div className={`flex items-center px-4 rounded-full border transition-all duration-300 ${theme === 'light'
                                            ? 'bg-slate-100/60 border-slate-200 focus-within:border-indigo-500 focus-within:bg-white'
                                            : 'bg-white/[0.04] border-white/[0.08] focus-within:border-white/[0.25] focus-within:bg-white/[0.08]'
                                        }`}>
                                        <User className="w-4 h-4 opacity-40 mr-3" />
                                        <input
                                            type="text"
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            placeholder="Choose a handle"
                                            className="flex-1 bg-transparent py-3 text-sm text-white placeholder:text-white/20 outline-none"
                                            style={{ color: theme === 'light' ? '#0f172a' : '#ffffff' }}
                                        />
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Phone Number Field */}
                        <div className="space-y-1.5">
                            <label className={`text-xs font-semibold px-1 ${theme === 'light' ? 'text-slate-500' : 'text-white/60'
                                }`}>Phone Number</label>

                            <div className="flex gap-2">
                                {/* Country Selector Glass Capsule */}
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                                        className={`flex items-center gap-1 px-3.5 py-3 rounded-full border transition-all ${theme === 'light'
                                                ? 'bg-slate-100/60 border-slate-200 text-slate-800'
                                                : 'bg-white/[0.04] border-white/[0.08] text-white hover:bg-white/[0.08]'
                                            }`}
                                    >
                                        <span className="text-sm font-bold">{countries.find(c => c.code === countryCode)?.flag}</span>
                                        <span className="text-xs font-semibold">{countryCode}</span>
                                        <ChevronDown className="w-3.5 h-3.5 opacity-60 ml-0.5" />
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
                                                        className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-left hover:bg-indigo-600 hover:text-white transition-colors ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'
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

                                {/* Main Phone Input */}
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
                                        className="flex-1 bg-transparent py-3 text-sm placeholder:text-slate-400/40 outline-none"
                                        style={{ color: theme === 'light' ? '#0f172a' : '#ffffff' }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Password Field */}
                        <div className="space-y-1.5">
                            <div className="flex justify-between items-center px-1">
                                <label className={`text-xs font-semibold ${theme === 'light' ? 'text-slate-500' : 'text-white/60'
                                    }`}>Password</label>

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
                                    className="flex-1 bg-transparent py-3 text-sm placeholder:text-slate-400/40 outline-none"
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

                        {/* Confirm Password Field (Register Only) */}
                        <AnimatePresence>
                            {mode === 'register' && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="space-y-1.5 overflow-hidden"
                                >
                                    <label className={`text-xs font-semibold px-1 ${theme === 'light' ? 'text-slate-500' : 'text-white/60'
                                        }`}>Confirm Password</label>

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
                                            className="flex-1 bg-transparent py-3 text-sm placeholder:text-slate-400/40 outline-none"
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

                        {/* Password Strength Indicator (Register Only) */}
                        <AnimatePresence>
                            {mode === 'register' && password && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="space-y-2 overflow-hidden px-1 pt-1"
                                >
                                    <div className="flex justify-between items-center text-[10px]">
                                        <span className={theme === 'light' ? 'text-slate-500' : 'text-white/40'}>Password Strength</span>
                                        <span className={`font-bold transition-all ${pwStrength.score <= 1 ? 'text-rose-500' :
                                                pwStrength.score === 2 ? 'text-orange-500' :
                                                    pwStrength.score === 3 ? 'text-amber-500' : 'text-emerald-500'
                                            }`}>{pwStrength.label}</span>
                                    </div>

                                    {/* Glass strength segments */}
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

                        {/* Checkboxes (Remember Me / Accept Terms) */}
                        <div className="pt-2 flex items-center justify-between">
                            {mode === 'login' ? (
                                <label className="flex items-center gap-2.5 cursor-pointer group">
                                    <div className="relative">
                                        <input
                                            type="checkbox"
                                            checked={rememberMe}
                                            onChange={(e) => setRememberMe(e.target.checked)}
                                            className="sr-only"
                                        />
                                        {/* Glass capsule check button */}
                                        <div className={`w-[22px] h-[22px] rounded-lg border flex items-center justify-center transition-all ${rememberMe
                                                ? 'bg-indigo-650 border-indigo-650 shadow-md shadow-indigo-650/20'
                                                : (theme === 'light' ? 'bg-slate-100 border-slate-250' : 'bg-white/[0.04] border-white/[0.08] hover:bg-white/[0.08]')
                                            }`}>
                                            <Check className={`w-3.5 h-3.5 text-white transition-opacity ${rememberMe ? 'opacity-100' : 'opacity-0'
                                                }`} />
                                        </div>
                                    </div>
                                    <span className={`text-xs font-medium ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'
                                        }`}>Remember this device</span>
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
                                                ? 'bg-indigo-650 border-indigo-650 shadow-md shadow-indigo-650/20'
                                                : (theme === 'light' ? 'bg-slate-100 border-slate-250' : 'bg-white/[0.04] border-white/[0.08] hover:bg-white/[0.08]')
                                            }`}>
                                            <Check className={`w-3.5 h-3.5 text-white transition-opacity ${acceptTerms ? 'opacity-100' : 'opacity-0'
                                                }`} />
                                        </div>
                                    </div>
                                    <span className={`text-xs font-medium leading-tight ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'
                                        }`}>
                                        I agree to the <span className="text-indigo-500 hover:underline">Terms & Conditions</span>
                                    </span>
                                </label>
                            )}
                        </div>

                        {/* PRIMARY BUTTON WITH REFRACTIVE GLASS EFFECT */}
                        <motion.button
                            type="submit"
                            whileTap={{ scale: 0.98 }}
                            disabled={isLoading}
                            className="w-full relative mt-4 py-4 rounded-full bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-bold text-sm tracking-wide shadow-lg shadow-indigo-500/20 hover:brightness-110 active:brightness-95 transition-all overflow-hidden flex items-center justify-center gap-2 group cursor-pointer"
                        >
                            {/* Refractive Light Sheen effect */}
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

                    {/* Mode Switch Divider */}
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className={`w-full h-px ${theme === 'light' ? 'bg-slate-200' : 'bg-white/[0.08]'}`} />
                        </div>
                        <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest">
                            <span className={`px-3 ${theme === 'light' ? 'bg-white/90 text-slate-400' : 'bg-[#0f101b] text-white/30'
                                }`}>Or Switch Mode</span>
                        </div>
                    </div>

                    {/* Registration / Login Swap Link */}
                    <div className="text-center">
                        {mode === 'login' ? (
                            <p className={`text-xs ${theme === 'light' ? 'text-slate-500' : 'text-white/40'}`}>
                                New to the platform?{' '}
                                <button
                                    type="button"
                                    onClick={() => switchMode('register')}
                                    className="font-bold text-indigo-500 hover:text-indigo-600 transition-colors ml-0.5"
                                >
                                    Create an account
                                </button>
                            </p>
                        ) : (
                            <p className={`text-xs ${theme === 'light' ? 'text-slate-500' : 'text-white/40'}`}>
                                Already have an account?{' '}
                                <button
                                    type="button"
                                    onClick={() => switchMode('login')}
                                    className="font-bold text-indigo-500 hover:text-indigo-600 transition-colors ml-0.5"
                                >
                                    Sign in
                                </button>
                            </p>
                        )}
                    </div>
                </div>

                {/* Footer legalities */}
                <p className={`text-[10px] text-center mt-6 transition-colors ${theme === 'light' ? 'text-slate-400' : 'text-white/25'
                    }`}>
                    Protected by end-to-end iOS security principles.
                </p>
            </motion.div>
        </div>
    );
}
