import asyncio
import random
import time
from typing import List, Dict, Any
from fastapi import FastAPI, Depends, HTTPException, WebSocket, WebSocketDisconnect, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import jwt
from bcrypt import hashpw, gensalt, checkpw

from .config import settings
from .agents.safety_graph import safety_agent
from .agents.copilot_agent import copilot_agent
from .cv.detector import cctv_detector

app = FastAPI(title=settings.PROJECT_NAME)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Active WebSocket connections
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                # Connection might be closed already
                pass

manager = ConnectionManager()

# In-memory Mock Data Store for Live Telemetry
SYSTEM_STATE = {
    "safety_score": 94,
    "emergency_active": False,
    "simulator_speed": 1.0,
    "sensors": {
        "gas_level": 12.4,        # ppm
        "temperature": 24.2,      # C
        "pressure": 98.6,         # PSI
        "vibration": 1.1          # mm/s
    },
    "workers": [
        {"id": 1, "name": "Nitin S.", "badge": "WM-001", "role": "Safety Inspector", "zone": "Zone A", "x": 120, "y": 140, "hr": 78, "status": "safe"},
        {"id": 2, "name": "John Doe", "badge": "WM-002", "role": "Electrical Tech", "zone": "Zone B", "x": 280, "y": 310, "hr": 84, "status": "safe"},
        {"id": 3, "name": "Jane Smith", "badge": "WM-003", "role": "Maintenance Operator", "zone": "Zone C", "x": 420, "y": 150, "hr": 82, "status": "safe"},
        {"id": 4, "name": "Sarah Connor", "badge": "WM-004", "role": "SCADA Monitor", "zone": "Zone D", "x": 580, "y": 280, "hr": 70, "status": "safe"},
    ],
    "incidents": [
        {"id": 1, "type": "ppe_violation", "zone": "Zone B", "detail": "Helmet missing for worker Badge WM-002", "severity": "MEDIUM", "status": "resolved", "time": "10:14 AM"},
    ],
    "permits": [
        {"id": 101, "number": "PERMIT-2026-092", "type": "Hot Work (Welding)", "zone": "Zone C", "contractor": "Apex Construction", "status": "APPROVED"},
        {"id": 102, "number": "PERMIT-2026-095", "type": "Confined Space Entry", "zone": "Zone B", "contractor": "SOP Solutions", "status": "PENDING"},
    ]
}

# ----------------- JWT AUTHENTICATION -----------------
class LoginRequest(BaseModel):
    email: str
    password: str

@app.post("/api/v1/auth/login")
async def login(req: LoginRequest):
    # Simulated enterprise accounts (username password = same as role)
    roles = {
        "admin@safemind.ai": "admin",
        "officer@safemind.ai": "safety_officer",
        "manager@safemind.ai": "manager",
        "worker@safemind.ai": "worker"
    }
    
    if req.email in roles and req.password == "password123":
        role = roles[req.email]
        token = jwt.encode(
            {"email": req.email, "role": role, "exp": time.time() + 36000},
            settings.SECRET_KEY,
            algorithm="HS256"
        )
        return {
            "token": token,
            "user": {
                "email": req.email,
                "role": role,
                "name": f"SafeMind {role.replace('_', ' ').title()}"
            }
        }
    raise HTTPException(status_code=401, detail="Invalid credentials. Use admin@safemind.ai with password123")

# ----------------- TELEMETRY & SYSTEM STATE -----------------
@app.get("/api/v1/telemetry")
async def get_telemetry():
    return SYSTEM_STATE

# ----------------- AI COMPOUND RISK DETECTION -----------------
@app.get("/api/v1/risk-analysis")
async def get_compound_risk():
    gas = SYSTEM_STATE["sensors"]["gas_level"]
    temp = SYSTEM_STATE["sensors"]["temperature"]
    pressure = SYSTEM_STATE["sensors"]["pressure"]
    
    risks = []
    
    # Gas & Hot Work Conflict
    hot_work_active = any(p["type"] == "Hot Work (Welding)" and p["status"] == "APPROVED" for p in SYSTEM_STATE["permits"])
    if gas > 25.0 and hot_work_active:
        risks.append({
            "title": "Explosion / Ignition Risk",
            "severity": "CRITICAL",
            "probability": 92,
            "explanation": f"Elevated hydrocarbon gas reading ({gas} ppm) combined with an active hot work welding permit in Zone C during the current shift operations.",
            "actions": [
                "Immediately revoke active Permit-2026-092",
                "Deploy emergency exhaust ventilation system in Zone C",
                "Broadcast automated spark hazard warning to worker badges"
            ]
        })
        
    # Pressure Anomaly & Overdue Maintenance
    if pressure > 120.0:
        risks.append({
            "title": "SCADA Pressure Leak Warning",
            "severity": "HIGH",
            "probability": 75,
            "explanation": f"Line pressure reached {pressure} PSI. Turbine maintenance is 48 hours overdue.",
            "actions": [
                "De-pressurize bypass line valve #12",
                "Dispatch technician for emergency gasket inspection"
            ]
        })
        
    # Worker Heat Distress
    if temp > 40.0:
        risks.append({
            "title": "Thermal Overload Hazard",
            "severity": "MEDIUM",
            "probability": 54,
            "explanation": f"Ambient temperature at Reactor corridor is {temp}°C, exceeding standard ISO guidelines for worker heat endurance limits.",
            "actions": [
                "Increase zone air circulation controls",
                "Reduce worker shift rotation from 2 hours to 45 minutes"
            ]
        })

    # Default safety level
    overall_risk = 0 if not risks else max(r["probability"] for r in risks)
    SYSTEM_STATE["safety_score"] = max(5, 100 - len(risks) * 15 - int(overall_risk * 0.3))
    
    return {
        "overall_risk_pct": overall_risk,
        "hazard_level": "CRITICAL" if overall_risk > 80 else "HIGH" if overall_risk > 50 else "LOW",
        "active_risks": risks
    }

# ----------------- AI PERMIT INTELLIGENCE -----------------
@app.post("/api/v1/permits/upload")
async def upload_permit(
    permit_type: str = Form(...),
    zone: str = Form(...),
    contractor: str = Form(...),
    description: str = Form(...)
):
    # Core compliance rule checking
    violations = []
    is_approved = True
    
    # 1. Welding in gas zone rule check
    if "welding" in permit_type.lower() or "hot work" in permit_type.lower():
        gas_ppm = SYSTEM_STATE["sensors"]["gas_level"]
        if gas_ppm > 20.0:
            is_approved = False
            violations.append(f"Welding denied: Gas concentration is at {gas_ppm} ppm. Exceeds max hot-work standard of 15 ppm.")
            
    # 2. Confined space entry rule check
    if "confined" in permit_type.lower():
        if "scba" not in description.lower() and "breathing" not in description.lower():
            is_approved = False
            violations.append("Confined space entry denied: SCBA (Self-Contained Breathing Apparatus) not specified in required safety equipment.")
            
    # Assemble safety feedback report
    report = {
        "permit_number": f"PERMIT-2026-{random.randint(100, 999)}",
        "status": "REJECTED" if not is_approved else "APPROVED",
        "verification_score": 100 - (len(violations) * 35),
        "violations": violations,
        "suggestions": [
            "Submit gas clearance log along with permit request",
            "Update PPE details to include double-insulated safety boots"
        ] if not is_approved else ["Position portable fire extinguisher within 3m of operation"]
    }
    
    # Save permit in memory
    SYSTEM_STATE["permits"].append({
        "id": random.randint(1000, 9999),
        "number": report["permit_number"],
        "type": permit_type,
        "zone": zone,
        "contractor": contractor,
        "status": report["status"]
    })
    
    return report

# ----------------- AI SAFETY COPILOT (RAG) -----------------
class QueryRequest(BaseModel):
    query: str

@app.post("/api/v1/copilot/query")
async def query_copilot(req: QueryRequest):
    return copilot_agent.answer_query(req.query)

# ----------------- EMERGENCY RESPONSE -----------------
@app.post("/api/v1/emergency/trigger")
async def trigger_emergency():
    SYSTEM_STATE["emergency_active"] = True
    SYSTEM_STATE["safety_score"] = 5
    
    # Trigger LangGraph Incident Dispatch Agent
    graph_state = {
        "incident_type": "gas_leak",
        "zone_name": "Zone C",
        "severity": "CRITICAL",
        "vitals": {"heart_rate": 138},
        "active_threats": [],
        "alert_channels": [],
        "evacuation_required": True,
        "recommended_actions": [],
        "incident_report": ""
    }
    
    # Run agent graph
    result = safety_agent.invoke(graph_state)
    
    # Log emergency incident
    SYSTEM_STATE["incidents"].insert(0, {
        "id": random.randint(1000, 9999),
        "type": "gas_leak",
        "zone": "Zone C",
        "detail": "Critical emergency triggered by supervisor. Hazard evacuation in progress.",
        "severity": "CRITICAL",
        "status": "active",
        "time": "Just Now"
    })
    
    # Broadcast to dashboard Websocket
    await manager.broadcast({
        "type": "EMERGENCY_TRIGGERED",
        "details": result
    })
    
    return {
        "message": "Emergency broadcast initiated.",
        "agent_report": result["incident_report"],
        "evacuation_route": result["recommended_actions"]
    }

@app.post("/api/v1/emergency/reset")
async def reset_emergency():
    SYSTEM_STATE["emergency_active"] = False
    SYSTEM_STATE["safety_score"] = 94
    for w in SYSTEM_STATE["workers"]:
        w["status"] = "safe"
    return {"message": "Emergency system reset completed."}

# ----------------- REALTIME SIMULATOR BACKGROUND TASK -----------------
async def telemetry_simulator():
    """Simulates live physical sensor fluctuations, camera events, and worker movements."""
    while True:
        try:
            if not SYSTEM_STATE["emergency_active"]:
                # Normal fluctuations
                SYSTEM_STATE["sensors"]["gas_level"] = round(10.0 + random.uniform(-1.5, 1.5), 1)
                SYSTEM_STATE["sensors"]["temperature"] = round(23.5 + random.uniform(-0.5, 0.5), 1)
                SYSTEM_STATE["sensors"]["pressure"] = round(95.0 + random.uniform(-2.0, 2.0), 1)
                SYSTEM_STATE["sensors"]["vibration"] = round(1.0 + random.uniform(-0.1, 0.1), 1)
                
                # Random worker steps
                for w in SYSTEM_STATE["workers"]:
                    w["x"] += random.randint(-4, 4)
                    w["y"] += random.randint(-4, 4)
                    # Stay within factory limits
                    w["x"] = max(20, min(780, w["x"]))
                    w["y"] = max(20, min(580, w["y"]))
                    w["hr"] = random.randint(70, 85)
            else:
                # Emergency telemetry behavior
                SYSTEM_STATE["sensors"]["gas_level"] = round(55.0 + random.uniform(-5.0, 5.0), 1)
                SYSTEM_STATE["sensors"]["temperature"] = round(42.5 + random.uniform(-1.0, 1.0), 1)
                SYSTEM_STATE["sensors"]["pressure"] = round(138.4 + random.uniform(-5.0, 5.0), 1)
                
                # Workers running towards Emergency Assembly (x: 50, y: 50)
                for w in SYSTEM_STATE["workers"]:
                    w["status"] = "evacuation"
                    w["x"] += -8 if w["x"] > 50 else 2
                    w["y"] += -8 if w["y"] > 50 else 2
                    w["hr"] = random.randint(110, 140)
            
            # Broadcast the live state
            await manager.broadcast({
                "type": "TELEMETRY_UPDATE",
                "data": SYSTEM_STATE
            })
            
        except Exception as e:
            print(f"Simulator error: {e}")
            
        await asyncio.sleep(2.0 / SYSTEM_STATE["simulator_speed"])

# Start background task on startup
@app.on_event("startup")
async def startup_event():
    asyncio.create_task(telemetry_simulator())

# WebSocket Endpoint
@app.websocket("/api/v1/realtime")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Keep-alive loop
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
