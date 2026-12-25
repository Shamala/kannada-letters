# Aane Kannada Letters

An installable app (PWA) that teaches young English speakers the Kannada letters with pictures, sound, tracing and games.

**Live app:** https://shamala.github.io/kannada-letters/

## Host it on GitHub Pages
1. Create a public repository and upload everything in this folder, including `icons`.
2. Open Settings, Pages, choose "Deploy from a branch", then `main` and `/ (root)`.
3. Open the link on a phone. Android: "Install app". iPhone: Share, "Add to Home Screen".

There is no build step. To try it locally, run `python3 -m http.server` in this folder and open http://localhost:8000.

## Sound
The app plays your own recording if there is one, then the device's Kannada voice, then a Hindi voice as a close stand-in. The Grown-ups page shows which voice is in use, explains how to add a Kannada one, and records family voices, which stay on the device.

## Change it
- `letters.js`: every letter, word, picture and sound hint
- `strokes.js`: stroke order, direction and outline for each letter
- `app.js`: pages, tracing, games, sound
- `style.css`: the look
- `sw.js`: offline support. Raise `VERSION` after any change so installed apps update.

## Stroke order
Tracing follows each letter from a numbered dot along arrows, and only accepts the right order and direction. Most paths are adapted from the MIT-licensed [script-ductus](https://github.com/adhithyan15/coding-adventures) project; ಔ, ಙ, ಛ and ಚ were worked out for this app. Kannada has no single official stroke order, so teachers may differ on a few letters. See `LICENSES.md`.
