import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore.js';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  Lock,
  Mail,
  User,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle2,
  Shield,
  Zap,
  Clock,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

/* ─── Password Strength Evaluator ─── */
function getPasswordStrength(password) {
  if (!password) return { score: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-rose-500', textColor: 'text-rose-400' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-500', textColor: 'text-amber-400' };
  if (score === 3) return { score: 3, label: 'Good', color: 'bg-sky-500', textColor: 'text-sky-400' };
  return { score: 4, label: 'Strong', color: 'bg-emerald-500', textColor: 'text-emerald-400' };
}

function PasswordStrengthBar({ password }) {
  const strength = getPasswordStrength(password);
  if (!password) return null;

  return (
    <div className="mt-2 space-y-1">
      <div className="flex gap-1.5">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${
              i <= strength.score ? strength.color : 'bg-slate-800'
            }`}
          />
        ))}
      </div>
      <div className="flex justify-between items-center text-[10px] font-mono">
        <span className="text-slate-500">Security rating:</span>
        <span className={`font-semibold ${strength.textColor}`}>{strength.label}</span>
      </div>
    </div>
  );
}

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
  minLength,
  rightSlot,
  children,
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
          minLength={minLength}
          className="w-full rounded-xl border border-slate-800 bg-slate-950/80 pl-10 pr-10 py-2.5 text-xs text-white placeholder-slate-600 transition-all duration-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none font-mono hover:border-slate-700"
        />
        {rightSlot && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            {rightSlot}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}

/* ─── Showcase Panel for Register Page ─── */
function RegisterSidePanel() {
  const shouldReduceMotion = useReducedMotion();

  const perks = [
    {
      icon: Zap,
      title: 'Zero SDK Overhead',
      body: 'Register any public or private HTTP REST/GraphQL endpoint in seconds.',
    },
    {
      icon: Shield,
      title: 'Automated Incident State Machine',
      body: 'Track downtime duration, failure streaks, and recovery alerts automatically.',
    },
    {
      icon: Clock,
      title: 'Percentile Observability',
      body: 'Analyze P95, P99, and average response times across 24H, 7D, and 30D.',
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Code configuration card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl p-4 shadow-2xl overflow-hidden font-mono text-xs">
        <div className="border-b border-slate-800/80 pb-2.5 mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-500/70" />
              <span className="h-2 w-2 rounded-full bg-amber-500/70" />
              <span className="h-2 w-2 rounded-full bg-emerald-500/70" />
            </div>
            <span className="text-[10px] text-slate-400 font-semibold">monitoring-config.json</span>
          </div>
          <span className="text-[10px] text-emerald-400 font-bold">ACTIVE</span>
        </div>

        <div className="space-y-1 text-[11px] leading-relaxed text-slate-300">
          <div><span className="text-slate-500">"endpoint"</span>: <span className="text-sky-300">"https://api.yourdomain.com/v1"</span>,</div>
          <div><span className="text-slate-500">"interval"</span>: <span className="text-amber-300">"10s"</span>, <span className="text-slate-600">// High precision</span></div>
          <div><span className="text-slate-500">"failure_threshold"</span>: <span className="text-cyan-300">3</span>,</div>
          <div><span className="text-slate-500">"alerts"</span>: <span className="text-emerald-300">["email", "smtp"]</span></div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-500">
          <span>Target: Production Microservice</span>
          <span className="text-emerald-400 flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
            200 OK (52ms)
          </span>
        </div>
      </div>

      {/* Perks list */}
      <div className="space-y-3.5">
        {perks.map(({ icon: Icon, title, body }) => (
          <div key={title} className="flex items-start gap-3 rounded-xl border border-slate-800/60 bg-slate-900/30 p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-500/20 bg-sky-500/10 text-sky-400 mt-0.5">
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">{title}</p>
              <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">{body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Register Page ─── */
export const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, error } = useAuthStore();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const canSubmit = name.trim() && email.trim() && password.length >= 6 && !isSubmitting;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setIsSubmitting(true);
    try {
      await register({ name, email, password });
      navigate('/dashboard');
    } catch {
      // Handled in store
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
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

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
              START FREE MONITORING
            </span>
            <h2 className="text-2xl xl:text-3xl font-extrabold text-white tracking-tight leading-snug">
              Monitor your infrastructure in under a minute.
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed max-w-md">
              Create your account to start tracking uptime, latency percentiles, and automated outage alerts.
            </p>
          </div>

          <RegisterSidePanel />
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
                Create your account
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                Already registered?{' '}
                <Link
                  to="/login"
                  className="text-sky-400 hover:text-sky-300 font-semibold transition-colors focus:outline-none"
                >
                  Sign in here →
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
                id="name"
                label="Full Name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Developer"
                icon={User}
                required
                autoComplete="name"
              />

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
                placeholder="Min. 6 characters"
                icon={Lock}
                required
                minLength={6}
                autoComplete="new-password"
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
              >
                <PasswordStrengthBar password={password} />
              </FormInput>

              <button
                type="submit"
                disabled={!canSubmit}
                className="w-full mt-3 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-sky-400 to-cyan-400 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-sky-500/25 hover:opacity-95 active:scale-[0.99] transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none"
              >
                {isSubmitting ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <span>Creating account…</span>
                  </>
                ) : (
                  <>
                    <span>Create Free Account</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="pt-3 border-t border-slate-800/80 text-center text-[11px] text-slate-500 font-mono">
              Free forever tier · No credit card required
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
