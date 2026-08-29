import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView, useReducedMotion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Bell, CheckCircle2, ArrowRight } from 'lucide-react';

const ALERT_STATES = [
  {
    id: 'down',
    type: 'DOWN',
    title: 'API DOWN',
    subtitle: 'production-api',
    detail: 'Request timed out after 5000ms',
    time: '10:42 AM',
    borderColor: 'border-rose-500/40',
    bgColor: 'bg-[#1a0f12]',
    dotColor: 'bg-rose-400',
    titleColor: 'text-rose-400',
    headerBg: 'bg-rose-500/10 border-b border-rose-500/20',
  },
  {
    id: 'recovered',
    type: 'RECOVERED',
    title: 'API RECOVERED',
    subtitle: 'production-api',
    detail: 'Response: 200 OK · 148ms',
    time: '10:46 AM',
    borderColor: 'border-emerald-500/40',
    bgColor: 'bg-[#0a1512]',
    dotColor: 'bg-emerald-400',
    titleColor: 'text-emerald-400',
    headerBg: 'bg-emerald-500/10 border-b border-emerald-500/20',
  },
];

function AlertCard({ alert }) {
  const isDown = alert.type === 'DOWN';
  const Icon = isDown ? Bell : CheckCircle2;
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      key={alert.id}
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -16, scale: 0.97 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={`rounded-xl border ${alert.borderColor} ${alert.bgColor} shadow-lg overflow-hidden w-64`}
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      {/* Header */}
      <div className={`flex items-center gap-2.5 px-4 py-2.5 ${alert.headerBg}`}>
        <Icon className={`h-3.5 w-3.5 ${alert.titleColor}`} aria-hidden="true" />
        <span className="text-[11px] font-semibold text-slate-300">API Monitoring</span>
      </div>

      {/* Body */}
      <div className="px-4 py-3">
        <div className="flex items-center gap-2 mb-1.5">
          <span className={`relative flex h-2.5 w-2.5`}>
            {!shouldReduceMotion && <span className={`absolute inline-flex h-full w-full rounded-full ${alert.dotColor} opacity-60 animate-ping`} />}
            <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${alert.dotColor}`} />
          </span>
          <span className={`font-mono text-[13px] font-bold ${alert.titleColor}`}>{alert.title}</span>
        </div>
        <p className="text-[12px] font-semibold text-slate-200 mb-0.5">{alert.subtitle}</p>
        <p className="text-[11px] text-slate-400 font-mono">{alert.detail}</p>
      </div>

      {/* Footer */}
      <div className="px-4 py-2 border-t border-slate-800/50 flex items-center justify-between">
        <span className="font-mono text-[10px] text-slate-500">{alert.time}</span>
        <button
          className="text-[10px] text-slate-500 hover:text-slate-300 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-sky-500 rounded"
          onClick={() => {}}
          aria-label="View details"
        >
          View →
        </button>
      </div>
    </motion.div>
  );
}

export const AlertSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: false, margin: '-80px' });
  const shouldReduceMotion = useReducedMotion();
  const [alertIndex, setAlertIndex] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion || !inView) return;
    const timer = setInterval(() => {
      setAlertIndex((i) => (i + 1) % ALERT_STATES.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [inView, shouldReduceMotion]);

  return (
    <section
      ref={ref}
      className="py-24 border-y border-slate-800/40 bg-[#0a0f1c]/40"
      aria-labelledby="alert-headline"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: copy */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="text-[11px] font-semibold tracking-widest text-slate-500 uppercase mb-3">
              Alerts
            </p>
            <h2
              id="alert-headline"
              className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight mb-6"
            >
              Know immediately.{' '}
              <span className="text-sky-400">React fast.</span>
            </h2>
            <p className="text-[14px] text-slate-400 leading-relaxed mb-8 max-w-lg">
              When your API goes down, an alert fires. When it recovers, you know that too.
              Every alert is clear, specific, and actionable.
            </p>

            <div className="space-y-3 mb-8">
              {[
                'Triggered on first failed check',
                'Specific endpoint identified',
                'Failure reason included',
                'Recovery confirmation sent',
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5 text-[13px] text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
                  {item}
                </div>
              ))}
            </div>

            <Link
              to="/register"
              className="group inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-400 active:bg-sky-600 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60"
            >
              Start Monitoring Free
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </motion.div>

          {/* Right: animated alert card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="flex justify-center lg:justify-end"
          >
            <div className="relative flex flex-col items-center gap-6">
              {/* State label */}
              <div className="flex items-center gap-2">
                {ALERT_STATES.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => setAlertIndex(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                      i === alertIndex ? 'w-6 bg-sky-400' : 'w-3 bg-slate-700 hover:bg-slate-600'
                    }`}
                    aria-label={`Show ${s.type} alert`}
                    aria-pressed={i === alertIndex}
                  />
                ))}
              </div>

              {/* Alert card */}
              <AnimatePresence mode="wait">
                <AlertCard key={alertIndex} alert={ALERT_STATES[alertIndex]} />
              </AnimatePresence>

              <p className="text-[10px] text-slate-600 font-mono text-center">
                Simulated alert — for illustration
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
