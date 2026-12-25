import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, HeartHandshake, Lock, ShieldCheck } from 'lucide-react';
import {
  ASSIGNED_CREW_ACCOUNTS_COUNT,
  authenticateCrewUser,
  MAX_CREW_ACCOUNTS,
} from '../data/crewStore';
import { CrewSession } from '../types';

interface CrewLoginPageProps {
  onBackToHome: () => void;
  onSuccess: (session: CrewSession) => void;
}

export const CrewLoginPage: React.FC<CrewLoginPageProps> = ({
  onBackToHome,
  onSuccess,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openSlots = Math.max(0, MAX_CREW_ACCOUNTS - ASSIGNED_CREW_ACCOUNTS_COUNT);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const result = authenticateCrewUser(username, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    onSuccess({
      username: result.username,
      slotLabel: result.slotLabel,
      loginAt: new Date().toLocaleString(),
      loginNumber: result.loginNumber,
    });
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-between px-4 py-6 sm:px-8">
      {/* Minimal Top Bar */}
      <header className="mx-auto w-full max-w-5xl flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-300 hover:text-white transition whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Crimson Crew</span>
        </button>

        <div className="flex items-center gap-2.5 text-neutral-300">
          <HeartHandshake className="h-5 w-5 text-rose-500" />
          <span className="font-editorial text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            Crimson Crew
          </span>
        </div>
      </header>

      {/* Main Centered Auth Panel */}
      <main className="mx-auto w-full max-w-md my-12">
        <div className="rounded-2xl border border-neutral-800 bg-neutral-950 p-7 sm:p-9">
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-neutral-800/80">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-950/70 border border-rose-800/50 text-rose-400">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-editorial text-2xl font-bold text-white tracking-tight">
                  Crew Access
                </h1>
                <p className="text-xs text-neutral-400">
                  Authorized directory and analytics console
                </p>
              </div>
            </div>
          </div>

          {/* Account Creation Limit Strip */}
          <div className="mt-5 flex items-center justify-between text-xs text-neutral-400 pb-4 border-b border-neutral-900">
            <span>Crew account limit</span>
            <span className="font-mono tabular-nums font-semibold text-emerald-400">
              {ASSIGNED_CREW_ACCOUNTS_COUNT} / {MAX_CREW_ACCOUNTS} created
            </span>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block text-xs text-neutral-300 font-medium">
              Crew Username
              <input
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter assigned username"
                className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-black px-4 py-2.5 text-sm text-white placeholder:text-neutral-600 focus:border-rose-500 focus:outline-none"
              />
            </label>

            <label className="block text-xs text-neutral-300 font-medium">
              Password
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-xl border border-neutral-800 bg-black pl-4 pr-11 py-2.5 text-sm text-white placeholder:text-neutral-600 focus:border-rose-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-neutral-500 hover:text-neutral-200 cursor-pointer"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            {error && (
              <div className="rounded-xl border border-rose-800/60 bg-rose-950/30 p-3 text-xs text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="mt-2 w-full rounded-xl bg-rose-600 hover:bg-rose-500 py-2.5 px-4 text-sm font-bold text-white transition cursor-pointer"
            >
              Sign In to Crew Directory
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-neutral-900 flex items-center gap-2 text-[11px] text-neutral-500">
            <ShieldCheck className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
            <span>
              Maximum {MAX_CREW_ACCOUNTS} Crew accounts allowed ({openSlots} slot reserved for future setup).
            </span>
          </div>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-5xl text-center text-[11px] text-neutral-600">
        Crimson Crew · Protected Directory & Analytics Console
      </footer>
    </div>
  );
};
