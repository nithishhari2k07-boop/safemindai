from typing import Dict, Any, List, TypedDict
from pydantic import BaseModel
from langgraph.graph import StateGraph, END
import json

# Define the state of the graph
class SafetyState(TypedDict):
    incident_type: str
    zone_name: str
    severity: str
    vitals: Dict[str, Any]
    active_threats: List[str]
    alert_channels: List[str]
    evacuation_required: bool
    recommended_actions: List[str]
    incident_report: str

class IncidentEvaluator:
    def evaluate_threat(self, state: SafetyState) -> Dict[str, Any]:
        """Node 1: Evaluates the raw sensor or worker telemetry for threat severity."""
        incident = state["incident_type"].lower()
        severity = "MEDIUM"
        active_threats = []
        evacuation = False
        
        if incident in ["gas_leak", "fire", "explosion"]:
            severity = "CRITICAL"
            active_threats.append(f"Immediate atmospheric hazard in {state['zone_name']}")
            evacuation = True
        elif incident in ["worker_fall", "restricted_area"]:
            severity = "HIGH"
            active_threats.append(f"Personnel physical danger in {state['zone_name']}")
        elif incident in ["ppe_violation"]:
            severity = "LOW"
            active_threats.append("Regulatory non-compliance warning")
            
        # Incorporate vitals if available
        if state.get("vitals") and state["vitals"].get("heart_rate", 72) > 130:
            severity = "CRITICAL"
            active_threats.append("Worker extreme physiological distress detected")
            
        return {
            "severity": severity,
            "active_threats": active_threats,
            "evacuation_required": evacuation
        }

    def trigger_alerts(self, state: SafetyState) -> Dict[str, Any]:
        """Node 2: Coordinates communication channels based on severity level."""
        severity = state["severity"]
        channels = ["websocket_dashboard"]
        
        if severity in ["HIGH", "CRITICAL"]:
            channels.extend(["sms_safety_team", "email_management", "facility_klaxon"])
        if severity == "CRITICAL":
            channels.extend(["push_notifications_all", "whatsapp_emergency_channel"])
            
        return {"alert_channels": channels}

    def plan_evacuation(self, state: SafetyState) -> Dict[str, Any]:
        """Node 3: Formulates safe exit strategies avoiding the active hazard zones."""
        actions = []
        if state["evacuation_required"]:
            actions.append(f"1. Activate emergency exit routing avoiding {state['zone_name']}.")
            actions.append("2. Direct all personnel in zone to proceed to Assembly Area Alpha.")
            actions.append("3. Sound facility sirens and flash orange beacon lights.")
        else:
            actions.append(f"1. Dispatch localized Safety Marshal to {state['zone_name']} for investigation.")
            actions.append("2. Issue personal HUD alert to nearest responders.")
            
        return {"recommended_actions": actions}

    def compile_regulatory_report(self, state: SafetyState) -> Dict[str, Any]:
        """Node 4: Compiles compliance report for safety audit logs."""
        report = f"""--- SAFEMIND AI - AUTOMATED INCIDENT REPORT ---
Timestamp: 2026-07-06
Incident Category: {state['incident_type'].upper()}
Location / Zone: {state['zone_name']}
Assessed Severity: {state['severity']}
Threat Assessment: {', '.join(state['active_threats'])}
Evacuation Initiated: {state['evacuation_required']}
Alerts Dispatched: {', '.join(state['alert_channels'])}
Remediation Steps Taken:
{chr(10).join(state['recommended_actions'])}
Compliance Reference: Factory Act 1948 Section 87 / OISD-180
--------------------------------------------"""
        return {"incident_report": report}

def build_safety_workflow() -> StateGraph:
    evaluator = IncidentEvaluator()
    
    # Initialize the graph with state schema
    workflow = StateGraph(SafetyState)
    
    # Add nodes
    workflow.add_node("evaluate", evaluator.evaluate_threat)
    workflow.add_node("alert", evaluator.trigger_alerts)
    workflow.add_node("evacuate", evaluator.plan_evacuation)
    workflow.add_node("report", evaluator.compile_regulatory_report)
    
    # Connect nodes
    workflow.set_entry_point("evaluate")
    workflow.add_edge("evaluate", "alert")
    workflow.add_edge("alert", "evacuate")
    workflow.add_edge("evacuate", "report")
    workflow.add_edge("report", END)
    
    return workflow.compile()

# Instantiated workflow for import
safety_agent = build_safety_workflow()
