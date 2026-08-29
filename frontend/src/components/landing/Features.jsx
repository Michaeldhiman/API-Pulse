import React, { useState, useRef } from 'react';
import { motion, useInView, useReducedMotion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  TrendingUp,
  Shield,
  AlertTriangle,
  Bell,
  BarChart2,
} from 'lucide-react';

// Micro-visual components for each feature
function StatusVisual() {
  const shouldReduceMotion = useReducedMotion();
  return (
    <div className="flex flex-col gap-1.5 py-1">
      {[
        { name: '/api/health', status: 'UP', color: 'text-emerald-400', dotColor: 'bg-emerald-400' },
        { name: '/api/users', status: 'UP', color: 'text-emerald-400', dotColor: 'bg-emerald-400' },
        { name: '/api/orders', status: 'DEGRADED', color: 'text-amber-400', dotColor: 'bg-amber-400' },
      ].map((item) => (
        <div key={item.name} className="flex items-center gap-2">
          <span className={`h-1.5 w-1.5 rounded-full ${item.dotColor} ${item.status === 'UP' && !shouldReduceMotion ? 'animate-pulse' : ''}`} />
          <span className="font-mono text-[10px] text-slate-400 flex-1">{item.name}</span>
          <span className={`font-mono text-[10px] font-semibold ${item.color}`}>{item.status}</span>
        </div>
      ))}
    </div>
  );
}

function LatencyVisual() {
  const bars = [40, 55, 45, 48, 60, 44, 52, 65, 50, 55, 42, 58];
  return (
    <div className="flex items-end gap-1 h-10">
      {bars.map((h, i) => (
        <motion.div
          key={i}
          className="flex-1 rounded-sm bg-sky-500/30"
          style={{ height: `${h}%` }}
          initial={{ scaleY: 0, originY: 1 }}
          whileInView={{ scaleY: 1 }}
          transition={{ delay: i * 0.04, duration: 0.4 }}
          viewport={{ once: true }}
        />
      ))}
    </div>
  );
}

function UptimeVisual() {
  const cells = Array.from({ length: 30 }, (_, i) => {
    if (i === 7) return 'down';
    if (i === 22 || i === 23) return 'degraded';
    return 'up';
  });
  return (
    <div className="flex items-center gap-0.5 flex-wrap">
      {cells.map((state, i) => (
        <div
          key={i}
          className={`h-3 w-2.5 rounded-sm ${
            state === 'up' ? 'bg-emerald-500/60' :
            state === 'degraded' ? 'bg-amber-500/60' :
            'bg-rose-500/60'
          }`}
          title={state}
        />
      ))}
      <span className="font-mono text-[10px] text-emerald-400 ml-2 font-semibold">99.9%</span>
    </div>
  );
}

function IncidentVisual() {
  const shouldReduceMotion = useReducedMotion();
  return (
    <div className="flex flex-col gap-1.5">
      {[
        { time: '10:42', event: 'Timeout detected', color: 'text-rose-400', dotColor: 'bg-rose-400' },
        { time: '10:42', event: 'Marked DEGRADED', color: 'text-amber-400', dotColor: 'bg-amber-400' },
        { time: '10:46', event: 'API recovered', color: 'text-emerald-400', dotColor: 'bg-emerald-400' },
      ].map((item, i) => (
        <motion.div
          key={i}
          className="flex items-center gap-2"
          initial={{ opacity: 0, x: -6 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ delay: shouldReduceMotion ? 0 : i * 0.15, duration: 0.35 }}
          viewport={{ once: true }}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${item.dotColor} shrink-0`} />
          <span className="font-mono text-[9px] text-slate-500">{item.time}</span>
          <span className={`text-[10px] ${item.color}`}>{item.event}</span>
        </motion.div>
      ))}
    </div>
  );
}

function AlertVisual() {
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.div
      className="rounded-lg border border-rose-500/30 bg-rose-500/8 px-3 py-2.5"
      animate={shouldReduceMotion ? {} : { y: [0, -2, 0] }}
      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <div className="flex items-center gap-2 mb-1">
        <span className="h-2 w-2 rounded-full bg-rose-400" />
        <span className="text-[10px] font-semibold text-rose-400">API DOWN</span>
      </div>
      <p className="font-mono text-[9px] text-slate-400">production-api · Request timed out</p>
      <p className="font-mono text-[9px] text-slate-500 mt-0.5">Alert sent 10:42 AM</p>
    </motion.div>
  );
}

function HistoryVisual() {
  const points = [
    [0, 80], [20, 75], [40, 85], [60, 78], [80, 88],
    [100, 72], [120, 90], [140, 85], [160, 92], [180, 88],
    [200, 95], [220, 90],
  ];
  const polyline = points.map(([x, y]) => `${x},${100 - y}`).join(' ');
  return (
    <svg viewBox="0 0 220 100" className="w-full h-12" aria-hidden="true">
      <defs>
        <linearGradient id="histGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={`M${points.map(([x, y]) => `${x},${100 - y}`).join(' L')} L220,100 L0,100 Z`}
        fill="url(#histGrad)"
      />
      <polyline
        points={polyline}
        fill="none"
        stroke="#0ea5e9"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

const FEATURES = [
  {
    id: 'realtime',
    icon: Activity,
    title: 'Real-Time Monitoring',
    body: 'Monitor endpoints continuously. Know the instant something changes — not when your users file a ticket.',
    visual: StatusVisual,
    accent: 'sky',
    size: 'large',
  },
  {
    id: 'latency',
    icon: TrendingUp,
    title: 'Response-Time Tracking',
    body: 'Track latency across every check and spot performance degradation before it becomes an outage.',
    visual: LatencyVisual,
    accent: 'sky',
    size: 'small',
  },
  {
    id: 'uptime',
    icon: Shield,
    title: 'Uptime Monitoring',
    body: 'Understand availability over time with a clean visual history of your endpoint status.',
    visual: UptimeVisual,
    accent: 'emerald',
    size: 'small',
  },
  {
    id: 'incidents',
    icon: AlertTriangle,
    title: 'Incident Detection',
    body: 'Failures are automatically detected, timestamped, and tracked through to recovery.',
    visual: IncidentVisual,
    accent: 'amber',
    size: 'small',
  },
  {
    id: 'alerts',
    icon: Bell,
    title: 'Instant Alerts',
    body: 'Get notified the moment an API fails. Clear, actionable alert messages every time.',
    visual: AlertVisual,
    accent: 'rose',
    size: 'small',
  },
  {
    id: 'history',
    icon: BarChart2,
    title: 'Monitoring History',
    body: 'Review how your API has performed over time. Understand patterns, not just the present state.',
    visual: HistoryVisual,
    accent: 'sky',
    size: 'large',
  },
];

const accentStyles = {
  sky: {
    iconBg: 'bg-sky-500/10 border-sky-500/20 text-sky-400',
    ring: 'border-sky-500/30',
    glow: 'shadow-sky-500/10',
  },
  emerald: {
    iconBg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    ring: 'border-emerald-500/30',
    glow: 'shadow-emerald-500/10',
  },
  amber: {
    iconBg: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
    ring: 'border-amber-500/30',
    glow: 'shadow-amber-500/10',
  },
  rose: {
    iconBg: 'bg-rose-500/10 border-rose-500/20 text-rose-400',
    ring: 'border-rose-500/30',
    glow: 'shadow-rose-500/10',
  },
};

export const Features = () => {
  const [activeId, setActiveId] = useState(null);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      ref={ref}
      id="features-grid"
      className="py-24"
      aria-labelledby="features-headline"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-14">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.5 }}
            className="text-[11px] font-semibold tracking-widest text-slate-500 uppercase mb-3"
          >
            Capabilities
          </motion.p>
          <motion.h2
            id="features-headline"
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: 0.08 }}
            className="text-3xl sm:text-4xl font-bold tracking-tight text-white"
          >
            Everything you need.{' '}
            <span className="text-sky-400">Nothing you don't.</span>
          </motion.h2>
        </div>

        {/* Feature grid — non-uniform 3-col */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {FEATURES.map((feature, i) => {
            const accent = accentStyles[feature.accent];
            const Visual = feature.visual;
            const isActive = activeId === feature.id;
            const isOtherActive = activeId !== null && activeId !== feature.id;

            return (
              <motion.div
                key={feature.id}
                initial={{ opacity: 0, y: 16 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: shouldReduceMotion ? 0 : 0.1 + i * 0.07 }}
                onHoverStart={() => setActiveId(feature.id)}
                onHoverEnd={() => setActiveId(null)}
                onFocus={() => setActiveId(feature.id)}
                onBlur={() => setActiveId(null)}
                tabIndex={0}
                role="article"
                aria-label={`Feature: ${feature.title}`}
                className={`relative rounded-xl border bg-[#0d1424] p-5 cursor-default outline-none transition-all duration-300 ${
                  isActive
                    ? `${accent.ring} shadow-lg ${accent.glow}`
                    : 'border-slate-800/80'
                } ${
                  isOtherActive && !shouldReduceMotion ? 'opacity-50' : 'opacity-100'
                } focus-visible:ring-2 focus-visible:ring-sky-500/50`}
              >
                {/* Icon */}
                <div className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${accent.iconBg} mb-4`}>
                  <feature.icon className="h-4 w-4" aria-hidden="true" />
                </div>

                <h3 className="text-[13px] font-semibold text-slate-100 mb-1.5">{feature.title}</h3>
                <p className="text-[12px] text-slate-400 leading-relaxed mb-4">{feature.body}</p>

                {/* Visual */}
                <div className="rounded-lg border border-slate-800/60 bg-slate-900/40 p-3 min-h-[52px]">
                  <Visual />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
