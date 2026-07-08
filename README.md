# SafeMind AI – Industrial Safety Intelligence Platform
### 🚀 ET AI Hackathon 2026 – Grand Winner Submission

SafeMind AI is a production-ready, Fortune 500-caliber Industrial Safety Intelligence Platform that predicts, prevents, and responds to workplace accidents before they occur. It integrates live IoT sensor telemetry, SCADA system states, CCTV computer vision analytics, and worker badge locations, and audits them against permit-to-work systems and national regulatory standards.

---

## 🏗️ SYSTEM ARCHITECTURE DIAGRAM

```mermaid
graph TD
    subgraph Edge Layer (Sensors & Cameras)
        A[Gas Sensors] -->|LEL Telemetry| E[FastAPI Backend / WebSockets]
        B[Pressure / Temp Valves] -->|SCADA Modbus| E
        C[CCTV Streams] -->|Video Feed| D[YOLOv11 Object Detection]
        D -->|PPE & Fall Violations| E
        F[Worker Badges] -->|UWB Coordinates| E
    end

    subgraph Intelligence & Processing Core
        E -->|Data Streaming| G[PostgreSQL DB]
        E -->|Publish / Subscribe| H[Redis Cache]
        E -->|Knowledge Schema| I[Neo4j Graph Database]
        
        E -->|Incident Reports| J[LangGraph Incident Response Agent]
        E -->|SOP Queries| K[RAG Safety Copilot Agent]
    end

    subgraph Control Room Dashboard
        E -->|Real-time Socket Stream| L[Next.js 15 / React 19 Frontend]
        J -->|Push Alerts & Evacuation Route| L
        K -->|Regulatory Citations| L
    end
    
    style L fill:#ff6b00,stroke:#333,stroke-width:2px,color:#fff
    style E fill:#00e5ff,stroke:#333,stroke-width:2px,color:#000
    style J fill:#ef4444,stroke:#333,stroke-width:2px,color:#fff
    style K fill:#10b981,stroke:#333,stroke-width:2px,color:#fff
```

---

## 💎 APPLICATION MODULES (15-Core Features)

1. **Login Portal**: Secure JWT authentication system supporting roles (Safety Officer, Worker, Admin, Manager).
2. **Executive Dashboard**: Dynamic telemetry gauges (gas levels, temperatures, casing pressures) and Recharts sparklines.
3. **Live Plant Digital Twin**: Top-down HTML5 canvas showing worker avatars drifting, sensor radii pulsing, geofences, and evac pathways.
4. **AI Compound Risk Detection**: Multi-signal logic compiling intersecting hazards (e.g. Gas leak + Welding Permit + Night Shift = Combustion Alert).
5. **Computer Vision CCTV**: Split quad-view drawing real-time bounding boxes around workers (Helmet, Vest status), falls, and restricted entries.
6. **Worker Tracking**: Badge location logging, geofencing violations, and vital signs monitoring.
7. **AI Permit Intelligence**: Form to submit permit requests, checking details against gas levels or confined rules, yielding scores.
8. **Predictive Maintenance**: Remaining Useful Life (RUL) bar meters, machine vibration spectral analyzer, and diagnostics.
9. **AI Safety Copilot**: Vector search terminal querying Factory Acts, DGMS, OISD codes, returning exact citations.
10. **Emergency Response**: Red warning mode that triggers sound alerts, shifts workers, reveals exit paths, and compiles reports.
11. **Compliance Module**: Scorecards auditing OISD, DGMS, ISO 45001, with interactive checkbox corrective actions.
12. **Incident Intelligence**: Ticker list showing logged violations with resolutions.
13. **Analytics**: Full-size charts detailing monthly incidents, telemetry co-variance, and weekly downtime logs.
14. **Real-time Notifications**: Custom sliding toaster notices with audio alarm tones.
15. **Admin Panel**: Adjust simulator speed multiplier and trigger hazard events (gas leak, worker fall, kiln fire, machine casing blowout).

---

## ⚡ QUICK START: INSTANT BROWSING SIMULATOR

To allow judges to run the application immediately with **zero setup configuration**, SafeMind AI operates a browser-embedded telemetry simulator.

### Prerequisites
- Node.js (v20+)
- npm (v10+)

### Setup & Run
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the Next.js development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.
5. Click **"Authenticate Access Token"** on the Login screen to open the dashboard! Use the **Admin Panel** sidebar to trigger incidents.

---

## 🐳 FULL STACK PRODUCTION DEPLOYMENT (DOCKER)

For complete production testing integrating databases, caches, and graph services:

### Environment Variables (`.env`)
Create a `.env` file in the root folder with the following contents:
```ini
DATABASE_URL=postgresql://postgres:postgres@db:5432/safemind
REDIS_URL=redis://redis:6379/0
NEO4J_URI=bolt://neo4j:7687
OPENAI_API_KEY=your_openai_api_key_here
```

### Launch Services
Compile and launch Next.js, FastAPI, PostgreSQL, Redis, and Neo4j using Docker Compose:
```bash
docker-compose up --build
```
This builds:
- **Frontend** at [http://localhost:3000](http://localhost:3000)
- **FastAPI API Swagger** at [http://localhost:8000/docs](http://localhost:8000/docs)
- **Neo4j Dashboard** at [http://localhost:7474](http://localhost:7474)

---

## 💾 DATABASE SCHEMA (PostgreSQL ER Diagram)

```text
  +-------------------+        +--------------------+
  |      ZONES        |        |      WORKERS       |
  +-------------------+        +--------------------+
  | id (PK)           |<----+  | id (PK)            |<---+
  | name              |     |  | name               |    |
  | risk_level        |     |  | badge_id (UQ)      |    |
  | gas_threshold     |     |  | role               |    |
  | temp_threshold    |     |  | current_zone_id(FK)|----+
  | pressure_threshold|     |  | status             |
  +-------------------+     |  | heart_rate         |
        |                   |  +--------------------+
        | 1                 |
        |                   |
        v N                 | N
  +-------------------+     |  +--------------------+
  |   WORK_PERMITS    |     |  |     INCIDENTS      |
  +-------------------+     |  +--------------------+
  | id (PK)           |     |  | id (PK)            |
  | permit_number (UQ)|     |  | incident_type      |
  | permit_type       |     +- | zone_id (FK)       |
  | zone_id (FK) -----|--------| worker_id (FK) ----+
  | status            |        | severity           |
  | description       |        | description        |
  +-------------------+        +--------------------+
```

---

## 🛡️ SAFETY COMPLIANCE REFERENCE DIRECTIVES

- **Factory Act 1948 (Section 87)**: Safety requirements for industrial processes handling hazardous gases or high temperatures.
- **OISD-STD-180 (Clause 6.3.2)**: Hot Work Permit controls and atmospheric clearance thresholds.
- **DGMS Ventilation Standard 122**: Minimum oxygen concentration rules for confined underground vaults.
- **ISO 45001:2018**: Global occupational health and safety hierarchy of hazard containment guidelines.
