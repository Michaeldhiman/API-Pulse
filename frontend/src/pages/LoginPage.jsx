import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore.js';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  Zap,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

/* ─── Reusable High-End Input Component ─── */
function FormInput({
  id,
  label,
  type,
  value,
  onChange,
  placeholder,
  icon: Icon,
  required,
  autoComplete,
  rightSlot,
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-xs font-medium text-slate-300"
      >
        {label}
      </label>
      <div className="relative group">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500 group-focus-within:text-sky-400 transition-colors">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          className="w-full rounded-xl border border-slate-800 bg-slate-950/80 pl-10 pr-10 py-2.5 text-xs text-white placeholder-slate-600 transition-all duration-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none font-mono hover:border-slate-700"
        />
        {rightSlot && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            {rightSlot}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Rich SaaS Telemetry Showcase Panel (Left Side) ─── */
function AuthSidePanel() {
  const shouldReduceMotion = useReducedMotion();

  const endpoints = [
    { name: '/api/v1/auth/session', status: '200 OK', ms: 42, color: 'text-emerald-400', dot: 'bg-emerald-400' },
    { name: '/api/v1/payments/stripe', status: '200 OK', ms: 118, color: 'text-emerald-400', dot: 'bg-emerald-400' },
    { name: '/api/v1/users/telemetry', status: '200 OK', ms: 64, color: 'text-emerald-400', dot: 'bg-emerald-400' },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Live Monitoring Terminal Card */}
      <div className="relative rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl p-5 shadow-2xl overflow-hidden group">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 h-32 w-32 rounded-full bg-sky-500/10 blur-2xl pointer-events-none" />

        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-3.5">
          <div className="flex items-center gap-2">
            <div className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
            <span className="font-mono text-xs font-semibold text-white tracking-wide">Live Infrastructure Telemetry</span>
          </div>
          <span className="rounded bg-slate-800/80 px-2 py-0.5 font-mono text-[10px] text-emerald-400 font-bold border border-slate-700/60">
            99.99% UPTIME
          </span>
        </div>

        <div className="space-y-2.5 font-mono text-xs">
          {endpoints.map((ep) => (
            <div key={ep.name} className="flex items-center justify-between rounded-lg bg-slate-950/60 border border-slate-800/50 px-3 py-2">
              <div className="flex items-center gap-2.5 truncate max-w-[240px]">
                <span className={`h-1.5 w-1.5 rounded-full ${ep.dot}`} />
                <span className="text-slate-300 text-[11px] truncate">{ep.name}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[10px] text-emerald-400 font-bold">{ep.status}</span>
                <span className="text-[10px] text-slate-400">{ep.ms}ms</span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400 font-mono">
          <span className="flex items-center gap-1.5 text-sky-400">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Avg: 74ms</span>
          </span>
          <span>Checked 10s ago</span>
        </div>
      </div>

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 text-sky-400 mb-1">
            <Zap className="h-4 w-4" />
            <span className="font-semibold text-xs text-white">Sub-Second Pings</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-snug">Global edge health checks down to 10-second intervals.</p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 text-emerald-400 mb-1">
            <ShieldCheck className="h-4 w-4" />
            <span className="font-semibold text-xs text-white">Instant Recovery</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-snug">Automated streak-based alerts & zero false positives.</p>
        </div>
      </div>

      {/* Developer Quote / Trust */}
      <div className="flex items-center gap-3 pt-2">
        <div className="flex -space-x-2 overflow-hidden">
          <div className="inline-block h-7 w-7 rounded-full ring-2 ring-slate-900 bg-gradient-to-tr from-sky-500 to-indigo-500 text-[10px] font-bold text-white flex items-center justify-center">JD</div>
          <div className="inline-block h-7 w-7 rounded-full ring-2 ring-slate-900 bg-gradient-to-tr from-emerald-500 to-teal-500 text-[10px] font-bold text-white flex items-center justify-center">AM</div>
          <div className="inline-block h-7 w-7 rounded-full ring-2 ring-slate-900 bg-gradient-to-tr from-purple-500 to-pink-500 text-[10px] font-bold text-white flex items-center justify-center">SK</div>
        </div>
        <p className="text-xs text-slate-400 leading-snug">
          Trusted by developers for mission-critical API observability.
        </p>
      </div>
    </div>
  );
}

/* ─── Login Page ─── */
export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, error } = useAuthStore();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch {
      // Error handled in store
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#070b12] text-slate-100 flex antialiased selection:bg-sky-500/20 selection:text-sky-200 relative overflow-hidden"
      style={{
        backgroundImage: `radial-gradient(circle at 1px 1px, rgba(148,163,184,0.05) 1px, transparent 0)`,
        backgroundSize: '32px 32px',
      }}
    >
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-sky-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Left Showcase Panel (Desktop) */}
      <motion.aside
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="hidden lg:flex lg:w-[480px] xl:w-[540px] shrink-0 flex-col justify-between border-r border-slate-800/80 bg-[#080d16]/90 backdrop-blur-2xl px-10 py-10 z-10"
      >
        {/* Brand */}
        <Link to="/" className="inline-flex items-center gap-2.5 w-fit group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-cyan-400 p-0.5 shadow-lg shadow-sky-500/20">
            <div className="h-full w-full bg-[#090e17] rounded-[10px] flex items-center justify-center">
              <Activity className="h-4.5 w-4.5 text-sky-400 group-hover:scale-110 transition-transform" />
            </div>
          </div>
          <span className="text-base font-bold tracking-tight text-white">
            API <span className="text-sky-400">Pulse</span>
          </span>
        </Link>

        {/* Center Content */}
        <div className="space-y-5 my-auto py-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/20 bg-sky-500/10 px-3 py-0.5 text-[11px] font-mono font-bold text-sky-400">
              <Sparkles className="h-3 w-3" />
              DEVELOPER OBSERVABILITY
            </span>
            <h2 className="text-2xl xl:text-3xl font-extrabold text-white tracking-tight leading-snug">
              Keep your APIs healthy & resilient.
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed max-w-md">
              Real-time uptime tracking, P95/P99 latency percentiles, and instant downtime alerts delivered to your team.
            </p>
          </div>

          <AuthSidePanel />
        </div>

        {/* Footer info */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
          <span>© {new Date().getFullYear()} API Pulse</span>
          <Link to="/" className="hover:text-slate-300 transition-colors flex items-center gap-1">
            <ArrowLeft className="h-3 w-3" />
            Back to Home
          </Link>
        </div>
      </motion.aside>

      {/* Right Form Panel */}
      <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-8 z-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[420px]"
        >
          {/* Mobile Brand Link */}
          <div className="flex justify-center mb-6 lg:hidden">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400">
                <Activity className="h-4 w-4" />
              </div>
              <span className="text-base font-bold text-white">
                API <span className="text-sky-400">Pulse</span>
              </span>
            </Link>
          </div>

          {/* Glassmorphic Auth Container Card */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0d1320]/90 backdrop-blur-2xl p-7 sm:p-9 shadow-2xl shadow-black/80 ring-1 ring-white/5 space-y-6">
            {/* Header */}
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Welcome back
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Don't have an account?{' '}
                <Link
                  to="/register"
                  className="text-sky-400 hover:text-sky-300 font-semibold transition-colors focus:outline-none"
                >
                  Create one free →
                </Link>
              </p>
            </div>

            {/* Error Banner */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-300"
                role="alert"
              >
                <AlertCircle className="h-4 w-4 text-rose-400 mt-0.5 shrink-0" />
                <p className="leading-snug">{error}</p>
              </motion.div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <FormInput
                id="email"
                label="Work Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                icon={Mail}
                required
                autoComplete="email"
              />

              <FormInput
                id="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                icon={Lock}
                required
                autoComplete="current-password"
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-slate-500 hover:text-slate-200 transition-colors p-1"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
              />

              <button
                type="submit"
                disabled={isSubmitting || !email || !password}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-sky-400 to-cyan-400 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-sky-500/25 hover:opacity-95 active:scale-[0.99] transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none"
              >
                {isSubmitting ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <span>Signing in…</span>
                  </>
                ) : (
                  <>
                    <span>Sign in to Dashboard</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="pt-3 border-t border-slate-800/80 text-center text-[11px] text-slate-500 font-mono">
              Protected with Dual-Token 256-bit Encryption
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
