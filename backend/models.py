from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, default="worker")  # admin, safety_officer, manager, worker
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Zone(Base):
    __tablename__ = "zones"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, nullable=False)
    risk_level = Column(String, default="low")  # low, medium, high, critical
    gas_threshold = Column(Float, default=100.0)  # ppm limit
    temp_threshold = Column(Float, default=60.0)   # Celsius limit
    pressure_threshold = Column(Float, default=150.0) # PSI limit

    sensors = relationship("Sensor", back_populates="zone")
    workers = relationship("Worker", back_populates="zone")
    permits = relationship("WorkPermit", back_populates="zone")
    incidents = relationship("Incident", back_populates="zone")

class Sensor(Base):
    __tablename__ = "sensors"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    sensor_type = Column(String, nullable=False)  # gas, temperature, pressure, vibration
    last_value = Column(Float, default=0.0)
    unit = Column(String, nullable=False)
    zone_id = Column(Integer, ForeignKey("zones.id"))
    last_updated = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

    zone = relationship("Zone", back_populates="sensors")

class Worker(Base):
    __tablename__ = "workers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    badge_id = Column(String, unique=True, nullable=False)
    role = Column(String, default="technician")
    current_zone_id = Column(Integer, ForeignKey("zones.id"), nullable=True)
    x_coordinate = Column(Float, default=0.0)  # Digital Twin layout coordinates
    y_coordinate = Column(Float, default=0.0)
    status = Column(String, default="safe")      # safe, warning, fall, restricted_area, evacuated
    heart_rate = Column(Integer, default=72)
    last_ping = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    zone = relationship("Zone", back_populates="workers")
    incidents = relationship("Incident", back_populates="worker")

class WorkPermit(Base):
    __tablename__ = "work_permits"

    id = Column(Integer, primary_key=True, index=True)
    permit_number = Column(String, unique=True, nullable=False)
    permit_type = Column(String, nullable=False)  # hot_work, cold_work, confined_space, electrical
    contractor_name = Column(String, nullable=False)
    zone_id = Column(Integer, ForeignKey("zones.id"), nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String, default="pending")  # pending, approved, rejected
    hazards_identified = Column(Text, nullable=True)
    mitigation_measures = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    start_time = Column(DateTime(timezone=True))
    end_time = Column(DateTime(timezone=True))

    zone = relationship("Zone", back_populates="permits")

class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    incident_type = Column(String, nullable=False)  # gas_leak, fire, worker_fall, ppe_violation, trespass
    zone_id = Column(Integer, ForeignKey("zones.id"), nullable=False)
    worker_id = Column(Integer, ForeignKey("workers.id"), nullable=True)
    severity = Column(String, default="medium")  # low, medium, high, critical
    description = Column(Text, nullable=False)
    status = Column(String, default="active")  # active, resolved
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    resolved_at = Column(DateTime(timezone=True), nullable=True)

    zone = relationship("Zone", back_populates="incidents")
    worker = relationship("Worker", back_populates="incidents")

class Equipment(Base):
    __tablename__ = "equipment"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    serial_number = Column(String, unique=True, nullable=False)
    current_health = Column(Float, default=100.0)  # Health score 0-100%
    remaining_useful_life = Column(Integer, default=500)  # in operating hours
    vibration_level = Column(Float, default=1.2)  # mm/s
    temperature = Column(Float, default=45.0)  # Celsius
    last_maintenance = Column(DateTime(timezone=True), server_default=func.now())
    next_scheduled = Column(DateTime(timezone=True))

class ComplianceAudit(Base):
    __tablename__ = "compliance_audits"

    id = Column(Integer, primary_key=True, index=True)
    regulation = Column(String, nullable=False)  # Factory Act, DGMS, OISD, ISO 45001
    category = Column(String, nullable=False)    # Electrical, Fire, Chemical, PPE
    description = Column(Text, nullable=False)
    is_compliant = Column(Boolean, default=True)
    comments = Column(Text, nullable=True)
    checked_at = Column(DateTime(timezone=True), server_default=func.now())
