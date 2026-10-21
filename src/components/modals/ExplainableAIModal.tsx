import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sparkles,
  X,
  Send,
  Volume2,
  Shield,
  FileText,
  CheckCircle2,
  Bot,
  User,
  RotateCw,
} from 'lucide-react';

export const ExplainableAIModal: React.FC = () => {
  const {
    isExplainModalOpen,
    setIsExplainModalOpen,
    selectedSector,
    sectors,
    emergencyMode,
  } = useApp();

  const sector = selectedSector || sectors[0];

  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<
    { role: 'user' | 'assistant'; text: string; citations?: string[]; timestamp: string }[]
  >([
    {
      role: 'assistant',
      text: `Tactical Risk Audit Initialized for **${sector?.name || 'Sector'}**.\n\n` +
        `• **Observed Hazard Drivers:** Land Surface Temperature (LST) is elevated at **${sector?.lst}°C** (+3.2°C UHI delta), combined with low canopy shade (NDVI: ${sector?.ndvi}).\n` +
        `• **Water Deficit:** Demanded hydration exceeds stored reserves by **${Math.max(0, (sector?.requiredWaterLiters || 0) - (sector?.availableWaterLiters || 0)).toLocaleString()} Liters** for ${sector?.vulnerablePopulation.toLocaleString()} vulnerable residents.\n` +
        `• **Immediate Recommended Action:** Pre-position mobile 10,000L water tanker from Eau Claire Depot and enforce arterial priority on 6th Ave SW.`,
      citations: [
        'Landsat-9 Thermal Infrared Band 10 Observation (LST)',
        'Bow River Hydrometric Station 05BH004 (+1.8m crest)',
        'CAD Ingestion Fleet Telemetry (Live Sync)',
      ],
      timestamp: 'Just now',
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [playingTTS, setPlayingTTS] = useState(false);

  if (!isExplainModalOpen) return null;

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim() || loading) return;

    const userMessage = prompt;
    setPrompt('');
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: userMessage, timestamp: 'Just now' },
    ]);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userMessage,
          sectorId: sector?.id,
          currentMode: emergencyMode,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.analysis,
          citations: data.citations,
          timestamp: 'Just now',
        },
      ]);
    } catch (err) {
      console.error('Failed to query AI:', err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Unable to reach backend intelligence service. Please check network connection.',
          timestamp: 'Just now',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handlePlayVoice = async (textToSpeak: string) => {
    setPlayingTTS(true);
    try {
      const res = await fetch('/api/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToSpeak.replace(/[*#•]/g, '').substring(0, 300),
          voiceName: 'Kore',
        }),
      });
      const data = await res.json();
      if (data.audioBase64) {
        const audio = new Audio(`data:audio/wav;base64,${data.audioBase64}`);
        audio.onended = () => setPlayingTTS(false);
        audio.play();
      } else {
        // Web Speech API fallback
        const utterance = new SpeechSynthesisUtterance(textToSpeak.replace(/[*#•]/g, '').substring(0, 300));
        utterance.onend = () => setPlayingTTS(false);
        window.speechSynthesis.speak(utterance);
      }
    } catch (err) {
      console.error('TTS playback error:', err);
      setPlayingTTS(false);
    }
  };

  const suggestedQuestions = [
    'Which areas have the greatest estimated resource gaps?',
    'Why was this location flagged as Critical?',
    'How does closing Facility FAC-01 affect shelter coverage?',
    'What preventive resource actions should we dispatch next?',
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 select-none">
      <div className="w-full max-w-2xl bg-[#090D16] border border-slate-700 rounded-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white text-sm">LIFE-LINE Explainable AI Assistant</h3>
                <span className="px-1.5 py-0.2 bg-cyan-500/20 text-cyan-300 font-mono text-[9px] font-bold rounded border border-cyan-500/30">
                  Gemini 3.8 Flash
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Grounding decisions on physical sensor telemetry and verified CAD capacity logs.
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsExplainModalOpen(false)}
            className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Conversation Thread */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4 text-cyan-400" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-xl p-3 leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-cyan-500 text-slate-950 font-medium'
                    : 'bg-slate-900 border border-slate-800 text-slate-200'
                }`}
              >
                <div className="whitespace-pre-line text-xs">{msg.text}</div>

                {/* Grounding Citations */}
                {msg.citations && msg.citations.length > 0 && (
                  <div className="mt-2.5 pt-2 border-t border-slate-800/80">
                    <span className="text-[10px] text-cyan-400 font-mono uppercase tracking-wider block mb-1">
                      Verified Data Citations:
                    </span>
                    <ul className="space-y-0.5 font-mono text-[10px] text-slate-400">
                      {msg.citations.map((c, cIdx) => (
                        <li key={cIdx} className="flex items-center gap-1.5">
                          <span className="w-1 h-1 rounded-full bg-cyan-400"></span>
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {msg.role === 'assistant' && (
                  <div className="flex items-center justify-between mt-2 pt-1.5 text-[10px] text-slate-400">
                    <span>{msg.timestamp}</span>
                    <button
                      onClick={() => handlePlayVoice(msg.text)}
                      disabled={playingTTS}
                      className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-semibold disabled:opacity-50"
                      title="Play Voice Audio"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{playingTTS ? 'Speaking...' : 'Listen (TTS)'}</span>
                    </button>
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4 text-slate-300" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-2 items-center text-xs text-slate-400 p-2">
              <RotateCw className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
              <span>Synthesizing multi-modal sensor evidence...</span>
            </div>
          )}
        </div>

        {/* Suggested Quick Questions */}
        <div className="px-4 py-2 border-t border-slate-800 bg-slate-950/60 overflow-x-auto flex gap-1.5">
          {suggestedQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => {
                setPrompt(q);
              }}
              className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg border border-slate-800 text-[11px] whitespace-nowrap transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="p-3 border-t border-slate-800 bg-[#090D16] flex items-center gap-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask about risk factors, facility bottlenecks, or evacuation corridors..."
            className="flex-1 px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg text-xs shadow-lg transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
};
