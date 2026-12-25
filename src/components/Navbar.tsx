import React from 'react';
import { HeartHandshake } from 'lucide-react';

interface NavbarProps {
  onOpenLoginModal: () => void;
  onOpenRegisterModal: () => void;
  onNavigateHome?: () => void;
  onOpenCrew?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenLoginModal,
  onOpenRegisterModal,
  onNavigateHome,
  onOpenCrew,
}) => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-rose-950/40 bg-neutral-950/85 backdrop-blur-xl transition-all">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Left End: Website Name */}
        <div 
          onClick={onNavigateHome}
          className="flex cursor-pointer items-center gap-3 transition hover:opacity-90"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-600 via-red-600 to-rose-900 shadow-lg shadow-rose-900/30">
            <span className="absolute -inset-0.5 rounded-xl bg-rose-500/20 blur-sm"></span>
            <HeartHandshake className="relative h-5 w-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-editorial text-xl font-bold tracking-tight text-white">Crimson Crew</span>
            </div>
            <p className="text-[11px] text-neutral-400">Emergency Blood Match & Dispatch</p>
          </div>
        </div>

        {/* Right End: Crew, Login and Register */}
        <div className="flex items-center gap-3">
          {onOpenCrew && (
            <button
              type="button"
              onClick={onOpenCrew}
              className="rounded-xl px-3.5 py-2 text-xs font-semibold text-neutral-300 transition hover:bg-neutral-900 hover:text-white border border-transparent hover:border-neutral-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Crew
            </button>
          )}
          <button
            type="button"
            onClick={onOpenLoginModal}
            className="rounded-xl px-4 py-2 text-xs font-semibold text-neutral-300 transition hover:bg-neutral-900 hover:text-white border border-neutral-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Login
          </button>

          <button
            type="button"
            onClick={onOpenRegisterModal}
            className="rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 px-4 py-2 text-xs font-bold text-white shadow-md shadow-rose-950/80 transition hover:brightness-110 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Register
          </button>
        </div>
      </div>
    </header>
  );
};
