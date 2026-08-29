import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView, useReducedMotion, AnimatePresence } from 'framer-motion';

const STAGES = [
  {
    status: 'UP',
    latency: '142ms',
    uptime: '99.98%',
    label: 'Operational',
    dotColor: 'bg-emerald-400',
    textColor: 'text-emerald-400',
    borderColor: 'border-emerald-500/20',
    bgColor: 'bg-emerald-500/8',
    barWidth: '100%',
    barColor: 'bg-emerald-500',
    description: 'Everything looks fine. Your users are happy.',
  },
  {
    status: 'DEGRADED',
    latency: '842ms',
    uptime: '98.72%',
    label: 'Degraded',
    dotColor: 'bg-amber-400',
    textColor: 'text-amber-400',
    borderColor: 'border-amber-500/20',
    bgColor: 'bg-amber-500/8',
    barWidth: '72%',
    barColor: 'bg-amber-500',
    description: 'Response times are climbing. Users notice slowness.',
  },
  {
    status: 'DOWN',
    latency: 'Timeout',
    uptime: '97.41%',
    label: 'Outage',
    dotColor: 'bg-rose-400',
    textColor: 'text-rose-400',
    borderColor: 'border-rose-500/20',
    bgColor: 'bg-rose-500/8',
    barWidth: '22%',
    barColor: 'bg-rose-500',
    description: 'Complete failure. Your users are filing support tickets.',
  },
];

const PROBLEMS = [
  {
    icon: '⏱',
    title: 'Slow responses',
    body: 'Latency degrades silently. Users churn before you notice.',
  },
  {
    icon: '🔇',
    title: 'Silent failures',
    body: 'Endpoints return errors while your dashboard stays green.',
  },
  {
    icon: '📴',
    title: 'Unexpected downtime',
    body: 'Your API goes down at 3am. You find out at 9am.',
  },
  {
    icon: '🚨',
    title: 'Missed incidents',
    body: 'No alert fired. No incident logged. No post-mortem.',
  },
];

function StatusCard({ stage, animate }) {
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.div
      key={stage.status}
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.4 }}
      className={`rounded-xl border ${stage.borderColor} ${stage.bgColor} px-5 py-4 w-full`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={`relative flex h-2.5 w-2.5`}>
            {stage.status !== 'DOWN' && (
              <span className={`absolute inline-flex h-full w-full rounded-full ${stage.dotColor} opacity-60 ${shouldReduceMotion ? '' : 'animate-ping'}`} />
            )}
            <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${stage.dotColor}`} />
          </span>
          <span className={`font-mono text-xs font-bold ${stage.textColor}`}>{stage.status}</span>
        </div>
        <span className={`text-[10px] font-mono ${stage.textColor}`}>{stage.latency}</span>
      </div>
      <p className="font-mono text-[10px] text-slate-400 mb-3">api.example.com/health</p>
      <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${stage.barColor}`}
          initial={{ width: 0 }}
          animate={{ width: stage.barWidth }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: 'easeOut' }}
        />
      </div>
      <div className="flex justify-between mt-1.5">
        <span className="text-[9px] text-slate-500 font-mono">Uptime</span>
        <span className={`text-[9px] font-mono font-semibold ${stage.textColor}`}>{stage.uptime}</span>
      </div>
      <p className="mt-3 text-[11px] text-slate-400 leading-relaxed">{stage.description}</p>
    </motion.div>
  );
}

export const ProblemSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });
  const shouldReduceMotion = useReducedMotion();
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion || !inView) return;
    const timer = setInterval(() => {
      setStageIndex((i) => (i + 1) % STAGES.length);
    }, 2400);
    return () => clearInterval(timer);
  }, [inView, shouldReduceMotion]);

  return (
    <section
      ref={ref}
      id="problem"
      className="py-24 relative"
      aria-labelledby="problem-headline"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: copy + problems */}
          <div>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: shouldReduceMotion ? 0 : 0.5 }}
              className="text-[11px] font-semibold tracking-widest text-slate-500 uppercase mb-3"
            >
              The Problem
            </motion.p>
            <motion.h2
              id="problem-headline"
              initial={{ opacity: 0, y: 12 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: 0.08 }}
              className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight mb-6"
            >
              Your API can fail long before
              <br />
              <span className="text-rose-400">you notice.</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: 0.14 }}
              className="text-[14px] text-slate-400 leading-relaxed mb-10 max-w-lg"
            >
              Most teams find out about outages from their users. By then, the
              damage is already done.
            </motion.p>

            <div className="grid sm:grid-cols-2 gap-4">
              {PROBLEMS.map((p, i) => (
                <motion.div
                  key={p.title}
                  initial={{ opacity: 0, y: 12 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.4, delay: shouldReduceMotion ? 0 : 0.2 + i * 0.08 }}
                  className="rounded-lg border border-slate-800/80 bg-[#0d1424]/60 p-4"
                >
                  <span className="text-lg" aria-hidden="true">{p.icon}</span>
                  <h3 className="mt-2 text-[13px] font-semibold text-slate-200">{p.title}</h3>
                  <p className="mt-1 text-[12px] text-slate-500 leading-relaxed">{p.body}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right: animated status card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.6, delay: 0.2 }}
            className="flex flex-col items-center gap-4"
          >
            {/* Stage indicators */}
            <div className="flex items-center gap-2 mb-2">
              {STAGES.map((s, i) => (
                <button
                  key={s.status}
                  onClick={() => setStageIndex(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                    i === stageIndex ? 'w-6 bg-sky-400' : 'w-3 bg-slate-700 hover:bg-slate-600'
                  }`}
                  aria-label={`View ${s.status} state`}
                  aria-pressed={i === stageIndex}
                />
              ))}
              <span className="text-[10px] text-slate-500 font-mono ml-2">
                {STAGES[stageIndex].label}
              </span>
            </div>

            <div className="w-full max-w-sm">
              <AnimatePresence mode="wait">
                <StatusCard key={stageIndex} stage={STAGES[stageIndex]} />
              </AnimatePresence>
            </div>

            <p className="text-[11px] text-slate-600 font-mono text-center">
              Simulated API health states — for illustration
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
