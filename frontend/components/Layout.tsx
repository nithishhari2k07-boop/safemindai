"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSimulator } from "../context/SimulatorContext";
import {
  LayoutDashboard,
  Map,
  ShieldAlert,
  Video,
  FileCheck,
  MessageSquare,
  Scroll,
  BarChart3,
  Settings,
  Clock,
  Radio,
  Siren,
  Volume2,
  VolumeX,
  UserCheck
} from "lucide-react";

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const pathname = usePathname();
  const {
    safetyScore,
    emergencyActive,
    resetEmergency,
    userRole,
    setUserRole,
    simulatorSpeed,
    setSimulatorSpeed,
    incidents
  } = useSimulator();

  const [currentTime, setCurrentTime] = useState<string>("");
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [showRoleMenu, setShowRoleMenu] = useState<boolean>(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { name: "Executive Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Plant Digital Twin", path: "/twin", icon: Map },
    { name: "Compound Risk", path: "/risk-engine", icon: ShieldAlert },
    { name: "Computer Vision CCTV", path: "/cctv", icon: Video },
    { name: "AI Permit Intel", path: "/permits", icon: FileCheck },
    { name: "AI Safety Copilot", path: "/copilot", icon: MessageSquare },
    { name: "Compliance Module", path: "/compliance", icon: Scroll },
    { name: "Analytics Dashboard", path: "/analytics", icon: BarChart3 },
    { name: "Admin Panel", path: "/admin", icon: Settings },
  ];

  const activeIncidentsCount = incidents.filter(i => i.status === "active").length;

  return (
    <div className={`min-h-screen flex flex-col bg-[#060913] text-slate-100 cyber-grid relative ${emergencyActive ? "emergency-scanline border-4 border-red-500/30" : ""}`}>
      {/* Emergency Siren Sound mock */}
      {emergencyActive && audioEnabled && (
        <iframe
          src="https://assets.mixkit.co/active_storage/sfx/1006/1006-84.wav"
          allow="autoplay"
          style={{ display: "none" }}
        />
      )}

      {/* Active emergency top panel */}
      {emergencyActive && (
        <div className="w-full bg-red-600/90 text-white font-bold py-2 px-6 flex items-center justify-between animate-pulse shadow-[0_4px_30px_rgba(239,68,68,0.5)] z-50">
          <div className="flex items-center space-x-3">
            <Siren className="w-6 h-6 animate-spin text-white" />
            <span className="tracking-wider text-sm md:text-base">CRITICAL ALARM: GASEOUS LEAK / OVERPRESSURE ISOLATION DETECTED. ACTIVATE IMMEDIATE INDUSTRIAL EVACUATION.</span>
          </div>
          <button 
            onClick={resetEmergency}
            className="px-4 py-1 bg-white text-red-700 hover:bg-slate-100 rounded text-xs uppercase font-extrabold transition-all"
          >
            Acknowledge & Clear
          </button>
        </div>
      )}

      {/* Main Container */}
      <div className="flex flex-1 flex-col md:flex-row relative">
        {/* Navigation Sidebar */}
        <aside className="w-full md:w-64 bg-[#090d16]/95 border-b md:border-b-0 md:border-r border-slate-800 flex flex-col z-20 backdrop-blur-md">
          {/* Logo HUD */}
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className={`w-3 h-3 rounded-full ${emergencyActive ? "bg-red-500 animate-ping" : "bg-cyan-400 animate-pulse"}`} />
                <div className={`absolute top-0 left-0 w-3 h-3 rounded-full ${emergencyActive ? "bg-red-500" : "bg-cyan-400"}`} />
              </div>
              <div>
                <h1 className="text-lg font-black tracking-wider text-glow-cyan bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">SAFEMIND AI</h1>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Safety Intelligence</p>
              </div>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = pathname === item.path;
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.path}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all group ${
                    isActive
                      ? "bg-gradient-to-r from-cyan-950 to-blue-950 border-l-4 border-cyan-400 text-cyan-400 shadow-md shadow-cyan-950/20"
                      : "text-slate-400 hover:bg-slate-900/60 hover:text-slate-200"
                  }`}
                >
                  <Icon className={`w-5 h-5 transition-transform group-hover:scale-105 ${isActive ? "text-cyan-400" : "text-slate-500 group-hover:text-cyan-400"}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Sidebar Footer HUD */}
          <div className="p-4 border-t border-slate-800 bg-[#070b13]/80 space-y-3">
            {/* Safety Score Meter */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-400">Plant Health Status</span>
                <span className={safetyScore > 80 ? "text-green-400" : safetyScore > 50 ? "text-amber-400" : "text-red-400 font-bold"}>
                  {safetyScore}%
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    safetyScore > 80 ? "bg-green-500" : safetyScore > 50 ? "bg-amber-500" : "bg-red-500"
                  }`}
                  style={{ width: `${safetyScore}%` }}
                />
              </div>
            </div>

            {/* Active alerts counter */}
            {activeIncidentsCount > 0 && (
              <div className="flex items-center space-x-2 px-3 py-1.5 bg-red-950/40 border border-red-900/50 rounded-lg text-red-400 text-xs font-semibold animate-pulse">
                <span className="w-2 h-2 bg-red-500 rounded-full" />
                <span>{activeIncidentsCount} active hazards reported</span>
              </div>
            )}
          </div>
        </aside>

        {/* Workspace Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header Panel */}
          <header className="h-16 border-b border-slate-800 bg-[#090d16]/75 backdrop-blur-md flex items-center justify-between px-6 z-10">
            {/* Telemetry connection status */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-xs text-slate-400 font-semibold bg-slate-900/80 px-3 py-1.5 rounded-full border border-slate-800">
                <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                <span className="hidden sm:inline">Engine Mode:</span>
                <span className="text-cyan-400">SIMULATOR 2026 ({simulatorSpeed}x)</span>
              </div>
            </div>

            {/* Right side controls (Clock, Audio, Role, Profile) */}
            <div className="flex items-center space-x-4">
              {/* Clock */}
              <div className="hidden md:flex items-center space-x-2 text-xs text-slate-400 font-mono bg-slate-900/80 px-3 py-1.5 rounded-full border border-slate-800">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span>{currentTime}</span>
              </div>

              {/* Audio toggle */}
              <button
                onClick={() => setAudioEnabled(!audioEnabled)}
                className={`p-2 rounded-lg border transition-all ${
                  audioEnabled 
                    ? "bg-cyan-950/40 border-cyan-800/80 text-cyan-400" 
                    : "bg-slate-900/50 border-slate-800 text-slate-500"
                }`}
                title={audioEnabled ? "Disable Alarm Audio" : "Enable Alarm Audio"}
              >
                {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              {/* Role Switcher */}
              <div className="relative">
                <button
                  onClick={() => setShowRoleMenu(!showRoleMenu)}
                  className="flex items-center space-x-2 text-xs font-semibold bg-gradient-to-r from-slate-900 to-slate-950 border border-slate-800 hover:border-cyan-800 px-3 py-1.5 rounded-lg text-slate-300 transition-all cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="capitalize">{userRole.replace("_", " ")}</span>
                </button>

                {showRoleMenu && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setShowRoleMenu(false)} />
                    <div className="absolute right-0 mt-2 w-48 bg-[#0b101c] border border-slate-800 rounded-lg shadow-xl py-1 z-40">
                      <div className="px-3 py-1.5 text-[10px] text-slate-500 font-bold uppercase tracking-wider border-b border-slate-800">
                        Switch Platform View
                      </div>
                      {(["admin", "safety_officer", "manager", "worker"] as const).map(role => (
                        <button
                          key={role}
                          onClick={() => {
                            setUserRole(role);
                            setShowRoleMenu(false);
                          }}
                          className={`w-full text-left px-4 py-2 text-xs capitalize ${
                            userRole === role
                              ? "bg-cyan-950/50 text-cyan-400 font-bold"
                              : "text-slate-300 hover:bg-slate-900"
                          }`}
                        >
                          {role.replace("_", " ")}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </header>

          {/* Page Contents */}
          <main className="flex-1 overflow-y-auto p-6 md:p-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};
