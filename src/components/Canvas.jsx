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
        {/* Architectural Sailboat Metaphor Panorama Backdrop */}
        {template?.id === 'sailboat' && (
          <div
            style={{ transform: 'translate(80px, 50px)', width: '1632px', height: '650px' }}
            className="absolute pointer-events-none select-none overflow-hidden"
            aria-hidden="true"
          >
            <svg width="1632" height="650" viewBox="0 0 1632 650" fill="none" xmlns="http://www.w3.org/2000/svg" className="opacity-[0.22]">
              {/* Horizon waterline */}
              <path d="M0 365 Q204 345 408 365 T816 365 T1224 365 T1632 365" stroke="#486596" strokeWidth="2.5" strokeDasharray="10 8" />
              <path d="M0 385 Q240 370 480 385 T960 385 T1440 385 T1632 385" stroke="#486596" strokeWidth="1.5" opacity="0.5" />

              {/* Wind gusts (Column 1 - Wind) */}
              <path d="M90 190 H280 C305 190 305 162 280 162" stroke="#177354" strokeWidth="3" strokeLinecap="round" />
              <path d="M60 230 H320 C350 230 350 202 320 202" stroke="#177354" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
              <path d="M110 270 H260 C282 270 282 294 260 294" stroke="#177354" strokeWidth="2" strokeLinecap="round" opacity="0.6" />

              {/* Goal Island & Lighthouse (Column 2 - Island) */}
              <ellipse cx="670" cy="365" rx="135" ry="26" fill="#E5DCBD" />
              <path d="M565 365 Q670 305 775 365 Z" fill="#177354" opacity="0.35" />
              <rect x="662" y="255" width="22" height="72" rx="3" fill="#33455B" opacity="0.6" />
              <polygon points="658,255 688,255 673,232" fill="#177354" opacity="0.7" />
              <circle cx="673" cy="246" r="4" fill="#E5DCBD" />

              {/* Main Sailboat Centerpiece (crossing the horizon) */}
              <g transform="translate(860, 120)">
                <line x1="120" y1="10" x2="120" y2="232" stroke="#151B26" strokeWidth="4" strokeLinecap="round" />
                {/* Billowing main sail */}
                <path d="M120 20 Q215 110 120 205 Z" fill="#177354" opacity="0.45" />
                {/* Secondary jib sail */}
                <path d="M112 45 Q42 130 112 200 Z" fill="#486596" opacity="0.35" />
                {/* Hull */}
                <path d="M22 215 H225 L195 256 H52 Z" fill="#33455B" opacity="0.65" />
              </g>

              {/* Anchor & Chain (Column 3 - Anchors) */}
              <g transform="translate(970, 395)">
                <line x1="40" y1="0" x2="40" y2="95" stroke="#33455B" strokeWidth="3" strokeDasharray="7 5" />
                <circle cx="40" cy="105" r="9" stroke="#33455B" strokeWidth="3" />
                <line x1="20" y1="125" x2="60" y2="125" stroke="#33455B" strokeWidth="3" strokeLinecap="round" />
                <line x1="40" y1="114" x2="40" y2="168" stroke="#33455B" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M12 145 Q40 190 68 145" stroke="#33455B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              </g>

              {/* Rocks & Reefs Ahead (Column 4 - Risks) */}
              <g transform="translate(1310, 345)">
                <polygon points="10,165 65,45 125,165" fill="#33455B" opacity="0.4" />
                <polygon points="95,165 160,15 235,165" fill="#33455B" opacity="0.55" />
                <polygon points="195,165 250,65 305,165" fill="#33455B" opacity="0.35" />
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
