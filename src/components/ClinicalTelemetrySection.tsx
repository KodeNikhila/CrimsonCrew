import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Clock, 
  ShieldCheck, 
  Phone, 
  Activity, 
  AlertTriangle, 
  CheckCircle2, 
  Radio, 
  Zap,
  RadioTower,
  Hospital
} from 'lucide-react';

interface ClinicalTelemetrySectionProps {
  onDirectEmergencyCall?: () => void;
}

export const ClinicalTelemetrySection: React.FC<ClinicalTelemetrySectionProps> = ({
  onDirectEmergencyCall
}) => {
  const [heartRate, setHeartRate] = useState(74);
  const [isSimulatingAlert, setIsSimulatingAlert] = useState(false);
  const [dispatchedCall, setDispatchedCall] = useState(false);
  const [activeStage, setActiveStage] = useState<'idle' | 'broadcast' | 'matched' | 'enroute'>('matched');

  // Periodic heartbeat variation to bring clinical realism
  useEffect(() => {
    const interval = setInterval(() => {
      setHeartRate((prev) => (prev === 74 ? 77 : prev === 77 ? 73 : 74));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleTriggerSimulation = () => {
    setIsSimulatingAlert(true);
    setActiveStage('broadcast');
    setHeartRate(92);
    setDispatchedCall(false);

    setTimeout(() => {
      setActiveStage('matched');
      setHeartRate(82);
    }, 1800);

    setTimeout(() => {
      setActiveStage('enroute');
      setHeartRate(75);
      setIsSimulatingAlert(false);
    }, 3600);
  };

  const handleCall = () => {
    setDispatchedCall(true);
    if (onDirectEmergencyCall) {
      onDirectEmergencyCall();
    }
  };

  return (
    <section id="clinical-telemetry" className="relative bg-neutral-950/80 backdrop-blur-sm py-12 lg:py-16 border-b border-neutral-900 overflow-hidden">
      {/* Ambient background glow */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[650px] w-[900px] rounded-full bg-rose-600/10 blur-[160px]" />
        <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-neutral-800/80 pb-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-950/50 px-3 py-1 text-xs text-rose-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
              </span>
              <span className="font-semibold tracking-wide">Live Transfusion Grid</span>
            </div>
            <h2 className="mt-2 font-editorial text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Clinical Telemetry & Trauma Command
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-neutral-400 max-w-2xl">
              Real-time synchronization between emergency room trauma suites and pre-screened on-call lifesavers.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleTriggerSimulation}
              disabled={isSimulatingAlert}
              className="flex items-center gap-2 rounded-xl border border-neutral-700 bg-neutral-900/90 px-3.5 py-2 text-xs font-semibold text-neutral-200 hover:border-rose-500/60 hover:text-white transition active:scale-95 disabled:opacity-50 shadow-sm"
            >
              <Zap className={`h-3.5 w-3.5 ${isSimulatingAlert ? 'text-yellow-400 animate-spin' : 'text-rose-400'}`} />
              <span>{isSimulatingAlert ? 'Simulating Broadcast...' : 'Simulate Code Red Alert'}</span>
            </button>
          </div>
        </div>

        {/* Telemetry Main Console Frame */}
        <div className="relative rounded-3xl border border-neutral-800 bg-neutral-900/90 shadow-2xl backdrop-blur-xl p-5 sm:p-7 overflow-hidden">
          
          {/* Top Strip: ECG Monitor Info */}
          <div className="flex items-center justify-between border-b border-neutral-800/80 pb-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-950 border border-rose-800/50 text-rose-400 shadow-sm">
                <Activity className="h-5 w-5 animate-heartbeat-glow" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white tracking-wide">CLINICAL TELEMETRY</span>
                  <span className="rounded bg-rose-950/80 px-2 py-0.5 text-[10px] font-mono text-rose-300 border border-rose-700/40">
                    TRAUMA BAY 1
                  </span>
                </div>
                <p className="text-xs text-neutral-400 font-mono">
                  ECG SINUS: <span className="text-emerald-400 font-bold">{heartRate} BPM</span> • STABLE SYNCHRONIZATION
                </p>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-2 text-xs text-neutral-400 font-mono">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>GRID LATENCY: 18ms</span>
            </div>
          </div>

          {/* Animated SVG ECG Waveform Line */}
          <div className="relative h-12 w-full rounded-xl bg-neutral-950 border border-neutral-800/80 px-3 flex items-center overflow-hidden mb-6">
            <svg className="w-full h-9" viewBox="0 0 500 40" fill="none" preserveAspectRatio="none">
              <line x1="0" y1="20" x2="500" y2="20" stroke="#262626" strokeWidth="0.5" strokeDasharray="3 3" />
              <path
                d="M 0 20 L 50 20 L 60 20 L 70 8 L 80 32 L 90 2 L 100 38 L 110 20 L 140 20 L 155 20 L 165 9 L 175 31 L 185 3 L 195 37 L 205 20 L 250 20 L 265 20 L 275 8 L 285 32 L 295 2 L 305 38 L 315 20 L 360 20 L 375 20 L 385 8 L 395 32 L 405 2 L 415 38 L 425 20 L 500 20"
                stroke="#f43f5e"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-ecg-line"
              />
            </svg>

            <div className="absolute right-3 flex items-center gap-1.5 bg-neutral-900/90 px-2.5 py-1 rounded-md border border-neutral-700 text-[10px] font-mono text-neutral-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>SYNCED</span>
            </div>
          </div>

          {/* Main Grid: Radar Console (Left/Center) + Dispatch Details (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Left/Main Column: 360° Radar Scanner System */}
            <div className="lg:col-span-7 relative h-80 sm:h-96 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-center overflow-hidden">
              {/* Radar concentric rings */}
              <div className="absolute h-72 w-72 rounded-full border border-rose-500/10" />
              <div className="absolute h-56 w-56 rounded-full border border-rose-500/20" />
              <div className="absolute h-36 w-36 rounded-full border border-rose-500/30" />
              <div className="absolute h-16 w-16 rounded-full border border-rose-500/40" />

              {/* Pulsing Shockwave Aura */}
              <div className="absolute h-44 w-44 rounded-full bg-rose-600/15 animate-pulse-aura pointer-events-none" />
              <div className="absolute h-64 w-64 rounded-full bg-red-600/10 animate-pulse-aura [animation-delay:1.2s] pointer-events-none" />

              {/* Rotating Radar Beam Sweep */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="h-72 w-72 rounded-full animate-radar-sweep opacity-75">
                  <div className="h-1/2 w-1/2 bg-gradient-to-br from-rose-500/25 via-rose-500/5 to-transparent rounded-tl-full origin-bottom-right" />
                </div>
              </div>

              {/* Centerpoint: Trauma Bay Hub */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-600 to-red-800 text-white shadow-xl shadow-rose-600/40 border border-rose-400/40">
                  <Heart className="h-7 w-7 fill-white animate-heartbeat-glow" />
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400 ring-2 ring-neutral-950 text-[9px] font-black text-black">
                    ✓
                  </span>
                </div>
                <span className="mt-2 rounded-md bg-neutral-900/90 px-2.5 py-0.5 text-[11px] font-bold text-rose-300 border border-neutral-800 shadow-md">
                  Trauma Bay Hub
                </span>
              </div>

              {/* Radar Blip 1: Top-Left (O- Emergency Match) */}
              <div className="absolute top-8 left-8 sm:left-12 z-10">
                <div className="flex items-center gap-2 rounded-xl bg-neutral-900/95 border border-rose-500/50 p-2 shadow-lg shadow-black/80">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-80" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-600" />
                  </span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold text-white">Dr. Vance (O-)</span>
                      <span className="text-[10px] text-emerald-400 font-semibold">1.2 km</span>
                    </div>
                    <p className="text-[10px] text-neutral-400 font-mono">ETA ~6 min</p>
                  </div>
                </div>
              </div>

              {/* Radar Blip 2: Bottom-Right (Universal Donor Match) */}
              <div className="absolute bottom-8 right-8 sm:right-12 z-10">
                <div className="flex items-center gap-2 rounded-xl bg-neutral-900/95 border border-emerald-500/40 p-2 shadow-lg shadow-black/80">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold text-white">Elena R. (A+)</span>
                      <span className="text-[10px] text-neutral-400">2.1 km</span>
                    </div>
                    <p className="text-[10px] text-emerald-400 font-mono">Ready On-Call</p>
                  </div>
                </div>
              </div>

              {/* Radar Blip 3: Top-Right (B- Pre-screened) */}
              <div className="absolute top-10 right-10 z-10">
                <div className="flex items-center gap-1.5 rounded-lg bg-neutral-900/90 border border-neutral-700 px-2.5 py-1 text-[10px] font-medium text-neutral-300 shadow">
                  <span className="h-2 w-2 rounded-full bg-rose-400" />
                  <span>Marcus K. (B-) • 3.4 km</span>
                </div>
              </div>

              {/* Status Ribbon at bottom of radar */}
              <div className="absolute bottom-3 left-4 right-4 z-10 flex items-center justify-between rounded-xl bg-neutral-950/85 backdrop-blur-md px-3.5 py-2 border border-neutral-800/80 text-xs">
                <div className="flex items-center gap-2 text-rose-300">
                  <Radio className="h-3.5 w-3.5 animate-pulse text-rose-400" />
                  <span>Signal Scan: Sector 4 Trauma Grid Active</span>
                </div>
                <span className="font-mono text-neutral-400">8 Compatible Donors in Perimeter</span>
              </div>
            </div>

            {/* Right Column: Code Red Requisition & Direct Emergency Contact */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4">
              
              {/* Card 1: Requisition Details */}
              <div className="rounded-2xl border border-rose-900/50 bg-gradient-to-br from-rose-950/40 to-neutral-950/70 p-4 sm:p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-300 uppercase tracking-wider">
                      <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
                      Code Red Priority
                    </span>
                    <span className="rounded bg-rose-950 px-2 py-0.5 font-mono text-[11px] text-rose-400 border border-rose-800/50">
                      Trauma Unit
                    </span>
                  </div>

                  <h3 className="mt-3 text-base sm:text-lg font-bold text-white">
                    O- Negative Blood Needed
                  </h3>
                  <p className="mt-1 text-xs text-neutral-300 leading-relaxed">
                    Immediate 3 Units for Surgical Resuscitation Suite. Compatible pre-screened donor identified in sector.
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-rose-900/40 flex items-center justify-between text-xs text-neutral-400">
                  <span>Protocol: Hemorrhagic Shock</span>
                  <span className="font-bold text-emerald-400">Matched in 42s</span>
                </div>
              </div>

              {/* Card 2: Contact Lifesaver Directly */}
              <div className="rounded-2xl border border-neutral-800 bg-neutral-950/80 p-4 sm:p-5 flex-1 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-rose-600 to-red-800 text-white font-black text-sm shadow-md">
                      O-
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-white">Dr. Marcus Vance</span>
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      </div>
                      <p className="text-xs text-neutral-400">Lexington Ave • 1.2 km away</p>
                    </div>
                  </div>
                  <span className="rounded bg-emerald-950 px-2.5 py-1 text-xs font-bold text-emerald-300 border border-emerald-800/40">
                    ETA 6 min
                  </span>
                </div>

                <div className="mt-4">
                  <button
                    onClick={handleCall}
                    className={`w-full flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold transition-all shadow-md active:scale-95 ${
                      dispatchedCall
                        ? 'bg-emerald-600 text-white'
                        : 'bg-rose-600 hover:bg-rose-500 text-white'
                    }`}
                  >
                    <Phone className="h-4 w-4" />
                    <span>{dispatchedCall ? 'Alert Confirmed! En Route to Bay 1' : 'Direct Emergency Call'}</span>
                  </button>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
