"use client";

import React, { useState, useEffect } from "react";
import { useSimulator } from "@/context/SimulatorContext";
import { 
  Flame, 
  Activity, 
  Thermometer, 
  Wind, 
  AlertTriangle, 
  FileText, 
  Users, 
  TrendingUp, 
  CheckCircle2, 
  ShieldCheck, 
  Play, 
  Pause,
  ArrowRight
} from "lucide-react";
import Link from "next/link";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip
} from "recharts";

// Simulated Sparkline Telemetry History
interface HistoryPoint {
  val: number;
}

export default function Dashboard() {
  const {
    safetyScore,
    sensors,
    workers,
    incidents,
    permits,
    emergencyActive,
    triggerEmergency,
    activeRisks,
    complianceScore,
    simulatorSpeed,
    setSimulatorSpeed
  } = useSimulator();

  // Keep historical readings for Sparkline charts
  const [gasHistory, setGasHistory] = useState<HistoryPoint[]>([
    { val: 12 }, { val: 14 }, { val: 13 }, { val: 15 }, { val: 11 }, { val: 12 }, { val: 13 }
  ]);
  const [tempHistory, setTempHistory] = useState<HistoryPoint[]>([
    { val: 24 }, { val: 24.2 }, { val: 24.5 }, { val: 24.1 }, { val: 23.9 }, { val: 24.0 }, { val: 24.2 }
  ]);
  const [pressureHistory, setPressureHistory] = useState<HistoryPoint[]>([
    { val: 98 }, { val: 99 }, { val: 97 }, { val: 100 }, { val: 96 }, { val: 98 }, { val: 98.6 }
  ]);
  const [vibrationHistory, setVibrationHistory] = useState<HistoryPoint[]>([
    { val: 1.0 }, { val: 1.2 }, { val: 1.1 }, { val: 1.3 }, { val: 0.9 }, { val: 1.0 }, { val: 1.1 }
  ]);

  useEffect(() => {
    // Append current value and keep length to 10
    const updateHistory = () => {
      setGasHistory(prev => [...prev.slice(-9), { val: sensors.gas_level }]);
      setTempHistory(prev => [...prev.slice(-9), { val: sensors.temperature }]);
      setPressureHistory(prev => [...prev.slice(-9), { val: sensors.pressure }]);
      setVibrationHistory(prev => [...prev.slice(-9), { val: sensors.vibration }]);
    };
    const interval = setInterval(updateHistory, 2500);
    return () => clearInterval(interval);
  }, [sensors]);

  const activeIncidents = incidents.filter(i => i.status === "active");
  const activePermits = permits.filter(p => p.status === "APPROVED");
  const overallRiskPct = activeRisks.length > 0 ? Math.max(...activeRisks.map(r => r.probability)) : 8;

  return (
    <div className="space-y-8">
      {/* Top Welcome Title HUD */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-[#080d16]/40 p-6 rounded-2xl border border-slate-900 backdrop-blur-sm">
        <div>
          <h2 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
            PLANT OVERVIEW OPERATIONS
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time hazard mitigation panel • Sector C Chemical Reactor Corridor
          </p>
        </div>

        {/* Quick actions panel */}
        <div className="flex items-center space-x-3">
          <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setSimulatorSpeed(0)}
              className={`p-1.5 rounded text-xs font-bold transition-all ${
                simulatorSpeed === 0 ? "bg-red-500/20 text-red-400 border border-red-500/30" : "text-slate-500 hover:text-slate-300"
              }`}
              title="Pause Simulator"
            >
              <Pause className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setSimulatorSpeed(1.0)}
              className={`px-2.5 py-1.5 rounded text-xs font-bold transition-all flex items-center space-x-1 ${
                simulatorSpeed === 1.0 ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              <Play className="w-3 h-3 mr-1" /> 1x
            </button>
            <button
              onClick={() => setSimulatorSpeed(3.0)}
              className={`px-2.5 py-1.5 rounded text-xs font-bold transition-all ${
                simulatorSpeed === 3.0 ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30" : "text-slate-500 hover:text-slate-300"
              }`}
            >
              3x
            </button>
          </div>

          <button
            onClick={triggerEmergency}
            disabled={emergencyActive}
            className={`px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              emergencyActive 
                ? "bg-red-950/40 border border-red-800 text-red-500 cursor-not-allowed animate-pulse" 
                : "bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-lg shadow-red-950/30"
            }`}
          >
            Trigger Emergency
          </button>
        </div>
      </div>

      {/* Safety Score Meter Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Gauge 1: Safety Score */}
        <div className="glass-panel p-6 flex flex-col items-center relative overflow-hidden">
          <div className="absolute top-3 left-3 flex items-center space-x-1.5">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Overall Safety Health</span>
          </div>

          <div className="relative w-40 h-40 mt-4 flex items-center justify-center">
            {/* SVG circle meter */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="80"
                cy="80"
                r="64"
                className="stroke-slate-800"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="80"
                cy="80"
                r="64"
                className={`transition-all duration-1000 ${
                  safetyScore > 80 ? "stroke-emerald-400" : safetyScore > 50 ? "stroke-amber-400" : "stroke-rose-500"
                }`}
                strokeWidth="10"
                strokeDasharray={402}
                strokeDashoffset={402 - (402 * safetyScore) / 100}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-3xl font-black tracking-tighter text-slate-100">{safetyScore}%</span>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">SCORE</span>
            </div>
          </div>
          <div className="text-[10px] text-slate-400 text-center uppercase tracking-wider font-semibold mt-4">
            {safetyScore > 85 ? "Optimal Plant Safety Levels" : safetyScore > 50 ? "Minor compliance anomalies" : "CRITICAL RISK LOCKOUT ACTIVE"}
          </div>
        </div>

        {/* Gauge 2: Compound Risk Level */}
        <div className={`glass-panel p-6 flex flex-col items-center relative overflow-hidden ${overallRiskPct > 70 ? "border-red-900/60 shadow-[0_0_20px_rgba(239,68,68,0.05)]" : ""}`}>
          <div className="absolute top-3 left-3 flex items-center space-x-1.5">
            <AlertTriangle className={`w-4 h-4 ${overallRiskPct > 70 ? "text-red-400 animate-bounce" : "text-orange-400"}`} />
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Compound Risk Index</span>
          </div>

          <div className="relative w-40 h-40 mt-4 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="80"
                cy="80"
                r="64"
                className="stroke-slate-800"
                strokeWidth="10"
                fill="transparent"
              />
              <circle
                cx="80"
                cy="80"
                r="64"
                className={`transition-all duration-1000 ${
                  overallRiskPct > 70 ? "stroke-rose-500 border-glow-red" : overallRiskPct > 40 ? "stroke-orange-400" : "stroke-cyan-400"
                }`}
                strokeWidth="10"
                strokeDasharray={402}
                strokeDashoffset={402 - (402 * overallRiskPct) / 100}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className={`text-3xl font-black tracking-tighter ${overallRiskPct > 70 ? "text-red-400 text-glow-red" : "text-slate-100"}`}>
                {overallRiskPct}%
              </span>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">LETHAL</span>
            </div>
          </div>
          <div className="text-[10px] text-slate-400 text-center uppercase tracking-wider font-semibold mt-4">
            {overallRiskPct > 70 ? "EXPLOSION SPARK IMMINENT" : overallRiskPct > 40 ? "HIGH PROFILE ADVISORY" : "Operational Safety Checked"}
          </div>
        </div>

        {/* Gauge 3: Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="glass-panel p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500">
              <Users className="w-4 h-4 text-cyan-400" />
              <span className="text-[9px] font-bold uppercase tracking-wider">Active Workers</span>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-black text-slate-100">{workers.length}</div>
              <div className="text-[9px] text-slate-400 uppercase tracking-widest mt-1">Badge Monitors</div>
            </div>
          </div>

          <div className="glass-panel p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500">
              <FileText className="w-4 h-4 text-orange-400" />
              <span className="text-[9px] font-bold uppercase tracking-wider">Permits Open</span>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-black text-slate-100">{permits.length}</div>
              <div className="text-[9px] text-slate-400 uppercase tracking-widest mt-1">Authorized jobs</div>
            </div>
          </div>

          <div className="glass-panel p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span className="text-[9px] font-bold uppercase tracking-wider">ISO Compliance</span>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-black text-slate-100">{complianceScore}%</div>
              <div className="text-[9px] text-slate-400 uppercase tracking-widest mt-1">Scorecard</div>
            </div>
          </div>

          <div className="glass-panel p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span className="text-[9px] font-bold uppercase tracking-wider">Near Misses</span>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-black text-slate-100">0</div>
              <div className="text-[9px] text-slate-400 uppercase tracking-widest mt-1">Past 24 hours</div>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Telemetry Sensor Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Sensor 1: Gas concentration */}
        <div className={`glass-panel p-5 relative overflow-hidden ${sensors.gas_level > 25.0 ? "border-glow-orange" : ""}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Hydrocarbon Gas</p>
              <h3 className="text-2xl font-mono font-black mt-2 text-slate-100">
                {sensors.gas_level} <span className="text-xs font-normal text-slate-400">PPM</span>
              </h3>
            </div>
            <div className={`p-2.5 rounded-lg ${sensors.gas_level > 25.0 ? "bg-orange-500/20 text-orange-400" : "bg-slate-900 text-slate-500"}`}>
              <Wind className="w-5 h-5" />
            </div>
          </div>
          {/* Sparkline trend */}
          <div className="h-12 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={gasHistory}>
                <defs>
                  <linearGradient id="gasGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={sensors.gas_level > 25.0 ? "#ff6b00" : "#00e5ff"} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={sensors.gas_level > 25.0 ? "#ff6b00" : "#00e5ff"} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="val"
                  stroke={sensors.gas_level > 25.0 ? "#ff6b00" : "#00e5ff"}
                  strokeWidth={1.5}
                  fillOpacity={1}
                  fill="url(#gasGrad)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sensor 2: Temperature */}
        <div className={`glass-panel p-5 relative overflow-hidden ${sensors.temperature > 38.0 ? "border-glow-orange" : ""}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Reactor Temperature</p>
              <h3 className="text-2xl font-mono font-black mt-2 text-slate-100">
                {sensors.temperature} <span className="text-xs font-normal text-slate-400">°C</span>
              </h3>
            </div>
            <div className={`p-2.5 rounded-lg ${sensors.temperature > 38.0 ? "bg-orange-500/20 text-orange-400" : "bg-slate-900 text-slate-500"}`}>
              <Thermometer className="w-5 h-5" />
            </div>
          </div>
          {/* Sparkline trend */}
          <div className="h-12 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={tempHistory}>
                <defs>
                  <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#00e5ff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="val"
                  stroke={sensors.temperature > 38.0 ? "#ff6b00" : "#00e5ff"}
                  strokeWidth={1.5}
                  fillOpacity={1}
                  fill="url(#tempGrad)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sensor 3: Pressure */}
        <div className={`glass-panel p-5 relative overflow-hidden ${sensors.pressure > 115.0 ? "border-glow-red" : ""}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Turbine Pressure</p>
              <h3 className="text-2xl font-mono font-black mt-2 text-slate-100">
                {sensors.pressure} <span className="text-xs font-normal text-slate-400">PSI</span>
              </h3>
            </div>
            <div className={`p-2.5 rounded-lg ${sensors.pressure > 115.0 ? "bg-red-500/20 text-red-400" : "bg-slate-900 text-slate-500"}`}>
              <Flame className="w-5 h-5" />
            </div>
          </div>
          {/* Sparkline trend */}
          <div className="h-12 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={pressureHistory}>
                <defs>
                  <linearGradient id="pressGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff3366" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#ff3366" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="val"
                  stroke={sensors.pressure > 115.0 ? "#ff3366" : "#00e5ff"}
                  strokeWidth={1.5}
                  fillOpacity={1}
                  fill="url(#pressGrad)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sensor 4: Machine Vibration */}
        <div className={`glass-panel p-5 relative overflow-hidden ${sensors.vibration > 1.8 ? "border-glow-orange" : ""}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Casing Vibration</p>
              <h3 className="text-2xl font-mono font-black mt-2 text-slate-100">
                {sensors.vibration} <span className="text-xs font-normal text-slate-400">mm/s</span>
              </h3>
            </div>
            <div className={`p-2.5 rounded-lg ${sensors.vibration > 1.8 ? "bg-orange-500/20 text-orange-400" : "bg-slate-900 text-slate-500"}`}>
              <Activity className="w-5 h-5" />
            </div>
          </div>
          {/* Sparkline trend */}
          <div className="h-12 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={vibrationHistory}>
                <defs>
                  <linearGradient id="vibeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#00e5ff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="val"
                  stroke={sensors.vibration > 1.8 ? "#ff6b00" : "#00e5ff"}
                  strokeWidth={1.5}
                  fillOpacity={1}
                  fill="url(#vibeGrad)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Section: Active Risks, Permits & Recent Incidents */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. Realtime Compound Risks */}
        <div className="glass-panel p-6 lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="text-sm font-black tracking-wider uppercase text-slate-100">
              Active AI Risk Threat Matrix
            </h3>
            <span className="text-[10px] bg-cyan-950 text-cyan-400 border border-cyan-800/80 px-2 py-0.5 rounded uppercase font-bold">
              Real-time Analysis
            </span>
          </div>

          <div className="space-y-4">
            {activeRisks.length === 0 ? (
              <div className="flex items-center space-x-3 p-4 bg-emerald-950/20 border border-emerald-900/30 rounded-lg text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
                <span className="text-xs font-semibold">Zero compound risks detected. Plant telemetry normal.</span>
              </div>
            ) : (
              activeRisks.map((risk, index) => (
                <div 
                  key={index}
                  className={`p-4 rounded-xl border ${
                    risk.severity === "CRITICAL" 
                      ? "bg-red-950/25 border-red-900/60 shadow-[0_4px_20px_rgba(239,68,68,0.08)]" 
                      : "bg-orange-950/20 border-orange-900/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-extrabold uppercase px-2 py-0.5 rounded ${
                      risk.severity === "CRITICAL" ? "bg-red-500 text-slate-950" : "bg-orange-500 text-slate-950"
                    }`}>
                      {risk.severity} ({risk.probability}% Probability)
                    </span>
                    <span className="text-xs font-bold text-slate-200">{risk.title}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2.5 leading-relaxed">{risk.explanation}</p>
                  
                  <div className="mt-4 pt-3 border-t border-slate-800/80">
                    <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider mb-2">
                      Mitigation Directives:
                    </div>
                    <ul className="space-y-1.5">
                      {risk.actions.map((act, idx) => (
                        <li key={idx} className="text-xs text-cyan-400 flex items-start space-x-1.5 font-medium">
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

        {/* 2. Safety Alerts Feed */}
        <div className="glass-panel p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="text-sm font-black tracking-wider uppercase text-slate-100">
              Active Safety Incidents
            </h3>
            <span className="text-xs font-mono font-bold text-slate-500">({activeIncidents.length})</span>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[300px]">
            {activeIncidents.length === 0 ? (
              <div className="text-slate-500 text-xs font-semibold py-8 text-center">
                No active safety warnings.
              </div>
            ) : (
              activeIncidents.map((inc) => (
                <div
                  key={inc.id}
                  className={`p-3 rounded-lg border flex flex-col justify-between ${
                    inc.severity === "CRITICAL"
                      ? "bg-red-950/20 border-red-900/40 text-red-300"
                      : inc.severity === "HIGH"
                      ? "bg-orange-950/10 border-orange-900/30 text-orange-300"
                      : "bg-slate-900/60 border-slate-800 text-slate-300"
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider">{inc.type.replace("_", " ")}</span>
                    <span className="text-[9px] text-slate-500 font-mono">{inc.time}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2">{inc.detail}</p>
                  
                  {/* Action Link to Digital Twin */}
                  <Link 
                    href="/twin" 
                    className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider flex items-center space-x-1 mt-3 hover:text-cyan-300 transition-colors self-end"
                  >
                    <span>Locate Incident</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
