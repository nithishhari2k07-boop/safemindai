"use client";

import React, { useState, useRef, useEffect } from "react";
import { useSimulator } from "@/context/SimulatorContext";
import { 
  MessageSquare, 
  Send, 
  ShieldCheck, 
  BookOpen, 
  HelpCircle, 
  Cpu, 
  ExternalLink,
  Loader2
} from "lucide-react";

interface Message {
  id: number;
  sender: "user" | "copilot";
  text: string;
  citations?: { source: string; clause: string }[];
  model?: string;
  time: string;
}

export default function CopilotPage() {
  const { askCopilot } = useSimulator();
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      sender: "copilot",
      text: "System Authorized. I am the SafeMind AI Regulatory Copilot. I have mapped factory SOP regulations, DGMS safety directives, OISD-180 requirements, and the Factory Act 1948 into my vector index.\n\nAsk me any regulatory audit or emergency procedural queries.",
      time: "Just Now",
      model: "SafeMind Local-Agent-v1"
    }
  ]);
  
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll chat
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsg: Message = {
      id: Date.now(),
      sender: "user",
      text: textToSend,
      time: userTime
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);

    try {
      const res = await askCopilot(textToSend);
      const copilotTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const copilotMsg: Message = {
        id: Date.now() + 1,
        sender: "copilot",
        text: res.answer,
        citations: res.citations,
        model: res.model,
        time: copilotTime
      };
      setMessages(prev => [...prev, copilotMsg]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsTyping(false);
    }
  };

  const handlePresetSelect = (query: string) => {
    handleSendMessage(query);
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black tracking-wider text-slate-100 uppercase">
          AI SAFETY COPILOT (RAG)
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Contextual vector search engine querying compliance documents: Factory Act 1948, DGMS standards, OISD codes, and plant SOP safety logs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left presets column (Col-span 1) */}
        <div className="space-y-6 lg:col-span-1">
          {/* Preset queries */}
          <div className="glass-panel p-5 space-y-4">
            <h3 className="text-xs font-black tracking-wider uppercase text-slate-100 border-b border-slate-800 pb-2 flex items-center justify-between">
              <span>Preset Audit Queries</span>
              <BookOpen className="w-4 h-4 text-cyan-400" />
            </h3>
            
            <div className="space-y-2">
              {[
                { title: "Hot Work Welding Rules", query: "What are the hot work safety guidelines in high gas areas?" },
                { title: "Chemical Corridor PPE", query: "What PPE is required for entering chemical hazard zones?" },
                { title: "DGMS Ventilation Rules", query: "What oxygen and ventilation standards does DGMS mandate?" },
                { title: "ISO Hierarchy of Control", query: "Explain the ISO 45001 hierarchy of controls." }
              ].map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handlePresetSelect(item.query)}
                  className="w-full p-3 bg-slate-900 border border-slate-850 hover:border-cyan-500 rounded-lg text-left text-xs font-semibold text-slate-400 hover:text-slate-200 transition-all flex items-start space-x-2"
                >
                  <HelpCircle className="w-4 h-4 text-cyan-500 mt-0.5 flex-shrink-0" />
                  <span>{item.title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Load details */}
          <div className="glass-panel p-5 space-y-3">
            <h4 className="text-xs font-black tracking-wider uppercase text-slate-100 flex items-center">
              <Cpu className="w-4 h-4 text-orange-400 mr-2" />
              <span>Loaded SOP Index</span>
            </h4>
            <div className="text-[10px] text-slate-500 space-y-2.5 font-mono">
              <div className="flex justify-between items-center"><span className="text-slate-400">• Factory Act 1948</span> <span>(Sec. 87)</span></div>
              <div className="flex justify-between items-center"><span className="text-slate-400">• OISD-STD-180</span> <span>(Cl. 6.3)</span></div>
              <div className="flex justify-between items-center"><span className="text-slate-400">• DGMS Mine standards</span> <span>(Reg. 122)</span></div>
              <div className="flex justify-between items-center"><span className="text-slate-400">• ISO 45001:2018</span> <span>(Cl. 8.1)</span></div>
            </div>
          </div>
        </div>

        {/* Right chat screen (Col-span 3) */}
        <div className="lg:col-span-3 glass-panel p-6 flex flex-col justify-between h-[580px] relative overflow-hidden">
          {/* Chat header */}
          <div className="flex justify-between items-center border-b border-slate-800 pb-3 z-10 bg-[#0d1527]/40 backdrop-blur-sm -mx-6 px-6">
            <div className="flex items-center space-x-2.5">
              <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs font-black tracking-wider uppercase text-slate-200">SafeMind Copilot Agent</span>
            </div>
            <span className="text-[9px] bg-slate-900 border border-slate-850 px-2 py-0.5 rounded text-slate-400 font-mono">
              LLM: gpt-4-hybrid
            </span>
          </div>

          {/* Chat thread messages */}
          <div className="flex-1 overflow-y-auto py-6 space-y-4 pr-2">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
              >
                {/* Bubble */}
                <div
                  className={`max-w-[85%] p-4 rounded-2xl text-xs leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-gradient-to-br from-cyan-950 to-blue-950 border border-cyan-800/80 text-slate-200 rounded-br-sm"
                      : "bg-[#080d16] border border-slate-850 text-slate-300 rounded-bl-sm"
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {/* Citations list */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-850 space-y-2">
                      <div className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider flex items-center">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 mr-1.5" />
                        Regulatory Citations References:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.citations.map((c, idx) => (
                          <div
                            key={idx}
                            className="bg-slate-950 border border-slate-800 text-[10px] text-cyan-400 py-1 px-2.5 rounded-lg flex items-center space-x-1.5 hover:border-cyan-800 transition-colors"
                          >
                            <span>{c.source} ({c.clause})</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Sender metadata info */}
                <span className="text-[9px] text-slate-500 font-mono mt-1 px-1">
                  {msg.sender === "copilot" ? `${msg.model} • ` : ""}{msg.time}
                </span>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center space-x-2 text-xs text-slate-500 font-bold uppercase tracking-wider pl-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-500" />
                <span>Copilot is scanning document indexes...</span>
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          {/* Chat input box */}
          <div className="border-t border-slate-800 pt-4 bg-[#0d1527]/40 backdrop-blur-sm -mx-6 px-6 -mb-6 pb-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputValue);
              }}
              className="flex space-x-3"
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask guidelines (e.g. 'What PPE is required for chemical welding?')"
                className="flex-1 bg-[#070b13] border border-slate-850 focus:border-cyan-500/80 rounded-xl py-3 px-4 text-xs text-slate-200 outline-none placeholder-slate-650"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isTyping}
                className="p-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-900 rounded-xl transition-all shadow-[0_4px_15px_rgba(6,182,212,0.2)] disabled:opacity-40 cursor-pointer flex-shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
