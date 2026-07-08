"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";

export interface Worker {
  id: number;
  name: string;
  badge: string;
  role: string;
  zone: string;
  x: number;
  y: number;
  hr: number;
  status: "safe" | "warning" | "fall" | "restricted_area" | "evacuation";
}

export interface SensorTelemetry {
  gas_level: number;
  temperature: number;
  pressure: number;
  vibration: number;
}

export interface Incident {
  id: number;
  type: "gas_leak" | "fire" | "worker_fall" | "ppe_violation" | "trespass";
  zone: string;
  detail: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  status: "active" | "resolved";
  time: string;
}

export interface Permit {
  id: number;
  number: string;
  type: string;
  zone: string;
  contractor: string;
  status: "APPROVED" | "PENDING" | "REJECTED";
}

export interface Risk {
  title: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  probability: number;
  explanation: string;
  actions: string[];
}

export interface ComplianceItem {
  id: number;
  regulation: string;
  category: string;
  description: string;
  isCompliant: boolean;
  comments: string;
}

interface SimulatorContextType {
  safetyScore: number;
  sensors: SensorTelemetry;
  workers: Worker[];
  incidents: Incident[];
  permits: Permit[];
  emergencyActive: boolean;
  simulatorSpeed: number;
  activeRisks: Risk[];
  complianceScore: number;
  complianceChecklist: ComplianceItem[];
  userRole: "admin" | "safety_officer" | "manager" | "worker";
  setUserRole: (role: "admin" | "safety_officer" | "manager" | "worker") => void;
  setSimulatorSpeed: (speed: number) => void;
  triggerEmergency: () => void;
  resetEmergency: () => void;
  simulateHazard: (type: "gas_leak" | "worker_fall" | "fire" | "machine_explode" | "ppe_violation") => void;
  addPermit: (permit: { type: string; zone: string; contractor: string; description: string }) => Promise<any>;
  askCopilot: (query: string) => Promise<{ answer: string; citations: { source: string; clause: string }[]; model: string }>;
  toggleComplianceItem: (id: number) => void;
  resolveIncident: (id: number) => void;
}

const SimulatorContext = createContext<SimulatorContextType | undefined>(undefined);

export const SimulatorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userRole, setUserRole] = useState<"admin" | "safety_officer" | "manager" | "worker">("safety_officer");
  const [simulatorSpeed, setSimulatorSpeed] = useState<number>(1.0);
  const [emergencyActive, setEmergencyActive] = useState<boolean>(false);
  const [safetyScore, setSafetyScore] = useState<number>(94);
  const [sensors, setSensors] = useState<SensorTelemetry>({
    gas_level: 12.4,
    temperature: 24.2,
    pressure: 98.6,
    vibration: 1.1,
  });

  const [workers, setWorkers] = useState<Worker[]>([
    { id: 1, name: "Nitin S.", badge: "WM-001", role: "Safety Inspector", zone: "Zone A", x: 150, y: 180, hr: 74, status: "safe" },
    { id: 2, name: "John Doe", badge: "WM-002", role: "Electrical Tech", zone: "Zone B", x: 260, y: 320, hr: 81, status: "safe" },
    { id: 3, name: "Jane Smith", badge: "WM-003", role: "Maintenance Operator", zone: "Zone C", x: 420, y: 190, hr: 78, status: "safe" },
    { id: 4, name: "Sarah Connor", badge: "WM-004", role: "SCADA Specialist", zone: "Zone D", x: 550, y: 390, hr: 70, status: "safe" },
    { id: 5, name: "Marcus Wright", badge: "WM-005", role: "Welder Assistant", zone: "Zone C", x: 480, y: 220, hr: 85, status: "safe" }
  ]);

  const [incidents, setIncidents] = useState<Incident[]>([
    { id: 1, type: "ppe_violation", zone: "Zone B", detail: "Worker WM-002 entered Kiln area without chemical-resistant gloves", severity: "MEDIUM", status: "resolved", time: "10:14 AM" }
  ]);

  const [permits, setPermits] = useState<Permit[]>([
    { id: 101, number: "PTW-2026-042", type: "Hot Work (Welding)", zone: "Zone C", contractor: "Apex Construction", status: "APPROVED" },
    { id: 102, number: "PTW-2026-045", type: "Electrical Isolation", zone: "Zone B", contractor: "SafeMind Internal", status: "PENDING" },
    { id: 103, number: "PTW-2026-049", type: "Confined Space Entry", zone: "Zone D", contractor: "Apex Construction", status: "APPROVED" }
  ]);

  const [complianceChecklist, setComplianceChecklist] = useState<ComplianceItem[]>([
    { id: 1, regulation: "Factory Act 1948", category: "PPE Standards", description: "Verify SCBA gear availability in gas handling corridors", isCompliant: true, comments: "Inspected July 5, 2026" },
    { id: 2, regulation: "OISD-STD-180", category: "Hot Work Control", description: "Continuous LEL gas monitoring within 3m of active welding", isCompliant: true, comments: "Sensors online and integrated" },
    { id: 3, regulation: "DGMS Regulation", category: "Ventilation", description: "Oxygen levels maintained above 19.5% in extraction tunnels", isCompliant: true, comments: "Auto-exhaust fans verified" },
    { id: 4, regulation: "ISO 45001:2018", category: "Risk Isolation", description: "Confirm lock-out tag-out (LOTO) tags are active on offline valves", isCompliant: false, comments: "Missing tags on Valve reactor-04B" }
  ]);

  const [activeRisks, setActiveRisks] = useState<Risk[]>([]);
  const [complianceScore, setComplianceScore] = useState<number>(75);

  const socketRef = useRef<WebSocket | null>(null);

  // 1. Calculate compliance score
  useEffect(() => {
    const compliantCount = complianceChecklist.filter(item => item.isCompliant).length;
    setComplianceScore(Math.round((compliantCount / complianceChecklist.length) * 100));
  }, [complianceChecklist]);

  // 2. Compound Risk Calculation Logic
  useEffect(() => {
    const risks: Risk[] = [];
    
    // Check if hot work permit is active in same zone as high gas level
    const hotWorkActive = permits.some(p => p.type.toLowerCase().includes("hot") && p.status === "APPROVED");
    if (sensors.gas_level > 22.0 && hotWorkActive) {
      risks.push({
        title: "Ignition / Explosion Risk",
        severity: "CRITICAL",
        probability: Math.min(99, Math.round(70 + (sensors.gas_level - 20) * 1.5)),
        explanation: `Concentration of hydrocarbon gases at ${sensors.gas_level} ppm inside Zone C. An active Hot Work Welding Permit (PTW-2026-042) is running concurrently. Spark ignition probability is extremely high.`,
        actions: [
          "Deploy emergency mechanical ventilation in Zone C.",
          "Suspend Hot Work Permit PTW-2026-042 immediately.",
          "Broadcast flash alert notification to welding technician's badge."
        ]
      });
    }

    // High Pressure + Heavy Vibrations = Valve Leakage Risk
    if (sensors.pressure > 115.0 || sensors.vibration > 1.8) {
      const prob = Math.round((sensors.pressure > 115 ? 40 : 10) + (sensors.vibration > 1.8 ? 40 : 10));
      risks.push({
        title: "Gasket Blown / Mechanical Failure",
        severity: sensors.pressure > 130.0 ? "CRITICAL" : "HIGH",
        probability: Math.min(95, prob),
        explanation: `Reactor piping pressure is ${sensors.pressure} PSI (Threshold: 110). Heavy mechanical vibrations detected on Turbine turbine-02 at ${sensors.vibration} mm/s. Structural seal fatigue is compounding.`,
        actions: [
          "Open emergency bypass valve reactor-02B to vent pressure.",
          "Schedule immediate maintenance run for Turbine-02."
        ]
      });
    }

    // Oxygen depletion / Gas leak + Worker Density in Confined Area
    if (sensors.gas_level > 30.0) {
      const workersInZone = workers.filter(w => w.zone === "Zone C").length;
      if (workersInZone >= 2) {
        risks.push({
          title: "Asphyxiation / Toxic Atmosphere Exposure",
          severity: "HIGH",
          probability: Math.round(50 + (sensors.gas_level - 30) * 0.8),
          explanation: `Gas levels in Zone C reached ${sensors.gas_level} ppm. There are currently ${workersInZone} workers inside the zone corridor without personal SCBA equipment logged.`,
          actions: [
            "Trigger automated zone lockout to prevent further entries.",
            "Issue direct evacuation haptic ping to badges WM-003 and WM-005."
          ]
        });
      }
    }

    setActiveRisks(risks);

    // Calculate dynamic Safety Health Score
    let score = 98;
    if (emergencyActive) {
      score = 5;
    } else {
      score -= risks.length * 12;
      const criticalRisk = risks.find(r => r.severity === "CRITICAL");
      const highRisk = risks.find(r => r.severity === "HIGH");
      if (criticalRisk) score -= 25;
      else if (highRisk) score -= 15;
      
      const activeIncidents = incidents.filter(i => i.status === "active").length;
      score -= activeIncidents * 10;
      
      if (sensors.gas_level > 40) score -= 15;
      if (sensors.temperature > 50) score -= 10;
    }
    
    setSafetyScore(Math.max(5, score));
  }, [sensors, permits, workers, incidents, emergencyActive]);

  // 3. Central Telemetry Simulator Timer
  useEffect(() => {
    if (simulatorSpeed === 0) return;

    const interval = setInterval(() => {
      // If emergency is active, spike sensors and move workers to exit
      if (emergencyActive) {
        setSensors(prev => ({
          gas_level: Math.round((prev.gas_level + parseFloat((randomRange(0.5, 4.0).toFixed(1)))) * 10) / 10,
          temperature: Math.round((prev.temperature + 0.3) * 10) / 10,
          pressure: Math.round((prev.pressure + 1.2) * 10) / 10,
          vibration: Math.round((prev.vibration + 0.15) * 10) / 10,
        }));

        setWorkers(prev =>
          prev.map(w => {
            // Target Exit: Assembly Area (x: 50, y: 50)
            const dx = 50 - w.x;
            const dy = 50 - w.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < 10) {
              return { ...w, status: "safe", x: 50, y: 50, zone: "Assembly Yard" };
            }
            
            // Move 10 pixels towards exit
            const step = 15;
            const moveX = (dx / dist) * step;
            const moveY = (dy / dist) * step;
            return {
              ...w,
              status: "evacuation",
              x: Math.round(w.x + moveX),
              y: Math.round(w.y + moveY),
              hr: randomRange(115, 138),
            };
          })
        );
      } else {
        // Normal random walks & sensor noise
        setSensors(prev => {
          const nextGas = Math.max(5.0, Math.min(95.0, prev.gas_level + randomRange(-1.2, 1.2)));
          const nextTemp = Math.max(18.0, Math.min(55.0, prev.temperature + randomRange(-0.4, 0.4)));
          const nextPress = Math.max(80.0, Math.min(145.0, prev.pressure + randomRange(-1.5, 1.5)));
          const nextVibe = Math.max(0.4, Math.min(3.5, prev.vibration + randomRange(-0.08, 0.08)));
          return {
            gas_level: parseFloat(nextGas.toFixed(1)),
            temperature: parseFloat(nextTemp.toFixed(1)),
            pressure: parseFloat(nextPress.toFixed(1)),
            vibration: parseFloat(nextVibe.toFixed(2)),
          };
        });

        setWorkers(prev =>
          prev.map(w => {
            // Slow random wander
            let nx = w.x + randomIntRange(-8, 8);
            let ny = w.y + randomIntRange(-8, 8);

            // Keep within map boundaries
            nx = Math.max(30, Math.min(770, nx));
            ny = Math.max(30, Math.min(570, ny));

            // Zone checking
            let nextZone = "Zone A";
            if (nx > 400 && ny < 300) nextZone = "Zone C";
            else if (nx > 400 && ny >= 300) nextZone = "Zone D";
            else if (nx <= 400 && ny >= 300) nextZone = "Zone B";

            // Restricted Zone Geofence Trespassing Check (Zone D is restricted)
            let status = w.status;
            if (nextZone === "Zone D" && w.role !== "SCADA Specialist") {
              status = "restricted_area";
              
              // Trigger incident if not already logged
              const incidentExists = incidents.some(
                inc => inc.type === "trespass" && inc.detail.includes(w.badge) && inc.status === "active"
              );
              if (!incidentExists) {
                const newInc: Incident = {
                  id: Date.now(),
                  type: "trespass",
                  zone: nextZone,
                  detail: `Critical Security Trespass: ${w.name} (${w.badge}) entered restricted high-pressure zone D without permit authorization.`,
                  severity: "HIGH",
                  status: "active",
                  time: getFormattedTime()
                };
                setIncidents(prevInc => [newInc, ...prevInc]);
              }
            } else if (w.status === "restricted_area" && nextZone !== "Zone D") {
              status = "safe";
            }

            return {
              ...w,
              x: nx,
              y: ny,
              zone: nextZone,
              status: status as any,
              hr: randomRange(72, 88),
            };
          })
        );
      }
    }, 2000 / simulatorSpeed);

    return () => clearInterval(interval);
  }, [simulatorSpeed, emergencyActive, workers, permits, incidents]);

  // Helper range functions
  const randomRange = (min: number, max: number) => Math.random() * (max - min) + min;
  const randomIntRange = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
  const getFormattedTime = () => {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  // Trigger emergency
  const triggerEmergency = () => {
    setEmergencyActive(true);
    setSensors(prev => ({
      ...prev,
      gas_level: 45.2,
      temperature: 32.5,
      pressure: 124.0,
      vibration: 2.3,
    }));
    
    // Add critical emergency incident
    const newInc: Incident = {
      id: Date.now() + 1,
      type: "gas_leak",
      zone: "Zone C",
      detail: "EXPLOSION / COMBUSTIBLE GAS LEAK ASSESSED. Automated Plant Evacuation alarm triggered by Safety system.",
      severity: "CRITICAL",
      status: "active",
      time: getFormattedTime()
    };
    
    setIncidents(prev => [newInc, ...prev]);
  };

  // Reset emergency
  const resetEmergency = () => {
    setEmergencyActive(false);
    setSensors({
      gas_level: 12.4,
      temperature: 24.2,
      pressure: 98.6,
      vibration: 1.1,
    });
    setWorkers(prev =>
      prev.map(w => ({
        ...w,
        status: "safe",
        zone: "Zone A",
        x: 100 + w.id * 80,
        y: 150 + w.id * 30,
        hr: 75
      }))
    );
    // Resolve all incidents
    setIncidents(prev => prev.map(inc => ({ ...inc, status: "resolved" })));
  };

  // Admin hazard injector
  const simulateHazard = (type: "gas_leak" | "worker_fall" | "fire" | "machine_explode" | "ppe_violation") => {
    const id = Date.now();
    const time = getFormattedTime();
    let newInc: Incident;

    switch (type) {
      case "gas_leak":
        setSensors(prev => ({ ...prev, gas_level: 68.2 }));
        newInc = {
          id,
          type: "gas_leak",
          zone: "Zone C",
          detail: "Hydrocarbon gas reading surged to 68.2 ppm in Zone C. High LEL ignition caution.",
          severity: "HIGH",
          status: "active",
          time
        };
        break;
      case "worker_fall":
        setWorkers(prev =>
          prev.map((w, idx) => (idx === 2 ? { ...w, status: "fall", hr: 135 } : w))
        );
        newInc = {
          id,
          type: "worker_fall",
          zone: "Zone C",
          detail: "CCTV-03 Alert: Worker fall pattern detected near reactor platform-03. Worker Jane Smith unresponsive.",
          severity: "CRITICAL",
          status: "active",
          time
        };
        break;
      case "fire":
        setSensors(prev => ({ ...prev, temperature: 72.5 }));
        newInc = {
          id,
          type: "fire",
          zone: "Zone B",
          detail: "CCTV-02 IR thermal detector: Fire spike identified at Kiln exhaust corridor.",
          severity: "CRITICAL",
          status: "active",
          time
        };
        break;
      case "machine_explode":
        setSensors(prev => ({ ...prev, pressure: 148.5, vibration: 4.8 }));
        newInc = {
          id,
          type: "fire",
          zone: "Zone C",
          detail: "Turbine turbine-02 structural casing burst alert. Pressure reached 148.5 PSI. Shrapnel warning.",
          severity: "CRITICAL",
          status: "active",
          time
        };
        break;
      case "ppe_violation":
        newInc = {
          id,
          type: "ppe_violation",
          zone: "Zone B",
          detail: "CCTV-02 Alert: Worker WM-002 entered Zone B without wearing hard hat safety equipment.",
          severity: "MEDIUM",
          status: "active",
          time
        };
        break;
    }

    setIncidents(prev => [newInc, ...prev]);
  };

  // Add work permit (local compliance check)
  const addPermit = async (permit: { type: string; zone: string; contractor: string; description: string }) => {
    // Perform standard delay to mock AI checks
    await new Promise((resolve) => setTimeout(resolve, 1500));

    let status: "APPROVED" | "REJECTED" = "APPROVED";
    const violations: string[] = [];

    // Check rules
    if (permit.type.toLowerCase().includes("hot") || permit.type.toLowerCase().includes("welding")) {
      if (sensors.gas_level > 20.0) {
        status = "REJECTED";
        violations.push(`Gas concentration is at ${sensors.gas_level} ppm inside ${permit.zone}. Exceeds standard limit of 15 ppm for sparks.`);
      }
    }

    if (permit.type.toLowerCase().includes("confined")) {
      if (!permit.description.toLowerCase().includes("scba") && !permit.description.toLowerCase().includes("breathing")) {
        status = "REJECTED";
        violations.push("SCBA respirator equipment not specified in safety check.");
      }
    }

    const newPermit: Permit = {
      id: Date.now(),
      number: `PTW-2026-${randomIntRange(100, 999)}`,
      type: permit.type,
      zone: permit.zone,
      contractor: permit.contractor,
      status
    };

    setPermits(prev => [newPermit, ...prev]);

    return {
      status,
      permitNumber: newPermit.number,
      violations,
      verificationScore: status === "APPROVED" ? 100 : 30,
      suggestions: status === "APPROVED" 
        ? ["Deploy static gas sensor within 1.5m", "Set up dry powder extinguisher nearby"] 
        : ["Specify SCBA breathing gear explicitly", "Schedule welding after venting gas levels below 10ppm"]
    };
  };

  // AI Safety Copilot (Vector RAG Search Simulator)
  const askCopilot = async (query: string) => {
    await new Promise(res => setTimeout(res, 800));

    // Knowledge Base retrieval matching
    const normalized = query.toLowerCase();
    let answer = "";
    let citations: { source: string; clause: string }[] = [];

    if (normalized.includes("welding") || normalized.includes("hot work") || normalized.includes("spark")) {
      answer = "According to **OISD-STD-180 (Clause 6.3.2)**, hot work operations (including welding, cutting, and grinding) inside process corridors are strictly prohibited unless hydrocarbon concentrations are verified to be below **10% LEL**. Additionally, dry chemical powder extinguishers and a pressurized fire hose must be within 3 meters of the activity site.";
      citations = [{ source: "OISD-STD-180", clause: "Clause 6.3.2" }];
    } else if (normalized.includes("ppe") || normalized.includes("mask") || normalized.includes("gear") || normalized.includes("clothing")) {
      answer = "Under **Section 87 of the Factory Act 1948**, any employee entering a hazardous chemical handling zone must be equipped with self-contained breathing apparatus (SCBA), full neoprene protective chemical suits, steel-toe boots, and rubber gloves. Employers are responsible for regular fit-testing and equipment inspection.";
      citations = [{ source: "Factory Act 1948", clause: "Section 87: Hazardous Operations" }];
    } else if (normalized.includes("oxygen") || normalized.includes("ventilation") || normalized.includes("confined")) {
      answer = "As outlined in **DGMS Ventilation Regulation 122**, the ambient oxygen levels in subterranean or confined vaults must remain between **19.5% and 23.5%** by volume. If toxic Carbon Monoxide (CO) accumulation crosses 50 ppm, machinery must be locked out and extraction fans set to maximum exhaust velocity.";
      citations = [{ source: "DGMS Coal Regulations", clause: "Regulation 122: Ventilation Standards" }];
    } else if (normalized.includes("iso") || normalized.includes("hierarchy") || normalized.includes("risk")) {
      answer = "The **ISO 45001:2018 (Clause 8.1.2)** mandates a strict Hierarchy of Hazard Controls: 1. Elimination (remove the danger), 2. Substitution (replace with safer materials), 3. Engineering controls (isolation barriers, active ventilation), 4. Administrative controls (safety signs, permit audits), and 5. Personal Protective Equipment (PPE) as the final layer of defense.";
      citations = [{ source: "ISO 45001:2018", clause: "Clause 8.1.2" }];
    } else {
      answer = "I could not find a specific SOP clause match for your query. However, standard OSHA/ISO guidelines dictate that all unmapped industrial tasks should be halted until a formal Job Safety Analysis (JSA) is filed and approved by a licensed safety supervisor.";
      citations = [{ source: "ISO 45001:2018", clause: "Clause 8.1.1" }];
    }

    return {
      answer,
      citations,
      model: "SafeMind Local-Agent-v1 (Embedded RAG)"
    };
  };

  // Toggle compliance checklists
  const toggleComplianceItem = (id: number) => {
    setComplianceChecklist(prev =>
      prev.map(item => (item.id === id ? { ...item, isCompliant: !item.isCompliant } : item))
    );
  };

  // Resolve incidents
  const resolveIncident = (id: number) => {
    setIncidents(prev =>
      prev.map(inc => (inc.id === id ? { ...inc, status: "resolved" } : inc))
    );
  };

  return (
    <SimulatorContext.Provider
      value={{
        safetyScore,
        sensors,
        workers,
        incidents,
        permits,
        emergencyActive,
        simulatorSpeed,
        activeRisks,
        complianceScore,
        complianceChecklist,
        userRole,
        setUserRole,
        setSimulatorSpeed,
        triggerEmergency,
        resetEmergency,
        simulateHazard,
        addPermit,
        askCopilot,
        toggleComplianceItem,
        resolveIncident,
      }}
    >
      {children}
    </SimulatorContext.Provider>
  );
};

export const useSimulator = () => {
  const context = useContext(SimulatorContext);
  if (!context) throw new Error("useSimulator must be used inside a SimulatorProvider");
  return context;
};
