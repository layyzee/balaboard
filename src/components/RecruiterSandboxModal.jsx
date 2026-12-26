import React, { useState } from 'react';
import CadenceLogo from './CadenceLogo';
import { 
  Sparkles, 
  X, 
  ArrowRight, 
  Rocket, 
  Layers, 
  Users, 
  CheckCircle2, 
  Zap, 
  ShieldCheck, 
  Globe,
  Radio,
  Clock,
  RotateCcw
} from 'lucide-react';
import { playSound } from '../utils/sound';
import confetti from 'canvas-confetti';

export default function RecruiterSandboxModal({
  isOpen,
  onClose,
  onLaunchSandbox,
  onCreateCleanRoom,
  currentRoomId
}) {
  const [customRoomInput, setCustomRoomInput] = useState('');
  const [dontShowAgain, setDontShowAgain] = useState(false);

  if (!isOpen) return null;

  const handleLaunchDemo = () => {
    playSound('reveal');
    confetti({ particleCount: 70, spread: 70, origin: { y: 0.5 } });
    if (dontShowAgain) {
      localStorage.setItem('balaboard_seen_welcome', 'true');
    }
    onLaunchSandbox();
    onClose();
  };

  const handleStartClean = () => {
    playSound('pop');
    if (dontShowAgain) {
      localStorage.setItem('balaboard_seen_welcome', 'true');
    }
    onCreateCleanRoom();
    onClose();
  };

  const handleJoinCustom = (e) => {
    e.preventDefault();
    if (!customRoomInput.trim()) return;
    playSound('pop');
    if (dontShowAgain) {
      localStorage.setItem('balaboard_seen_welcome', 'true');
    }
    const cleanRoom = customRoomInput.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    window.location.search = `?room=${cleanRoom}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-md animate-fadeIn select-none">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/90 w-full max-w-2xl overflow-hidden flex flex-col max-h-[95vh] animate-scaleUp">
        
        {/* Top Header Banner */}
        <div className="px-6 py-5 bg-[#0F0F18] text-white border-b border-white/10">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <CadenceLogo size={38} className="shrink-0" />
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-editorial text-2xl font-medium tracking-tight">Cadence</h1>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white/10 text-white/80 border border-white/15">
                    Free &amp; open source
                  </span>
                </div>
                <p className="text-xs text-white/70 mt-0.5">
                  Calm, real-time retrospective whiteboard for Scrum teams
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/10 text-white/70 hover:text-white transition-colors"
              title="Close Welcome Screen"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
          
          {/* Tagline + Colorful Illustrated Templates Strip */}
          <div className="space-y-3">
            <p className="text-xs text-slate-600 leading-relaxed">
              Run engaging sprint retrospectives, root cause analyses, and team workshops with zero signup friction.
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { label: 'Sailboat', dot: 'bg-sky-500', tint: 'bg-sky-50 text-sky-900 border-sky-200' },
                { label: 'Starfish', dot: 'bg-emerald-500', tint: 'bg-emerald-50 text-emerald-900 border-emerald-200' },
                { label: 'Hot Air Balloon', dot: 'bg-orange-500', tint: 'bg-orange-50 text-orange-900 border-orange-200' },
                { label: 'Mountain Climber', dot: 'bg-teal-600', tint: 'bg-teal-50 text-teal-900 border-teal-200' },
                { label: 'Speed Car', dot: 'bg-rose-500', tint: 'bg-rose-50 text-rose-900 border-rose-200' },
                { label: '+16 more', dot: 'bg-slate-400', tint: 'bg-[#F4F7FA] text-slate-600 border-[#D6E0EA]' }
              ].map((t) => (
                <span key={t.label} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${t.tint}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${t.dot}`} />
                  <span>{t.label}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Two Perfectly Aligned Option Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
            
            {/* OPTION 1: SAMPLE BOARD */}
            <div className="p-5 rounded-xl bg-white border border-[#D6E0EA] hover:border-[#177354] transition-colors flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="w-9 h-9 rounded-lg bg-[#177354]/10 text-[#177354] flex items-center justify-center">
                  <Sparkles size={18} />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-sm text-[#151B26]">
                    Explore Sample Board
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed mt-1">
                    Pre-loaded with realistic sprint topics, dot votes, and action items so you can test the flow immediately.
                  </p>
                </div>

                <div className="space-y-1.5 text-[11px] text-slate-600 pt-1">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-[#177354] shrink-0" />
                    <span>12 sample sprint notes ready to drag</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-[#177354] shrink-0" />
                    <span>5-vote budget &amp; Jira CSV export</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-[#177354] shrink-0" />
                    <span>Optional 60-second guided tour</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleLaunchDemo}
                className="w-full py-2.5 px-3 rounded-lg bg-[#177354] hover:bg-[#486596] text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Open sample board</span>
                <ArrowRight size={13} />
              </button>
            </div>

            {/* OPTION 2: CLEAN TEAM ROOM */}
            <div className="p-5 rounded-xl bg-white border border-[#D6E0EA] hover:border-[#177354] transition-colors flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="w-9 h-9 rounded-lg bg-[#F4F7FA] text-[#151B26] border border-[#D6E0EA] flex items-center justify-center">
                  <Layers size={18} />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-sm text-[#151B26]">
                    Start Blank Room
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed mt-1">
                    Open a fresh board for your squad with 21 illustrated retro, workshop, and root cause analysis templates.
                  </p>
                </div>

                <div className="space-y-1.5 text-[11px] text-slate-600 pt-1">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-[#177354] shrink-0" />
                    <span>Clean canvas for your next sprint</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-[#177354] shrink-0" />
                    <span>Shareable room link for teammates</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-[#177354] shrink-0" />
                    <span>Real-time multiplayer sync</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleStartClean}
                className="w-full py-2.5 px-3 rounded-lg bg-[#F4F7FA] hover:bg-[#E5DCBD]/30 text-[#151B26] font-semibold text-xs border border-[#D6E0EA] flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Create blank room</span>
                <ArrowRight size={13} />
              </button>
            </div>

          </div>

          {/* Quick Join Custom Room Form */}
          <div className="pt-2 border-t border-slate-100">
            <form onSubmit={handleJoinCustom} className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={customRoomInput}
                  onChange={(e) => setCustomRoomInput(e.target.value)}
                  placeholder="Or join specific room (e.g. sprint-25, payments)..."
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 bg-[#F4F7FA] text-slate-700 placeholder-slate-400 focus:outline-none focus:border-[#177354] focus:bg-white transition-colors"
                />
              </div>
              <button
                type="submit"
                disabled={!customRoomInput.trim()}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-[#0F0F18] disabled:opacity-40 text-white text-xs font-bold transition-colors whitespace-nowrap"
              >
                Join Room →
              </button>
            </form>
          </div>

          {/* Remember Choice / Footer Controls */}
          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
            <label className="flex items-center gap-2 cursor-pointer hover:text-slate-700">
              <input
                type="checkbox"
                checked={dontShowAgain}
                onChange={(e) => setDontShowAgain(e.target.checked)}
                className="rounded border-slate-300 text-[#177354] focus:ring-0"
              />
              <span>Don't show this welcome screen on startup</span>
            </label>

            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 underline font-medium"
            >
              Continue to {currentRoomId === 'main' ? 'main room' : currentRoomId}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
