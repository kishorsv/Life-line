import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Volume2,
  X,
  Play,
  Pause,
  RotateCw,
  Radio,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export const AudioBroadcastModal: React.FC = () => {
  const { isTTSModalOpen, setIsTTSModalOpen, selectedSector } = useApp();

  const [script, setScript] = useState(
    'Attention all residents: Heat emergency warning is in effect. Designated municipal cooling centers at Olympic Plaza and Memorial High School are open with potable water and backup power. Vulnerable persons should seek shelter immediately.'
  );
  const [voiceName, setVoiceName] = useState<'Kore' | 'Puck' | 'Zephyr'>('Kore');
  const [generating, setGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioEl, setAudioEl] = useState<HTMLAudioElement | null>(null);

  if (!isTTSModalOpen) return null;

  const handleGenerateAndPlay = async () => {
    if (!script.trim() || generating) return;
    setGenerating(true);

    try {
      const res = await fetch('/api/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: script, voiceName }),
      });
      const data = await res.json();

      if (data.audioBase64) {
        if (audioEl) audioEl.pause();
        const audio = new Audio(`data:audio/wav;base64,${data.audioBase64}`);
        setAudioEl(audio);
        setIsPlaying(true);
        audio.onended = () => setIsPlaying(false);
        audio.play();
      } else {
        // Fallback Web Speech
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(script);
        utterance.onend = () => setIsPlaying(false);
        setIsPlaying(true);
        window.speechSynthesis.speak(utterance);
      }
    } catch (err) {
      console.error('TTS generation failed:', err);
    } finally {
      setGenerating(false);
    }
  };

  const handleStop = () => {
    if (audioEl) audioEl.pause();
    window.speechSynthesis.cancel();
    setIsPlaying(false);
  };

  const cannedScripts = [
    {
      label: 'Heatwave Alert & Shelter Announcement',
      text: 'Attention all residents: Heat emergency warning is in effect. Designated municipal cooling centers at Olympic Plaza and Memorial High School are open with potable water and backup power. Vulnerable persons should seek shelter immediately.',
    },
    {
      label: 'Bow River Flood & Road Closure Evacuation',
      text: 'Emergency Flood Alert: Riverbed North lowlands are experiencing river cresting. The 4th Street Bridge is closed. All residents in low-lying zones must evacuate via 14th Street NW immediately.',
    },
    {
      label: 'Substation Outage & Hydration Directive',
      text: 'Civil Defense Notice: A localized electrical feeder trip has affected residential cooling in East Industrial. Mobile water tankers are en route to 11th Avenue. Stay hydrated and check on elderly neighbors.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 select-none">
      <div className="w-full max-w-lg bg-[#090D16] border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
              <Radio className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h3 className="font-bold text-white text-sm">Emergency Audio Broadcast Studio</h3>
              <p className="text-[11px] text-slate-400 font-mono">
                Model: Gemini 3.8 Flash TTS · Public Warning Synthesizer
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              handleStop();
              setIsTTSModalOpen(false);
            }}
            className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3.5 text-xs">
          {/* Canned Presets */}
          <div>
            <label className="text-slate-400 font-semibold mb-1.5 block">Standard Emergency Scripts:</label>
            <div className="space-y-1.5">
              {cannedScripts.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => setScript(item.text)}
                  className="w-full text-left p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-slate-300 hover:text-white transition-colors text-[11px]"
                >
                  <span className="font-semibold text-white block">{item.label}</span>
                  <span className="text-slate-400 truncate block mt-0.5">{item.text}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Script Editor */}
          <div>
            <label className="text-slate-400 font-semibold mb-1 block">Broadcast Script Text:</label>
            <textarea
              rows={4}
              value={script}
              onChange={(e) => setScript(e.target.value)}
              className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-lg text-white text-xs focus:outline-none focus:border-cyan-500 resize-none leading-relaxed"
            />
          </div>

          {/* Voice Persona Selector */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-semibold">Announcer Voice:</span>
            <div className="flex items-center gap-1.5">
              {(['Kore', 'Puck', 'Zephyr'] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setVoiceName(v)}
                  className={`px-3 py-1 rounded text-xs font-medium border transition-all ${
                    voiceName === v
                      ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Playback & Transmit Button */}
          <div className="pt-2 flex items-center gap-2">
            {!isPlaying ? (
              <button
                onClick={handleGenerateAndPlay}
                disabled={generating || !script.trim()}
                className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {generating ? (
                  <>
                    <RotateCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Synthesizing Audio Stream...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>Generate & Broadcast Audio Alert</span>
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handleStop}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg text-xs shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Pause className="w-4 h-4" />
                <span>Halt Audio Broadcast</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
