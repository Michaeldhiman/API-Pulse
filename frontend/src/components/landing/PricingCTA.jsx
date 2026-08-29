import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const CHARACTERISTICS = [
  {
    label: 'Real-time',
    body: 'Status updates on every check, not just scheduled refreshes.',
  },
  {
    label: 'Automated',
    body: 'Checks run on a configurable schedule — no manual intervention.',
  },
  {
    label: 'Transparent',
    body: 'Every check logged. Every incident timestamped. No black boxes.',
  },
  {
    label: 'Fast to set up',
    body: 'From zero to monitoring in under a minute. No SDKs required.',
  },
  {
    label: 'Focused',
    body: 'API monitoring done well. Not a monitoring platform trying to do everything.',
  },
  {
    label: 'Honest',
    body: 'We show you what we know. No fabricated SLAs or marketing uptime numbers.',
  },
];

export const PricingCTA = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      ref={ref}
      id="pricing"
      className="py-24 relative"
      aria-labelledby="pricing-headline"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{ background: 'radial-gradient(ellipse 70% 50% at 50% 50%, rgba(14,165,233,0.05) 0%, transparent 70%)' }}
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
            Pricing
          </motion.p>
          <motion.h2
            id="pricing-headline"
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: 0.08 }}
            className="text-3xl sm:text-4xl font-bold tracking-tight text-white"
          >
            Start monitoring.{' '}
            <span className="text-sky-400">No complexity.</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: 0.14 }}
            className="mt-4 text-[14px] text-slate-400 max-w-xl mx-auto"
          >
            API Pulse is built for developer teams that want real monitoring without
            enterprise overhead. Start free and scale as you need.
          </motion.p>
        </div>

        {/* Characteristics grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
          {CHARACTERISTICS.map((c, i) => (
            <motion.div
              key={c.label}
              initial={{ opacity: 0, y: 12 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: shouldReduceMotion ? 0 : 0.4, delay: shouldReduceMotion ? 0 : 0.2 + i * 0.07 }}
              className="rounded-lg border border-slate-800/60 bg-[#0d1424]/50 p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                <p className="text-[12px] font-semibold text-slate-200">{c.label}</p>
              </div>
              <p className="text-[12px] text-slate-400 leading-relaxed">{c.body}</p>
            </motion.div>
          ))}
        </div>

        {/* CTA block */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: 0.4 }}
          className="rounded-xl border border-slate-700/60 bg-[#0d1424] p-8 sm:p-10 text-center max-w-2xl mx-auto"
        >
          <h3 className="text-[22px] font-bold text-white mb-3">
            Ready to start monitoring?
          </h3>
          <p className="text-[14px] text-slate-400 mb-6">
            Create an account and add your first endpoint. Free to start.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              to="/register"
              className="group inline-flex items-center gap-2 rounded-lg bg-sky-500 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-400 active:bg-sky-600 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60"
            >
              Start Monitoring Free
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-transparent px-6 py-2.5 text-sm font-semibold text-slate-300 hover:border-slate-600 hover:text-white hover:bg-slate-800/40 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500/40"
            >
              Log in
            </Link>
          </div>
          <p className="mt-4 text-[11px] text-slate-500">
            No credit card required to start.
          </p>
        </motion.div>
      </div>
    </section>
  );
};
