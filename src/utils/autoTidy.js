// Cleanly arranges sticky notes into a balanced 2-column grid inside each template zone
// with zero overlap and zero border overflow.
export function autoTidyNotesIntoZones(notes = [], zones = []) {
  if (!zones.length || !notes.length) return { notes, zoneHeights: {} };

  const HEADER_OFFSET = 46;
  const FOOTER_PADDING = 36;
  const PAD_X = 20;
  const GAP_X = 16;
  const GAP_Y = 16;

  // Bucket notes by matching color first, falling back to nearest zone center
  const buckets = zones.map(() => []);

  notes.forEach((note) => {
    const colorIdx = zones.findIndex((z) => z.stickyColor && z.stickyColor === note.color);
    if (colorIdx !== -1) {
      buckets[colorIdx].push(note);
      return;
    }

    const nx = note.x + (note.width || 175) / 2;
    const ny = note.y + (note.height || 155) / 2;
    let bestIdx = 0;
    let bestDist = Infinity;

    zones.forEach((z, idx) => {
      const cx = z.x + (z.width || 480) / 2;
      const cy = z.y + (z.height || 380) / 2;
      const dist = Math.hypot(nx - cx, ny - cy);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });
    buckets[bestIdx].push(note);
  });

  const tidied = [];
  const zoneHeights = {};

  zones.forEach((zone, zIdx) => {
    const list = buckets[zIdx].sort((a, b) => (b.votes || 0) - (a.votes || 0));
    const zoneWidth = zone.width || 480;
    const cols = zoneWidth >= 420 ? 2 : 1;
    const availW = zoneWidth - PAD_X * 2 - GAP_X * (cols - 1);
    const cardW = Math.max(150, Math.min(200, Math.floor(availW / cols)));
    const cardH = 152;

    list.forEach((note, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      tidied.push({
        ...note,
        x: Math.round(zone.x + PAD_X + col * (cardW + GAP_X)),
        y: Math.round(zone.y + HEADER_OFFSET + row * (cardH + GAP_Y)),
        width: cardW,
        height: cardH,
        rotation: 0
      });
    });

    const rows = Math.max(1, Math.ceil(list.length / cols));
    const neededH = HEADER_OFFSET + rows * cardH + (rows - 1) * GAP_Y + FOOTER_PADDING;
    zoneHeights[zone.id] = Math.max(zone.height || 380, neededH);
  });

  return { notes: tidied, zoneHeights };
}
