# Cadence

Retrospectives that improve — by Balaji Palani.

Live: https://balaboard.onrender.com

Improvement OS for Agile teams: previous-actions check-in with carry-forward,
recurring themes, health pulse, retro history and Past Stars, plus a guided
live retro — Previous actions → Reflect (private) → Reveal & group → Vote
(5-vote limit) → Discuss (timer, safety check, root cause: 5 Whys +
fishbone-lite for the top-voted theme) → Actions (owner + due) → Star of
the Sprint (nominate, one vote each, winner kept in history).

12 curated templates (Went well/To improve/Ideas, 4 Ls, Mad/Sad/Glad,
Timeline, Start/Stop/Continue, Starfish, KALM, DAKI, Plus/Delta, Sailboat,
Rose/Thorn/Bud, Futurespective). Switching templates remaps notes by column
meaning — nothing is lost. Markdown summary export. Porcelain light /
true-black dark, Deep Green accent, amber reserved for Star of the Sprint.

## Live rooms & privacy

Real WebSocket rooms (`CAD-XXXX`, shareable `?room=` invite links) with
presence and facilitator/participant roles. Phase changes are
facilitator-only, enforced server-side. During Reflect the server withholds
other people's unrevealed notes per-recipient (body, author and votes never
leave the server until reveal), and masked notes cannot overwrite real ones.

Honest limits: rooms are in-memory on Render free tier (₹0) and expire
2 hours after everyone leaves; room codes are guessable-ish and there is no
rate limiting or account system — treat a room link like a meeting link.
Your board/history also persist in your browser (`localStorage`); the seeded
Northwind team/history is labelled example data and can be reset in
Settings. Apex/Jira/Slack integrations are labelled mock — nothing is sent.

Run locally: `npm install && npm run build && npm start`, then open the
printed port. `npm run build` copies the single-file app to `dist/`.
