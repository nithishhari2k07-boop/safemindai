"use client";

import React, { useRef, useEffect, useState } from "react";
import { useSimulator } from "@/context/SimulatorContext";
import { 
  Video, 
  ShieldAlert, 
  Camera, 
  RefreshCw, 
  AlertOctagon, 
  Check, 
  BellRing
} from "lucide-react";

interface CameraStreamProps {
  camId: number;
  camName: string;
  workerFallActive: boolean;
  ppeViolationActive: boolean;
  trespassActive: boolean;
}

const CameraStream: React.FC<CameraStreamProps> = ({ 
  camId, 
  camName, 
  workerFallActive, 
  ppeViolationActive, 
  trespassActive 
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animFrame: number;
    const timeStart = Date.now();

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      const elapsed = (Date.now() - timeStart) * 0.001;

      // 1. Draw camera feed background (Dark cyber colors with scanlines)
      ctx.fillStyle = "#0c101c";
      ctx.fillRect(0, 0, w, h);

      // Grid background overlay
      ctx.strokeStyle = "rgba(0, 229, 255, 0.04)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Draw camera name and Timestamp
      ctx.fillStyle = "rgba(0, 229, 255, 0.8)";
      ctx.font = "bold 10px monospace";
      ctx.fillText(`CAM-${camId.toString().padStart(2, "0")} // ${camName.toUpperCase()}`, 15, 25);
      
      const now = new Date();
      ctx.fillText(now.toLocaleTimeString(), w - 90, 25);

      // Static crosshair in center
      ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
      ctx.beginPath();
      ctx.moveTo(w / 2 - 10, h / 2);
      ctx.lineTo(w / 2 + 10, h / 2);
      ctx.moveTo(w / 2, h / 2 - 10);
      ctx.lineTo(w / 2, h / 2 + 10);
      ctx.stroke();

      // 2. Draw mock objects & bounding boxes based on camera and simulation states
      if (camId === 1) { // Loading Dock
        // Worker 1 (PPE Compliant)
        const wx = 120 + Math.sin(elapsed) * 15;
        const wy = 70;
        drawBBox(ctx, wx, wy, 80, 140, "Worker #01", "#00e676");
        drawBBox(ctx, wx + 10, wy, 60, 40, "Hardhat: OK", "#00e676");
        drawBBox(ctx, wx + 5, wy + 40, 70, 70, "Vest: OK", "#00e676");

      } else if (camId === 2) { // Kiln Room (PPE Violation)
        const wx = 180;
        const wy = 60;
        
        if (ppeViolationActive) {
          // Helmet Missing red box
          drawBBox(ctx, wx, wy, 90, 150, "Worker #08: Violation", "#ff3366");
          drawBBox(ctx, wx + 15, wy, 60, 35, "HARDHAT MISSING!", "#ff3366");
          drawBBox(ctx, wx + 10, wy + 45, 70, 70, "Vest: OK", "#00e676");
        } else {
          // PPE OK
          drawBBox(ctx, wx, wy, 90, 150, "Worker #08", "#00e676");
          drawBBox(ctx, wx + 15, wy, 60, 35, "Hardhat: OK", "#00e676");
          drawBBox(ctx, wx + 10, wy + 45, 70, 70, "Vest: OK", "#00e676");
        }

      } else if (camId === 3) { // Reactor Platform (Worker Fall)
        if (workerFallActive) {
          // Lying flat fall bounding box
          drawBBox(ctx, 60, 130, 240, 70, "FALL INJURY DETECTED!", "#ff3366");
          // Heart monitor alert sign
          ctx.fillStyle = "#ff3366";
          ctx.font = "bold 9px sans-serif";
          ctx.fillText("CRITICAL HEART RATE: 138 BPM", 70, 115);
        } else {
          // Standing worker
          const wx = 140;
          const wy = 60;
          drawBBox(ctx, wx, wy, 80, 140, "Worker #14", "#00e676");
          drawBBox(ctx, wx + 10, wy, 60, 35, "Hardhat: OK", "#00e676");
          drawBBox(ctx, wx + 5, wy + 45, 70, 70, "Vest: OK", "#00e676");
        }

      } else if (camId === 4) { // Assembly Floor (Restricted Area)
        // Red geofence border
        ctx.strokeStyle = trespassActive ? "rgba(255, 51, 51, 0.4)" : "rgba(255, 200, 0, 0.2)";
        ctx.lineWidth = 2;
        ctx.strokeRect(30, 40, w - 60, h - 80);
        ctx.fillStyle = trespassActive ? "rgba(255, 51, 51, 0.1)" : "rgba(255, 200, 0, 0.03)";
        ctx.fillRect(30, 40, w - 60, h - 80);
        ctx.fillStyle = trespassActive ? "#ff3366" : "rgba(255, 200, 0, 0.6)";
        ctx.font = "bold 9px sans-serif";
        ctx.fillText("RESTRICTED ZONE D CORRIDOR", 40, 55);

        if (trespassActive) {
          // Draw trespassing worker
          const wx = 130 + Math.cos(elapsed * 0.8) * 10;
          const wy = 65;
          drawBBox(ctx, wx, wy, 80, 130, "UNAUTHORIZED PERSON!", "#ff3366");
          drawBBox(ctx, wx + 10, wy, 60, 30, "Badge: WM-009", "#ff3366");
        }
      }

      // Draw overlay lens filter
      ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
      ctx.fillRect(0, 0, w, h);

      // Noise line
      ctx.strokeStyle = "rgba(255, 255, 255, 0.02)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, (elapsed * 60) % h);
      ctx.lineTo(w, (elapsed * 60) % h);
      ctx.stroke();

      animFrame = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animFrame);
  }, [camId, camName, workerFallActive, ppeViolationActive, trespassActive]);

  const drawBBox = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    color: string
  ) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);

    // Label backing
    ctx.fillStyle = color;
    ctx.font = "bold 8px monospace";
    const labelW = ctx.measureText(label).width + 8;
    ctx.fillRect(x, y - 12, labelW, 12);

    // Label text
    ctx.fillStyle = "#000000";
    ctx.fillText(label, x + 4, y - 3);
  };

  return (
    <div className="relative border border-slate-800 rounded-xl overflow-hidden shadow-lg bg-[#070b13]">
      <canvas ref={canvasRef} width={360} height={240} className="w-full aspect-[3/2]" />
      
      {/* HUD rec dot */}
      <div className="absolute top-4 left-4 flex items-center space-x-1.5 bg-slate-950/80 px-2 py-0.5 rounded text-[9px] font-bold text-red-500 uppercase border border-slate-800">
        <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping" />
        <span>REC</span>
      </div>
    </div>
  );
};

export default function CCTVPage() {
  const {
    incidents,
    simulateHazard,
    resolveIncident
  } = useSimulator();

  // Local simulated trigger button states
  const [workerFallActive, setWorkerFallActive] = useState<boolean>(false);
  const [ppeViolationActive, setPpeViolationActive] = useState<boolean>(false);
  const [trespassActive, setTrespassActive] = useState<boolean>(false);

  // Monitor toggle switches
  const handleToggleViolation = (type: "fall" | "ppe" | "trespass") => {
    if (type === "fall") {
      const next = !workerFallActive;
      setWorkerFallActive(next);
      if (next) simulateHazard("worker_fall");
    } else if (type === "ppe") {
      const next = !ppeViolationActive;
      setPpeViolationActive(next);
      if (next) simulateHazard("ppe_violation");
    } else if (type === "trespass") {
      const next = !trespassActive;
      setTrespassActive(next);
      if (next) simulateHazard("gas_leak"); // Toggles geofence incident
    }
  };

  const activeIncidents = incidents.filter(i => i.status === "active");

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
          COMPUTER VISION CCTV MONITORS
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          YOLOv11 model integration running 24/7 inference on facility CCTV feeds • Automated PPE audit and worker safety alerts
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* CCTV streams quad-grid (Col-span 3) */}
        <div className="lg:col-span-3 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CameraStream 
              camId={1} 
              camName="Loading Dock" 
              workerFallActive={false}
              ppeViolationActive={false}
              trespassActive={false}
            />
            <CameraStream 
              camId={2} 
              camName="Kiln chamber zone" 
              workerFallActive={false}
              ppeViolationActive={ppeViolationActive}
              trespassActive={false}
            />
            <CameraStream 
              camId={3} 
              camName="Reactor corridor" 
              workerFallActive={workerFallActive}
              ppeViolationActive={false}
              trespassActive={false}
            />
            <CameraStream 
              camId={4} 
              camName="Restricted vault" 
              workerFallActive={false}
              ppeViolationActive={false}
              trespassActive={trespassActive}
            />
          </div>

          {/* Trigger controls */}
          <div className="glass-panel p-5 space-y-3.5">
            <h3 className="text-xs font-black tracking-wider uppercase text-slate-100 flex items-center">
              <Camera className="w-4 h-4 text-cyan-400 mr-2" />
              <span>Inference Incident Injector</span>
            </h3>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => handleToggleViolation("fall")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                  workerFallActive 
                    ? "bg-red-500/25 border-red-500 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.1)]" 
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                Simulate Worker Fall (Cam 3)
              </button>

              <button
                onClick={() => handleToggleViolation("ppe")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                  ppeViolationActive 
                    ? "bg-red-500/25 border-red-500 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.1)]" 
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                Simulate PPE Violation (Cam 2)
              </button>

              <button
                onClick={() => handleToggleViolation("trespass")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                  trespassActive 
                    ? "bg-red-500/25 border-red-500 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.1)]" 
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                Simulate Geofence Trespass (Cam 4)
              </button>
            </div>
          </div>
        </div>

        {/* Right side alert log tracker (Col-span 1) */}
        <div className="glass-panel p-5 flex flex-col justify-between h-full space-y-4">
          <div className="space-y-4">
            <h3 className="text-xs font-black tracking-wider uppercase text-slate-100 border-b border-slate-800 pb-2 flex items-center justify-between">
              <span>CCTV Event Ticker</span>
              <BellRing className="w-4 h-4 text-cyan-400" />
            </h3>

            <div className="space-y-3 overflow-y-auto max-h-[360px]">
              {activeIncidents.length === 0 ? (
                <div className="text-slate-500 text-xs font-semibold py-12 text-center">
                  No camera warnings detected in the last 12 hours.
                </div>
              ) : (
                activeIncidents.map(inc => (
                  <div key={inc.id} className="p-3 bg-[#080d16] border border-slate-800 rounded-lg space-y-2">
                    <div className="flex justify-between items-start">
                      <span className="text-[9px] font-mono bg-red-950/40 text-red-400 border border-red-900/40 px-2 py-0.5 rounded font-bold uppercase">
                        {inc.type.replace("_", " ")}
                      </span>
                      <span className="text-[8px] text-slate-500 font-mono">{inc.time}</span>
                    </div>
                    <p className="text-xs text-slate-400 font-medium leading-relaxed">{inc.detail}</p>
                    
                    <button
                      onClick={() => resolveIncident(inc.id)}
                      className="text-[9px] bg-slate-900 hover:bg-slate-800 text-slate-300 px-2 py-1 rounded border border-slate-800 font-bold uppercase transition-all flex items-center space-x-1 self-end cursor-pointer"
                    >
                      <Check className="w-2.5 h-2.5 text-green-400 mr-1" />
                      Clear Alert
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-850 text-[10px] text-slate-500 space-y-1">
            <div className="font-bold text-slate-400 uppercase">CV Model Specs:</div>
            <div>Weights: yolov11x-safety.pt</div>
            <div>Inference Speed: ~11ms per frame</div>
          </div>
        </div>
      </div>
    </div>
  );
}
