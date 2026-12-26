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
      {/* Miro-style 2-line floating frame header (never double-truncates) */}
      <div className="mb-2 px-0.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className={`w-2 h-2 rounded-full shrink-0 ${palette.dot}`} />
            <h3 className="font-display font-semibold text-xs tracking-tight text-[#151B26] truncate">{zone.title}</h3>
          </div>
          <button
            onClick={() => onAddNote?.(zone)}
            className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md bg-white hover:bg-[#F4F7FA] text-[#151B26] border border-[#D6E0EA] font-medium transition-colors shrink-0"
            title={`Add note to ${zone.title}`}
          >
            <Plus size={11} />
            <span>Note</span>
          </button>
        </div>
        <p className="text-[11px] text-slate-500 truncate mt-0.5 pl-4">{zone.subtitle}</p>
      </div>

      {/* Crisp Miro-style board frame surface */}
      <div className={`w-full h-[calc(100%-42px)] rounded-xl border bg-white/85 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors ${zone.color}`}>
        <div className="w-full h-full flex items-end justify-center pb-3 pointer-events-none">
          <span className="text-[11px] text-slate-400 font-medium">
            Drop notes here
          </span>
        </div>
      </div>
    </div>
  );
}
