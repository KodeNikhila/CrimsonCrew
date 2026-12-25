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
import { HospitalDashboard } from './components/HospitalDashboard';
import { DonorDashboard } from './components/DonorDashboard';
import { CrewLoginPage } from './components/CrewLoginPage';
import { CrewConsole } from './components/CrewConsole';
import {
  Donor,
  BloodGroup,
  CrewSession,
  DonorAccountRecord,
  HospitalAccountRecord,
  PortalBloodRequest,
  WebsiteReview,
} from './types';
import { MOCK_DONORS } from './data/mockData';
import {
  loadStoredDonors,
  loadStoredHospitals,
  saveStoredDonors,
  saveStoredHospitals,
  resetStoredDatasets,
} from './data/storedAccounts';
import { loadRequests, saveRequests } from './data/dashboardStore';
import { loadWebsiteReviews, saveWebsiteReviews } from './data/crewStore';
import { CheckCircle2, Siren } from 'lucide-react';

export default function App() {
  const [currentView, setCurrentView] = useState<
    | 'home'
    | 'login'
    | 'register'
    | 'hospital-dashboard'
    | 'donor-dashboard'
    | 'crew-login'
    | 'crew-console'
  >('home');
  // Start with verified staff mode enabled so hospital reviewers can immediately test direct contact, with toggle anytime
  const [isVerifiedStaff, setIsVerifiedStaff] = useState<boolean>(true);
  const [emergencyModalOpen, setEmergencyModalOpen] = useState<boolean>(false);
  const [registerModalOpen, setRegisterModalOpen] = useState<boolean>(false);
  const [verifyModalOpen, setVerifyModalOpen] = useState<boolean>(false);
  const [loginModalOpen, setLoginModalOpen] = useState<boolean>(false);
  const [preselectedDonor, setPreselectedDonor] = useState<Donor | null>(null);
  const [activeToast, setActiveToast] = useState<{ message: string; type: 'success' | 'alert' } | null>(null);
  const [donorsList, setDonorsList] = useState<Donor[]>(MOCK_DONORS);
  const [storedDonors, setStoredDonors] = useState<DonorAccountRecord[]>(() => loadStoredDonors());
  const [storedHospitals, setStoredHospitals] = useState<HospitalAccountRecord[]>(() => loadStoredHospitals());
  const [activeHospital, setActiveHospital] = useState<HospitalAccountRecord | null>(null);
  const [activeDonor, setActiveDonor] = useState<DonorAccountRecord | null>(null);
  const [crewSession, setCrewSession] = useState<CrewSession | null>(null);
  const [websiteReviews, setWebsiteReviews] = useState<WebsiteReview[]>(() => loadWebsiteReviews());
  const [portalRequests, setPortalRequests] = useState<PortalBloodRequest[]>(() => loadRequests());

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

  const handleLoginSuccess = (
    role: 'staff' | 'donor',
    identifier: string,
    matchedHospital?: HospitalAccountRecord,
    matchedDonor?: DonorAccountRecord
  ) => {
    const query = identifier.trim().toLowerCase();
    if (role === 'staff') {
      const hospitalAccount =
        matchedHospital ??
        storedHospitals.find(
          (h) =>
            h.username.toLowerCase() === query ||
            h.officialEmail.toLowerCase() === query ||
            h.registrationNumber.toLowerCase() === query ||
            h.name.toLowerCase() === query
        ) ??
        storedHospitals[0] ??
        null;
      setActiveHospital(hospitalAccount);
      setActiveDonor(null);
      setIsVerifiedStaff(true);
      setCurrentView('hospital-dashboard');
      showToast(
        `Authenticated as Hospital Staff (${hospitalAccount?.name || identifier}).`
      );
    } else {
      const donorAccount =
        matchedDonor ??
        storedDonors.find(
          (d) =>
            d.username.toLowerCase() === query ||
            d.email.toLowerCase() === query ||
            d.mobileNumber === identifier.trim() ||
            d.fullName.toLowerCase() === query
        ) ??
        storedDonors[0] ??
        null;
      setActiveDonor(donorAccount);
      setActiveHospital(null);
      setCurrentView('donor-dashboard');
      showToast(`Welcome back! Logged in as ${donorAccount?.fullName || identifier}.`);
    }
  };

  const handleLogout = () => {
    setActiveHospital(null);
    setActiveDonor(null);
    setCrewSession(null);
    setCurrentView('home');
    showToast('You have been logged out securely.');
  };

  const handleOpenCrew = () => {
    if (crewSession) {
      setCurrentView('crew-console');
    } else {
      setCurrentView('crew-login');
    }
  };

  const handleCrewLoginSuccess = (session: CrewSession) => {
    setCrewSession(session);
    setCurrentView('crew-console');
    showToast(`Welcome ${session.username}! Signed in to Crew Console.`);
  };

  const handleAddWebsiteReview = (review: WebsiteReview) => {
    setWebsiteReviews((prev) => {
      const updated = [review, ...prev];
      saveWebsiteReviews(updated);
      return updated;
    });
    showToast('Thank you! Your review and rating have been saved.', 'success');
  };

  const handleDeleteWebsiteReview = (id: string) => {
    setWebsiteReviews((prev) => {
      const updated = prev.filter((r) => r.id !== id);
      saveWebsiteReviews(updated);
      return updated;
    });
    showToast('Review removed.', 'alert');
  };

  const handleCreatePortalRequest = (req: PortalBloodRequest) => {
    setPortalRequests((prev) => {
      const updated = [req, ...prev];
      saveRequests(updated);
      return updated;
    });
  };

  const handleUpdatePortalRequestStatus = (
    id: string,
    status: PortalBloodRequest['status']
  ) => {
    setPortalRequests((prev) => {
      const updated = prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status,
              approvalStatus:
                status === 'Fulfilled'
                  ? ('Fulfilled' as const)
                  : status === 'Donor Accepted'
                  ? ('Approved' as const)
                  : r.approvalStatus,
            }
          : r
      );
      saveRequests(updated);
      return updated;
    });
  };

  const handleAcceptPortalRequest = (requestId: string, donorName: string, donorId?: string) => {
    setPortalRequests((prev) => {
      const updated = prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'Donor Accepted' as const,
              acceptedBy: donorName,
              declinedBy: donorId ? (r.declinedBy || []).filter((id) => id !== donorId) : r.declinedBy,
              approvalStatus: 'Pending Review' as const,
              appointmentDate: r.appointmentDate || r.requiredDate || r.createdAt.slice(0, 10),
            }
          : r
      );
      saveRequests(updated);
      return updated;
    });
    showToast(`Thank you ${donorName}! The hospital has been notified of your response.`);
  };

  const handleDeclinePortalRequest = (requestId: string, donorId: string, donorName?: string) => {
    setPortalRequests((prev) => {
      const updated = prev.map((r) => {
        if (r.id !== requestId) return r;
        const declined = Array.from(new Set([...(r.declinedBy || []), donorId]));
        const wasAcceptedByThisDonor = donorName && r.acceptedBy === donorName;
        return {
          ...r,
          declinedBy: declined,
          ...(wasAcceptedByThisDonor
            ? {
                status: 'Open' as const,
                acceptedBy: undefined,
                approvalStatus: undefined,
                appointmentDate: undefined,
              }
            : {}),
        };
      });
      saveRequests(updated);
      return updated;
    });
    showToast('Request declined. You will not be scheduled for this donation.', 'alert');
  };

  const handleUpdateDonorRecord = (updatedDonor: DonorAccountRecord) => {
    setStoredDonors((prev) => {
      const updated = prev.map((d) => (d.id === updatedDonor.id ? updatedDonor : d));
      saveStoredDonors(updated);
      return updated;
    });
    setActiveDonor(updatedDonor);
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

  const handleRegisterDonorSuccess = (newDonor: Donor, record?: DonorAccountRecord) => {
    setDonorsList((prev) => [newDonor, ...prev]);
    if (record) {
      setStoredDonors((prev) => {
        const updated = [record, ...prev];
        saveStoredDonors(updated);
        return updated;
      });
    }
    showToast(`Welcome ${newDonor.name}! Your ${newDonor.bloodGroup} profile is now active and stored.`, 'success');
  };

  const handleRegisterHospitalSuccess = (hospitalName: string, regNo: string, record?: HospitalAccountRecord) => {
    setIsVerifiedStaff(true);
    if (record) {
      setStoredHospitals((prev) => {
        const updated = [record, ...prev];
        saveStoredHospitals(updated);
        return updated;
      });
    }
    showToast(`Hospital Registered: ${hospitalName} (${regNo}) is now stored and verified for emergency triage.`, 'success');
  };

  const handleResetDatasets = () => {
    const reset = resetStoredDatasets();
    setStoredDonors(reset.donors);
    setStoredHospitals(reset.hospitals);
    showToast('Stored directory reset to the 10 uploaded donor and 10 hospital seed records.', 'success');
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

      {currentView === 'crew-console' && crewSession ? (
        <CrewConsole
          session={crewSession}
          donors={storedDonors}
          hospitals={storedHospitals}
          bloodRequests={portalRequests}
          reviews={websiteReviews}
          onAddReview={handleAddWebsiteReview}
          onDeleteReview={handleDeleteWebsiteReview}
          onResetDatasets={handleResetDatasets}
          onOpenRegister={() => setCurrentView('register')}
          onLogout={handleLogout}
          onNotify={showToast}
        />
      ) : currentView === 'crew-login' ? (
        <CrewLoginPage
          onBackToHome={() => setCurrentView('home')}
          onSuccess={handleCrewLoginSuccess}
        />
      ) : currentView === 'hospital-dashboard' && (activeHospital || storedHospitals[0]) ? (
        <HospitalDashboard
          hospital={activeHospital || storedHospitals[0]}
          donors={storedDonors}
          bloodRequests={portalRequests}
          onCreateRequest={handleCreatePortalRequest}
          onUpdateRequestStatus={handleUpdatePortalRequestStatus}
          onLogout={handleLogout}
          onNotify={showToast}
        />
      ) : currentView === 'donor-dashboard' && (activeDonor || storedDonors[0]) ? (
        <DonorDashboard
          donor={activeDonor || storedDonors[0]}
          hospitals={storedHospitals}
          bloodRequests={portalRequests}
          onUpdateDonor={handleUpdateDonorRecord}
          onAcceptRequest={handleAcceptPortalRequest}
          onDeclineRequest={handleDeclinePortalRequest}
          onLogout={handleLogout}
          onNotify={showToast}
        />
      ) : currentView === 'login' ? (
        <LoginPage
          onBackToHome={() => setCurrentView('home')}
          onLoginSuccess={handleLoginSuccess}
          onSwitchToRegister={() => setCurrentView('register')}
          storedDonors={storedDonors}
          storedHospitals={storedHospitals}
        />
      ) : currentView === 'register' ? (
        <RegisterPage
          onBackToHome={() => setCurrentView('home')}
          onSwitchToLogin={() => setCurrentView('login')}
          onRegisterDonorSuccess={(donor, record) => {
            handleRegisterDonorSuccess(donor, record);
            setCurrentView('home');
          }}
          onRegisterHospitalSuccess={(name, reg, record) => {
            handleRegisterHospitalSuccess(name, reg, record);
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
            onOpenCrew={handleOpenCrew}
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

            {/* 6. Testimonials & 5-Star Reviews Section */}
            <TestimonialsSection
              reviews={websiteReviews}
              onAddReview={handleAddWebsiteReview}
            />

            {/* 7. Frequently Asked Questions (Accordion matching Reference Image) */}
            <FaqSection />
          </main>

          {/* Footer */}
          <Footer
            onNavigate={scrollToSection}
            onOpenEmergencyModal={handleOpenGeneralEmergency}
            onOpenRegisterModal={() => setCurrentView('register')}
            onOpenLogin={() => setCurrentView('login')}
            onOpenCrew={handleOpenCrew}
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
