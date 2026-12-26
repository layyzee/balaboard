import React, { useRef, useState, useEffect } from 'react';
import TemplateZone from './TemplateZone';
import StickyNote from './StickyNote';
import MultiplayerCursors from './MultiplayerCursors';
import DrawingLayer from './DrawingLayer';
import ConnectorsLayer from './ConnectorsLayer';

export default function Canvas({
  template,
  stickyNotes,
  onUpdateNote,
  onDeleteNote,
  onAddNoteAtPos,
  pan,
  setPan,
  scale,
  setScale,
  showGrid,
  canvasContainerRef,
  currentUser,
  areNotesRevealed,
  isPrivateWriting,
  remoteCursors,
  onCursorMove,
  // Canvas Tools (Phase 10)
  activeTool = 'select',
  penColor = '#2563eb',
  drawings = [],
  onDrawingAdd,
  connectors = [],
  onDeleteConnector,
  onNoteClickInConnectorMode,
  connectingFromNoteId = null,
  activeTagFilter = null,
  onOpenJiraModal
}) {
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [isSpacePressed, setIsSpacePressed] = useState(false);

  // Freehand drawing in-progress stroke
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentStroke, setCurrentStroke] = useState(null);

  // Spacebar pan toggle
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space' && !e.target.closest('textarea') && !e.target.closest('input')) {
        setIsSpacePressed(true);
      }
    };
    const handleKeyUp = (e) => {
      if (e.code === 'Space') {
        setIsSpacePressed(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Wheel Zoom centered on cursor
  const handleWheel = (e) => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey || !e.shiftKey) {
      const zoomFactor = e.deltaY < 0 ? 1.08 : 0.92;
      const newScale = Math.min(Math.max(scale * zoomFactor, 0.15), 3.0);
      
      const rect = canvasContainerRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const newPanX = mouseX - (mouseX - pan.x) * (newScale / scale);
      const newPanY = mouseY - (mouseY - pan.y) * (newScale / scale);

      setScale(newScale);
      setPan({ x: newPanX, y: newPanY });
    } else {
      setPan(prev => ({
        x: prev.x - e.deltaX,
        y: prev.y - e.deltaY
      }));
    }
  };

  // Convert mouse event to canvas world coordinates
  const getWorldCoords = (e) => {
    const rect = canvasContainerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    return {
      x: Math.round((mouseX - pan.x) / scale),
      y: Math.round((mouseY - pan.y) / scale)
    };
  };

  // Canvas Mouse Down
  const handleMouseDown = (e) => {
    // 1. Drawing Tool (Pen or Highlighter)
    if (activeTool === 'pen' || activeTool === 'highlighter') {
      const coords = getWorldCoords(e);
      setIsDrawing(true);
      setCurrentStroke({
        id: crypto.randomUUID(),
        points: [coords],
        color: penColor,
        width: activeTool === 'highlighter' ? 14 : 3,
        opacity: activeTool === 'highlighter' ? 0.35 : 0.9
      });
      return;
    }

    // 2. Pan tool
    if (e.button === 1 || isSpacePressed || e.target === canvasContainerRef.current || e.target.id === 'canvas-board') {
      setIsPanning(true);
      setPanStart({
        x: e.clientX - pan.x,
        y: e.clientY - pan.y
      });
    }
  };

  const handleMouseMove = (e) => {
    const coords = getWorldCoords(e);

    // 1. In-progress drawing
    if (isDrawing && currentStroke) {
      setCurrentStroke(prev => ({
        ...prev,
        points: [...prev.points, coords]
      }));
    }

    // 2. Broadcast cursor position
    if (onCursorMove) {
      onCursorMove(coords.x, coords.y);
    }

    // 3. Pan
    if (isPanning) {
      setPan({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y
      });
    }
  };

  const handleMouseUp = () => {
    if (isDrawing && currentStroke) {
      if (currentStroke.points.length > 1) {
        onDrawingAdd && onDrawingAdd(currentStroke);
      }
      setIsDrawing(false);
      setCurrentStroke(null);
    }
    setIsPanning(false);
  };

  // Double click on canvas creates a note
  const handleDoubleClick = (e) => {
    if (activeTool !== 'select') return;
    if (e.target !== canvasContainerRef.current && e.target.id !== 'canvas-board') return;
    const coords = getWorldCoords(e);
    onAddNoteAtPos(coords.x, coords.y);
  };

  return (
    <div
      ref={canvasContainerRef}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onDoubleClick={handleDoubleClick}
      className={`w-full h-full relative overflow-hidden bg-[#F4F7FA] select-none ${
        showGrid ? 'canvas-grid-dots' : ''
      } ${
        activeTool === 'pen'
          ? 'cursor-crosshair'
          : activeTool === 'highlighter'
          ? 'cursor-crosshair'
          : activeTool === 'connector'
          ? 'cursor-pointer'
          : isPanning
          ? 'cursor-grabbing'
          : isSpacePressed
          ? 'cursor-grab'
          : 'cursor-default'
      }`}
    >
      {/* Zoomable & Pannable Viewport */}
      <div
        id="canvas-board"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
          transformOrigin: '0 0'
        }}
        className="canvas-viewport absolute inset-0 w-[5000px] h-[5000px]"
      >
        {/* Vibrant Illustrated Sailboat Scene Backdrop (Metro Retro style) */}
        {template?.id === 'sailboat' && (
          <div
            style={{ transform: 'translate(40px, 40px)', width: '1340px', height: '720px' }}
            className="absolute pointer-events-none select-none overflow-hidden rounded-3xl"
            aria-hidden="true"
          >
            <svg width="1340" height="720" viewBox="0 0 1340 720" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Soft sunlit sky & ocean split */}
              <rect x="0" y="0" width="1340" height="390" fill="#EFF6FF" opacity="0.55" />
              <rect x="0" y="390" width="1340" height="330" fill="#E0F2FE" opacity="0.65" />
              <circle cx="1160" cy="110" r="56" fill="#FDE68A" opacity="0.55" />

              {/* Rolling horizon waves */}
              <path d="M0 390 Q168 370 335 390 T670 390 T1005 390 T1340 390" stroke="#0284C7" strokeWidth="3" opacity="0.35" />
              <path d="M0 412 Q200 398 400 412 T800 412 T1200 412 T1340 412" stroke="#38BDF8" strokeWidth="2" opacity="0.35" />

              {/* Wind gusts (left pushing the sail) */}
              <path d="M360 225 H520 C548 225 548 195 520 195" stroke="#0EA5E9" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
              <path d="M340 265 H540 C570 265 570 235 540 235" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" opacity="0.45" />
              <path d="M380 305 H500 C522 305 522 329 500 329" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" opacity="0.45" />

              {/* Centerpiece Sailboat */}
              <g transform="translate(530, 120)">
                <line x1="120" y1="20" x2="120" y2="255" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" opacity="0.65" />
                <path d="M120 26 Q230 120 120 218 Z" fill="#10B981" opacity="0.7" />
                <path d="M112 52 Q36 135 112 212 Z" fill="#38BDF8" opacity="0.75" />
                <path d="M18 232 H232 L198 278 H50 Z" fill="#1E3A5F" opacity="0.82" />
                <path d="M18 232 H232 L222 246 H26 Z" fill="#F59E0B" opacity="0.85" />
              </g>

              {/* Island & Lighthouse (top right destination) */}
              <ellipse cx="1090" cy="390" rx="160" ry="30" fill="#FCD34D" opacity="0.5" />
              <path d="M970 390 Q1090 315 1210 390 Z" fill="#34D399" opacity="0.45" />
              <rect x="1080" y="275" width="24" height="72" rx="4" fill="#FFFFFF" stroke="#334155" strokeWidth="2" opacity="0.7" />
              <polygon points="1074,275 1110,275 1092,248" fill="#EF4444" opacity="0.75" />

              {/* Underwater Anchor (bottom left) */}
              <g transform="translate(595, 405)" opacity="0.55">
                <line x1="40" y1="0" x2="40" y2="115" stroke="#334155" strokeWidth="4" strokeDasharray="8 6" />
                <circle cx="40" cy="126" r="10" stroke="#E11D48" strokeWidth="4" />
                <line x1="18" y1="148" x2="62" y2="148" stroke="#E11D48" strokeWidth="4" strokeLinecap="round" />
                <line x1="40" y1="136" x2="40" y2="195" stroke="#E11D48" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M10 170 Q40 218 70 170" stroke="#E11D48" strokeWidth="4.5" strokeLinecap="round" fill="none" />
              </g>

              {/* Rocks & Reefs Ahead (bottom right) */}
              <g transform="translate(890, 385)" opacity="0.45">
                <polygon points="10,120 70,18 130,120" fill="#64748B" />
                <polygon points="95,120 170,0 245,120" fill="#475569" />
                <polygon points="205,120 265,36 325,120" fill="#F59E0B" opacity="0.55" />
              </g>
            </svg>
          </div>
        )}

        {/* Radial Starfish Wheel Hub Backdrop */}
        {template?.id === 'starfish' && (
          <div
            style={{ transform: 'translate(140px, 120px)', width: '1000px', height: '560px' }}
            className="absolute pointer-events-none select-none flex items-center justify-center"
            aria-hidden="true"
          >
            <svg width="1000" height="560" viewBox="0 0 1000 560" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="500" cy="275" r="220" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="10 8" opacity="0.7" />
              <line x1="500" y1="275" x2="500" y2="40" stroke="#10B981" strokeWidth="3" opacity="0.35" />
              <line x1="500" y1="275" x2="860" y2="180" stroke="#0EA5E9" strokeWidth="3" opacity="0.35" />
              <line x1="500" y1="275" x2="760" y2="480" stroke="#8B5CF6" strokeWidth="3" opacity="0.35" />
              <line x1="500" y1="275" x2="240" y2="480" stroke="#F43F5E" strokeWidth="3" opacity="0.35" />
              <line x1="500" y1="275" x2="140" y2="180" stroke="#F59E0B" strokeWidth="3" opacity="0.35" />
              <circle cx="500" cy="275" r="56" fill="#FFFFFF" stroke="#177354" strokeWidth="3" />
              <text x="500" y="280" textAnchor="middle" fill="#151B26" fontSize="13" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">STARFISH</text>
            </svg>
          </div>
        )}

        {/* Hot Air Balloon Illustrated Sky Scene */}
        {template?.id === 'hotAirBalloon' && (
          <div
            style={{ transform: 'translate(40px, 40px)', width: '1300px', height: '720px' }}
            className="absolute pointer-events-none select-none overflow-hidden rounded-3xl"
            aria-hidden="true"
          >
            <svg width="1300" height="720" viewBox="0 0 1300 720" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="0" y="0" width="1300" height="720" fill="#F0F9FF" opacity="0.55" />
              {/* Soft clouds */}
              <g fill="#FFFFFF" opacity="0.85">
                <ellipse cx="260" cy="180" rx="90" ry="30" />
                <ellipse cx="1020" cy="150" rx="110" ry="34" />
                <ellipse cx="1040" cy="540" rx="120" ry="36" fill="#DDD6FE" opacity="0.5" />
              </g>
              {/* Sun */}
              <circle cx="1110" cy="110" r="50" fill="#FDE68A" opacity="0.65" />
              {/* Hot Air Balloon Centerpiece */}
              <g transform="translate(520, 120)">
                <ellipse cx="130" cy="160" rx="115" ry="125" fill="#F97316" opacity="0.72" />
                <path d="M130 35 Q185 160 130 285 Q75 160 130 35 Z" fill="#FDE047" opacity="0.8" />
                <path d="M130 35 Q148 160 130 285 Q112 160 130 35 Z" fill="#0EA5E9" opacity="0.65" />
                <line x1="98" y1="278" x2="110" y2="335" stroke="#475569" strokeWidth="3" />
                <line x1="162" y1="278" x2="150" y2="335" stroke="#475569" strokeWidth="3" />
                <rect x="98" y="335" width="64" height="46" rx="8" fill="#92400E" opacity="0.75" />
                {/* Sandbags */}
                <circle cx="88" cy="390" r="14" fill="#F43F5E" opacity="0.6" />
                <circle cx="172" cy="390" r="14" fill="#F43F5E" opacity="0.6" />
              </g>
            </svg>
          </div>
        )}

        {/* Mountain Climber Illustrated Alpine Scene */}
        {template?.id === 'mountainClimber' && (
          <div
            style={{ transform: 'translate(40px, 40px)', width: '1300px', height: '720px' }}
            className="absolute pointer-events-none select-none overflow-hidden rounded-3xl"
            aria-hidden="true"
          >
            <svg width="1300" height="720" viewBox="0 0 1300 720" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="0" y="0" width="1300" height="720" fill="#ECFDF5" opacity="0.45" />
              <circle cx="1050" cy="115" r="48" fill="#FDE68A" opacity="0.55" />
              {/* Distant peak */}
              <polygon points="180,680 460,260 740,680" fill="#CBD5E1" opacity="0.45" />
              {/* Main alpine peak */}
              <polygon points="340,680 650,180 960,680" fill="#10B981" opacity="0.32" />
              <polygon points="560,325 650,180 740,325 695,305 650,335 605,305" fill="#FFFFFF" opacity="0.85" />
              {/* Summit flag */}
              <line x1="650" y1="180" x2="650" y2="115" stroke="#0F172A" strokeWidth="4" />
              <polygon points="650,115 710,132 650,150" fill="#177354" />
              {/* Dotted climb path */}
              <path d="M410 660 Q540 500 590 410 T650 205" stroke="#0F172A" strokeWidth="3" strokeDasharray="8 7" opacity="0.35" />
            </svg>
          </div>
        )}

        {/* Speed Car Open-Road Illustrated Scene */}
        {template?.id === 'speedCar' && (
          <div
            style={{ transform: 'translate(40px, 40px)', width: '1300px', height: '720px' }}
            className="absolute pointer-events-none select-none overflow-hidden rounded-3xl"
            aria-hidden="true"
          >
            <svg width="1300" height="720" viewBox="0 0 1300 720" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="0" y="0" width="1300" height="720" fill="#F8FAFC" opacity="0.7" />
              {/* Road band across center */}
              <rect x="0" y="340" width="1300" height="110" fill="#334155" opacity="0.14" />
              <line x1="0" y1="395" x2="1300" y2="395" stroke="#F59E0B" strokeWidth="4" strokeDasharray="24 20" opacity="0.55" />
              {/* Parachute (left drag) */}
              <path d="M470 365 C430 305 360 305 360 395 C360 485 430 485 470 425" fill="#F43F5E" opacity="0.45" />
              <line x1="470" y1="365" x2="560" y2="395" stroke="#475569" strokeWidth="2" />
              <line x1="470" y1="425" x2="560" y2="395" stroke="#475569" strokeWidth="2" />
              {/* Race car */}
              <g transform="translate(550, 345)">
                <rect x="0" y="24" width="190" height="44" rx="16" fill="#177354" opacity="0.85" />
                <path d="M40 26 L75 0 H135 L165 26 Z" fill="#38BDF8" opacity="0.7" />
                <circle cx="42" cy="70" r="18" fill="#0F172A" />
                <circle cx="148" cy="70" r="18" fill="#0F172A" />
                <circle cx="42" cy="70" r="7" fill="#E5DCBD" />
                <circle cx="148" cy="70" r="7" fill="#E5DCBD" />
              </g>
              {/* Checkered flag marker on right */}
              <g transform="translate(880, 315)" opacity="0.55">
                <line x1="0" y1="0" x2="0" y2="110" stroke="#0F172A" strokeWidth="4" />
                <rect x="0" y="0" width="52" height="36" fill="#0F172A" />
                <rect x="0" y="0" width="17" height="12" fill="#FFFFFF" />
                <rect x="34" y="0" width="18" height="12" fill="#FFFFFF" />
                <rect x="17" y="12" width="17" height="12" fill="#FFFFFF" />
                <rect x="0" y="24" width="17" height="12" fill="#FFFFFF" />
                <rect x="34" y="24" width="18" height="12" fill="#FFFFFF" />
              </g>
            </svg>
          </div>
        )}

        {/* Fishbone / Ishikawa Spine Diagram Backdrop */}
        {template?.id === 'fishbone' && (
          <div
            style={{ transform: 'translate(80px, 100px)', width: '1600px', height: '580px' }}
            className="absolute pointer-events-none select-none"
            aria-hidden="true"
          >
            <svg width="1600" height="580" viewBox="0 0 1600 580" fill="none" xmlns="http://www.w3.org/2000/svg" className="opacity-[0.18]">
              {/* Main horizontal spine */}
              <line x1="40" y1="290" x2="1460" y2="290" stroke="#151B26" strokeWidth="4" strokeLinecap="round" />
              <polygon points="1450,276 1485,290 1450,304" fill="#177354" />
              {/* Diagonal causal ribs */}
              <line x1="160" y1="70" x2="310" y2="290" stroke="#486596" strokeWidth="2.5" strokeDasharray="8 6" />
              <line x1="160" y1="510" x2="310" y2="290" stroke="#486596" strokeWidth="2.5" strokeDasharray="8 6" />
              <line x1="560" y1="70" x2="710" y2="290" stroke="#486596" strokeWidth="2.5" strokeDasharray="8 6" />
              <line x1="560" y1="510" x2="710" y2="290" stroke="#486596" strokeWidth="2.5" strokeDasharray="8 6" />
              <line x1="960" y1="70" x2="1110" y2="290" stroke="#486596" strokeWidth="2.5" strokeDasharray="8 6" />
              <line x1="960" y1="510" x2="1110" y2="290" stroke="#486596" strokeWidth="2.5" strokeDasharray="8 6" />
              {/* Fish head target circle */}
              <circle cx="1520" cy="290" r="36" stroke="#177354" strokeWidth="3" fill="#177354" fillOpacity="0.08" />
            </svg>
          </div>
        )}

        {/* 5 Whys & Lean Coffee Directional Chain Arrows */}
        {(template?.id === 'fiveWhys' || template?.id === 'leanCoffee') && (
          <div
            style={{ transform: 'translate(80px, 340px)', width: template?.id === 'fiveWhys' ? '1700px' : '1320px', height: '80px' }}
            className="absolute pointer-events-none select-none flex items-center justify-around"
            aria-hidden="true"
          >
            {Array.from({ length: (template?.zones?.length || 4) - 1 }).map((_, i) => (
              <svg key={i} width="32" height="32" viewBox="0 0 32 32" fill="none" className="opacity-30">
                <path d="M6 16H26M26 16L18 8M26 16L18 24" stroke="#177354" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ))}
          </div>
        )}

        {/* Impact vs Effort subtle axis guides */}
        {template?.id === 'impactEffort' && (
          <div
            style={{ transform: 'translate(80px, 80px)', width: '1600px', height: '620px' }}
            className="absolute pointer-events-none select-none"
            aria-hidden="true"
          >
            <div className="w-full h-full border-l-2 border-b-2 border-[#33455B]/20 relative">
              <span className="absolute -left-16 top-2 text-[11px] font-mono text-[#33455B]/60 -rotate-90 origin-right">HIGH IMPACT →</span>
              <span className="absolute right-2 -bottom-6 text-[11px] font-mono text-[#33455B]/60">EFFORT →</span>
            </div>
          </div>
        )}

        {/* Template Visual Zones */}
        {template?.zones?.map((zone) => (
          <TemplateZone
            key={zone.id}
            zone={zone}
            onAddNote={(z) => {
              const existingInZone = stickyNotes.filter(
                (n) => n.x >= z.x && n.x < z.x + z.width
              ).length;
              const col = existingInZone % 2;
              const row = Math.floor(existingInZone / 2);
              onAddNoteAtPos(z.x + 20 + col * 182, z.y + 62 + row * 164, z.stickyColor || 'yellow');
            }}
          />
        ))}

        {/* Connectors & Flow Lines Layer (Phase 10) */}
        <ConnectorsLayer
          connectors={connectors}
          stickyNotes={stickyNotes}
          onDeleteConnector={onDeleteConnector}
        />

        {/* Freehand Drawings & Highlighting Layer (Phase 10) */}
        <DrawingLayer
          drawings={drawings}
          currentStroke={currentStroke}
        />

        {/* Remote Teammates Multiplayer Cursors */}
        <MultiplayerCursors remoteCursors={remoteCursors} />

        {/* Sticky Notes */}
        {stickyNotes.map((note) => (
          <StickyNote
            key={note.id}
            note={note}
            onUpdate={onUpdateNote}
            onDelete={onDeleteNote}
            scale={scale}
            currentUser={currentUser}
            areNotesRevealed={areNotesRevealed}
            isPrivateWriting={isPrivateWriting}
            activeTool={activeTool}
            onNoteClickInConnectorMode={onNoteClickInConnectorMode}
            isConnectorSource={connectingFromNoteId === note.id}
            activeTagFilter={activeTagFilter}
            onOpenJiraModal={onOpenJiraModal}
          />
        ))}
      </div>
    </div>
  );
}
