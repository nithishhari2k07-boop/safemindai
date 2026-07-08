-- ==========================================================
-- SAFEMIND AI - POSTGRESQL DATABASE SCHEMA (PRODUCTION)
-- ==========================================================

-- Enable PostGIS if geo-tracking coordinates are stored as geometry points
-- CREATE EXTENSION IF NOT EXISTS postgis;

-- 1. Facility Zones
CREATE TABLE zones (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    risk_level VARCHAR(20) DEFAULT 'low', -- low, medium, high, critical
    gas_threshold DOUBLE PRECISION DEFAULT 100.0,
    temp_threshold DOUBLE PRECISION DEFAULT 60.0,
    pressure_threshold DOUBLE PRECISION DEFAULT 150.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Users / Operator Roles
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(100) NOT NULL UNIQUE,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(30) DEFAULT 'worker', -- admin, safety_officer, manager, worker
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Live IoT Sensor Registrations
CREATE TABLE sensors (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    sensor_type VARCHAR(50) NOT NULL, -- gas, temperature, pressure, vibration
    last_value DOUBLE PRECISION DEFAULT 0.0,
    unit VARCHAR(10) NOT NULL,
    zone_id INTEGER REFERENCES zones(id) ON DELETE SET NULL,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Worker Profiles & Tracking Coordinates
CREATE TABLE workers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    badge_id VARCHAR(50) NOT NULL UNIQUE,
    role VARCHAR(50) DEFAULT 'technician',
    current_zone_id INTEGER REFERENCES zones(id) ON DELETE SET NULL,
    x_coordinate DOUBLE PRECISION DEFAULT 0.0,
    y_coordinate DOUBLE PRECISION DEFAULT 0.0,
    status VARCHAR(30) DEFAULT 'safe', -- safe, warning, fall, restricted_area_alert, evacuated
    heart_rate INTEGER DEFAULT 72,
    last_ping TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Permit-To-Work (PTW) Records
CREATE TABLE work_permits (
    id SERIAL PRIMARY KEY,
    permit_number VARCHAR(50) NOT NULL UNIQUE,
    permit_type VARCHAR(50) NOT NULL, -- hot_work, confined_space, electrical
    contractor_name VARCHAR(100) NOT NULL,
    zone_id INTEGER NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
    description TEXT,
    status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected
    hazards_identified TEXT,
    mitigation_measures TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    start_time TIMESTAMP WITH TIME ZONE,
    end_time TIMESTAMP WITH TIME ZONE
);

-- 6. Incident Records
CREATE TABLE incidents (
    id SERIAL PRIMARY KEY,
    incident_type VARCHAR(50) NOT NULL, -- gas_leak, fire, worker_fall, ppe_violation
    zone_id INTEGER NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
    worker_id INTEGER REFERENCES workers(id) ON DELETE SET NULL,
    severity VARCHAR(20) DEFAULT 'medium', -- low, medium, high, critical
    description TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'active', -- active, resolved
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP WITH TIME ZONE
);

-- 7. Machinery & SCADA Systems
CREATE TABLE equipment (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    serial_number VARCHAR(100) NOT NULL UNIQUE,
    current_health DOUBLE PRECISION DEFAULT 100.0,
    remaining_useful_life INTEGER DEFAULT 500, -- operating hours
    vibration_level DOUBLE PRECISION DEFAULT 1.2,
    temperature DOUBLE PRECISION DEFAULT 45.0,
    last_maintenance TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    next_scheduled TIMESTAMP WITH TIME ZONE
);

-- 8. Regulatory Compliance Audit Log
CREATE TABLE compliance_audits (
    id SERIAL PRIMARY KEY,
    regulation VARCHAR(50) NOT NULL, -- Factory Act, DGMS, OISD, ISO 45001
    category VARCHAR(50) NOT NULL, -- Fire, Chemical, PPE, Ventilation
    description TEXT NOT NULL,
    is_compliant BOOLEAN DEFAULT TRUE,
    comments TEXT,
    checked_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indices for telemetry reading speeds
CREATE INDEX idx_sensor_zone ON sensors(zone_id);
CREATE INDEX idx_worker_zone ON workers(current_zone_id);
CREATE INDEX idx_incidents_created ON incidents(created_at);

-- ==========================================================
-- NEO4J KNOWLEDGE GRAPH SCHEMA DEFINITION
-- ==========================================================
/*
  Below are the Cypher definitions to set up relations in Neo4j.
  This structures how zones, workers, permits, and equipment nodes connect.

  1. Create constraints:
     CREATE CONSTRAINT unique_worker_badge FOR (w:Worker) REQUIRE w.badge_id IS UNIQUE;
     CREATE CONSTRAINT unique_zone_name FOR (z:Zone) REQUIRE z.name IS UNIQUE;

  2. Insert Sample Nodes & Relationships:
     CREATE (z1:Zone {name: 'Zone C - Reactor Platform', risk_level: 'high'})
     CREATE (z2:Zone {name: 'Zone B - Kiln Room', risk_level: 'medium'})
     
     CREATE (w1:Worker {name: 'Nitin S.', badge_id: 'WM-001', role: 'Inspector'})
     CREATE (w2:Worker {name: 'John Doe', badge_id: 'WM-002', role: 'Technician'})
     
     CREATE (p1:WorkPermit {number: 'PERMIT-2026-092', type: 'Hot Work', status: 'Approved'})
     
     // Relations:
     CREATE (w1)-[:LOCATED_IN]->(z1)
     CREATE (w2)-[:LOCATED_IN]->(z2)
     CREATE (p1)-[:ASSIGNED_TO_ZONE]->(z1)
     CREATE (w2)-[:RESPONSIBLE_FOR_PERMIT]->(p1)
     
     // Incident clustering link
     CREATE (i1:Incident {type: 'PPE Violation', timestamp: '2026-07-06'})
     CREATE (i1)-[:OCCURRED_IN]->(z2)
     CREATE (i1)-[:INVOLVED_WORKER]->(w2)
*/

-- ==========================================================
-- INITIAL POPULATION DATA
-- ==========================================================
INSERT INTO zones (name, risk_level, gas_threshold, temp_threshold) VALUES
('Zone A', 'low', 50.0, 50.0),
('Zone B', 'medium', 80.0, 85.0),
('Zone C', 'high', 100.0, 60.0),
('Zone D', 'critical', 120.0, 70.0);

INSERT INTO users (email, hashed_password, full_name, role) VALUES
('admin@safemind.ai', '$2b$12$K1H1c.y.z6N01oZ/XbJcde05ZqP1wLh9M1D6N1w0Z6K1N1e0Z6K1N', 'SafeMind Administrator', 'admin'),
('officer@safemind.ai', '$2b$12$K1H1c.y.z6N01oZ/XbJcde05ZqP1wLh9M1D6N1w0Z6K1N1e0Z6K1N', 'Facility Safety Officer', 'safety_officer');
