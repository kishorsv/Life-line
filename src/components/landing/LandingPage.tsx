import React, { useState } from 'react';
import { LandingNavbar } from './LandingNavbar';
import { HeroSection } from './HeroSection';
import { ProcessSection } from './ProcessSection';
import { KeyFeaturesSection } from './KeyFeaturesSection';
import { RiskMonitoringSection } from './RiskMonitoringSection';
import { CommunityRiskMapSection } from './CommunityRiskMapSection';
import { EmergencyAlertsSection } from './EmergencyAlertsSection';
import { ResourceManagementSection } from './ResourceManagementSection';
import { ResponseTeamSection } from './ResponseTeamSection';
import { AboutAndImpactSection } from './AboutAndImpactSection';
import { FaqSection } from './FaqSection';
import { ContactSection } from './ContactSection';
import { LandingFooter } from './LandingFooter';
import { AuthModal } from '../modals/AuthModal';

export const LandingPage: React.FC = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col font-sans select-none antialiased overflow-x-hidden">
      {/* 1. Futuristic Header & Navbar */}
      <LandingNavbar onOpenAuth={() => setIsAuthModalOpen(true)} />

      {/* 2. Primary Hero Section (Faithful to Reference Image) */}
      <HeroSection onOpenAuth={() => setIsAuthModalOpen(true)} />

      {/* 3. Our Process: How LIFE-LINE AI Makes a Difference (4 Steps) */}
      <ProcessSection />

      {/* 4. Key Features: Powerful Features for Safer Communities (5 Visual Cards) */}
      <KeyFeaturesSection />

      {/* 5. Real-Time Telemetry & Environmental Risk Monitoring */}
      <RiskMonitoringSection />

      {/* 6. Community Risk Map & Interactive Digital Twin */}
      <CommunityRiskMapSection />

      {/* 7. Emergency Alerts & Siren Broadcast Testing */}
      <EmergencyAlertsSection />

      {/* 8. Medical & Relief Resource Management (Facilities & Warehouses) */}
      <ResourceManagementSection />

      {/* 9. CAD Response Team Management & Fleet Status */}
      <ResponseTeamSection />

      {/* 10. About LIFE-LINE AI, Verified Field Quotes & Impact Statistics */}
      <AboutAndImpactSection />

      {/* 11. Frequently Asked Questions */}
      <FaqSection />

      {/* 12. 24/7 Operations Contact & Citizen Hazard Reporting to Cloud Firestore */}
      <ContactSection />

      {/* 13. High-Tech Public Footer */}
      <LandingFooter />

      {/* Global Auth / Profile Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
};
