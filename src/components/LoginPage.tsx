import React, { useState } from 'react';
import { 
  Eye, 
  EyeOff, 
  ArrowLeft, 
  ArrowRight, 
  RotateCw, 
  Share2, 
  Plus, 
  Layers, 
  Lock, 
  ShieldCheck,
  Check,
  Stethoscope,
  HeartHandshake
} from 'lucide-react';

import { DonorAccountRecord, HospitalAccountRecord } from '../types';

interface LoginPageProps {
  onBackToHome: () => void;
  onLoginSuccess: (
    role: 'staff' | 'donor',
    identifier: string,
    matchedHospital?: HospitalAccountRecord,
    matchedDonor?: DonorAccountRecord
  ) => void;
  onSwitchToRegister: () => void;
  storedDonors?: DonorAccountRecord[];
  storedHospitals?: HospitalAccountRecord[];
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onBackToHome,
  onLoginSuccess,
  onSwitchToRegister,
  storedDonors = [],
  storedHospitals = [],
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginType, setLoginType] = useState<'staff' | 'donor'>('staff');
  const [isLoading, setIsLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const query = username.trim().toLowerCase();
      let displayLabel = username.trim();

      if (loginType === 'staff') {
        const matchedHospital = storedHospitals.find(
          (h) =>
            h.username.toLowerCase() === query ||
            h.officialEmail.toLowerCase() === query ||
            h.registrationNumber.toLowerCase() === query ||
            h.authorizedPersonEmail.toLowerCase() === query
        );
        displayLabel = matchedHospital
          ? `${matchedHospital.name} (${matchedHospital.registrationNumber})`
          : displayLabel || storedHospitals[0]?.name || 'Dr. Claire Beauchamp';
        onLoginSuccess(loginType, displayLabel, matchedHospital);
      } else {
        const matchedDonor = storedDonors.find(
          (d) =>
            d.username.toLowerCase() === query ||
            d.email.toLowerCase() === query ||
            d.mobileNumber === username.trim()
        );
        displayLabel = matchedDonor
          ? `${matchedDonor.fullName} • ${matchedDonor.bloodGroup}`
          : displayLabel || storedDonors[0]?.fullName || 'Alex Mercer';
        onLoginSuccess(loginType, displayLabel, undefined, matchedDonor);
      }
    }, 600);
  };

  const handleForgotPassword = () => {
    setToastMessage('A secure reset link has been dispatched to your verified email/phone.');
    setTimeout(() => setToastMessage(null), 4000);
  };

  return (
    <div className="min-h-screen bg-[#e8ebe8] p-3 sm:p-6 md:p-10 flex flex-col justify-center items-center font-sans">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-6 z-50 animate-fade-in rounded-xl bg-neutral-900 text-white px-5 py-3 shadow-xl border border-neutral-700 text-xs sm:text-sm flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Browser Window Mockup Container as in the reference screenshot */}
      <div className="w-full max-w-6xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-neutral-300/80 overflow-hidden flex flex-col">
        {/* Top Browser Toolbar */}
        <div className="bg-[#f6f6f6] border-b border-neutral-200/90 px-4 py-3 flex items-center justify-between text-neutral-600 select-none">
          {/* Navigation Controls */}
          <div className="flex items-center gap-2">
            {/* Back / Forward Controls */}
            <div className="flex items-center gap-1 text-neutral-400">
              <button 
                onClick={onBackToHome}
                className="p-1.5 rounded-md hover:bg-neutral-200 text-neutral-600 transition flex items-center gap-1 text-xs"
                title="Back to Crimson Crew portal"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button 
                className="p-1.5 rounded-md text-neutral-300 cursor-not-allowed"
                disabled
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Centered URL Address Bar */}
          <div className="flex-1 max-w-md mx-3">
            <div className="flex items-center justify-between bg-white border border-neutral-200 rounded-lg px-3 py-1 text-xs text-neutral-600 shadow-sm">
              <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
                <Lock className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span className="text-neutral-500 font-medium">https://crimsoncrew.health/login</span>
              </div>
              <button 
                onClick={() => {
                  setUsername('');
                  setPassword('');
                }}
                title="Reload page"
                className="text-neutral-400 hover:text-neutral-700 p-0.5"
              >
                <RotateCw className="h-3 w-3" />
              </button>
            </div>
          </div>

          {/* Right Window Actions */}
          <div className="flex items-center gap-3 text-neutral-500">
            <button 
              onClick={onBackToHome} 
              className="hidden sm:flex items-center gap-1.5 text-xs text-rose-600 hover:text-rose-700 font-semibold px-2 py-1 rounded-md hover:bg-rose-50 transition"
            >
              <HeartHandshake className="h-3.5 w-3.5" />
              <span>Back to Portal</span>
            </button>
            <button 
              onClick={onBackToHome}
              className="p-1 hover:bg-neutral-200 rounded text-neutral-500" 
              title="Share"
            >
              <Share2 className="h-4 w-4" />
            </button>
            <button 
              onClick={onBackToHome}
              className="p-1 hover:bg-neutral-200 rounded text-neutral-500" 
              title="New Tab"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button 
              onClick={onBackToHome}
              className="p-1 hover:bg-neutral-200 rounded text-neutral-500" 
              title="Tabs"
            >
              <Layers className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Main Content: Split Grid matching reference screenshot */}
        <div className="p-6 sm:p-10 md:p-14 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* LEFT COLUMN: Login Form */}
          <div className="lg:col-span-5 flex flex-col justify-center max-w-md mx-auto w-full">
            {/* Header Titles */}
            <div className="mb-6 sm:mb-8">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
                Welcome back!
              </h1>
              <p className="mt-2.5 text-xs sm:text-sm text-neutral-500 leading-relaxed">
                Simplify your workflow and boost emergency response with <span className="font-semibold text-neutral-800">Crimson Crew</span>. Get started for free.
              </p>

              {/* Role Toggle Selector */}
              <div className="mt-4 flex items-center p-1 bg-neutral-100 rounded-full border border-neutral-200">
                <button
                  type="button"
                  onClick={() => setLoginType('staff')}
                  className={`flex-1 py-1.5 px-3 rounded-full text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                    loginType === 'staff'
                      ? 'bg-white text-neutral-900 shadow-sm border border-neutral-200/80'
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  <Stethoscope className="h-3 w-3 text-rose-600" />
                  <span>Hospital Staff</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLoginType('donor')}
                  className={`flex-1 py-1.5 px-3 rounded-full text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                    loginType === 'donor'
                      ? 'bg-white text-neutral-900 shadow-sm border border-neutral-200/80'
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  <ShieldCheck className="h-3 w-3 text-emerald-600" />
                  <span>Blood Donor</span>
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              {/* Username Input with pill styling */}
              <div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={loginType === 'staff' ? 'Username or Hospital ID' : 'Username or Email'}
                  className="w-full rounded-full border border-neutral-300/90 bg-white px-5 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900 transition-all shadow-sm"
                />
              </div>

              {/* Password Input with eye toggle and pill styling */}
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full rounded-full border border-neutral-300/90 bg-white pl-5 pr-12 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900 transition-all shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 p-1 transition"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              {/* Forgot Password Right-aligned Link */}
              <div className="flex justify-end pt-0.5">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs font-medium text-neutral-600 hover:text-neutral-900 hover:underline transition"
                >
                  Forgot Password?
                </button>
              </div>

              {/* Big Solid Black Pill Button: Login */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-full bg-neutral-950 hover:bg-neutral-800 text-white font-semibold py-3 text-sm transition-all duration-200 shadow-md active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                {isLoading ? (
                  <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <span>Login</span>
                )}
              </button>
            </form>

            {/* Divider: "or continue with" */}
            <div className="relative my-7 flex items-center justify-center">
              <div className="w-full border-t border-neutral-200" />
              <span className="absolute bg-white px-3 text-xs text-neutral-400 font-medium whitespace-nowrap">
                or continue with
              </span>
            </div>

            {/* 3 Circular Social / SSO Buttons matching reference screenshot */}
            <div className="flex items-center justify-center gap-4">
              {/* Google Button */}
              <button
                type="button"
                onClick={() => {
                  onLoginSuccess(loginType, 'google-user@hospital.net');
                }}
                className="h-11 w-11 rounded-full bg-black text-white hover:bg-neutral-800 flex items-center justify-center transition shadow-sm hover:scale-105 active:scale-95 cursor-pointer"
                title="Continue with Google"
              >
                <span className="font-bold text-sm tracking-tighter">G</span>
              </button>

              {/* Apple Button */}
              <button
                type="button"
                onClick={() => {
                  onLoginSuccess(loginType, 'apple-user@appleid.com');
                }}
                className="h-11 w-11 rounded-full bg-black text-white hover:bg-neutral-800 flex items-center justify-center transition shadow-sm hover:scale-105 active:scale-95 cursor-pointer"
                title="Continue with Apple"
              >
                {/* Clean Apple SVG icon */}
                <svg className="h-4 w-4 fill-current mb-0.5" viewBox="0 0 170 170">
                  <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.7-3.04-7.69-7.75-11.96-14.13-5.77-8.6-10.27-18.42-13.5-29.47-3.23-11.05-4.85-21.84-4.85-32.37 0-14.34 3.7-26.06 11.09-35.16 7.4-9.1 16.59-13.78 27.57-14.04 4.58 0 9.8 1.25 15.65 3.76 5.86 2.51 9.69 3.82 11.51 3.94 1.45-.12 5.58-1.55 12.39-4.29 6.81-2.74 12.44-3.82 16.9-3.24 12.5.75 22.42 5.66 29.77 14.73-10.99 6.64-16.36 15.77-16.11 27.38.25 9.07 3.73 16.71 10.45 22.92 6.72 6.21 14.74 9.77 24.06 10.68-2.22 6.8-4.99 14.04-8.31 21.72zM119.22 31.84c0-7.72 2.76-14.93 8.28-21.63 5.53-6.7 12.33-10.21 20.41-10.21.25 1.13.38 2.25.38 3.38 0 7.62-2.85 14.88-8.55 21.78-5.7 6.9-12.7 10.59-21.01 11.07.12-1.5.49-3.2.49-4.39z" />
                </svg>
              </button>

              {/* Facebook / Medical ID SSO Button */}
              <button
                type="button"
                onClick={() => {
                  onLoginSuccess(loginType, 'sso-medical-officer@healthnet.org');
                }}
                className="h-11 w-11 rounded-full bg-black text-white hover:bg-neutral-800 flex items-center justify-center transition shadow-sm hover:scale-105 active:scale-95 cursor-pointer"
                title="Continue with Medical SSO"
              >
                {/* Medical Badge / SSO Icon */}
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                </svg>
              </button>
            </div>

            {/* Bottom Register Prompt */}
            <div className="mt-8 text-center text-xs text-neutral-600">
              Not a member?{' '}
              <button
                type="button"
                onClick={() => {
                  onBackToHome();
                  onSwitchToRegister();
                }}
                className="font-bold text-emerald-700 hover:text-emerald-800 hover:underline transition cursor-pointer"
              >
                Register now
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: Illustrated Card Container with Blood Donation Theme from First Image */}
          <div className="lg:col-span-7">
            <div className="w-full rounded-[28px] sm:rounded-[36px] bg-[#fdf5f6] p-6 sm:p-10 md:p-12 relative flex flex-col items-center justify-between min-h-[480px] sm:min-h-[540px] overflow-hidden border border-rose-950/5 shadow-inner">
              
              {/* Blood Donation Illustration Stage based on the First Image */}
              <div className="relative w-full max-w-lg h-[310px] sm:h-[350px] flex items-center justify-center select-none">
                <svg viewBox="0 0 500 420" className="w-full h-full drop-shadow-sm">
                  {/* Soft Circular Radial Aura Background */}
                  <defs>
                    <radialGradient id="softAura" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#fee2e2" stopOpacity="0.9" />
                      <stop offset="70%" stopColor="#fae8ee" stopOpacity="0.7" />
                      <stop offset="100%" stopColor="#fdf2f8" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="bloodBagGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#f43f5e" />
                      <stop offset="40%" stopColor="#e11d48" />
                      <stop offset="100%" stopColor="#9f1239" />
                    </linearGradient>
                  </defs>

                  {/* Circular Background Glow */}
                  <circle cx="250" cy="210" r="165" fill="url(#softAura)" />

                  {/* Soft Decorative Botanical Leaves on Top Right */}
                  <path
                    d="M375 75 C410 115, 435 180, 405 240 C385 200, 385 140, 375 75 Z"
                    fill="#f472b6"
                    opacity="0.35"
                  />
                  <path
                    d="M400 120 C425 160, 445 210, 425 260 C405 220, 405 170, 400 120 Z"
                    fill="#fb7185"
                    opacity="0.3"
                  />

                  {/* Top-Left: Heartbeat Monitor on Stand */}
                  <line x1="125" y1="125" x2="125" y2="350" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx="125" cy="350" r="4" fill="#f43f5e" />
                  {/* Red Heart */}
                  <path
                    d="M125 128 C125 128, 88 98, 88 70 C88 50, 105 40, 125 56 C145 40, 162 50, 162 70 C162 98, 125 128, 125 128 Z"
                    fill="#e11d48"
                  />
                  {/* Crisp White ECG Pulse Waveform Line inside Heart */}
                  <path
                    d="M96 72 L110 72 L114 60 L120 84 L126 64 L130 76 L134 72 L154 72"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* CENTER: Giant Blood Donation IV Bag */}
                  {/* Top Hanger Loop */}
                  <rect x="220" y="55" width="60" height="24" rx="10" fill="#ffffff" stroke="#e11d48" strokeWidth="3" />
                  <rect x="235" y="62" width="30" height="10" rx="5" fill="#fdf2f8" />
                  {/* Bulbous Shaped Blood Bag */}
                  <path
                    d="M195 85 C175 85, 162 105, 168 145 C174 180, 165 215, 170 265 C176 315, 202 342, 250 342 C298 342, 324 315, 330 265 C335 215, 326 180, 332 145 C338 105, 325 85, 305 85 Z"
                    fill="url(#bloodBagGrad)"
                  />
                  {/* Highlight sheen along left inner edge */}
                  <path
                    d="M182 120 C176 160, 176 235, 184 285"
                    stroke="#ffffff"
                    strokeWidth="4"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.4"
                  />
                  {/* White Medical Label on the Bag */}
                  <rect x="202" y="140" width="96" height="110" rx="8" fill="#ffffff" />
                  {/* Top Header Bars on Label */}
                  <rect x="214" y="155" width="72" height="11" rx="4" fill="#e11d48" />
                  <rect x="214" y="173" width="72" height="9" rx="4" fill="#e11d48" />
                  {/* Status Box & Barcode Details */}
                  <rect x="214" y="196" width="30" height="30" rx="4" fill="#be123c" />
                  <rect x="252" y="200" width="34" height="4.5" rx="2" fill="#cbd5e1" />
                  <rect x="252" y="210" width="34" height="4.5" rx="2" fill="#cbd5e1" />
                  <rect x="252" y="220" width="22" height="4.5" rx="2" fill="#cbd5e1" />
                  {/* Bottom Sealing Port */}
                  <rect x="238" y="340" width="24" height="15" rx="4" fill="#be123c" />
                  {/* Red Loop Tubing connecting Bag to Donor's Arm */}
                  <path
                    d="M250 355 C250 385, 220 395, 175 385 C140 378, 125 330, 125 320"
                    fill="none"
                    stroke="#e11d48"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M242 355 C242 388, 275 398, 320 390 C355 382, 355 350, 355 315 L355 285"
                    fill="none"
                    stroke="#e11d48"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />

                  {/* LEFT: Healthcare Specialist / Doctor */}
                  {/* Dark flowing ponytail hair */}
                  <path
                    d="M138 135 C115 130, 80 150, 76 195 C72 225, 82 255, 108 265 C92 245, 92 215, 104 185 C108 170, 124 150, 142 145 C152 140, 148 130, 138 135 Z"
                    fill="#1e1b4b"
                  />
                  {/* Face & Ear */}
                  <circle cx="134" cy="155" r="14" fill="#fed7aa" />
                  <path d="M128 145 C132 142, 142 145, 142 152 C138 152, 132 150, 128 145 Z" fill="#1e1b4b" />
                  {/* Facial Details */}
                  <circle cx="140" cy="154" r="1.5" fill="#1e1b4b" />
                  <path d="M138 160 Q142 163 145 160" stroke="#1e1b4b" strokeWidth="1.2" fill="none" strokeLinecap="round" />

                  {/* Inner Royal Blue Blouse */}
                  <path d="M126 170 L144 170 L146 210 L126 210 Z" fill="#2563eb" />
                  {/* Light Teal-White Clinical Lab Coat */}
                  <path
                    d="M112 174 C122 168, 148 168, 158 174 L165 255 C155 260, 132 260, 102 255 Z"
                    fill="#a7f3d0"
                  />
                  {/* Coat Lapels */}
                  <path d="M120 172 L130 215 L110 248 L100 242 Z" fill="#99f6e4" />
                  <path d="M144 172 L134 215 L154 248 L164 242 Z" fill="#99f6e4" />
                  {/* Dark Pencil Skirt */}
                  <path d="M118 250 L148 250 L142 298 L122 298 Z" fill="#0f172a" />
                  {/* Legs */}
                  <path d="M127 298 L127 355 L118 370" stroke="#fed7aa" strokeWidth="6" strokeLinecap="round" />
                  <path d="M138 298 L138 355 L148 370" stroke="#fed7aa" strokeWidth="6" strokeLinecap="round" />
                  {/* High Heels */}
                  <path d="M112 370 L128 370 L125 362 Z" fill="#0f172a" />
                  <path d="M142 370 L158 370 L155 362 Z" fill="#0f172a" />

                  {/* Doctor's Right Arm holding Blue Medical Clipboard */}
                  <path d="M122 178 L138 212 L158 212" stroke="#a7f3d0" strokeWidth="8" strokeLinecap="round" fill="none" />
                  {/* Navy Clipboard */}
                  <rect x="148" y="196" width="30" height="42" rx="3" fill="#1d4ed8" transform="rotate(-10 148 196)" />
                  <rect x="153" y="202" width="22" height="32" rx="2" fill="#ffffff" transform="rotate(-10 153 202)" />
                  <line x1="157" y1="210" x2="171" y2="207" stroke="#93c5fd" strokeWidth="2" />
                  <line x1="157" y1="218" x2="171" y2="215" stroke="#93c5fd" strokeWidth="2" />
                  <line x1="157" y1="226" x2="167" y2="224" stroke="#93c5fd" strokeWidth="2" />
                  {/* Doctor's Left Arm Pointing Gracefully toward Donor & Bag */}
                  <path d="M142 178 C160 184, 180 188, 208 188" stroke="#a7f3d0" strokeWidth="8" strokeLinecap="round" fill="none" />
                  <circle cx="212" cy="188" r="4.5" fill="#fed7aa" />

                  {/* RIGHT: Blood Donor & Ergonomic Transfusion Armchair */}
                  {/* Chair Angled Backrest */}
                  <path d="M390 225 L355 295 L410 295 L425 235 Z" fill="#1e293b" />
                  {/* Padded Headrest */}
                  <rect x="395" y="210" width="32" height="22" rx="6" fill="#0f172a" transform="rotate(-24 395 210)" />
                  {/* Chair Seat */}
                  <path d="M335 295 L415 295 L405 330 L320 330 Z" fill="#0f172a" />
                  {/* Elevated Leg Rest Extension */}
                  <path d="M335 295 L255 330 L260 350 L325 325 Z" fill="#1e293b" />
                  {/* Chair Base and Floor Pedestal */}
                  <rect x="295" y="325" width="105" height="48" rx="4" fill="#0f172a" />
                  <rect x="330" y="342" width="38" height="15" fill="#334155" />
                  <rect x="275" y="372" width="145" height="12" rx="5" fill="#1e293b" />
                  {/* Padded Armrest */}
                  <rect x="320" y="270" width="60" height="13" rx="6.5" fill="#334155" stroke="#1e293b" strokeWidth="1.5" />

                  {/* Donor's Head resting peacefully back */}
                  <circle cx="384" cy="222" r="14" fill="#fed7aa" />
                  {/* Hair */}
                  <path d="M374 212 C384 205, 398 212, 396 226 C390 222, 384 218, 374 212 Z" fill="#1e1b4b" />
                  {/* Calm Eyes & Relaxed Expression */}
                  <path d="M378 223 Q382 225 385 223" stroke="#1e1b4b" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                  {/* Sky-Blue T-Shirt */}
                  <path d="M374 232 L342 295 L372 300 L394 246 Z" fill="#38bdf8" />
                  {/* Navy Trousers extending along reclined leg rest */}
                  <path d="M346 295 L252 334 L255 352 L346 315 Z" fill="#0f172a" />
                  {/* Sneakers on footrest */}
                  <path d="M252 334 L236 329 L238 348 L255 352 Z" fill="#1e293b" />
                  <path d="M236 329 L231 341 L238 344 Z" fill="#ffffff" />
                  {/* Donor's Arm Extended on Armrest donating blood */}
                  <path d="M362 248 L330 270 L288 270" stroke="#fed7aa" strokeWidth="9.5" strokeLinecap="round" fill="none" />
                  {/* Sterile White Compression Dressing on Elbow */}
                  <rect x="310" y="265" width="11" height="11" rx="2.5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
                  {/* IV Needle Connection Point */}
                  <circle cx="315" cy="270" r="2.5" fill="#e11d48" />
                  {/* Blood Tubing running from the arm into the collection bag */}
                  <path
                    d="M315 271 C315 325, 282 375, 242 355"
                    fill="none"
                    stroke="#e11d48"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              {/* Bottom Tagline underneath without slide carousel */}
              <div className="w-full mt-4 text-center">
                <h3 className="text-lg sm:text-2xl font-bold text-neutral-900 max-w-sm mx-auto leading-snug tracking-tight">
                  Make your work easier and organized with Crimson Crew
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-neutral-500 max-w-xs sm:max-w-sm mx-auto">
                  Streamlined clinical triage and automated emergency blood donor matching.
                </p>
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
