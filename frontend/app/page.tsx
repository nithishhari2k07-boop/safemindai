"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useSimulator } from "@/context/SimulatorContext";
import { Shield, Lock, User, AlertTriangle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { setUserRole } = useSimulator();
  const [email, setEmail] = useState("officer@safemind.ai");
  const [password, setPassword] = useState("••••••••");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRoleSelect = (role: "admin" | "safety_officer" | "manager" | "worker", emailAddr: string) => {
    setEmail(emailAddr);
    setUserRole(role);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Simulate database lookup delay
    setTimeout(() => {
      setIsLoading(false);
      router.push("/dashboard");
    }, 1200);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center relative px-4 py-8">
      {/* Decorative backing grid details */}
      <div className="absolute inset-0 cyber-grid-dense pointer-events-none opacity-40" />
      
      {/* Glowing backdrop elements */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-orange-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Login Card */}
      <div className="w-full max-w-md glass-panel p-8 relative z-10 border border-slate-800 shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
        {/* Card Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-cyan-400/30 shadow-[0_0_20px_rgba(6,182,212,0.3)]">
            <Shield className="w-8 h-8 text-cyan-50" />
          </div>
          <h2 className="text-2xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-slate-400">
            SECURE ACCESS GATEWAY
          </h2>
          <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mt-1">
            SafeMind Industrial Core v2026.3
          </p>
        </div>

        {/* Role Presets */}
        <div className="mb-6">
          <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-2">
            Select Preset Profile (Quick Login)
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "Safety Officer", role: "safety_officer" as const, email: "officer@safemind.ai" },
              { label: "Administrator", role: "admin" as const, email: "admin@safemind.ai" },
              { label: "Operations Manager", role: "manager" as const, email: "manager@safemind.ai" },
              { label: "Field Specialist", role: "worker" as const, email: "worker@safemind.ai" }
            ].map((preset) => (
              <button
                key={preset.role}
                type="button"
                onClick={() => handleRoleSelect(preset.role, preset.email)}
                className={`py-2 px-3 text-xs font-semibold rounded-lg border text-left transition-all ${
                  email === preset.email
                    ? "bg-cyan-950/40 border-cyan-500 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.1)]"
                    : "bg-slate-900/40 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                <div className="text-[10px] opacity-60">Role Presets</div>
                <div className="truncate">{preset.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
              Operator Email Address
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-[#080d16] border border-slate-800 focus:border-cyan-500/80 focus:ring-1 focus:ring-cyan-500 rounded-lg py-2.5 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-600 outline-none transition-all"
                placeholder="operator@safemind.ai"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
              Authorization Passcode
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-[#080d16] border border-slate-800 focus:border-cyan-500/80 focus:ring-1 focus:ring-cyan-500 rounded-lg py-2.5 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-600 outline-none transition-all"
                placeholder="Enter passcode"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-950/30 border border-red-900/50 rounded-lg flex items-center space-x-2 text-red-400 text-xs font-semibold">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-900 font-extrabold text-sm uppercase tracking-wider rounded-lg transition-all shadow-[0_4px_15px_rgba(6,182,212,0.3)] disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? "Validating Cryptographic Token..." : "Authenticate Access Token"}
          </button>
        </form>

        <div className="mt-6 text-center text-[10px] text-slate-600 border-t border-slate-800/80 pt-4">
          Warning: Authorized personnel operations only. Telemetry metrics are encrypted and logged in compliance with DGMS Act Section 8.
        </div>
      </div>
    </div>
  );
}
