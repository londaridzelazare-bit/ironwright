# Ironwright

Build a war machine against the clock, then drive it in the arena. Two or three contenders, on one screen or online with a room code.

Play: https://londaridzelazare-bit.github.io/ironwright/

- `src/` holds the game in parts; `node build.js` assembles `index.html`.
- No install step and no assets: three.js and PeerJS load from a CDN, everything else (models, textures, sound, music) is generated in code.
