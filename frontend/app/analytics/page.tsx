"use client";

import React from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line
} from "recharts";
import { 
  BarChart3, 
  Calendar, 
  Activity, 
  ShieldAlert,
  Flame
} from "lucide-react";

// Mock Analytical History Data
const incidentTimelineData = [
  { name: "Jan", incidents: 4, misses: 12, violations: 24 },
  { name: "Feb", incidents: 2, misses: 9, violations: 18 },
  { name: "Mar", incidents: 5, misses: 15, violations: 30 },
  { name: "Apr", incidents: 1, misses: 6, violations: 12 },
  { name: "May", incidents: 0, misses: 4, violations: 8 },
  { name: "Jun", incidents: 1, misses: 7, violations: 11 }
];

const sensorCovarianceData = [
  { time: "08:00", gas: 10, temp: 22, pressure: 95 },
  { time: "10:00", gas: 15, temp: 24, pressure: 98 },
  { time: "12:00", gas: 18, temp: 26, pressure: 100 },
  { time: "14:00", gas: 28, temp: 28, pressure: 112 }, // Peak welding period
  { time: "16:00", gas: 14, temp: 25, pressure: 97 },
  { time: "18:00", gas: 12, temp: 23, pressure: 96 }
];

const downtimeEquipmentData = [
  { name: "Reactor R-01", hours: 4.5 },
  { name: "Turbine T-02", hours: 12.0 }, // Vibration issues
  { name: "Exhaust E-04", hours: 2.2 },
  { name: "Conveyor C-12", hours: 0.8 },
  { name: "Valves V-09", hours: 1.5 }
];

export default function AnalyticsPage() {
  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
          SYSTEM ANALYTICS & Safety KPIs
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Historical operations auditing dashboard • Cross-referencing SCADA machinery downtime against personnel incident logs
        </p>
      </div>

      {/* Top row: 2 charts side-by-side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Safety Incidents */}
        <div className="glass-panel p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="text-xs font-black tracking-wider uppercase text-slate-100 flex items-center">
              <Calendar className="w-4 h-4 text-cyan-400 mr-2" />
              <span>Historical Safety Incident & Violations Trend</span>
            </h3>
            <span className="text-[10px] bg-slate-900 border border-slate-850 px-2 py-0.5 rounded text-slate-400 font-mono">
              6-Month Audit
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incidentTimelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#090d16", border: "1px solid #1e293b", borderRadius: "8px", fontSize: "11px" }}
                />
                <Legend wrapperStyle={{ fontSize: "10px" }} />
                <Bar dataKey="incidents" name="Incidents Reported" fill="#ff3366" radius={[4, 4, 0, 0]} />
                <Bar dataKey="misses" name="Near Misses" fill="#f97316" radius={[4, 4, 0, 0]} />
                <Bar dataKey="violations" name="PPE Warnings" fill="#00e5ff" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Telemetry Covariance */}
        <div className="glass-panel p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="text-xs font-black tracking-wider uppercase text-slate-100 flex items-center">
              <Activity className="w-4 h-4 text-cyan-400 mr-2" />
              <span>Gas and Temperature Telemetry Covariance</span>
            </h3>
            <span className="text-[10px] bg-slate-900 border border-slate-850 px-2 py-0.5 rounded text-slate-400 font-mono">
              Live Shifts
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sensorCovarianceData}>
                <defs>
                  <linearGradient id="gasChartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#00e5ff" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="tempChartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#090d16", border: "1px solid #1e293b", borderRadius: "8px", fontSize: "11px" }}
                />
                <Legend wrapperStyle={{ fontSize: "10px" }} />
                <Area type="monotone" dataKey="gas" name="Hydrocarbon Gas (PPM)" stroke="#00e5ff" fillOpacity={1} fill="url(#gasChartGrad)" />
                <Area type="monotone" dataKey="temp" name="Ambient Temp (°C)" stroke="#f97316" fillOpacity={1} fill="url(#tempChartGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom row: Equipment Downtime Bar */}
      <div className="glass-panel p-6 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <h3 className="text-xs font-black tracking-wider uppercase text-slate-100 flex items-center">
            <BarChart3 className="w-4 h-4 text-orange-400 mr-2" />
            <span>Equipment Safety Downtime Audit Logs</span>
          </h3>
          <span className="text-[10px] bg-slate-900 border border-slate-850 px-2 py-0.5 rounded text-slate-400 font-mono">
            Weekly Down-hours
          </span>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={downtimeEquipmentData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis type="number" stroke="#64748b" fontSize={10} tickLine={false} />
              <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} tickLine={false} width={100} />
              <Tooltip 
                contentStyle={{ backgroundColor: "#090d16", border: "1px solid #1e293b", borderRadius: "8px", fontSize: "11px" }}
              />
              <Bar dataKey="hours" name="Operational Downtime (Hours)" fill="#ff6b00" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
