import React from 'react';
import { Plus } from 'lucide-react';
import { PASTEL_COLORS } from '../constants/templates';

export default function TemplateZone({ zone, onAddNote }) {
  const palette = PASTEL_COLORS[zone.stickyColor] || PASTEL_COLORS.yellow;

  return (
    <div
      style={{
        transform: `translate(${zone.x}px, ${zone.y}px)`,
        width: `${zone.width}px`,
        height: `${zone.height}px`
      }}
      className="absolute select-none group"
    >
      {/* Miro-style floating frame header above the board frame */}
      <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-2 h-2 rounded-full shrink-0 ${palette.dot}`} />
          <h3 className="font-medium text-xs tracking-tight text-[#151B26] truncate">{zone.title}</h3>
          <span className="text-[11px] text-slate-400 truncate hidden sm:inline">· {zone.subtitle}</span>
        </div>
        <button
          onClick={() => onAddNote?.(zone)}
          className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-white hover:bg-[#F4F7FA] text-[#151B26] border border-slate-200 font-medium transition-colors shrink-0 opacity-80 group-hover:opacity-100"
          title={`Add a ${palette.label} sticky note to ${zone.title}`}
        >
          <Plus size={11} />
          <span>Note</span>
        </button>
      </div>

      {/* Crisp Miro-style board frame surface */}
      <div className={`w-full h-[calc(100%-28px)] rounded-xl border bg-white/80 backdrop-blur-[1px] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors ${zone.color}`}>
        <div className="w-full h-full flex items-end justify-center pb-3 pointer-events-none">
          <span className="text-[11px] text-slate-400/70 font-medium">
            Drop {palette.label.toLowerCase()} stickies here
          </span>
        </div>
      </div>
    </div>
  );
}
