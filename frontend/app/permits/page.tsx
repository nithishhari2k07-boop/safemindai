"use client";

import React, { useState } from "react";
import { useSimulator } from "@/context/SimulatorContext";
import { 
  FileText, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  HelpCircle, 
  Layers, 
  ArrowRight,
  Loader2
} from "lucide-react";

export default function PermitIntelligencePage() {
  const { permits, addPermit, sensors } = useSimulator();
  
  // Form states
  const [permitType, setPermitType] = useState<string>("Hot Work (Welding)");
  const [zone, setZone] = useState<string>("Zone C");
  const [contractor, setContractor] = useState<string>("Apex Construction Ltd.");
  const [description, setDescription] = useState<string>(
    "Welding reactor manifold connection. Portable dry chemical fire extinguisher on standby."
  );

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [auditResult, setAuditResult] = useState<any | null>(null);

  const handleAuditPermit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setAuditResult(null);

    try {
      const res = await addPermit({
        type: permitType,
        zone,
        contractor,
        description
      });
      setAuditResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
          AI WORK PERMIT INTELLIGENCE
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Automated compliance auditing of permit-to-work requests against active physical telemetry metrics, historical violations, and SOP rules.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Submit Form (Col-span 1) */}
        <div className="glass-panel p-6 space-y-5 h-fit">
          <h3 className="text-xs font-black tracking-wider uppercase text-slate-100 border-b border-slate-800 pb-2 flex items-center justify-between">
            <span>Submit Work Permit</span>
            <FileText className="w-4 h-4 text-cyan-400" />
          </h3>

          <form onSubmit={handleAuditPermit} className="space-y-4">
            <div>
              <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Permit Operation Type
              </label>
              <select
                value={permitType}
                onChange={(e) => setPermitType(e.target.value)}
                className="w-full bg-[#080d16] border border-slate-850 focus:border-cyan-500/80 rounded-lg py-2 px-3 text-xs text-slate-200 outline-none"
              >
                <option value="Hot Work (Welding)">Hot Work (Welding)</option>
                <option value="Confined Space Entry">Confined Space Entry</option>
                <option value="High Voltage Electrical Isolation">High Voltage Electrical Isolation</option>
                <option value="Chemical Line Breakout">Chemical Line Breakout</option>
              </select>
            </div>

            <div>
              <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Target Facility Zone
              </label>
              <select
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="w-full bg-[#080d16] border border-slate-850 focus:border-cyan-500/80 rounded-lg py-2 px-3 text-xs text-slate-200 outline-none"
              >
                <option value="Zone A">Zone A (Assembly Corridor)</option>
                <option value="Zone B">Zone B (Kiln Chamber)</option>
                <option value="Zone C">Zone C (Reactor Platform)</option>
                <option value="Zone D">Zone D (Restricted Area)</option>
              </select>
            </div>

            <div>
              <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Contractor / Operating Unit
              </label>
              <input
                type="text"
                value={contractor}
                onChange={(e) => setContractor(e.target.value)}
                required
                className="w-full bg-[#080d16] border border-slate-850 focus:border-cyan-500/80 rounded-lg py-2 px-3 text-xs text-slate-200 outline-none placeholder-slate-650"
                placeholder="Enter contractor name"
              />
            </div>

            <div>
              <label className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Job Safety Details & PPE Specifications
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="w-full bg-[#080d16] border border-slate-850 focus:border-cyan-500/80 rounded-lg py-2 px-3 text-xs text-slate-200 outline-none placeholder-slate-650 resize-none font-mono"
                placeholder="Detail safety gear (SCBA, spark shield, fire extinguisher, etc.)"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-900 font-extrabold text-xs uppercase tracking-wider rounded-lg transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Auditing compliance...</span>
                </>
              ) : (
                <span>Validate & Register Permit</span>
              )}
            </button>
          </form>
        </div>

        {/* Audit Results (Col-span 2) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active gas level warning banner inside permit checks */}
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-900 flex justify-between items-center text-xs text-slate-400">
            <span className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span>Active Zone C Gas Level:</span>
              <strong className="text-slate-200 font-mono">{sensors.gas_level} PPM</strong>
            </span>
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Real-time telemetry feeds</span>
          </div>

          {/* Audit report display */}
          <div className="glass-panel p-6 space-y-5">
            <h3 className="text-xs font-black tracking-wider uppercase text-slate-100 border-b border-slate-800 pb-2">
              AI Verification Report Audit
            </h3>

            {auditResult ? (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border bg-slate-950/40">
                  <div className="flex items-center space-x-3.5">
                    {auditResult.status === "APPROVED" ? (
                      <div className="w-10 h-10 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-xl flex items-center justify-center">
                        <CheckCircle className="w-6 h-6" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl flex items-center justify-center">
                        <XCircle className="w-6 h-6" />
                      </div>
                    )}
                    <div>
                      <div className="text-xs font-black text-slate-200">
                        Permit Status:{" "}
                        <span className={auditResult.status === "APPROVED" ? "text-emerald-400" : "text-red-400"}>
                          {auditResult.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">Reference: {auditResult.permitNumber}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] text-slate-500 font-extrabold uppercase">Audit Score:</span>
                    <span className={`text-xl font-mono font-black ${
                      auditResult.verificationScore > 80 ? "text-emerald-400" : "text-red-400"
                    }`}>
                      {auditResult.verificationScore}/100
                    </span>
                  </div>
                </div>

                {/* Violations */}
                {auditResult.violations.length > 0 && (
                  <div className="p-4 bg-red-950/20 border border-red-900/40 rounded-xl space-y-2">
                    <div className="text-xs font-bold text-red-400 flex items-center">
                      <AlertTriangle className="w-4 h-4 mr-1.5 flex-shrink-0" />
                      Critical Non-Compliance Hazards:
                    </div>
                    <ul className="list-disc pl-5 text-xs text-slate-300 space-y-1">
                      {auditResult.violations.map((v: string, idx: number) => (
                        <li key={idx}>{v}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Suggestions */}
                <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2">
                  <div className="text-xs font-bold text-cyan-400 flex items-center">
                    <Layers className="w-4 h-4 mr-1.5 flex-shrink-0" />
                    Mitigation Requirements & Directives:
                  </div>
                  <ul className="list-disc pl-5 text-xs text-slate-300 space-y-1.5">
                    {auditResult.suggestions.map((s: string, idx: number) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="text-center py-20">
                <HelpCircle className="w-12 h-12 text-slate-800 mx-auto mb-4" />
                <p className="text-xs text-slate-500 font-semibold">
                  Complete the work permit form on the left to invoke the compliance auditor.
                </p>
              </div>
            )}
          </div>

          {/* Historical permits submitted */}
          <div className="glass-panel p-5 space-y-4">
            <h4 className="text-xs font-black tracking-wider uppercase text-slate-100 flex items-center">
              <span>Permit Registry Log</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[220px] overflow-y-auto">
              {permits.map(p => (
                <div key={p.id} className="p-3 bg-[#080d16] border border-slate-850 rounded-lg flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-200">{p.number}</div>
                    <div className="text-[9px] text-slate-500 uppercase mt-0.5">{p.type} • {p.zone}</div>
                  </div>
                  <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded border ${
                    p.status === "APPROVED" ? "bg-emerald-500/10 text-emerald-400 border-emerald-950/30" :
                    p.status === "PENDING" ? "bg-amber-500/10 text-amber-400 border-amber-950/30" : "bg-red-500/10 text-red-400 border-red-950/30"
                  }`}>
                    {p.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
