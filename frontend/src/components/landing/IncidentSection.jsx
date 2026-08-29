import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { AlertTriangle, ArrowDown, CheckCircle2, Bell, Clock } from 'lucide-react';

const EVENTS = [
  {
    time: '10:42:03',
    icon: AlertTriangle,
    iconColor: 'text-rose-400',
    dotColor: 'bg-rose-400',
    borderColor: 'border-rose-500/20',
    bgColor: 'bg-rose-500/8',
    title: 'API response timeout detected',
    detail: 'No response after 5000ms · GET /health',
    severity: 'critical',
  },
  {
    time: '10:42:05',
    icon: ArrowDown,
    iconColor: 'text-amber-400',
    dotColor: 'bg-amber-400',
    borderColor: 'border-amber-500/20',
    bgColor: 'bg-amber-500/8',
    title: 'Endpoint marked DEGRADED',
    detail: 'Status changed: UP → DEGRADED',
    severity: 'warning',
  },
  {
    time: '10:42:15',
    icon: Bell,
    iconColor: 'text-sky-400',
    dotColor: 'bg-sky-400',
    borderColor: 'border-sky-500/20',
    bgColor: 'bg-sky-500/8',
    title: 'Alert triggered',
    detail: 'Email alert dispatched',
    severity: 'info',
  },
  {
    time: '10:46:32',
    icon: CheckCircle2,
    iconColor: 'text-emerald-400',
    dotColor: 'bg-emerald-400',
    borderColor: 'border-emerald-500/20',
    bgColor: 'bg-emerald-500/8',
    title: 'API recovered',
    detail: 'HTTP 200 OK · Response: 148ms',
    severity: 'resolved',
  },
  {
    time: '10:46:33',
    icon: CheckCircle2,
    iconColor: 'text-emerald-400',
    dotColor: 'bg-emerald-400',
    borderColor: 'border-emerald-500/20',
    bgColor: 'bg-emerald-500/8',
    title: 'Incident resolved',
    detail: 'Duration: 4 min 30 sec · 3 failed checks',
    severity: 'resolved',
  },
];

export const IncidentSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      ref={ref}
      className="py-24 relative"
      aria-labelledby="incident-headline"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(239,68,68,0.03) 0%, transparent 70%)' }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: incident timeline */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div
              className="rounded-xl border border-slate-700/60 bg-[#0d1424] shadow-xl shadow-black/40 overflow-hidden"
              role="log"
              aria-label="Incident timeline"
              aria-live="polite"
            >
              {/* Header */}
              <div className="border-b border-slate-800/80 px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-rose-400" aria-hidden="true" />
                  <span className="text-[12px] font-semibold text-slate-200">Incident Timeline</span>
                </div>
                <span className="font-mono text-[10px] text-emerald-400 border border-emerald-500/20 bg-emerald-500/8 rounded-full px-2 py-0.5">
                  RESOLVED
                </span>
              </div>

              {/* Duration badge */}
              <div className="px-5 py-3 border-b border-slate-800/40 flex items-center gap-3">
                <Clock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span className="text-[11px] text-slate-400">Incident duration: <span className="font-mono text-slate-300 font-medium">4 min 30 sec</span></span>
              </div>

              {/* Events */}
              <div className="relative px-5 py-4">
                {/* Vertical timeline line */}
                <div className="absolute left-[28px] top-4 bottom-4 w-px bg-slate-800/80" aria-hidden="true" />

                <ol className="space-y-4" aria-label="Incident events">
                  {EVENTS.map((event, i) => (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={inView ? { opacity: 1, x: 0 } : {}}
                      transition={{
                        duration: shouldReduceMotion ? 0 : 0.4,
                        delay: shouldReduceMotion ? 0 : 0.3 + i * 0.15,
                      }}
                      className="relative flex gap-4 pl-2"
                    >
                      {/* Dot */}
                      <div className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${event.borderColor} ${event.bgColor}`}>
                        <event.icon className={`h-3 w-3 ${event.iconColor}`} aria-hidden="true" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 pt-0.5">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[12px] font-medium text-slate-200">{event.title}</p>
                          <span className="font-mono text-[9px] text-slate-500 shrink-0 mt-0.5">{event.time}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 font-mono mt-0.5">{event.detail}</p>
                      </div>
                    </motion.li>
                  ))}
                </ol>
              </div>

              <div className="border-t border-slate-800/60 px-5 py-2 bg-slate-900/20">
                <p className="text-[10px] text-slate-600 font-mono text-center">Simulated incident — for illustration</p>
              </div>
            </div>
          </motion.div>

          {/* Right: copy */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-[11px] font-semibold tracking-widest text-slate-500 uppercase mb-3">
              Incidents
            </p>
            <h2
              id="incident-headline"
              className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight mb-6"
            >
              Every failure,{' '}
              <span className="text-sky-400">fully documented.</span>
            </h2>
            <p className="text-[14px] text-slate-400 leading-relaxed mb-8 max-w-lg">
              When an API fails, API Pulse automatically opens an incident. Every
              event is timestamped from first detection to full recovery. No manual
              log-digging required.
            </p>

            <div className="space-y-4">
              {[
                { label: 'Detection', value: 'Automatic on first failed check' },
                { label: 'Timeline', value: 'Every event logged with timestamps' },
                { label: 'Recovery', value: 'Incident closes when API stabilizes' },
                { label: 'History', value: 'All past incidents preserved' },
              ].map(({ label, value }) => (
                <div key={label} className="flex gap-4 rounded-lg border border-slate-800/60 bg-[#0d1424]/60 px-4 py-3">
                  <div className="shrink-0">
                    <span className="text-[10px] font-mono font-semibold text-sky-400 uppercase tracking-wide">{label}</span>
                  </div>
                  <span className="text-[12px] text-slate-400">{value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
