import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Activity, AlertTriangle, TrendingUp, Clock, CheckCircle2, Bell } from 'lucide-react';

const MOCK_APIS = [
  { name: 'Production API', endpoint: 'api.example.com/health', status: 'UP', latency: 142, uptime: '99.98%' },
  { name: 'Auth Service', endpoint: 'auth.example.com/verify', status: 'UP', latency: 89, uptime: '100%' },
  { name: 'Payment Gateway', endpoint: 'pay.example.com/status', status: 'DEGRADED', latency: 723, uptime: '98.72%' },
  { name: 'Analytics API', endpoint: 'analytics.example.com/ping', status: 'UP', latency: 203, uptime: '99.91%' },
];

function StatusDot({ status }) {
  const colors = {
    UP: 'bg-emerald-400',
    DEGRADED: 'bg-amber-400',
    DOWN: 'bg-rose-400',
  };
  const pulseColors = {
    UP: 'bg-emerald-400',
    DEGRADED: 'bg-amber-400',
    DOWN: 'bg-rose-400',
  };
  const shouldReduceMotion = useReducedMotion();
  return (
    <span className="relative flex h-2 w-2 shrink-0">
      <span className={`absolute inline-flex h-full w-full rounded-full ${pulseColors[status] || 'bg-slate-400'} opacity-60 ${shouldReduceMotion ? '' : 'animate-ping'}`} />
      <span className={`relative inline-flex h-2 w-2 rounded-full ${colors[status] || 'bg-slate-400'}`} />
    </span>
  );
}

function LatencyBar({ latency }) {
  const maxLatency = 800;
  const pct = Math.min(100, (latency / maxLatency) * 100);
  const color = latency < 300 ? 'bg-emerald-500' : latency < 600 ? 'bg-amber-500' : 'bg-rose-500';
  const shouldReduceMotion = useReducedMotion();
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1 rounded-full bg-slate-800 overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.8, ease: 'easeOut', delay: 0.4 }}
        />
      </div>
      <span className="font-mono text-[10px] text-slate-400">{latency}ms</span>
    </div>
  );
}

export const SolutionSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      ref={ref}
      id="features"
      className="py-24 relative"
      aria-labelledby="solution-headline"
    >
      {/* Subtle background gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{ background: 'radial-gradient(ellipse 80% 40% at 50% 50%, rgba(14,165,233,0.04) 0%, transparent 70%)' }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-14">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.5 }}
            className="text-[11px] font-semibold tracking-widest text-slate-500 uppercase mb-3"
          >
            The Solution
          </motion.p>
          <motion.h2
            id="solution-headline"
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: 0.08 }}
            className="text-3xl sm:text-4xl font-bold tracking-tight text-white"
          >
            One dashboard. Every endpoint.{' '}
            <span className="text-sky-400">Complete visibility.</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: 0.14 }}
            className="mt-4 text-[14px] text-slate-400 max-w-xl mx-auto"
          >
            API Pulse monitors all your endpoints continuously, surfaces incidents
            instantly, and keeps historical performance data at your fingertips.
          </motion.p>
        </div>

        {/* Dashboard mockup */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: shouldReduceMotion ? 0 : 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-xl border border-slate-700/60 bg-[#0d1424] shadow-2xl shadow-black/50 overflow-hidden max-w-4xl mx-auto"
          role="img"
          aria-label="Dashboard preview showing API monitoring status list"
        >
          {/* Dashboard top bar */}
          <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-3">
            <div className="flex items-center gap-3">
              <Activity className="h-4 w-4 text-sky-400" />
              <span className="text-[13px] font-semibold text-slate-200">API Dashboard</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-4 text-[11px] font-mono">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" /> 3 Up
                </span>
                <span className="flex items-center gap-1.5 text-amber-400">
                  <AlertTriangle className="h-3 w-3" /> 1 Degraded
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-slate-500">
                <Bell className="h-3 w-3" />
                Alerts on
              </span>
            </div>
          </div>

          {/* Summary stats */}
          <div className="grid grid-cols-3 gap-px bg-slate-800/40">
            {[
              { icon: TrendingUp, label: 'Avg Response', value: '264ms', color: 'text-sky-400' },
              { icon: Clock, label: 'Last Check', value: '18s ago', color: 'text-slate-300' },
              { icon: Activity, label: 'Total Checks', value: '1,440', color: 'text-slate-300' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="bg-[#0d1424] px-5 py-4">
                <div className="flex items-center gap-2 mb-1">
                  <Icon className="h-3.5 w-3.5 text-slate-500" />
                  <span className="text-[10px] text-slate-500">{label}</span>
                </div>
                <p className={`font-mono text-lg font-semibold ${color}`}>{value}</p>
              </div>
            ))}
          </div>

          {/* API list */}
          <div className="divide-y divide-slate-800/60">
            {MOCK_APIS.map((api, i) => (
              <motion.div
                key={api.name}
                initial={{ opacity: 0, x: -10 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: shouldReduceMotion ? 0 : 0.4, delay: shouldReduceMotion ? 0 : 0.35 + i * 0.08 }}
                className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-800/20 transition-colors"
              >
                <StatusDot status={api.status} />
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] font-medium text-slate-200 truncate">{api.name}</p>
                  <p className="font-mono text-[10px] text-slate-500 truncate">{api.endpoint}</p>
                </div>
                <div className="hidden sm:block">
                  <LatencyBar latency={api.latency} />
                </div>
                <div className="text-right">
                  <p className="font-mono text-[11px] font-semibold text-slate-300">{api.uptime}</p>
                  <p className="text-[9px] text-slate-600 font-mono">uptime</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Footer note */}
          <div className="border-t border-slate-800/60 px-5 py-2.5 bg-slate-900/20">
            <p className="text-[10px] text-slate-600 font-mono text-center">
              Dashboard visualization — for illustration purposes
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
