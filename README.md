# Pocket Catch Duel
Neon arcade browser game with solo play, AI practice modes, and an online room lobby.

## Deploy the game
This repository contains `index.html` and can be published as a static site (GitHub Pages, Netlify, or similar).

## Deploy the multiplayer room server
The Socket.IO server is a separate Node.js service:
1. Deploy this repository to a Node.js host that supports WebSockets.
2. Set the start command to `npm start`.
3. Use the public HTTPS URL from the hosting provider in the game's Online Multiplayer screen.
4. Optionally set `ALLOWED_ORIGIN` to the exact hosted game origin.

## Current multiplayer scope
Room creation/joining, 6-character room codes, up to 8 players, ready states, host handoff, and host-only match start are synchronized online. The arcade match itself is not yet synchronized: live player movement, orb catches, authoritative scores, reconnection, and global leaderboards are future work. Rooms are in memory and reset if the server restarts.

## Local testing
`npm install` then `npm start`. Health endpoint: `http://localhost:3000/`.
