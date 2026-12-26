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
      className={`absolute rounded-2xl border border-dashed p-5 flex flex-col justify-between select-none transition-colors ${zone.color}`}
    >
      {/* Zone Header */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <h3 className="font-editorial font-medium text-lg tracking-tight text-[#171c23] leading-snug">{zone.title}</h3>
          <button
            onClick={() => onAddNote?.(zone)}
            className="flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-lg bg-white/95 hover:bg-white text-[#171c23] border border-slate-200/90 font-medium transition-colors shrink-0"
            title={`Add a ${palette.label} sticky note to ${zone.title}`}
          >
            <span className={`w-2 h-2 rounded-full ${palette.dot}`} />
            <Plus size={12} />
            <span>Add note</span>
          </button>
        </div>
        <p className="text-xs text-slate-600/90 leading-relaxed">{zone.subtitle}</p>
      </div>

      {/* Subtle guide message at bottom */}
      <div className="text-[11px] text-slate-400 text-center font-medium mt-auto flex items-center justify-center gap-1.5">
        <span className={`w-1.5 h-1.5 rounded-full ${palette.dot} opacity-70`} />
        <span>Drop {palette.label.toLowerCase()} notes here</span>
      </div>
    </div>
  );
}
