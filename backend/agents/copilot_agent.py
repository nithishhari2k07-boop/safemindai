import os
import re
from typing import Dict, Any, List
from ..config import settings

# Preloaded Knowledge Base of Industrial Safety Regulations
KNOWLEDGE_BASE = [
    {
        "source": "OISD-STD-180 (Oil Industry Safety Directorate)",
        "clause": "Clause 6.3.2",
        "topic": "hot work welding permit",
        "content": "All hot work welding operations in hazardous process zones require a continuous gas monitor coverage. Hydrocarbon concentration must be verified below 10% LEL (Lower Explosive Limit) prior to welding spark generation. Portable fire extinguishers and pressurized fire hoses must be positioned within 3 meters."
    },
    {
        "source": "Factory Act 1948",
        "clause": "Section 87: Hazardous Operations",
        "topic": "personal protective equipment ppe chemical",
        "content": "Every occupier of a chemical process facility must provide workers with self-contained breathing apparatus (SCBA), full chemical resistant suits, neoprene gloves, and double-insulated steel toe safety shoes when entering gas handling corridors."
    },
    {
        "source": "DGMS (Directorate General of Mines Safety)",
        "clause": "Regulation 122: Ventilation Standards",
        "topic": "ventilation gas leak oxygen",
        "content": "In underground confined spaces, the concentration of oxygen must be maintained above 19.5% by volume. In the event of carbon monoxide (CO) levels exceeding 50 ppm, immediate electrical isolation of all mining machines must be executed, and evacuation orders triggered."
    },
    {
        "source": "ISO 45001:2018",
        "clause": "Clause 8.1.2: Hierarchy of Controls",
        "topic": "hazard prevention risk control",
        "content": "Organizations must eliminate hazards and reduce OH&S risks using the following hierarchy: (a) Elimination, (b) Substitution, (c) Engineering controls (isolation, ventilation), (d) Administrative controls (permits, shift timings), (e) Personal protective equipment (PPE)."
    },
    {
        "source": "SafeMind Standard Operating Procedures (SOP)",
        "clause": "SOP-SEC-09: Gas Zone Entry",
        "topic": "gas level threshold sensor",
        "content": "SafeMind operations permit maximum limits for hazardous gases: Hydrogen Sulfide (H2S) alert threshold set to 10 ppm. Carbon Monoxide (CO) warning set to 35 ppm. Methane (CH4) alarms set to 15% LEL. Any exceedance requires immediate ventilation override and automatic worker badge lockout."
    }
]

class SafetyCopilotAgent:
    def __init__(self):
        self.api_key = settings.OPENAI_API_KEY
        
    def search_knowledge_base(self, query: str) -> List[Dict[str, Any]]:
        """Performs keyword similarity matching on the local knowledge base."""
        query_words = set(re.findall(r'\w+', query.lower()))
        scored_results = []
        
        for doc in KNOWLEDGE_BASE:
            topic_words = set(re.findall(r'\w+', doc["topic"].lower()))
            content_words = set(re.findall(r'\w+', doc["content"].lower()))
            
            # Simple keyword intersection score
            topic_match = len(query_words.intersection(topic_words)) * 3.0
            content_match = len(query_words.intersection(content_words)) * 1.0
            score = topic_match + content_match
            
            if score > 0:
                scored_results.append((score, doc))
                
        # Sort by score descending
        scored_results.sort(key=lambda x: x[0], reverse=True)
        return [doc for score, doc in scored_results]

    def answer_query(self, query: str) -> Dict[str, Any]:
        """Processes query and returns RAG response with citations."""
        matched_docs = self.search_knowledge_base(query)
        
        # If OpenAI API Key is present, try calling OpenAI (real RAG)
        if self.api_key:
            try:
                from openai import OpenAI
                client = OpenAI(api_key=self.api_key)
                
                context_str = "\n\n".join([
                    f"[{doc['source']} - {doc['clause']}]: {doc['content']}" 
                    for doc in matched_docs[:3]
                ])
                
                system_prompt = (
                    "You are SafeMind AI Safety Copilot, an expert in industrial compliance, OISD, "
                    "DGMS, ISO 45001, and Factory Act standards. Use the context provided below to "
                    "answer the user's question. Provide exact citations. If the context does not "
                    "contain the answer, use your pre-existing industrial safety knowledge but state "
                    "that it is general guidance."
                )
                
                response = client.chat.completions.create(
                    model="gpt-4-turbo-preview",
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "system", "content": f"Context:\n{context_str}"},
                        {"role": "user", "content": query}
                    ],
                    temperature=0.2
                )
                
                # Format references
                citations = [
                    {"source": doc["source"], "clause": doc["clause"]} 
                    for doc in matched_docs[:3]
                ]
                
                return {
                    "answer": response.choices[0].message.content,
                    "citations": citations,
                    "model": "gpt-4-turbo"
                }
            except Exception as e:
                # Fallback to local responder if OpenAI fails
                pass
                
        # High-Fidelity Local AI Responder (Deterministic rule-based response)
        if not matched_docs:
            return {
                "answer": "I could not find a specific clause matching your exact query in our preloaded SOPs, DGMS, OISD, or Factory Act files. However, standard industrial safety protocol dictates that any undocumented hazardous operations must be halted immediately until a certified Safety Engineer completes a Job Safety Analysis (JSA) and issues a clearance permit.",
                "citations": [{"source": "ISO 45001:2018", "clause": "Clause 8.1.1"}],
                "model": "SafeMind Local-Agent-v1"
            }
            
        best_doc = matched_docs[0]
        
        # Formulate a detailed response from the best match
        answer_text = (
            f"Based on **{best_doc['source']} ({best_doc['clause']})**, the protocol is clear:\n\n"
            f"> \"{best_doc['content']}\"\n\n"
            "**Recommended Action Checklist:**\n"
            f"1. Verify compliance with standard requirements of the zone.\n"
            f"2. Check active sensor telemetry for any anomalies related to {best_doc['topic']}.\n"
            "3. Ensure all personnel operating in the affected zone have validated safety badges."
        )
        
        citations = [
            {"source": doc["source"], "clause": doc["clause"]} 
            for doc in matched_docs[:3]
        ]
        
        return {
            "answer": answer_text,
            "citations": citations,
            "model": "SafeMind Local-Agent-v1"
        }

# Instantiated copilot for import
copilot_agent = SafetyCopilotAgent()
