<div align="center">

<a href="https://balaboard.onrender.com"><img src="assets/header.svg" width="100%" alt="Cadence" /></a>

[![Live](https://img.shields.io/badge/Live-balaboard.onrender.com-7c3aed?style=for-the-badge)](https://balaboard.onrender.com)
[![Realtime](https://img.shields.io/badge/Real--time-WebSocket_sync-0f172a?style=for-the-badge)](#how-it-works)
[![Cost](https://img.shields.io/badge/Runs_on-₹0_free_tiers-0f172a?style=for-the-badge)](#honest-status)

</div>

Retrospective whiteboard for Agile teams. Join with your name and role, reflect privately, reveal together, vote, and turn notes into owned actions.

## ✨ What it does

- **Real multi-user rooms** — shareable `?room=` links, live presence, reconnect handling
- **Reflect → Reveal → Vote → Actions** — a proper retro flow, not just a sticky-note canvas
- **Private reflection, enforced by the server** — during Reflect, other people's note text, author and votes are withheld server-side, not just hidden in the UI
- **12 templates** — Quick Retro, Sailboat, Starfish, Mad Sad Glad, 4Ls, Rose Thorn Bud, Start Stop Continue, DAKI, Plus Delta, KALM, Hot Air Balloon, Mountain Climb
- **Facilitator & participant roles** — phase changes are facilitator-only, enforced server-side
- **5-dot voting budget**, timer, note grouping
- **Honest exports** — Markdown, CSV, PNG, JSON of exactly what's on the board
- **Mobile layout** — join from your phone in the room

## 🧭 How it works

Create a room, share the link, everyone joins with a name and role. Notes stay private until the facilitator reveals them — that's when the real conversation starts. Vote with your 5 dots, then convert the top items into action items with owners.

## 🧭 Honest status

- Rooms are **ephemeral by design** and live in server memory on a free tier — a restart clears them. Export before you leave. Don't put secrets in a retro.
- Room codes are short for easy sharing; treat the link like a meeting invite, not a password.
- No AI key, no fake integrations, no cost.

## 🛠️ Stack

React · Vite · Tailwind CSS · Node.js · WebSockets (`ws`) · Render (free tier)

## ▶️ Run locally

```bash
npm install
npm start   # app + sync server
```

---

<div align="center">

Built by **[Balaji Palani](https://github.com/layyzee)** — Senior Scrum Master who still reads the code.<br/>
[🖥️ Balaji OS portfolio](https://layyzee.github.io/) · [💼 LinkedIn](https://www.linkedin.com/in/balajipalani92)

</div>
