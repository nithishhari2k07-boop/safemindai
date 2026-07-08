"use client";

import React from "react";
import { useSimulator } from "@/context/SimulatorContext";
import { 
  Settings, 
  Play, 
  Pause, 
  RefreshCw, 
  Wind, 
  Flame, 
  Activity, 
  AlertTriangle,
  Siren,
  Sliders,
  ShieldCheck
} from "lucide-react";

export default function AdminPanelPage() {
  const {
    sensors,
    workers,
    incidents,
    emergencyActive,
    simulatorSpeed,
    setSimulatorSpeed,
    triggerEmergency,
    resetEmergency,
    simulateHazard
  } = useSimulator();

  const activeIncidents = incidents.filter(i => i.status === "active");

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
          ADMINISTRATOR SIMULATION PANEL
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Simulate IoT physical telemetry sensor feeds and CCTV event logs without actual industrial hardware.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left side: Speed & Emergency (Col-span 1) */}
        <div className="space-y-6">
          {/* Simulator Speed card */}
          <div className="glass-panel p-5 space-y-4">
            <h3 className="text-xs font-black tracking-wider uppercase text-slate-100 border-b border-slate-800 pb-2 flex items-center justify-between">
              <span>Simulation Speed Controls</span>
              <Sliders className="w-4 h-4 text-cyan-400" />
            </h3>

            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Current Speed:</span>
              <span className="text-sm font-bold text-cyan-400 font-mono">{simulatorSpeed === 0 ? "PAUSED" : `${simulatorSpeed}x`}</span>
            </div>

            <div className="grid grid-cols-4 gap-2 pt-2">
              {[0, 1.0, 3.0, 5.0].map((speed) => (
                <button
                  key={speed}
                  onClick={() => setSimulatorSpeed(speed)}
                  className={`py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                    simulatorSpeed === speed
                      ? "bg-cyan-950/40 border-cyan-500 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.1)]"
                      : "bg-slate-900 border-slate-800 text-slate-450 hover:border-slate-700 hover:text-slate-200"
                  }`}
                >
                  {speed === 0 ? <Pause className="w-3.5 h-3.5 mx-auto" /> : `${speed}x`}
                </button>
              ))}
            </div>
            
            <p className="text-[10px] text-slate-500 leading-relaxed pt-2">
              Speeds up the frequency of coordinate drifts, heart rate changes, and physical sensor fluctuations.
            </p>
          </div>

          {/* Plant wide emergency override */}
          <div className="glass-panel p-5 space-y-4 border-red-950/40">
            <h3 className="text-xs font-black tracking-wider uppercase text-slate-100 border-b border-slate-800 pb-2 flex items-center justify-between">
              <span>Plant Override Alarm</span>
              <Siren className="w-4 h-4 text-red-500" />
            </h3>

            <div className="space-y-2.5">
              <button
                onClick={triggerEmergency}
                disabled={emergencyActive}
                className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-lg transition-all shadow-[0_4px_15px_rgba(239,68,68,0.25)] disabled:opacity-50 cursor-pointer"
              >
                Trigger General Evacuation
              </button>

              <button
                onClick={resetEmergency}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 font-extrabold text-xs uppercase tracking-wider border border-slate-800 hover:border-slate-700 rounded-lg transition-all cursor-pointer"
              >
                Reset Facility Normal State
              </button>
            </div>
          </div>
        </div>

        {/* Right side: Hazard Injectors (Col-span 2) */}
        <div className="lg:col-span-2 glass-panel p-6 space-y-5">
          <h3 className="text-xs font-black tracking-wider uppercase text-slate-100 border-b border-slate-800 pb-2 flex items-center justify-between">
            <span>Manual Hazard Injectors</span>
            <AlertTriangle className="w-4 h-4 text-orange-400" />
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Click any trigger below to simulate a sensor alarm or CCTV camera incident. SafeMind's AI Compound Risk Engine, Digital Twin map overlays, and WebSockets dispatcher will respond to the incident instantly.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {/* Injector 1: Gas leak */}
            <button
              onClick={() => simulateHazard("gas_leak")}
              className="p-4 bg-slate-900 border border-slate-850 hover:border-orange-500 hover:bg-slate-950/20 rounded-xl text-left transition-all flex items-start space-x-3 cursor-pointer group"
            >
              <div className="p-2.5 bg-orange-950/40 text-orange-400 rounded-lg border border-orange-900/30 group-hover:border-orange-800/80">
                <Wind className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-200">Inject Gas Leak (Zone C)</div>
                <p className="text-[10px] text-slate-500 leading-relaxed mt-1">Spikes hydrocarbon sensor reading to 68.2 PPM and registers an atmospheric hazard alert.</p>
              </div>
            </button>

            {/* Injector 2: Worker fall */}
            <button
              onClick={() => simulateHazard("worker_fall")}
              className="p-4 bg-slate-900 border border-slate-850 hover:border-red-500 hover:bg-slate-950/20 rounded-xl text-left transition-all flex items-start space-x-3 cursor-pointer group"
            >
              <div className="p-2.5 bg-red-950/40 text-red-400 rounded-lg border border-red-900/30 group-hover:border-red-800/80">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-200">Inject Worker Fall (Cam 3)</div>
                <p className="text-[10px] text-slate-500 leading-relaxed mt-1">Flags Worker Jane Smith with a fall status, spikes heart rate, and draws bounding box on CCTV.</p>
              </div>
            </button>

            {/* Injector 3: Fire alarm */}
            <button
              onClick={() => simulateHazard("fire")}
              className="p-4 bg-slate-900 border border-slate-850 hover:border-red-500 hover:bg-slate-950/20 rounded-xl text-left transition-all flex items-start space-x-3 cursor-pointer group"
            >
              <div className="p-2.5 bg-red-950/40 text-red-400 rounded-lg border border-red-900/30 group-hover:border-red-800/80">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-200">Inject Kiln Fire (Zone B)</div>
                <p className="text-[10px] text-slate-500 leading-relaxed mt-1">Spikes Zone B temperature readings to 72.5°C and flags thermal warnings on CCTV feeds.</p>
              </div>
            </button>

            {/* Injector 4: Mechanical explode */}
            <button
              onClick={() => simulateHazard("machine_explode")}
              className="p-4 bg-slate-900 border border-slate-850 hover:border-orange-500 hover:bg-slate-950/20 rounded-xl text-left transition-all flex items-start space-x-3 cursor-pointer group"
            >
              <div className="p-2.5 bg-orange-950/40 text-orange-400 rounded-lg border border-orange-900/30 group-hover:border-orange-800/80">
                <Settings className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-200">Inject Turbine Blowout</div>
                <p className="text-[10px] text-slate-500 leading-relaxed mt-1">Raises line pressure to 148.5 PSI and raises casing vibration readings on turbine machines.</p>
              </div>
            </button>
          </div>

          {/* Active telemetry inspect */}
          <div className="pt-4 border-t border-slate-850 space-y-3.5">
            <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider flex items-center">
              <ShieldCheck className="w-4 h-4 text-emerald-400 mr-2" />
              Active System Diagnostic Values
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#080c14] p-3 rounded-lg border border-slate-850 font-mono text-[10px] text-slate-450">
              <div>Gas Level: <span className="text-slate-200">{sensors.gas_level} PPM</span></div>
              <div>Temp: <span className="text-slate-200">{sensors.temperature} °C</span></div>
              <div>Pressure: <span className="text-slate-200">{sensors.pressure} PSI</span></div>
              <div>Workers: <span className="text-slate-200">{workers.length} badges</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
