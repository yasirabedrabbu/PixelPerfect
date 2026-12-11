# CoDesign Forge - "Pixel perfection" video (Remotion, 1080x1920, 30fps)

## Files you must add (public/)
| File | What |
|---|---|
| `public/duck.png` | the duck poster (already included, replace with a clean duck image if you have one) |
| `public/voice/voiceover.mp3` | ElevenLabs voiceover (Brian), all parts joined in order |
| `public/voice/voiceover.srt` | subtitles of that same voiceover |

Without the mp3 and srt the video still renders with default timings (about 3 min, silent).
With them, every scene and animation syncs to the real voice automatically
(see `src/timeline.ts`: each cue is a phrase found inside the SRT).

## Run locally
```
npm install
npm run sfx        # makes public/sfx/*.wav (sound effects, no music)
npm run dev        # Remotion Studio preview
npm run render     # out/pixel-perfect.mp4
```

## Render on GitHub Actions
1. Push this folder to a GitHub repo (branch `main`).
2. Actions tab, "Render video", "Run workflow" (or just push).
3. When finished, download the `pixel-perfect-video` artifact (the MP4).

## Tweaking
- Change what phrase triggers what: `src/timeline.ts`
- Colors: `src/theme.ts`; captions: `src/Captions.tsx`
- One file per scene: `src/scenes/S1.tsx` ... `S8.tsx`
