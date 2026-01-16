import { useEffect } from 'react';
import AnimatedBackground from './AnimatedBackground';
import Navigation from './Navigation';
import HeroSection from './HeroSection';
import AboutSection from './AboutSection';
import PreProgrammesSection from './PreProgrammesSection';
import LocationSection from './LocationSection';
import RegistrationSection from './RegistrationSection';
import WhatsAppAssistant from './WhatsAppAssistant';

declare global {
  interface Window {
    dataLayer: any[];
  }
}

export default function LandingPage() {
  useEffect(() => {
    const hasTrackedHomeView = sessionStorage.getItem('home_page_tracked');

    if (!hasTrackedHomeView) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'home_page_view',
        page_path: window.location.pathname,
        page_title: 'PROFILE - Students Conclave 2026',
        timestamp: new Date().toISOString()
      });

      sessionStorage.setItem('home_page_tracked', 'true');
    }
  }, []);

  return (
    <div className="min-h-screen bg-deep-charcoal overflow-x-hidden">
      <AnimatedBackground />

      <Navigation />

      <main className="relative z-10">
        <HeroSection />
        <AboutSection />
        <PreProgrammesSection />
        <LocationSection />
        <RegistrationSection />
      </main>

      <footer className="relative z-10 bg-deep-charcoal/50 border-t border-electric-teal/20 py-8 mt-24">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center gap-6">
            <div className="flex items-center gap-8 justify-center">
              <img
                src="/96f2d633-0917-4e83-9b2d-da076f8d1adf_(1).png"
                alt="Organization Logo 1"
                className="h-16 w-auto object-contain"
              />
              <img
                src="/d_logo_(1).png"
                alt="Organization Logo 2"
                className="h-12 w-auto object-contain rounded-lg"
              />
            </div>

            <div className="text-center">
              <p className="text-[#E0E0E0]/70 text-sm">
                Organized by <span className="text-electric-teal font-semibold">MSM-IGM Kerala</span>
              </p>
              <p className="text-[#E0E0E0]/60 text-xs mt-2">
                &copy; 2026 PROFILE. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>

      <WhatsAppAssistant />
    </div>
  );
}
