# Cadence

Retrospectives that improve — by Balaji Palani.

Live: https://balaboard.onrender.com

A facilitated retrospective canvas, the way retros actually run:
Previous actions → Icebreaker → Silent brainstorm (private stickies,
synced 15-minute timer) → Reveal & group (drag stickies, theme labels,
merge duplicates) → Vote (5 each, anonymous by default) → Discuss
(safety check, 5 Whys + fishbone-lite root cause) → Actions (owner +
due, carried into the next retro) → Star of the Sprint → Markdown
summary for Jira/Confluence/Apex Pages.

The board is a real canvas: pan/zoom, unlimited movable stickies,
add/rename sections, theme labels, and screenshot drop/paste (e.g. a
Jira/Apex burndown or velocity chart, client-compressed, max 6 per
board). Templates: Went well/To improve/Ideas, 4 Ls, Mad/Sad/Glad,
Start/Stop/Continue, Starfish, Sailboat, DAKI, KALM, Timeline, blank.
A labelled example retro is separate — a real retro always starts empty.

## Live rooms, roles & privacy

- Facilitator creates a room and gets an unguessable facilitator token
  (kept in their browser); guests join name-only via the invite link
  (`?room=CAD-XXXXXXXX`) — no account.
- Sync is operation-based over WebSocket (note/section/image/vote/phase
  ops), validated server-side per role and phase. Phase changes, timers
  and settings are facilitator-only, enforced on the server.
- During silent brainstorm the server withholds other people's stickies
  per-recipient (text and author never leave the server until reveal).
  Anonymous voting exposes only totals.
- Live cursors with names, presence, follow-the-facilitator view,
  reconnect with resync, bad-code error page with input preserved.

## Honest limits (₹0 free tier)

Rooms are in-memory on Render free tier and expire 2 hours after
everyone leaves; there is no database configured on the service, so
nothing is durable server-side. Past retros and carried actions persist
in the facilitator's browser (`localStorage`); export the Markdown
summary for the record. First load after a quiet spell can take a few
seconds while the free server wakes. Images are capped (6/board,
compressed) to protect free-tier bandwidth. Apex/Jira/Slack push is not
built — copy the Markdown summary instead; nothing is sent anywhere.

Run locally: `npm install && npm run build && npm start`, then open the
printed port. Tests: `npm test` (two-client WebSocket protocol test:
facilitator token, guest join, private-note masking, reveal, vote
limit, phase gate).
