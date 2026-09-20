/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ClinicalTelemetrySection } from './components/ClinicalTelemetrySection';
import { StatsBanner } from './components/StatsBanner';
import { HowItWorksSection } from './components/HowItWorksSection';
import { BenefitsSection } from './components/BenefitsSection';
import { DonationCentersMap } from './components/DonationCentersMap';
import { TestimonialsSection } from './components/TestimonialsSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { EmergencyDispatchModal } from './components/EmergencyDispatchModal';
import { DonorRegistrationModal } from './components/DonorRegistrationModal';
import { HospitalVerifyModal } from './components/HospitalVerifyModal';
import { LoginModal } from './components/LoginModal';
import { LoginPage } from './components/LoginPage';
import { RegisterPage } from './components/RegisterPage';
import { Donor, BloodGroup } from './types';
import { MOCK_DONORS } from './data/mockData';
import { CheckCircle2, Siren } from 'lucide-react';

export default function App() {
  const [currentView, setCurrentView] = useState<'home' | 'login' | 'register'>('home');
  // Start with verified staff mode enabled so hospital reviewers can immediately test direct contact, with toggle anytime
  const [isVerifiedStaff, setIsVerifiedStaff] = useState<boolean>(true);
  const [emergencyModalOpen, setEmergencyModalOpen] = useState<boolean>(false);
  const [registerModalOpen, setRegisterModalOpen] = useState<boolean>(false);
  const [verifyModalOpen, setVerifyModalOpen] = useState<boolean>(false);
  const [loginModalOpen, setLoginModalOpen] = useState<boolean>(false);
  const [preselectedDonor, setPreselectedDonor] = useState<Donor | null>(null);
  const [activeToast, setActiveToast] = useState<{ message: string; type: 'success' | 'alert' } | null>(null);
  const [donorsList, setDonorsList] = useState<Donor[]>(MOCK_DONORS);

  const showToast = (message: string, type: 'success' | 'alert' = 'success') => {
    setActiveToast({ message, type });
    setTimeout(() => {
      setActiveToast(null);
    }, 4500);
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleToggleVerification = () => {
    if (!isVerifiedStaff) {
      setVerifyModalOpen(true);
    } else {
      setIsVerifiedStaff(false);
      showToast('Hospital staff mode locked. Donor contact numbers are now masked.', 'alert');
    }
  };

  const handleConfirmVerification = () => {
    setIsVerifiedStaff(true);
    showToast('Hospital ER credentials verified. Emergency direct contact & dispatch unlocked.');
  };

  const handleLoginSuccess = (role: 'staff' | 'donor', identifier: string) => {
    if (role === 'staff') {
      setIsVerifiedStaff(true);
      showToast(`Authenticated as Hospital Staff (${identifier}). Emergency direct dispatch unlocked.`);
    } else {
      showToast(`Welcome back! Logged in as ${identifier}.`);
    }
  };

  const handleOpenEmergencyWithDonor = (donor: Donor) => {
    setPreselectedDonor(donor);
    setEmergencyModalOpen(true);
  };

  const handleOpenGeneralEmergency = () => {
    setPreselectedDonor(null);
    setEmergencyModalOpen(true);
  };

  const handleDispatchSuccess = (details: { bloodGroup: BloodGroup; hospital: string; units: number }) => {
    showToast(`Code Red Broadcast Transmitted: ${details.units} units of ${details.bloodGroup} requested at ${details.hospital}`);
  };

  const handleRegisterDonorSuccess = (newDonor: Donor) => {
    setDonorsList((prev) => [newDonor, ...prev]);
    showToast(`Welcome ${newDonor.name}! Your ${newDonor.bloodGroup} profile is now active on the network.`, 'success');
  };

  const handleRegisterHospitalSuccess = (hospitalName: string, regNo: string) => {
    setIsVerifiedStaff(true);
    showToast(`Hospital Registered: ${hospitalName} (${regNo}) is now verified for emergency trauma triage.`, 'success');
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col selection:bg-rose-600 selection:text-white">
      {/* Toast Notification Banner */}
      {activeToast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md animate-bounce">
          <div className={`flex items-center gap-3 rounded-2xl p-4 shadow-2xl border backdrop-blur-xl ${
            activeToast.type === 'success'
              ? 'bg-neutral-900/95 border-emerald-500/60 text-emerald-200'
              : 'bg-rose-950/95 border-rose-600/60 text-rose-200'
          }`}>
            {activeToast.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
            ) : (
              <Siren className="h-5 w-5 text-rose-400 shrink-0 animate-pulse" />
            )}
            <p className="text-xs font-semibold">{activeToast.message}</p>
          </div>
        </div>
      )}

      {currentView === 'login' ? (
        <LoginPage
          onBackToHome={() => setCurrentView('home')}
          onLoginSuccess={(role, identifier) => {
            handleLoginSuccess(role, identifier);
            setCurrentView('home');
          }}
          onSwitchToRegister={() => setCurrentView('register')}
        />
      ) : currentView === 'register' ? (
        <RegisterPage
          onBackToHome={() => setCurrentView('home')}
          onSwitchToLogin={() => setCurrentView('login')}
          onRegisterDonorSuccess={(donor) => {
            handleRegisterDonorSuccess(donor);
            setCurrentView('home');
          }}
          onRegisterHospitalSuccess={(name, reg) => {
            handleRegisterHospitalSuccess(name, reg);
            setCurrentView('home');
          }}
        />
      ) : (
        <>
          {/* Main Top Header */}
          <Navbar
            onOpenLoginModal={() => setCurrentView('login')}
            onOpenRegisterModal={() => setCurrentView('register')}
            onNavigateHome={() => scrollToSection('hero')}
          />

          {/* Main Body */}
          <main className="flex-1">
            {/* 1. Hero Section matching Template from Image 1 with existing parameters */}
            <HeroSection />

            {/* 2. Clinical Telemetry & Trauma Command Center (positioned below Hero Section) */}
            <ClinicalTelemetrySection 
              onDirectEmergencyCall={handleOpenGeneralEmergency}
            />

            {/* 3. Clinical Stat Callouts */}
            <StatsBanner />

            {/* 3. How It Works Section (Dual Path for Hospitals & Donors) */}
            <HowItWorksSection />

            {/* 4. Benefits Section (For Donors & Recipients with Donor Imagery) */}
            <BenefitsSection />

            {/* 5. Interactive Map: Nearby Donation Centers with Live Stock Levels */}
            <DonationCentersMap />

            {/* 6. Testimonials Section */}
            <TestimonialsSection />

            {/* 7. Frequently Asked Questions (Accordion matching Reference Image) */}
            <FaqSection />
          </main>

          {/* Footer */}
          <Footer
            onNavigate={scrollToSection}
            onOpenEmergencyModal={handleOpenGeneralEmergency}
            onOpenRegisterModal={() => setCurrentView('register')}
            onOpenLogin={() => setCurrentView('login')}
          />
        </>
      )}

      {/* Modals */}
      <EmergencyDispatchModal
        isOpen={emergencyModalOpen}
        onClose={() => setEmergencyModalOpen(false)}
        preselectedDonor={preselectedDonor}
        onDispatchSuccess={handleDispatchSuccess}
      />

      <DonorRegistrationModal
        isOpen={registerModalOpen}
        onClose={() => setRegisterModalOpen(false)}
        onRegisterDonor={handleRegisterDonorSuccess}
      />

      <HospitalVerifyModal
        isOpen={verifyModalOpen}
        onClose={() => setVerifyModalOpen(false)}
        onVerify={handleConfirmVerification}
      />

      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        onSwitchToRegister={() => {
          setLoginModalOpen(false);
          setCurrentView('register');
        }}
      />
    </div>
  );
}
