import cv2
import numpy as np
from typing import Dict, Any, List

class SafetyDetector:
    def __init__(self, model_path: str = "yolov11x-safety.pt"):
        self.model_path = model_path
        self.initialized = False
        
        # In production, we would initialize YOLO here:
        # try:
        #     from ultralytics import YOLO
        #     self.model = YOLO(model_path)
        #     self.initialized = True
        # except ImportError:
        #     print("Ultralytics library not found, running in high-fidelity simulation mode.")
            
    def process_frame(self, frame: np.ndarray, camera_id: int) -> Dict[str, Any]:
        """Runs safety compliance object detection on a video frame.
        
        Returns:
            Dict containing:
                - detections: list of bounding boxes, labels, and confidences
                - violations: list of violations detected in this frame
                - annotated_frame: raw frame with boxes drawn on it
        """
        # If model is initialized, run real YOLO inference
        if self.initialized:
            # results = self.model(frame)
            # process results ...
            pass
            
        # High-fidelity mock detections based on camera context
        detections = []
        violations = []
        h, w = frame.shape[:2]
        
        # Draw camera label on frame
        annotated_frame = frame.copy()
        cv2.putText(
            annotated_frame, 
            f"CAM-{camera_id:02d} FEED", 
            (20, 40), 
            cv2.FONT_HERSHEY_SIMPLEX, 
            1.0, 
            (0, 229, 255), 
            2
        )
        
        # Simulate different scenarios based on camera_id
        if camera_id == 1:  # Loading Dock
            # Draw Worker 1 (PPE Complying)
            self._draw_box(annotated_frame, 100, 150, 200, 400, "Worker #01", (0, 230, 118))
            self._draw_box(annotated_frame, 120, 150, 180, 200, "Helmet: OK", (0, 230, 118))
            self._draw_box(annotated_frame, 110, 210, 190, 320, "Vest: OK", (0, 230, 118))
            detections.extend(["worker", "helmet", "safety-vest"])
            
        elif camera_id == 2:  # Kiln Room (PPE Violation)
            # Draw Worker 2 (Helmet Missing)
            self._draw_box(annotated_frame, 300, 100, 400, 380, "Worker #08: Alert", (255, 51, 102))
            self._draw_box(annotated_frame, 320, 100, 380, 150, "HELMET MISSING!", (255, 51, 102))
            self._draw_box(annotated_frame, 310, 160, 390, 280, "Vest: OK", (0, 230, 118))
            detections.extend(["worker", "safety-vest"])
            violations.append({
                "type": "ppe_violation",
                "detail": "Worker #08: Hard Hat Missing inside Zone B (High Temperature Kiln)",
                "coords": [320, 100, 380, 150]
            })
            
        elif camera_id == 3:  # Reactor Platform (Worker Fall / Distress)
            # Draw worker lying down (Fall Incident)
            self._draw_box(annotated_frame, 150, 280, 450, 360, "CRITICAL: Worker Fall", (255, 51, 102))
            detections.append("worker-down")
            violations.append({
                "type": "worker_fall",
                "detail": "Worker #14: Fall detected on Reactor Platform 3 (Zone C)",
                "coords": [150, 280, 450, 360]
            })
            
        elif camera_id == 4:  # Assembly Floor (Restricted Area Entry)
            # Draw worker in restricted grid
            self._draw_box(annotated_frame, 220, 180, 320, 420, "Worker #09: Trespassing", (255, 200, 0))
            self._draw_box(annotated_frame, 50, 50, 580, 430, "RESTRICTED AREA GEOFENCE", (255, 51, 102), thickness=2)
            detections.append("worker")
            violations.append({
                "type": "trespass",
                "detail": "Worker #09: Geofence violation in Restricted Test Room (Zone D)",
                "coords": [220, 180, 320, 420]
            })
            
        return {
            "detections": detections,
            "violations": violations,
            "annotated_frame": annotated_frame
        }
        
    def _draw_box(self, frame: np.ndarray, x1: int, y1: int, x2: int, y2: int, label: str, color: tuple, thickness: int = 1):
        """Draws bounding box with label background on frame."""
        cv2.rectangle(frame, (x1, y1), (x2, y2), color, thickness)
        
        # Label background
        (w_label, h_label), _ = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.5, 1)
        cv2.rectangle(frame, (x1, y1 - h_label - 8), (x1 + w_label, y1), color, -1)
        
        # Label text
        cv2.putText(
            frame, 
            label, 
            (x1, y1 - 4), 
            cv2.FONT_HERSHEY_SIMPLEX, 
            0.5, 
            (0, 0, 0) if color != (0, 0, 0) else (255, 255, 255), 
            1, 
            cv2.LINE_AA
        )

# Instantiated detector for import
cctv_detector = SafetyDetector()
