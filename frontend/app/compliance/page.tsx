"use client";

import React from "react";
import { useSimulator } from "@/context/SimulatorContext";
import { 
  Scroll, 
  CheckSquare, 
  Square, 
  ShieldCheck, 
  AlertTriangle,
  ClipboardList,
  UserCheck
} from "lucide-react";

export default function CompliancePage() {
  const { 
    complianceScore, 
    complianceChecklist, 
    toggleComplianceItem 
  } = useSimulator();

  const nonCompliantItems = complianceChecklist.filter(item => !item.isCompliant);

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
          COMPLIANCE & AUDIT ASSURANCE
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Tracking national Factory Acts, OISD oil directorate codes, and ISO 45001 workplace hazard standards against facility operational parameters.
        </p>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <ClipboardList className="w-5 h-5 text-cyan-400" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Active Audits</span>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-mono font-black text-slate-100">04</div>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono mt-1">Regulatory Standards</p>
          </div>
        </div>

        <div className="glass-panel p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Compliance Rating</span>
          </div>
          <div className="mt-4">
            <div className={`text-3xl font-mono font-black ${
              complianceScore > 80 ? "text-emerald-400" : "text-amber-400"
            }`}>{complianceScore}%</div>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono mt-1">Weighted Health Score</p>
          </div>
        </div>

        <div className="glass-panel p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Non-Compliance Alerts</span>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-mono font-black text-rose-500">{nonCompliantItems.length}</div>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono mt-1">Remediation actions pending</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Audit checklist (Col-span 2) */}
        <div className="lg:col-span-2 glass-panel p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="text-sm font-black tracking-wider uppercase text-slate-100">
              Interactive Compliance Audit Checklist
            </h3>
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
              Verify Guidelines
            </span>
          </div>

          <div className="space-y-3.5">
            {complianceChecklist.map((item) => (
              <div 
                key={item.id}
                onClick={() => toggleComplianceItem(item.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start space-x-3.5 ${
                  item.isCompliant 
                    ? "bg-[#080d16] border-slate-850 text-slate-300 hover:border-slate-700" 
                    : "bg-amber-950/15 border-amber-900/40 text-amber-300 hover:border-amber-900/60"
                }`}
              >
                <button className="mt-0.5 flex-shrink-0">
                  {item.isCompliant ? (
                    <CheckSquare className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-650" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-100">{item.description}</span>
                    <span className={`text-[8px] font-bold uppercase py-0.5 px-2 rounded border ${
                      item.isCompliant ? "bg-emerald-950/20 text-emerald-400 border-emerald-900/30" : "bg-amber-950/30 text-amber-500 border-amber-800/40"
                    }`}>
                      {item.regulation}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-2 font-medium">
                    Category: {item.category} • {item.comments}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Correctives (Col-span 1) */}
        <div className="glass-panel p-6 space-y-4">
          <h3 className="text-xs font-black tracking-wider uppercase text-slate-100 border-b border-slate-800 pb-2 flex items-center justify-between">
            <span>Corrective Directives</span>
            <Scroll className="w-4 h-4 text-cyan-400" />
          </h3>

          <div className="space-y-4">
            {nonCompliantItems.length === 0 ? (
              <div className="text-emerald-400 text-xs font-semibold py-8 text-center flex flex-col items-center justify-center space-y-3">
                <CheckSquare className="w-10 h-10 text-emerald-500 animate-bounce" />
                <span>All facility systems fully compliant. Outstanding safety record.</span>
              </div>
            ) : (
              nonCompliantItems.map((item) => (
                <div key={item.id} className="p-3.5 bg-slate-900/60 border border-slate-800 rounded-lg space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-bold text-amber-500 uppercase">
                    <span>Audit Gap Detected</span>
                  </div>
                  <p className="text-xs text-slate-300 font-semibold">{item.category}: {item.description}</p>
                  
                  <div className="pt-2.5 border-t border-slate-800/60 text-xs text-cyan-400 space-y-1">
                    <span className="text-[9px] text-slate-500 uppercase font-extrabold tracking-wider block">Recommended Action:</span>
                    <p className="leading-relaxed text-slate-400 text-[11px]">
                      {item.category.includes("PPE") ? "Distribute required chemical-resistant gloves to Zone B dispatch stations and update security access locks." :
                       item.category.includes("Risk") ? "Deploy Lock-Out/Tag-Out tag-out protocols on offline valves and request compliance stamp from supervisor." :
                       "Verify ventilation machinery flow rates and trigger backup dampers."}
                    </p>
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
