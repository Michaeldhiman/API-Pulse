import React, { useState, useRef } from 'react';
import { motion, AnimatePresence, useInView, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'What is API monitoring?',
    a: 'API monitoring means automatically sending requests to your API endpoints on a schedule and recording whether they respond correctly. API Pulse checks your endpoints continuously, tracks response times, and alerts you when something goes wrong.',
  },
  {
    q: 'What can I monitor?',
    a: 'Any HTTP or HTTPS endpoint — REST APIs, health check routes, webhook receivers, third-party APIs your application depends on. If it responds to an HTTP request, you can monitor it.',
  },
  {
    q: 'How often are my APIs checked?',
    a: 'API Pulse checks your endpoints at a configurable interval. You set the check frequency when you add an endpoint.',
  },
  {
    q: 'What happens when an API goes down?',
    a: 'API Pulse detects the failure, changes the endpoint status, opens an incident, and sends an alert. When the endpoint recovers, the incident is closed and a recovery notification is sent.',
  },
  {
    q: 'Can I track response time?',
    a: 'Yes. Every check records the response latency. You can see response time trends over time and identify when performance started degrading.',
  },
  {
    q: 'Can I view previous incidents?',
    a: 'Yes. API Pulse maintains a full incident history for each endpoint, including start time, end time, duration, and all events that occurred during the incident.',
  },
  {
    q: 'Is there a limit on the number of endpoints?',
    a: 'Create an account and check the current plan details. We aim to keep monitoring accessible without unnecessary restrictions.',
  },
];

function FAQItem({ item, isOpen, onToggle, index }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="border-b border-slate-800/60">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 py-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50 rounded"
        aria-expanded={isOpen}
        id={`faq-btn-${index}`}
        aria-controls={`faq-answer-${index}`}
      >
        <span className="text-[13px] font-medium text-slate-200 pr-2">{item.q}</span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
          className="shrink-0 text-slate-400"
          aria-hidden="true"
        >
          <ChevronDown className="h-4 w-4" />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={`faq-answer-${index}`}
            role="region"
            aria-labelledby={`faq-btn-${index}`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.25, ease: 'easeInOut' }}
            style={{ overflow: 'hidden' }}
          >
            <p className="pb-5 text-[13px] text-slate-400 leading-relaxed pr-8">
              {item.a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const shouldReduceMotion = useReducedMotion();

  const toggle = (i) => setOpenIndex(openIndex === i ? null : i);

  return (
    <section
      ref={ref}
      id="faq"
      className="py-24"
      aria-labelledby="faq-headline"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.5 }}
            className="text-[11px] font-semibold tracking-widest text-slate-500 uppercase mb-3"
          >
            FAQ
          </motion.p>
          <motion.h2
            id="faq-headline"
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: 0.08 }}
            className="text-3xl sm:text-4xl font-bold tracking-tight text-white"
          >
            Common questions.
          </motion.h2>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: 0.2 }}
          className="rounded-xl border border-slate-800/60 bg-[#0d1424] px-6 sm:px-8"
        >
          {FAQS.map((item, i) => (
            <FAQItem
              key={i}
              item={item}
              isOpen={openIndex === i}
              onToggle={() => toggle(i)}
              index={i}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
};
