import React, { useEffect } from 'react';
import { LandingNavbar } from '../components/landing/LandingNavbar.jsx';
import { Hero } from '../components/landing/Hero.jsx';
import { TrustStrip } from '../components/landing/TrustStrip.jsx';
import { ProblemSection } from '../components/landing/ProblemSection.jsx';
import { SolutionSection } from '../components/landing/SolutionSection.jsx';
import { Features } from '../components/landing/Features.jsx';
import { ProductShowcase } from '../components/landing/ProductShowcase.jsx';
import { HowItWorks } from '../components/landing/HowItWorks.jsx';
import { MonitoringSection } from '../components/landing/MonitoringSection.jsx';
import { IncidentSection } from '../components/landing/IncidentSection.jsx';
import { AlertSection } from '../components/landing/AlertSection.jsx';
import { DeveloperSection } from '../components/landing/DeveloperSection.jsx';
import { PricingCTA } from '../components/landing/PricingCTA.jsx';
import { FAQ } from '../components/landing/FAQ.jsx';
import { FinalCTA } from '../components/landing/FinalCTA.jsx';
import { Footer } from '../components/landing/Footer.jsx';

export const LandingPage = () => {
  // Ensure page starts at the top when navigating to landing
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 antialiased selection:bg-sky-500/20 selection:text-sky-200">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-sky-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline-none"
      >
        Skip to main content
      </a>

      <LandingNavbar />

      <main id="main-content">
        {/* 1. Hero */}
        <Hero />

        {/* 2. Trust / Capability Strip */}
        <TrustStrip />

        {/* 3. Problem */}
        <ProblemSection />

        {/* 4. Solution */}
        <SolutionSection />

        {/* 5. Features */}
        <Features />

        {/* 6. Product Showcase */}
        <ProductShowcase />

        {/* 7. How It Works */}
        <HowItWorks />

        {/* 8. Monitoring Depth */}
        <MonitoringSection />

        {/* 9. Incident Experience */}
        <IncidentSection />

        {/* 10. Alert Experience */}
        <AlertSection />

        {/* 11. Developer Section */}
        <DeveloperSection />

        {/* 12. Pricing Teaser */}
        <PricingCTA />

        {/* 13. FAQ */}
        <FAQ />

        {/* 14. Final CTA */}
        <FinalCTA />
      </main>

      <Footer />
    </div>
  );
};
