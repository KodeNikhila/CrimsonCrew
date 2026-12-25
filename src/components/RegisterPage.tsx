import React, { useState, useRef } from 'react';
import { 
  ArrowLeft, 
  ArrowRight, 
  RotateCw, 
  Share2, 
  Plus, 
  Layers, 
  Lock, 
  Building2, 
  UserCheck, 
  FileText, 
  ShieldCheck, 
  UploadCloud, 
  CheckCircle2, 
  AlertCircle, 
  Eye, 
  EyeOff, 
  Heart, 
  Sparkles,
  Phone,
  Mail,
  Calendar,
  Check,
  X,
  Stethoscope
} from 'lucide-react';
import { BloodGroup, Donor, DonorAccountRecord, HospitalAccountRecord } from '../types';

interface RegisterPageProps {
  onBackToHome: () => void;
  onSwitchToLogin: () => void;
  onRegisterDonorSuccess?: (donor: Donor, record?: DonorAccountRecord) => void;
  onRegisterHospitalSuccess?: (hospitalName: string, regNo: string, record?: HospitalAccountRecord) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onBackToHome,
  onSwitchToLogin,
  onRegisterDonorSuccess,
  onRegisterHospitalSuccess,
}) => {
  // Primary role toggle: 'hospital' | 'donor'
  const [accountType, setAccountType] = useState<'hospital' | 'donor'>('hospital');

  // Loading & feedback states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // OTP Verification states for Mobile
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [otpTimer, setOtpTimer] = useState(45);

  // Email verification status
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [emailVerificationSent, setEmailVerificationSent] = useState(false);

  // ==========================================
  // 1. HOSPITAL MANAGEMENT FORM STATE
  // ==========================================
  const [hospitalInfo, setHospitalInfo] = useState({
    name: '',
    type: 'Private' as 'Government' | 'Private' | 'Trust' | 'Other',
    regNumber: '',
    address: '',
    state: '',
    city: '',
    pincode: '',
    contactNumber: '',
    officialEmail: '',
  });

  const [authorizedPerson, setAuthorizedPerson] = useState({
    name: '',
    designation: 'Medical Superintendent' as 'Medical Superintendent' | 'Administrator' | 'Authorized Officer' | 'Other',
    mobileNumber: '',
    email: '',
  });

  const [legalVerification, setLegalVerification] = useState({
    regCertificateName: '' as string,
    regLicenseNumber: '',
    issuingAuthority: '',
    dateOfRegistration: '',
    expiryDate: '',
    operatesBloodCentre: false,
    // Conditional blood centre fields
    bloodCentreRegNumber: '',
    bloodCentreName: '',
    bloodCentreLicenceDocName: '' as string,
    bloodCentreContactNumber: '',
  });

  const [hospitalAccount, setHospitalAccount] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });

  // ==========================================
  // 2. INDIVIDUAL DONOR FORM STATE
  // ==========================================
  const [donorPersonal, setDonorPersonal] = useState({
    fullName: '',
    dobOrAge: '',
    gender: 'Male' as 'Male' | 'Female' | 'Other' | 'Prefer not to say',
    bloodGroup: 'O+' as BloodGroup,
    mobileNumber: '',
    email: '',
  });

  const [donorAddress, setDonorAddress] = useState({
    houseStreet: '',
    state: '',
    city: '',
    pincode: '',
  });

  const [donorAccount, setDonorAccount] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });

  // Drag & drop file upload references
  const hospitalCertRef = useRef<HTMLInputElement>(null);
  const bloodCentreDocRef = useRef<HTMLInputElement>(null);

  // Handle OTP Dispatch
  const handleSendOtp = () => {
    const targetPhone = accountType === 'hospital' ? authorizedPerson.mobileNumber : donorPersonal.mobileNumber;
    if (!targetPhone || targetPhone.length < 8) {
      setFormError('Please enter a valid mobile number first to receive your verification code.');
      return;
    }
    setFormError(null);
    setOtpSent(true);
    setOtpTimer(45);
    // Autofill demo simulation after 1 second
    setTimeout(() => {
      setOtpCode('482910');
    }, 1200);
  };

  const handleVerifyOtp = () => {
    if (otpCode.length >= 4) {
      setIsOtpVerified(true);
      setFormError(null);
    } else {
      setFormError('Please enter the complete OTP code received.');
    }
  };

  const handleSendEmailVerification = () => {
    setEmailVerificationSent(true);
    setTimeout(() => {
      setIsEmailVerified(true);
    }, 1500);
  };

  // Submission handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (accountType === 'hospital') {
      // Validate hospital required fields
      if (!hospitalInfo.name.trim()) return setFormError('Please enter Hospital Name');
      if (!hospitalInfo.regNumber.trim()) return setFormError('Please enter Hospital Registration Number');
      if (!hospitalInfo.address.trim()) return setFormError('Please enter Hospital Address');
      if (!hospitalInfo.state.trim()) return setFormError('Please select or enter State');
      if (!hospitalInfo.city.trim()) return setFormError('Please enter District / City');
      if (!hospitalInfo.pincode.trim()) return setFormError('Please enter Pincode');
      if (!hospitalInfo.contactNumber.trim()) return setFormError('Please enter Hospital Contact Number');
      if (!hospitalInfo.officialEmail.trim()) return setFormError('Please enter Official Email ID');

      if (!authorizedPerson.name.trim()) return setFormError("Please enter Authorized Person's Name");
      if (!authorizedPerson.mobileNumber.trim()) return setFormError('Please enter Official Mobile Number');
      if (!authorizedPerson.email.trim()) return setFormError('Please enter Official Email ID');

      if (!legalVerification.regLicenseNumber.trim()) return setFormError('Please enter Registration / License Number');
      if (!legalVerification.issuingAuthority.trim()) return setFormError('Please enter Issuing Authority');

      if (legalVerification.operatesBloodCentre) {
        if (!legalVerification.bloodCentreRegNumber.trim()) return setFormError('Please enter Blood Bank / Centre Registration Number');
        if (!legalVerification.bloodCentreName.trim()) return setFormError('Please enter Blood Centre Name');
      }

      if (!hospitalAccount.username.trim()) return setFormError('Please create a Username / Official Email');
      if (!hospitalAccount.password || hospitalAccount.password.length < 6) {
        return setFormError('Password must be at least 6 characters');
      }
      if (hospitalAccount.password !== hospitalAccount.confirmPassword) {
        return setFormError('Passwords do not match');
      }
      if (!isOtpVerified) {
        return setFormError('Please complete Mobile OTP Verification before creating hospital account.');
      }
      if (!hospitalAccount.agreeTerms) {
        return setFormError('You must agree to the Terms & Conditions and Privacy Policy.');
      }

      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        const newHospitalRecord: HospitalAccountRecord = {
          id: `hosp-${Date.now()}`,
          name: hospitalInfo.name.trim(),
          type: hospitalInfo.type,
          registrationNumber: hospitalInfo.regNumber.trim(),
          address: hospitalInfo.address.trim(),
          state: hospitalInfo.state.trim(),
          city: hospitalInfo.city.trim(),
          pincode: hospitalInfo.pincode.trim(),
          contactNumber: hospitalInfo.contactNumber.trim(),
          officialEmail: hospitalInfo.officialEmail.trim(),
          authorizedPersonName: authorizedPerson.name.trim(),
          designation: authorizedPerson.designation,
          authorizedPersonMobile: authorizedPerson.mobileNumber.trim(),
          authorizedPersonEmail: authorizedPerson.email.trim(),
          certificateFilename: legalVerification.regCertificateName || 'Uploaded certificate',
          licenseNumber: legalVerification.regLicenseNumber.trim(),
          issuingAuthority: legalVerification.issuingAuthority.trim(),
          dateOfRegistration: legalVerification.dateOfRegistration || new Date().toLocaleDateString('en-GB').replace(/\//g, '-'),
          expiryDate: legalVerification.expiryDate || 'N/A',
          operatesBloodCentre: legalVerification.operatesBloodCentre,
          bloodCentreRegNumber: legalVerification.operatesBloodCentre ? legalVerification.bloodCentreRegNumber.trim() : undefined,
          bloodCentreName: legalVerification.operatesBloodCentre ? legalVerification.bloodCentreName.trim() : undefined,
          bloodCentreLicenceDocName: legalVerification.operatesBloodCentre ? legalVerification.bloodCentreLicenceDocName : undefined,
          bloodCentreContactNumber: legalVerification.operatesBloodCentre ? legalVerification.bloodCentreContactNumber.trim() : undefined,
          username: hospitalAccount.username.trim(),
          otpStatus: isOtpVerified ? 'Verified (demo OTP)' : 'Pending verification',
          isTestRecord: false,
          registeredAt: new Date().toLocaleDateString('en-GB').replace(/\//g, '-'),
        };
        if (onRegisterHospitalSuccess) {
          onRegisterHospitalSuccess(hospitalInfo.name, hospitalInfo.regNumber, newHospitalRecord);
        }
        onBackToHome();
      }, 1000);

    } else {
      // Validate donor required fields
      if (!donorPersonal.fullName.trim()) return setFormError('Please enter Full Name');
      if (!donorPersonal.dobOrAge.trim()) return setFormError('Please enter Date of Birth or Age');
      if (!donorPersonal.mobileNumber.trim()) return setFormError('Please enter Mobile Number');
      if (!donorPersonal.email.trim()) return setFormError('Please enter Email Address');

      if (!donorAddress.state.trim()) return setFormError('Please enter State');
      if (!donorAddress.city.trim()) return setFormError('Please enter District / City');
      if (!donorAddress.pincode.trim()) return setFormError('Please enter Pincode');

      if (!donorAccount.username.trim()) return setFormError('Please create a Username');
      if (!donorAccount.password || donorAccount.password.length < 6) {
        return setFormError('Password must be at least 6 characters');
      }
      if (donorAccount.password !== donorAccount.confirmPassword) {
        return setFormError('Passwords do not match');
      }
      if (!isOtpVerified) {
        return setFormError('Please complete Mobile OTP verification before creating donor account.');
      }
      if (!donorAccount.agreeTerms) {
        return setFormError('You must agree to the Terms & Conditions and Privacy Policy.');
      }

      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        const parsedAge = parseInt(donorPersonal.dobOrAge.replace(/\D/g, '')) || 28;
        const newDonor: Donor = {
          id: `donor-${Date.now()}`,
          name: donorPersonal.fullName,
          bloodGroup: donorPersonal.bloodGroup,
          age: parsedAge,
          gender: donorPersonal.gender === 'Female' ? 'Female' : donorPersonal.gender === 'Other' ? 'Other' : 'Male',
          area: donorAddress.city || 'Metro District',
          address: `${donorAddress.houseStreet ? donorAddress.houseStreet + ', ' : ''}${donorAddress.city}, ${donorAddress.state} - ${donorAddress.pincode}`,
          distanceKm: 1.8,
          etaMinutes: 12,
          availability: 'Available Now',
          verified: true,
          lastDonatedDate: 'Just registered',
          donationCount: 1,
          phone: donorPersonal.mobileNumber,
          email: donorPersonal.email,
          antibodyScreened: true,
          plateletsEligible: true,
          avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=250',
          coordinates: { lat: 40.7580, lng: -73.9855 },
        };
        const newDonorRecord: DonorAccountRecord = {
          id: newDonor.id,
          fullName: donorPersonal.fullName.trim(),
          dateOfBirth: donorPersonal.dobOrAge.trim(),
          age: parsedAge,
          gender: donorPersonal.gender,
          bloodGroup: donorPersonal.bloodGroup,
          bloodGroupLabel: `${donorPersonal.bloodGroup} (${donorPersonal.bloodGroup.endsWith('+') ? 'Positive' : 'Negative'})`,
          mobileNumber: donorPersonal.mobileNumber.trim(),
          email: donorPersonal.email.trim(),
          houseStreet: donorAddress.houseStreet.trim() || 'Not specified',
          state: donorAddress.state.trim(),
          city: donorAddress.city.trim(),
          pincode: donorAddress.pincode.trim(),
          username: donorAccount.username.trim(),
          mobileOtpStatus: isOtpVerified ? 'Verified (demo OTP)' : 'Pending verification',
          emailVerificationStatus: isEmailVerified ? 'Verified (optional)' : 'Not verified - optional',
          consentStatus: donorAccount.agreeTerms ? 'Accepted Terms & Conditions' : 'Pending',
          isTestRecord: false,
          registeredAt: new Date().toLocaleDateString('en-GB').replace(/\//g, '-'),
        };
        if (onRegisterDonorSuccess) {
          onRegisterDonorSuccess(newDonor, newDonorRecord);
        }
        onBackToHome();
      }, 1000);
    }
  };

  return (
    <div className="min-h-screen bg-[#e8ebe8] p-3 sm:p-6 md:p-10 flex flex-col justify-center items-center font-sans">
      {/* Top Browser Container matching LoginPage aesthetic */}
      <div className="w-full max-w-6xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-neutral-300/80 overflow-hidden flex flex-col my-4">
        
        {/* Top Browser Toolbar (WITHOUT three colored dots as requested) */}
        <div className="bg-[#f6f6f6] border-b border-neutral-200/90 px-4 py-3 flex items-center justify-between text-neutral-600 select-none">
          {/* Navigation Controls */}
          <div className="flex items-center gap-1 text-neutral-400">
            <button 
              onClick={onBackToHome}
              className="p-1.5 rounded-md hover:bg-neutral-200 text-neutral-600 transition flex items-center gap-1 text-xs cursor-pointer"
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

          {/* Centered URL Address Bar */}
          <div className="flex-1 max-w-md mx-3">
            <div className="flex items-center justify-between bg-white border border-neutral-200 rounded-lg px-3 py-1 text-xs text-neutral-600 shadow-sm">
              <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
                <Lock className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span className="text-neutral-500 font-medium">https://crimsoncrew.health/register</span>
              </div>
              <button 
                onClick={() => {
                  setIsOtpVerified(false);
                  setOtpSent(false);
                }}
                title="Refresh form"
                className="text-neutral-400 hover:text-neutral-700 p-0.5 cursor-pointer"
              >
                <RotateCw className="h-3 w-3" />
              </button>
            </div>
          </div>

          {/* Right Window Actions */}
          <div className="flex items-center gap-3 text-neutral-500">
            <button 
              onClick={onBackToHome} 
              className="hidden sm:flex items-center gap-1.5 text-xs text-rose-600 hover:text-rose-700 font-semibold px-2 py-1 rounded-md hover:bg-rose-50 transition cursor-pointer"
            >
              <Heart className="h-3.5 w-3.5" />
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

        {/* Main Content Body */}
        <div className="p-6 sm:p-10 md:p-12 lg:p-14">
          
          {/* Header & Role Selector */}
          <div className="max-w-3xl mx-auto text-center mb-8 sm:mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold mb-3">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Crimson Crew Emergency Network Registration</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-neutral-900 tracking-tight">
              Create Your Verified Account
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-neutral-500 max-w-lg mx-auto">
              Choose your registration tier to begin. Hospital accounts undergo regulatory credential verification, while voluntary donors gain instant dispatch eligibility.
            </p>

            {/* Account Type Selector Tabs */}
            <div className="mt-6 p-1.5 bg-neutral-100 rounded-2xl border border-neutral-200 max-w-md mx-auto grid grid-cols-2 gap-1.5 shadow-inner">
              <button
                type="button"
                onClick={() => {
                  setAccountType('hospital');
                  setFormError(null);
                }}
                className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  accountType === 'hospital'
                    ? 'bg-white text-neutral-900 shadow-sm border border-neutral-200'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                <Building2 className={`h-4 w-4 ${accountType === 'hospital' ? 'text-rose-600' : 'text-neutral-400'}`} />
                <span>Hospital Management</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAccountType('donor');
                  setFormError(null);
                }}
                className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  accountType === 'donor'
                    ? 'bg-white text-neutral-900 shadow-sm border border-neutral-200'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                <Heart className={`h-4 w-4 ${accountType === 'donor' ? 'text-rose-600' : 'text-neutral-400'}`} />
                <span>Individual Donor</span>
              </button>
            </div>
          </div>

          {/* Form Error Banner */}
          {formError && (
            <div className="max-w-4xl mx-auto mb-6 p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs sm:text-sm flex items-center gap-2.5 animate-shake">
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* REGISTRATION FORM */}
          <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8">
            
            {/* ========================================================================= */}
            {/* HOSPITAL MANAGEMENT REGISTRATION SECTIONS                                */}
            {/* ========================================================================= */}
            {accountType === 'hospital' && (
              <div className="space-y-8">
                
                {/* 1. Hospital Information */}
                <div className="bg-neutral-50/80 border border-neutral-200/80 rounded-2xl p-5 sm:p-7 shadow-sm">
                  <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-neutral-200 text-neutral-900">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100 text-rose-700 text-xs font-bold">
                      1
                    </span>
                    <h2 className="text-base sm:text-lg font-bold">Hospital Information</h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Hospital Name */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Hospital Name <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={hospitalInfo.name}
                        onChange={(e) => setHospitalInfo({ ...hospitalInfo, name: e.target.value })}
                        placeholder="e.g. Metro Memorial Emergency Hospital"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>

                    {/* Hospital Type */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Hospital Type <span className="text-rose-600">*</span>
                      </label>
                      <select
                        value={hospitalInfo.type}
                        onChange={(e) => setHospitalInfo({ ...hospitalInfo, type: e.target.value as any })}
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      >
                        <option value="Government">Government</option>
                        <option value="Private">Private</option>
                        <option value="Trust">Trust</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    {/* Hospital Registration Number */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Hospital Registration Number <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={hospitalInfo.regNumber}
                        onChange={(e) => setHospitalInfo({ ...hospitalInfo, regNumber: e.target.value })}
                        placeholder="e.g. MED-REG-2024-8849"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>

                    {/* Hospital Address */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Hospital Address <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={hospitalInfo.address}
                        onChange={(e) => setHospitalInfo({ ...hospitalInfo, address: e.target.value })}
                        placeholder="Plot No. 42, Trauma Care Boulevard, Sector 12"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>

                    {/* State */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        State <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={hospitalInfo.state}
                        onChange={(e) => setHospitalInfo({ ...hospitalInfo, state: e.target.value })}
                        placeholder="e.g. California"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>

                    {/* District/City */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        District / City <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={hospitalInfo.city}
                        onChange={(e) => setHospitalInfo({ ...hospitalInfo, city: e.target.value })}
                        placeholder="e.g. San Francisco"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>

                    {/* Pincode */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Pincode <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={hospitalInfo.pincode}
                        onChange={(e) => setHospitalInfo({ ...hospitalInfo, pincode: e.target.value })}
                        placeholder="e.g. 94103"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>

                    {/* Hospital Contact Number */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Hospital Contact Number <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={hospitalInfo.contactNumber}
                        onChange={(e) => setHospitalInfo({ ...hospitalInfo, contactNumber: e.target.value })}
                        placeholder="+1 (555) 019-2834"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>

                    {/* Official Email ID */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Official Email ID <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={hospitalInfo.officialEmail}
                        onChange={(e) => setHospitalInfo({ ...hospitalInfo, officialEmail: e.target.value })}
                        placeholder="triage@metromemorial.health"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Authorized Person */}
                <div className="bg-neutral-50/80 border border-neutral-200/80 rounded-2xl p-5 sm:p-7 shadow-sm">
                  <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-neutral-200 text-neutral-900">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100 text-rose-700 text-xs font-bold">
                      2
                    </span>
                    <h2 className="text-base sm:text-lg font-bold">Authorized Person</h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Authorized Person's Name */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Authorized Person's Name <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={authorizedPerson.name}
                        onChange={(e) => setAuthorizedPerson({ ...authorizedPerson, name: e.target.value })}
                        placeholder="Dr. Claire Beauchamp"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>

                    {/* Designation */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Designation <span className="text-rose-600">*</span>
                      </label>
                      <select
                        value={authorizedPerson.designation}
                        onChange={(e) => setAuthorizedPerson({ ...authorizedPerson, designation: e.target.value as any })}
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      >
                        <option value="Medical Superintendent">Medical Superintendent</option>
                        <option value="Administrator">Administrator</option>
                        <option value="Authorized Officer">Authorized Officer</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    {/* Official Mobile Number */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Official Mobile Number <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={authorizedPerson.mobileNumber}
                        onChange={(e) => setAuthorizedPerson({ ...authorizedPerson, mobileNumber: e.target.value })}
                        placeholder="+1 (555) 749-2018"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>

                    {/* Official Email ID */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Official Email ID <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={authorizedPerson.email}
                        onChange={(e) => setAuthorizedPerson({ ...authorizedPerson, email: e.target.value })}
                        placeholder="claire.beauchamp@metromemorial.health"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Registration & Legal Verification */}
                <div className="bg-neutral-50/80 border border-neutral-200/80 rounded-2xl p-5 sm:p-7 shadow-sm">
                  <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-neutral-200 text-neutral-900">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100 text-rose-700 text-xs font-bold">
                      3
                    </span>
                    <h2 className="text-base sm:text-lg font-bold">Registration & Legal Verification</h2>
                  </div>

                  <div className="space-y-4">
                    {/* Hospital Registration Certificate Upload (Drag & drop or manual selection) */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Hospital Registration Certificate <span className="text-rose-600">*</span>
                      </label>
                      <div
                        onClick={() => hospitalCertRef.current?.click()}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (e.dataTransfer.files?.[0]) {
                            setLegalVerification({ ...legalVerification, regCertificateName: e.dataTransfer.files[0].name });
                          }
                        }}
                        className="border-2 border-dashed border-neutral-300 hover:border-neutral-500 rounded-xl p-5 text-center bg-white cursor-pointer transition-all"
                      >
                        <input
                          ref={hospitalCertRef}
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files?.[0]) {
                              setLegalVerification({ ...legalVerification, regCertificateName: e.target.files[0].name });
                            }
                          }}
                        />
                        <div className="flex flex-col items-center justify-center">
                          <UploadCloud className="h-8 w-8 text-neutral-400 mb-2" />
                          {legalVerification.regCertificateName ? (
                            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                              <CheckCircle2 className="h-4 w-4" />
                              <span>{legalVerification.regCertificateName}</span>
                            </div>
                          ) : (
                            <>
                              <p className="text-xs font-semibold text-neutral-800">
                                Click or drag file here to upload certificate
                              </p>
                              <p className="text-[11px] text-neutral-400 mt-0.5">
                                Supported formats: PDF, PNG, JPG (Max 10MB)
                              </p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Registration/License Number */}
                      <div>
                        <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                          Registration / License Number <span className="text-rose-600">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={legalVerification.regLicenseNumber}
                          onChange={(e) => setLegalVerification({ ...legalVerification, regLicenseNumber: e.target.value })}
                          placeholder="LIC-99824-CAL"
                          className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                        />
                      </div>

                      {/* Issuing Authority */}
                      <div>
                        <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                          Issuing Authority <span className="text-rose-600">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={legalVerification.issuingAuthority}
                          onChange={(e) => setLegalVerification({ ...legalVerification, issuingAuthority: e.target.value })}
                          placeholder="State Directorate of Health Services"
                          className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                        />
                      </div>

                      {/* Date of Registration */}
                      <div>
                        <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                          Date of Registration
                        </label>
                        <input
                          type="date"
                          value={legalVerification.dateOfRegistration}
                          onChange={(e) => setLegalVerification({ ...legalVerification, dateOfRegistration: e.target.value })}
                          className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                        />
                      </div>

                      {/* Certificate Expiry Date */}
                      <div>
                        <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                          Certificate Expiry Date, if applicable
                        </label>
                        <input
                          type="date"
                          value={legalVerification.expiryDate}
                          onChange={(e) => setLegalVerification({ ...legalVerification, expiryDate: e.target.value })}
                          className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                        />
                      </div>
                    </div>

                    {/* Blood-Related Information Toggle */}
                    <div className="pt-3 border-t border-neutral-200">
                      <div className="bg-white p-4 rounded-xl border border-neutral-200 flex items-center justify-between">
                        <div>
                          <p className="text-xs sm:text-sm font-bold text-neutral-900">
                            Does this hospital operate an on-site Blood Centre / Blood Bank?
                          </p>
                          <p className="text-[11px] text-neutral-500">
                            Enable to register blood storage capacity and direct regional transfusion reserve telemetry.
                          </p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={legalVerification.operatesBloodCentre}
                            onChange={(e) => setLegalVerification({ ...legalVerification, operatesBloodCentre: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-600"></div>
                        </label>
                      </div>

                      {/* Conditional Blood Centre Fields */}
                      {legalVerification.operatesBloodCentre && (
                        <div className="mt-4 p-4 rounded-xl bg-rose-50/50 border border-rose-200/80 space-y-4 animate-fade-in">
                          <div className="flex items-center gap-2 text-xs font-bold text-rose-800">
                            <Stethoscope className="h-4 w-4 text-rose-600" />
                            <span>Blood Centre Accreditation Details</span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                                Blood Bank / Blood Centre Registration Number *
                              </label>
                              <input
                                type="text"
                                required
                                value={legalVerification.bloodCentreRegNumber}
                                onChange={(e) => setLegalVerification({ ...legalVerification, bloodCentreRegNumber: e.target.value })}
                                placeholder="BB-REG-4492-NAT"
                                className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs sm:text-sm text-neutral-900 focus:ring-2 focus:ring-rose-600 focus:outline-none"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                                Blood Centre Name *
                              </label>
                              <input
                                type="text"
                                required
                                value={legalVerification.bloodCentreName}
                                onChange={(e) => setLegalVerification({ ...legalVerification, bloodCentreName: e.target.value })}
                                placeholder="Metro Central Transfusion Centre"
                                className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs sm:text-sm text-neutral-900 focus:ring-2 focus:ring-rose-600 focus:outline-none"
                              />
                            </div>

                            {/* Licence document upload */}
                            <div>
                              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                                Blood Centre Licence / Registration Document
                              </label>
                              <input
                                ref={bloodCentreDocRef}
                                type="file"
                                accept=".pdf,.png,.jpg,.jpeg"
                                className="hidden"
                                onChange={(e) => {
                                  if (e.target.files?.[0]) {
                                    setLegalVerification({ ...legalVerification, bloodCentreLicenceDocName: e.target.files[0].name });
                                  }
                                }}
                              />
                              <button
                                type="button"
                                onClick={() => bloodCentreDocRef.current?.click()}
                                className="w-full text-left rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs text-neutral-600 hover:bg-neutral-50 flex items-center justify-between"
                              >
                                <span className="truncate">
                                  {legalVerification.bloodCentreLicenceDocName || 'Upload licence document...'}
                                </span>
                                <UploadCloud className="h-4 w-4 text-neutral-400 shrink-0" />
                              </button>
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                                Blood Centre Contact Number
                              </label>
                              <input
                                type="tel"
                                value={legalVerification.bloodCentreContactNumber}
                                onChange={(e) => setLegalVerification({ ...legalVerification, bloodCentreContactNumber: e.target.value })}
                                placeholder="+1 (555) 302-8819"
                                className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs sm:text-sm text-neutral-900 focus:ring-2 focus:ring-rose-600 focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                </div>

                {/* 5. Account Verification */}
                <div className="bg-neutral-50/80 border border-neutral-200/80 rounded-2xl p-5 sm:p-7 shadow-sm">
                  <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-neutral-200 text-neutral-900">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100 text-rose-700 text-xs font-bold">
                      4
                    </span>
                    <h2 className="text-base sm:text-lg font-bold">Account Credentials & Verification</h2>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Username / Official Email */}
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                          Username / Official Email <span className="text-rose-600">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={hospitalAccount.username}
                          onChange={(e) => setHospitalAccount({ ...hospitalAccount, username: e.target.value })}
                          placeholder="e.g. claire.beauchamp@metromemorial.health"
                          className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                        />
                      </div>

                      {/* Password */}
                      <div>
                        <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                          Password <span className="text-rose-600">*</span>
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={hospitalAccount.password}
                            onChange={(e) => setHospitalAccount({ ...hospitalAccount, password: e.target.value })}
                            placeholder="Min. 6 characters"
                            className="w-full rounded-xl border border-neutral-300 bg-white pl-4 pr-10 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      {/* Confirm Password */}
                      <div>
                        <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                          Confirm Password <span className="text-rose-600">*</span>
                        </label>
                        <div className="relative">
                          <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            required
                            value={hospitalAccount.confirmPassword}
                            onChange={(e) => setHospitalAccount({ ...hospitalAccount, confirmPassword: e.target.value })}
                            placeholder="Re-enter password"
                            className="w-full rounded-xl border border-neutral-300 bg-white pl-4 pr-10 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                          >
                            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Email / OTP Verification Section */}
                    <div className="pt-4 border-t border-neutral-200">
                      <div className="bg-white p-4 rounded-xl border border-neutral-200">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <p className="text-xs sm:text-sm font-bold text-neutral-900 flex items-center gap-2">
                              <span>Official Mobile OTP Verification</span>
                              {isOtpVerified && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                  <Check className="h-3 w-3" /> Verified
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-neutral-500">
                              Send instant security passkey to {authorizedPerson.mobileNumber || 'official phone'}.
                            </p>
                          </div>

                          {!isOtpVerified && (
                            <div className="flex items-center gap-2">
                              {!otpSent ? (
                                <button
                                  type="button"
                                  onClick={handleSendOtp}
                                  className="px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs font-bold hover:bg-neutral-800 transition shadow-sm cursor-pointer whitespace-nowrap"
                                >
                                  Send OTP
                                </button>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    maxLength={6}
                                    value={otpCode}
                                    onChange={(e) => setOtpCode(e.target.value)}
                                    placeholder="Enter 6-digit OTP"
                                    className="w-32 rounded-lg border border-neutral-300 px-3 py-1.5 text-xs text-center font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-neutral-900"
                                  />
                                  <button
                                    type="button"
                                    onClick={handleVerifyOtp}
                                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition cursor-pointer"
                                  >
                                    Verify
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {otpSent && !isOtpVerified && (
                          <div className="mt-2 text-[11px] text-emerald-700 bg-emerald-50/70 p-2 rounded-lg flex items-center justify-between">
                            <span>Demo verification code: <strong>482910</strong> (Dispatched)</span>
                            <button
                              type="button"
                              onClick={() => setOtpCode('482910')}
                              className="underline font-semibold hover:text-emerald-900"
                            >
                              Auto-fill Code
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Terms Agreement */}
                    <div className="pt-2">
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          required
                          checked={hospitalAccount.agreeTerms}
                          onChange={(e) => setHospitalAccount({ ...hospitalAccount, agreeTerms: e.target.checked })}
                          className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-rose-600 focus:ring-rose-500"
                        />
                        <span className="text-xs text-neutral-600 leading-relaxed">
                          I certify that I am an authorized representative of this medical facility and agree to the{' '}
                          <span className="font-semibold text-neutral-900 hover:underline">Terms & Conditions</span> and{' '}
                          <span className="font-semibold text-neutral-900 hover:underline">Privacy Policy</span> governing emergency trauma dispatch and patient confidentiality.
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* ========================================================================= */}
            {/* INDIVIDUAL DONOR REGISTRATION SECTIONS                                    */}
            {/* ========================================================================= */}
            {accountType === 'donor' && (
              <div className="space-y-8">
                
                {/* 1. Personal Details */}
                <div className="bg-neutral-50/80 border border-neutral-200/80 rounded-2xl p-5 sm:p-7 shadow-sm">
                  <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-neutral-200 text-neutral-900">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100 text-rose-700 text-xs font-bold">
                      1
                    </span>
                    <h2 className="text-base sm:text-lg font-bold">Personal Details</h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Full Name */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Full Name <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={donorPersonal.fullName}
                        onChange={(e) => setDonorPersonal({ ...donorPersonal, fullName: e.target.value })}
                        placeholder="Alex Mercer"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>

                    {/* Date of Birth / Age */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Date of Birth / Age <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={donorPersonal.dobOrAge}
                        onChange={(e) => setDonorPersonal({ ...donorPersonal, dobOrAge: e.target.value })}
                        placeholder="e.g. 1996-04-14 (28 years)"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>

                    {/* Gender */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Gender <span className="text-rose-600">*</span>
                      </label>
                      <select
                        value={donorPersonal.gender}
                        onChange={(e) => setDonorPersonal({ ...donorPersonal, gender: e.target.value as any })}
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                        <option value="Prefer not to say">Prefer not to say</option>
                      </select>
                    </div>

                    {/* Blood Group */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Blood Group <span className="text-rose-600">*</span>
                      </label>
                      <select
                        value={donorPersonal.bloodGroup}
                        onChange={(e) => setDonorPersonal({ ...donorPersonal, bloodGroup: e.target.value as BloodGroup })}
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 font-bold focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      >
                        <option value="O+">O+ (Positive)</option>
                        <option value="O-">O- (Universal Red Cell Donor)</option>
                        <option value="A+">A+ (Positive)</option>
                        <option value="A-">A- (Negative)</option>
                        <option value="B+">B+ (Positive)</option>
                        <option value="B-">B- (Negative)</option>
                        <option value="AB+">AB+ (Universal Plasma Donor)</option>
                        <option value="AB-">AB- (Negative)</option>
                      </select>
                    </div>

                    {/* Mobile Number */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Mobile Number <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={donorPersonal.mobileNumber}
                        onChange={(e) => setDonorPersonal({ ...donorPersonal, mobileNumber: e.target.value })}
                        placeholder="+1 (555) 234-5678"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>

                    {/* Email Address */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Email Address <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={donorPersonal.email}
                        onChange={(e) => setDonorPersonal({ ...donorPersonal, email: e.target.value })}
                        placeholder="alex.mercer@gmail.com"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Address Details */}
                <div className="bg-neutral-50/80 border border-neutral-200/80 rounded-2xl p-5 sm:p-7 shadow-sm">
                  <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-neutral-200 text-neutral-900">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100 text-rose-700 text-xs font-bold">
                      2
                    </span>
                    <h2 className="text-base sm:text-lg font-bold">Address Details</h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* House/Street Address */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        House / Street Address
                      </label>
                      <input
                        type="text"
                        value={donorAddress.houseStreet}
                        onChange={(e) => setDonorAddress({ ...donorAddress, houseStreet: e.target.value })}
                        placeholder="Apt 4B, 742 Evergreen Terrace"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>

                    {/* State */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        State <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={donorAddress.state}
                        onChange={(e) => setDonorAddress({ ...donorAddress, state: e.target.value })}
                        placeholder="California"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>

                    {/* District/City */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        District / City <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={donorAddress.city}
                        onChange={(e) => setDonorAddress({ ...donorAddress, city: e.target.value })}
                        placeholder="San Francisco"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>

                    {/* Pincode */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Pincode <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={donorAddress.pincode}
                        onChange={(e) => setDonorAddress({ ...donorAddress, pincode: e.target.value })}
                        placeholder="94107"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Account Details */}
                <div className="bg-neutral-50/80 border border-neutral-200/80 rounded-2xl p-5 sm:p-7 shadow-sm">
                  <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-neutral-200 text-neutral-900">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100 text-rose-700 text-xs font-bold">
                      3
                    </span>
                    <h2 className="text-base sm:text-lg font-bold">Account Credentials</h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Create Username */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Create Username <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={donorAccount.username}
                        onChange={(e) => setDonorAccount({ ...donorAccount, username: e.target.value })}
                        placeholder="alex_donor"
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>

                    {/* Create Password */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Create Password <span className="text-rose-600">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={donorAccount.password}
                          onChange={(e) => setDonorAccount({ ...donorAccount, password: e.target.value })}
                          placeholder="Min. 6 characters"
                          className="w-full rounded-xl border border-neutral-300 bg-white pl-4 pr-10 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Confirm Password */}
                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Confirm Password <span className="text-rose-600">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          required
                          value={donorAccount.confirmPassword}
                          onChange={(e) => setDonorAccount({ ...donorAccount, confirmPassword: e.target.value })}
                          placeholder="Re-enter password"
                          className="w-full rounded-xl border border-neutral-300 bg-white pl-4 pr-10 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                        >
                          {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. Verification */}
                <div className="bg-neutral-50/80 border border-neutral-200/80 rounded-2xl p-5 sm:p-7 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 pb-4 border-b border-neutral-200 text-neutral-900">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100 text-rose-700 text-xs font-bold">
                      4
                    </span>
                    <h2 className="text-base sm:text-lg font-bold">Verification Steps</h2>
                  </div>

                  {/* Mobile OTP Verification */}
                  <div className="bg-white p-4 rounded-xl border border-neutral-200">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-neutral-900 flex items-center gap-2">
                          <span>OTP Verification — Mobile number</span>
                          {isOtpVerified && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                              <Check className="h-3 w-3" /> Mobile Verified
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-neutral-500">
                          Dispatches an instant verification code to {donorPersonal.mobileNumber || 'your registered number'}.
                        </p>
                      </div>

                      {!isOtpVerified && (
                        <div className="flex items-center gap-2">
                          {!otpSent ? (
                            <button
                              type="button"
                              onClick={handleSendOtp}
                              className="px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs font-bold hover:bg-neutral-800 transition shadow-sm cursor-pointer whitespace-nowrap"
                            >
                              Send OTP
                            </button>
                          ) : (
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                maxLength={6}
                                value={otpCode}
                                onChange={(e) => setOtpCode(e.target.value)}
                                placeholder="Enter code"
                                className="w-28 rounded-lg border border-neutral-300 px-3 py-1.5 text-xs text-center font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-neutral-900"
                              />
                              <button
                                type="button"
                                onClick={handleVerifyOtp}
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition cursor-pointer"
                              >
                                Verify
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {otpSent && !isOtpVerified && (
                      <div className="mt-2 text-[11px] text-emerald-700 bg-emerald-50/70 p-2 rounded-lg flex items-center justify-between">
                        <span>Demo SMS code: <strong>482910</strong> (Simulated)</span>
                        <button
                          type="button"
                          onClick={() => setOtpCode('482910')}
                          className="underline font-semibold hover:text-emerald-900"
                        >
                          Auto-fill Code
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Email Verification — optional */}
                  <div className="bg-white p-4 rounded-xl border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-neutral-900 flex items-center gap-2">
                        <span>Email Verification</span>
                        <span className="text-[10px] font-normal text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded-full">
                          Optional
                        </span>
                        {isEmailVerified && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            <Check className="h-3 w-3" /> Email Confirmed
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-neutral-500">
                        Receive digital donor donation certificates and regional shortage updates.
                      </p>
                    </div>

                    {!isEmailVerified && (
                      <button
                        type="button"
                        onClick={handleSendEmailVerification}
                        className="px-3 py-1.5 rounded-xl border border-neutral-300 text-neutral-700 hover:bg-neutral-50 text-xs font-semibold transition cursor-pointer whitespace-nowrap"
                      >
                        {emailVerificationSent ? 'Resend Link' : 'Verify Email'}
                      </button>
                    )}
                  </div>

                  {/* Terms & Conditions Checkbox */}
                  <div className="pt-2">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        required
                        checked={donorAccount.agreeTerms}
                        onChange={(e) => setDonorAccount({ ...donorAccount, agreeTerms: e.target.checked })}
                        className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-rose-600 focus:ring-rose-500"
                      />
                      <span className="text-xs text-neutral-600 leading-relaxed">
                        I agree to the <span className="font-semibold text-neutral-900 hover:underline">Terms & Conditions</span> and <span className="font-semibold text-neutral-900 hover:underline">Privacy Policy</span>. I voluntarily pledge to receive local emergency trauma requests in accordance with WHO safety guidelines.
                      </span>
                    </label>
                  </div>
                </div>

              </div>
            )}

            {/* ========================================================================= */}
            {/* SUBMIT BUTTON & SWITCH TO LOGIN                                           */}
            {/* ========================================================================= */}
            <div className="pt-4 flex flex-col items-center">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full max-w-md rounded-full bg-neutral-950 hover:bg-neutral-800 text-white font-bold py-3.5 px-8 text-sm transition-all duration-200 shadow-lg active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <span>CREATE ACCOUNT</span>
                )}
              </button>

              <div className="mt-6 text-center text-xs text-neutral-500">
                Already registered with Crimson Crew?{' '}
                <button
                  type="button"
                  onClick={onSwitchToLogin}
                  className="font-bold text-emerald-700 hover:text-emerald-800 hover:underline transition cursor-pointer ml-1"
                >
                  Sign in here
                </button>
              </div>
            </div>

          </form>

        </div>

      </div>
    </div>
  );
};
