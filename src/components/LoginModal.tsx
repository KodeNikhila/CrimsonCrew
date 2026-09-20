import React, { useState } from 'react';
import { X, Lock, ShieldCheck, Mail, ArrowRight, Stethoscope, Heart } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (role: 'staff' | 'donor', identifier: string) => void;
  onSwitchToRegister: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  onSwitchToRegister,
}) => {
  const [role, setRole] = useState<'staff' | 'donor'>('staff');
  const [emailOrId, setEmailOrId] = useState('');
  const [password, setPassword] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLoginSuccess(role, emailOrId || (role === 'staff' ? 'HOSP-STAFF-902' : 'donor@lifesaver.org'));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md rounded-3xl border border-rose-900/60 bg-neutral-900 p-6 sm:p-7 shadow-2xl">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 rounded-full p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 transition"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 border-b border-neutral-800 pb-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-rose-600 to-red-800 text-white shadow-md">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-editorial text-xl font-bold text-white">
              Account Login
            </h3>
            <p className="text-xs text-rose-300">
              Access the clinical transfusion and donor portal
            </p>
          </div>
        </div>

        {/* Role Segmented Selector */}
        <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-neutral-950 p-1 border border-neutral-800">
          <button
            type="button"
            onClick={() => setRole('staff')}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
              role === 'staff'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Stethoscope className="h-3.5 w-3.5" />
            <span>Hospital Staff</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('donor')}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
              role === 'donor'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Heart className="h-3.5 w-3.5" />
            <span>Registered Donor</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-xs">
          <div>
            <label className="font-bold text-neutral-300 uppercase tracking-wider">
              {role === 'staff' ? 'Hospital Staff ID or NPI' : 'Email or Mobile Number'}
            </label>
            <input
              type="text"
              required
              value={emailOrId}
              onChange={(e) => setEmailOrId(e.target.value)}
              placeholder={role === 'staff' ? 'e.g. MD-91823 or STAFF-NY-421' : 'e.g. donor@example.com'}
              className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2.5 text-xs text-white focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="font-bold text-neutral-300 uppercase tracking-wider">
              Secure Password or Pin
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2.5 text-xs text-white focus:border-rose-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-700 py-3 text-xs font-bold text-white shadow-md hover:brightness-110 active:scale-95 transition"
          >
            <span>Sign In to {role === 'staff' ? 'Hospital ER Portal' : 'Donor Hub'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {/* Footer info */}
        <div className="mt-5 pt-4 border-t border-neutral-800 text-center">
          <p className="text-xs text-neutral-400">
            Don't have an account yet?{' '}
            <button
              onClick={() => {
                onClose();
                onSwitchToRegister();
              }}
              className="text-rose-400 font-semibold hover:underline"
            >
              Register here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
