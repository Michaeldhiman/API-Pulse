import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Globe, Cpu, LayoutDashboard, BellRing } from 'lucide-react';

const STEPS = [
  {
    num: '01',
    icon: Globe,
    title: 'Add your API',
    body: 'Enter the endpoint URL, HTTP method, and expected response. Takes under a minute.',
    detail: 'GET https://api.example.com/health',
    accent: 'text-sky-400',
    borderAccent: 'border-sky-500/30',
    bgAccent: 'bg-sky-500/8',
  },
  {
    num: '02',
    icon: Cpu,
    title: 'We check it',
    body: 'Automated health checks run continuously. We track response codes, latency, and availability.',
    detail: 'Checking every 60s · Timeout: 5000ms',
    accent: 'text-amber-400',
    borderAccent: 'border-amber-500/30',
    bgAccent: 'bg-amber-500/8',
  },
  {
    num: '03',
    icon: LayoutDashboard,
    title: 'Monitor in real time',
    body: 'Your dashboard shows live status, response-time charts, and uptime history.',
    detail: '● UP · 142ms · 99.98%',
    accent: 'text-emerald-400',
    borderAccent: 'border-emerald-500/30',
    bgAccent: 'bg-emerald-500/8',
  },
  {
    num: '04',
    icon: BellRing,
    title: 'Get alerted',
    body: 'When something goes wrong, you know immediately. Not when your users tell you.',
    detail: '🔴 API DOWN · Alert sent',
    accent: 'text-rose-400',
    borderAccent: 'border-rose-500/30',
    bgAccent: 'bg-rose-500/8',
  },
];

export const HowItWorks = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      ref={ref}
      id="how-it-works"
      className="py-24 relative"
      aria-labelledby="howitworks-headline"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{ background: 'radial-gradient(ellipse 70% 40% at 50% 0%, rgba(14,165,233,0.04) 0%, transparent 70%)' }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.5 }}
            className="text-[11px] font-semibold tracking-widest text-slate-500 uppercase mb-3"
          >
            Getting Started
          </motion.p>
          <motion.h2
            id="howitworks-headline"
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: 0.08 }}
            className="text-3xl sm:text-4xl font-bold tracking-tight text-white"
          >
            Up and running in{' '}
            <span className="text-sky-400">minutes.</span>
          </motion.h2>
        </div>

        {/* Steps — horizontal on desktop, vertical on mobile */}
        <div className="relative">
          {/* Connecting line — desktop only */}
          <div
            className="absolute top-10 left-[calc(12.5%+20px)] right-[calc(12.5%+20px)] h-px bg-slate-800/80 hidden lg:block pointer-events-none"
            aria-hidden="true"
          >
            <motion.div
              className="h-full bg-gradient-to-r from-sky-500/40 via-amber-500/40 to-rose-500/40 rounded-full"
              initial={{ scaleX: 0, originX: 0 }}
              animate={inView ? { scaleX: 1 } : {}}
              transition={{ duration: shouldReduceMotion ? 0 : 1, delay: 0.4, ease: 'easeOut' }}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-6">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: shouldReduceMotion ? 0 : 0.2 + i * 0.12 }}
                className="flex flex-col items-center lg:items-center text-center"
              >
                {/* Icon circle */}
                <div className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border ${step.borderAccent} ${step.bgAccent} mb-5 shrink-0`}>
                  <step.icon className={`h-4.5 w-4.5 ${step.accent}`} aria-hidden="true" />
                </div>

                {/* Step number */}
                <span className={`font-mono text-[11px] font-bold ${step.accent} mb-2 tracking-widest`}>
                  {step.num}
                </span>

                <h3 className="text-[14px] font-semibold text-slate-100 mb-2">{step.title}</h3>
                <p className="text-[12px] text-slate-400 leading-relaxed mb-3 max-w-[200px]">{step.body}</p>

                {/* Code-like detail pill */}
                <div className={`rounded-lg border ${step.borderAccent} bg-slate-900/60 px-3 py-1.5`}>
                  <code className={`font-mono text-[10px] ${step.accent}`}>{step.detail}</code>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
