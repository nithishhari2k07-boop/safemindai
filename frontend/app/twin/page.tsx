"use client";

import React, { useRef, useState, useEffect } from "react";
import { useSimulator, Worker } from "@/context/SimulatorContext";
import { 
  ZoomIn, 
  ZoomOut, 
  Move, 
  MapPin, 
  ShieldAlert, 
  Thermometer, 
  Wind, 
  Heart,
  User,
  Info
} from "lucide-react";

export default function DigitalTwinPage() {
  const {
    workers,
    sensors,
    emergencyActive,
    incidents
  } = useSimulator();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  // Interaction and zoom/pan state
  const [scale, setScale] = useState<number>(1.0);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);
  const [hoveredWorker, setHoveredWorker] = useState<Worker | null>(null);

  // Redraw Canvas whenever workers, sensors, scale, offset, or alerts change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear Canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    // Apply pan & zoom transformations
    ctx.translate(offset.x, offset.y);
    ctx.scale(scale, scale);

    // 1. Draw Factory Zones Layout
    drawFactoryBase(ctx, canvas.width, canvas.height);

    // 2. Draw Sensor Ranges and Pulses
    drawSensorRadars(ctx);

    // 3. Draw Evacuation Route Guidance (when emergency active)
    if (emergencyActive) {
      drawEvacuationRoutes(ctx);
    }

    // 4. Draw Workers
    drawWorkers(ctx);

    ctx.restore();
  }, [workers, sensors, scale, offset, emergencyActive, hoveredWorker]);

  // Factory base layout drawer
  const drawFactoryBase = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    // Define Grid Styles
    ctx.strokeStyle = "rgba(51, 65, 85, 0.15)";
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Draw Zone Boundaries
    const zones = [
      { name: "Zone A: Assembly Corridor", x: 20, y: 20, w: 380, h: 260, color: "rgba(100, 116, 139, 0.05)", stroke: "rgba(100, 116, 139, 0.3)" },
      { name: "Zone B: Kiln Chamber (High Temp)", x: 20, y: 300, w: 380, h: 260, color: "rgba(249, 115, 22, 0.03)", stroke: "rgba(249, 115, 22, 0.25)" },
      { name: "Zone C: Reactor Platform (Gas)", x: 420, y: 20, w: 360, h: 260, color: "rgba(6, 182, 212, 0.03)", stroke: "rgba(6, 182, 212, 0.25)" },
      { name: "Zone D: Restricted Test Area", x: 420, y: 300, w: 360, h: 260, color: "rgba(239, 68, 68, 0.03)", stroke: "rgba(239, 68, 68, 0.3)" }
    ];

    zones.forEach(z => {
      ctx.fillStyle = z.color;
      ctx.fillRect(z.x, z.y, z.w, z.h);
      ctx.strokeStyle = z.stroke;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(z.x, z.y, z.w, z.h);

      // Label text
      ctx.fillStyle = "rgba(148, 163, 184, 0.6)";
      ctx.font = "bold 9px sans-serif";
      ctx.fillText(z.name.toUpperCase(), z.x + 12, z.y + 20);
    });

    // Draw Emergency Assembly Area
    ctx.fillStyle = "rgba(16, 185, 129, 0.1)";
    ctx.strokeStyle = "rgba(16, 185, 129, 0.6)";
    ctx.lineWidth = 2;
    ctx.fillRect(30, 30, 90, 70);
    ctx.strokeRect(30, 30, 90, 70);
    ctx.fillStyle = "#10b981";
    ctx.font = "bold 9px sans-serif";
    ctx.fillText("EXIT ASSEMBLY", 40, 60);
    ctx.fillText("YARD ALPHA", 40, 75);
  };

  // Sensor circular radar overlays
  const drawSensorRadars = (ctx: CanvasRenderingContext2D) => {
    const time = Date.now() * 0.0015;

    // Gas Sensor in Zone C
    const gasRadius = 80 + Math.sin(time) * 15;
    ctx.beginPath();
    ctx.arc(600, 150, gasRadius, 0, Math.PI * 2);
    ctx.fillStyle = sensors.gas_level > 25.0 ? "rgba(239, 68, 68, 0.08)" : "rgba(6, 182, 212, 0.04)";
    ctx.fill();
    ctx.strokeStyle = sensors.gas_level > 25.0 ? "rgba(239, 68, 68, 0.3)" : "rgba(6, 182, 212, 0.2)";
    ctx.stroke();

    // Pulse core
    ctx.beginPath();
    ctx.arc(600, 150, 6, 0, Math.PI * 2);
    ctx.fillStyle = sensors.gas_level > 25.0 ? "#ef4444" : "#06b6d4";
    ctx.fill();

    // Temp Sensor in Zone B
    const tempRadius = 70 + Math.cos(time) * 10;
    ctx.beginPath();
    ctx.arc(200, 420, tempRadius, 0, Math.PI * 2);
    ctx.fillStyle = sensors.temperature > 38.0 ? "rgba(249, 115, 22, 0.08)" : "rgba(249, 115, 22, 0.03)";
    ctx.fill();
    ctx.strokeStyle = sensors.temperature > 38.0 ? "rgba(249, 115, 22, 0.3)" : "rgba(249, 115, 22, 0.15)";
    ctx.stroke();

    // Pulse core
    ctx.beginPath();
    ctx.arc(200, 420, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#f97316";
    ctx.fill();
  };

  // Evacuation routing paths
  const drawEvacuationRoutes = (ctx: CanvasRenderingContext2D) => {
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -((Date.now() * 0.02) % 14);

    // Evac route from Zone C to Exit Yard (75, 65)
    ctx.beginPath();
    ctx.moveTo(600, 150);
    ctx.lineTo(400, 150);
    ctx.lineTo(200, 100);
    ctx.lineTo(120, 65);
    ctx.stroke();

    // Evac route from Zone B to Exit Yard
    ctx.beginPath();
    ctx.moveTo(200, 420);
    ctx.lineTo(100, 300);
    ctx.lineTo(75, 100);
    ctx.stroke();

    ctx.setLineDash([]); // Reset dash
  };

  // Workers nodes drawing
  const drawWorkers = (ctx: CanvasRenderingContext2D) => {
    workers.forEach(w => {
      // Determine worker color status
      let color = "#00e5ff"; // safe
      if (w.status === "restricted_area") color = "#f59e0b"; // trespass
      else if (w.status === "fall") color = "#ef4444"; // fall incident
      else if (w.status === "evacuation") color = "#10b981"; // evacuated

      // Draw outer indicator ring
      ctx.beginPath();
      ctx.arc(w.x, w.y, 14, 0, Math.PI * 2);
      ctx.fillStyle = `${color}22`;
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Core dot
      ctx.beginPath();
      ctx.arc(w.x, w.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();

      // Draw Badge Label on top
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 9px monospace";
      ctx.textAlign = "center";
      ctx.fillText(w.badge, w.x, w.y - 18);

      // If falls, draw a flashing warning sign
      if (w.status === "fall" && (Math.floor(Date.now() / 400) % 2 === 0)) {
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.moveTo(w.x, w.y - 38);
        ctx.lineTo(w.x - 8, w.y - 25);
        ctx.lineTo(w.x + 8, w.y - 25);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 9px sans-serif";
        ctx.fillText("!", w.x, w.y - 27);
      }
    });
    ctx.textAlign = "left"; // Reset align
  };

  // ---------------- MOUSE INTERACTION LOGIC ----------------
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();

    // Map screen mouse to canvas coordinates taking scale/offset into account
    const mouseX = (e.clientX - rect.left - offset.x) / scale;
    const mouseY = (e.clientY - rect.top - offset.y) / scale;

    if (isDragging) {
      setOffset({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
      return;
    }

    // Check hovered worker
    const hovered = workers.find(w => {
      const dist = Math.sqrt((w.x - mouseX) ** 2 + (w.y - mouseY) ** 2);
      return dist < 18;
    });

    setHoveredWorker(hovered || null);
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(false);
    
    // Check if user clicked a worker
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left - offset.x) / scale;
    const mouseY = (e.clientY - rect.top - offset.y) / scale;

    const clicked = workers.find(w => {
      const dist = Math.sqrt((w.x - mouseX) ** 2 + (w.y - mouseY) ** 2);
      return dist < 18;
    });

    if (clicked) {
      setSelectedWorker(clicked);
    }
  };

  const adjustZoom = (type: "in" | "out") => {
    setScale(prev => {
      const factor = type === "in" ? 1.2 : 0.8;
      const nextScale = prev * factor;
      return Math.max(0.6, Math.min(3.0, nextScale));
    });
  };

  const resetLayout = () => {
    setScale(1.0);
    setOffset({ x: 0, y: 0 });
    setSelectedWorker(null);
  };

  const activeVio = incidents.filter(i => i.status === "active");

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div>
        <h2 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
          LIVE PLANT DIGITAL TWIN
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Dynamic HTML5 Canvas rendering of physical facility coordinates • Zone & personnel geofencing
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Canvas view (left) */}
        <div className="lg:col-span-3 flex flex-col space-y-4">
          {/* Zoom controls bar */}
          <div className="flex justify-between items-center bg-[#090d16]/70 p-3.5 rounded-xl border border-slate-900 backdrop-blur-sm">
            <div className="flex items-center space-x-1">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mr-2 flex items-center">
                <Move className="w-3 h-3 text-cyan-400 mr-1.5" /> Map Navigation
              </span>
              <button 
                onClick={() => adjustZoom("in")} 
                className="p-1.5 bg-slate-900 border border-slate-800 hover:border-cyan-500 rounded text-slate-400 hover:text-cyan-400 transition-all"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button 
                onClick={() => adjustZoom("out")} 
                className="p-1.5 bg-slate-900 border border-slate-800 hover:border-cyan-500 rounded text-slate-400 hover:text-cyan-400 transition-all"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button 
                onClick={resetLayout} 
                className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 hover:border-cyan-500 rounded text-xs text-slate-400 hover:text-cyan-400 transition-all font-bold"
              >
                RESET VIEW
              </button>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1.5 text-xs text-slate-400">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                <span>Telemetry Safe</span>
              </div>
              <div className="flex items-center space-x-1.5 text-xs text-slate-400">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span>Geofence Warning</span>
              </div>
              <div className="flex items-center space-x-1.5 text-xs text-slate-400">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400 animate-pulse" />
                <span>Incident Fall</span>
              </div>
            </div>
          </div>

          {/* HTML5 Canvas container */}
          <div className="w-full bg-[#080c14] border border-slate-800 rounded-2xl overflow-hidden shadow-2xl relative cursor-grab active:cursor-grabbing">
            <canvas
              ref={canvasRef}
              width={800}
              height={580}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              className="w-full aspect-[4/3] max-h-[580px] bg-[#070b13]"
            />

            {/* Float HUD instructions */}
            <div className="absolute bottom-4 left-4 p-2 bg-[#090d16]/90 border border-slate-800/80 rounded-lg pointer-events-none text-[9px] text-slate-400 flex items-center space-x-2">
              <Info className="w-3.5 h-3.5 text-cyan-400" />
              <span>Left-click & drag to pan layout. Click Worker avatars to audit vitals.</span>
            </div>
          </div>
        </div>

        {/* Right side Detail audits (sidebars) */}
        <div className="space-y-6">
          {/* Worker Inspect details card */}
          <div className="glass-panel p-5 space-y-4">
            <h3 className="text-xs font-black tracking-wider uppercase text-slate-100 border-b border-slate-800 pb-2 flex items-center justify-between">
              <span>Worker Node Telemetry</span>
              <User className="w-4 h-4 text-cyan-400" />
            </h3>

            {selectedWorker ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-black text-slate-200">{selectedWorker.name}</h4>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">{selectedWorker.badge} • {selectedWorker.role}</p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                    selectedWorker.status === "safe" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-900/30" : 
                    selectedWorker.status === "fall" ? "bg-red-500 text-slate-950 font-bold" : "bg-amber-500/10 text-amber-400 border border-amber-900/30"
                  }`}>
                    {selectedWorker.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-slate-800/80 pt-3">
                  <div>
                    <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Current Zone</div>
                    <div className="text-xs text-slate-300 font-semibold mt-0.5">{selectedWorker.zone}</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Heart Rate</div>
                    <div className="text-xs text-slate-300 font-semibold mt-0.5 flex items-center space-x-1.5">
                      <Heart className={`w-3.5 h-3.5 text-rose-500 ${selectedWorker.hr > 110 ? "animate-pulse" : ""}`} />
                      <span className={selectedWorker.hr > 110 ? "text-red-400 font-bold" : ""}>{selectedWorker.hr} BPM</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Map Coordinates</div>
                    <div className="text-xs text-slate-300 font-mono mt-0.5">X: {selectedWorker.x}, Y: {selectedWorker.y}</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Gas Level Zone</div>
                    <div className="text-xs text-slate-300 font-mono mt-0.5">
                      {selectedWorker.zone.includes("C") ? sensors.gas_level : selectedWorker.zone.includes("B") ? 10.2 : 4.5} PPM
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => setSelectedWorker(null)}
                  className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-300 border border-slate-800 rounded-lg text-xs font-bold transition-all"
                >
                  Clear Inspect
                </button>
              </div>
            ) : (
              <div className="text-slate-500 text-xs font-semibold py-8 text-center">
                Click a worker dot on the digital twin canvas map to view telemetry.
              </div>
            )}
          </div>

          {/* Active safety alerts list inside Digital Twin page */}
          <div className="glass-panel p-5 space-y-4">
            <h3 className="text-xs font-black tracking-wider uppercase text-slate-100 border-b border-slate-800 pb-2 flex items-center justify-between">
              <span>Zone Threat Alerts</span>
              <ShieldAlert className="w-4 h-4 text-orange-400" />
            </h3>

            <div className="space-y-3">
              {activeVio.length === 0 ? (
                <div className="text-slate-500 text-xs font-semibold py-4 text-center">
                  All sectors operating safely.
                </div>
              ) : (
                activeVio.map((v) => (
                  <div key={v.id} className="p-3 bg-red-950/20 border border-red-900/40 rounded-lg">
                    <div className="flex justify-between items-center text-[10px] font-bold text-red-400 uppercase">
                      <span>{v.zone} ({v.severity})</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1.5">{v.detail}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
