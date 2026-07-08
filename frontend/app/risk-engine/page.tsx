"use client";

import React from "react";
import { useSimulator } from "@/context/SimulatorContext";
import { 
  ShieldAlert, 
  BrainCircuit, 
  Settings, 
  Wind, 
  FileText,
  AlertTriangle,
  Play,
  RotateCcw,
  Zap
} from "lucide-react";

export default function RiskEnginePage() {
  const {
    sensors,
    permits,
    activeRisks,
    safetyScore,
    simulateHazard,
    resetEmergency
  } = useSimulator();

  const handleTriggerScenario = (type: "gas_welding" | "vibration_pressure" | "toxic_confined") => {
    // Standard simulator pings to trigger active risks
    if (type === "gas_welding") {
      simulateHazard("gas_leak");
      // Make sure hot welding permit is APPROVED
    } else if (type === "vibration_pressure") {
      simulateHazard("machine_explode"); // Spikes pressure and vibration
    } else if (type === "toxic_confined") {
      simulateHazard("gas_leak"); // Spikes gas with multiple workers
    }
  };

  const overallRiskPct = activeRisks.length > 0 ? Math.max(...activeRisks.map(r => r.probability)) : 8;
  const hazardLevel = overallRiskPct > 80 ? "CRITICAL" : overallRiskPct > 50 ? "HIGH" : "NORMAL";

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
          AI COMPOUND RISK DETECTION
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Multi-signal intelligence engine combining SCADA metrics, active permits, and shift schedules to isolate high-risk correlation states.
        </p>
      </div>

      {/* Main Stats Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <BrainCircuit className="w-5 h-5 text-cyan-400" />
            <span className="text-[10px] font-bold uppercase tracking-wider">AI Evaluation Mode</span>
          </div>
          <div className="mt-4">
            <div className="text-xl font-extrabold text-slate-200">HEURISTIC CORRELATION</div>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono mt-1">Neural Graph Model Online</p>
          </div>
        </div>

        <div className="glass-panel p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <ShieldAlert className="w-5 h-5 text-orange-400" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Hazard Level Alert</span>
          </div>
          <div className="mt-4">
            <div className={`text-2xl font-black ${
              hazardLevel === "CRITICAL" ? "text-red-400 animate-pulse text-glow-red" : 
              hazardLevel === "HIGH" ? "text-orange-400" : "text-emerald-400"
            }`}>{hazardLevel}</div>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono mt-1">Status Report</p>
          </div>
        </div>

        <div className="glass-panel p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <Zap className="w-5 h-5 text-cyan-400" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Max Correlation Score</span>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-mono font-black text-slate-100">{overallRiskPct}%</div>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono mt-1">Aggregated Danger Index</p>
          </div>
        </div>
      </div>

      {/* Side-by-side details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Explanations & Scenarios */}
        <div className="space-y-6 lg:col-span-1">
          {/* Test Scenarios Panel */}
          <div className="glass-panel p-6 space-y-4">
            <h3 className="text-xs font-black tracking-wider uppercase text-slate-100 border-b border-slate-800 pb-2 flex items-center justify-between">
              <span>Risk Test Scenarios</span>
              <Settings className="w-4 h-4 text-cyan-400" />
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Inject hazard presets to observe how the AI agent calculates overlapping risk coefficients:
            </p>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => handleTriggerScenario("gas_welding")}
                className="w-full py-2.5 px-3 bg-slate-900 border border-slate-800 hover:border-orange-500 rounded-lg text-left text-xs font-bold text-slate-300 hover:text-orange-400 transition-all flex items-center justify-between"
              >
                <div className="truncate pr-2">
                  <div className="text-[8px] text-slate-500 uppercase">Scenario 1</div>
                  Gas Leak + Active Welding
                </div>
                <Play className="w-3.5 h-3.5 flex-shrink-0" />
              </button>

              <button
                onClick={() => handleTriggerScenario("vibration_pressure")}
                className="w-full py-2.5 px-3 bg-slate-900 border border-slate-800 hover:border-orange-500 rounded-lg text-left text-xs font-bold text-slate-300 hover:text-orange-400 transition-all flex items-center justify-between"
              >
                <div className="truncate pr-2">
                  <div className="text-[8px] text-slate-500 uppercase">Scenario 2</div>
                  Overpressure + Turbine Vibration
                </div>
                <Play className="w-3.5 h-3.5 flex-shrink-0" />
              </button>

              <button
                onClick={() => handleTriggerScenario("toxic_confined")}
                className="w-full py-2.5 px-3 bg-slate-900 border border-slate-800 hover:border-orange-500 rounded-lg text-left text-xs font-bold text-slate-300 hover:text-orange-400 transition-all flex items-center justify-between"
              >
                <div className="truncate pr-2">
                  <div className="text-[8px] text-slate-500 uppercase">Scenario 3</div>
                  Toxic Gas + Personnel Density
                </div>
                <Play className="w-3.5 h-3.5 flex-shrink-0" />
              </button>
            </div>

            <button
              onClick={resetEmergency}
              className="w-full py-2 bg-slate-950 border border-slate-800 hover:bg-slate-900 rounded-lg text-xs font-bold text-slate-400 hover:text-slate-300 transition-all flex items-center justify-center space-x-2 pt-3 border-t mt-4"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Telemetry & Risks</span>
            </button>
          </div>

          {/* Explanation documentation card */}
          <div className="glass-panel p-6 space-y-3.5">
            <h4 className="text-xs font-black tracking-wider uppercase text-slate-100 flex items-center">
              <span>Why Compound Risk?</span>
            </h4>
            <div className="text-xs text-slate-400 space-y-3 leading-relaxed">
              <p>
                Traditional SCADA safety controls operate on <strong>single thresholds</strong> (e.g. sound alarm if gas exceeds 50ppm). 
              </p>
              <p>
                However, catastrophic industrial accidents usually result from a combination of sub-threshold conditions:
              </p>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 font-mono text-[10px] space-y-1 text-slate-300">
                <div className="flex items-center space-x-1.5"><Wind className="w-3.5 h-3.5 text-cyan-400" /> <span>Gas: 22 PPM (Below threshold)</span></div>
                <div className="flex items-center space-x-1.5"><FileText className="w-3.5 h-3.5 text-orange-400" /> <span>Welding: APPROVED Permit</span></div>
                <div className="text-rose-400 font-bold border-t border-slate-800 pt-1 mt-1">AI Verdict: Critical Explode Threat</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Risk analysis list (col-span-2) */}
        <div className="lg:col-span-2 glass-panel p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="text-sm font-black tracking-wider uppercase text-slate-100">
              Evaluated Threats Analysis
            </h3>
            <span className="text-[10px] bg-slate-900 border border-slate-850 px-2 py-0.5 rounded text-slate-400 font-mono">
              Sensors: active
            </span>
          </div>

          <div className="space-y-4">
            {activeRisks.length === 0 ? (
              <div className="text-center py-20">
                <BrainCircuit className="w-12 h-12 text-slate-800 mx-auto mb-4 animate-pulse" />
                <p className="text-xs text-slate-500 font-semibold">
                  SafeMind Compound Analyzer is actively scoring telemetry inputs.<br />
                  All parameters currently verified as safe.
                </p>
              </div>
            ) : (
              activeRisks.map((risk, index) => (
                <div
                  key={index}
                  className={`p-5 rounded-xl border ${
                    risk.severity === "CRITICAL" 
                      ? "bg-red-950/25 border-red-900/60 shadow-[0_4px_30px_rgba(239,68,68,0.1)] animate-pulse" 
                      : "bg-orange-950/20 border-orange-900/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <AlertTriangle className={`w-5 h-5 ${risk.severity === "CRITICAL" ? "text-red-400" : "text-orange-400"}`} />
                      <span className="text-sm font-black text-slate-100">{risk.title}</span>
                    </div>
                    <span className={`text-[10px] font-extrabold uppercase px-2 py-1 rounded ${
                      risk.severity === "CRITICAL" ? "bg-red-500 text-slate-950" : "bg-orange-500 text-slate-950"
                    }`}>
                      {risk.severity} ({risk.probability}%)
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 mt-3 leading-relaxed">{risk.explanation}</p>

                  <div className="mt-5 pt-4 border-t border-slate-800/80">
                    <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider mb-2.5">
                      Coordinated AI Countermeasures
                    </div>
                    <ul className="space-y-2">
                      {risk.actions.map((act, idx) => (
                        <li key={idx} className="text-xs text-cyan-400 flex items-start space-x-2 font-medium">
                          <span className="text-cyan-500 font-bold">•</span>
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
