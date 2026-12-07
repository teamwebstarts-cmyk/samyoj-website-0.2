# Samyoj Launch Film

A 48-second programmatic product launch video built with [Remotion](https://remotion.dev).
Self-contained in `/video` — the marketing site in `samyoj-homepage/` is never touched.

---

## Quick start

```bash
cd video
npm install
node scripts/generate-audio.mjs   # synthesise music bed + 5 SFX
npm run dev                        # open Remotion Studio at localhost:3001
```

Or get straight to MP4s:

```bash
node scripts/render-all.mjs
# output → video/out/*.mp4
```

---

## Delivery matrix

| Composition ID | Cut | Ratio | W × H | Use |
|---|---|---|---|---|
| `samyoj-master-landscape` | 48 s | 16:9 | 1920×1080 | Website hero, YouTube, LinkedIn |
| `samyoj-master-vertical` | 48 s | 9:16 | 1080×1920 | Reels, Shorts, Stories |
| `samyoj-master-square` | 48 s | 1:1 | 1080×1080 | Feed posts |
| `samyoj-hero-landscape` | 15 s | 16:9 | 1920×1080 | Paid in-feed, skippable pre-roll |
| `samyoj-hero-vertical` | 15 s | 9:16 | 1080×1920 | Reel/Short ad |
| `samyoj-hero-square` | 15 s | 1:1 | 1080×1080 | Carousel ad |
| `samyoj-bumper-landscape` | 6 s | 16:9 | 1920×1080 | YouTube bumper |
| `samyoj-bumper-vertical` | 6 s | 9:16 | 1080×1920 | Bumper, vertical |
| `samyoj-bumper-square` | 6 s | 1:1 | 1080×1080 | Bumper, square |
| `samyoj-thumbnail-*` | still | all | — | In-feed thumbnails, OG images |

Rendering a single cut:

```bash
npm run render:master          # all three aspect ratios, Hinglish
npx remotion render samyoj-hero-landscape out/hero-en.mp4 \
  --props='{"language":"english"}'
```

---

## Project structure

```
video/
├─ public/audio/        generated music bed + SFX (git-ignored)
├─ scripts/
│  ├─ generate-audio.mjs  zero-dependency WAV synthesiser
│  └─ render-all.mjs      batch render helper
├─ src/
│  ├─ brand/              tokens.ts • motion.ts • fonts.ts
│  ├─ components/         logo, type, caption, backdrop, HUD
│  ├─ components/ui/      product chrome • inbox • conversation
│  │                       lead card • workflow • pricing
│  ├─ scenes/             Hook • Reveal • Inbox • AI • Workflow
│  │                       Outcome • Offer • CTA
│  ├─ audio/cues.ts       SFX timing, cued to scene events
│  ├─ copy/content.ts     Hinglish + English VO and caption text
│  ├─ layout.ts           aspect-aware spacing and stacking rules
│  ├─ types.ts            cut / language / aspect schemas + timing
│  ├─ LaunchFilm.tsx      scene sequencer
│  ├─ Soundtrack.tsx      music • VO • SFX tracks
│  └─ Root.tsx            9 compositions + 3 stills
└─ out/                   rendered MP4s (git-ignored)
```

---

## 48-second scene structure

| Time | Scene | Copy source |
|---|---|---|
| 0 – 5 s | Hook | hero problem statement |
| 5 – 9 s | Reveal | brand introduction |
| 9 – 16 s | Inbox | shared inbox product screen |
| 16 – 23 s | AI | business-trained assistant |
| 23 – 30 s | Workflow | three-step handoff |
| 30 – 36 s | Outcome | 3 channels, 1 view |
| 36 – 42 s | Offer | verified pricing from samyoj.com/pricing |
| 42 – 48 s | CTA | domain + 14-day trial |

---

## Customising copy

All on-screen text is in `src/copy/content.ts`. Each scene has:

- `eyebrow` — small label above the headline
- `title` + `accent` — headline (accent is rendered in the brand gradient)
- `body` — supporting paragraph (not all scenes)
- `caption` — burned-in bar at the bottom (always visible, muted-safe)
- `voiceover` — spoken version for when you drop in a WAV

---

## Adding a human voice-over

1. Record or generate the full Hinglish/English script from `copy/content.ts`.
2. Export as `voiceover-hinglish.wav` or `voiceover-english.wav`.
3. Drop it into `video/public/audio/`.
4. Render with `--props='{"enableVoiceover":true}'`.

The `<Audio>` component will sync it to frame 0 of the composition.
If the WAV is longer or shorter than the film, adjust `durationInSeconds` in
`src/types.ts` or trim the WAV.

---

## Rendering in CI

The GitHub Actions workflow at `.github/workflows/render-launch-video.yml` triggers
automatically when any file inside `video/` changes on this branch.

Manual trigger (Actions tab → Render launch video → Run workflow):
- Choose a cut (`all`, `master`, `hero`, `bumper`).
- Choose a language (`hinglish`, `english`).

Artifacts download from the Artifacts section of each run. Files are kept
for 14 days.

---

## Content rules

All claims shown on screen are sourced from samyoj.com pages read on 07 Dec 2026:

| Claim | Source |
|---|---|
| WhatsApp + Instagram + Facebook | samyoj.com/features |
| 14-day free trial | samyoj.com/pricing |
| \u20b9799/month WhatsApp plan | samyoj.com/pricing |
| \u20b91,499/month Multi-channel plan | samyoj.com/pricing |
| Official Meta Cloud API, zero markup | samyoj.com/pricing |
| Cancel anytime | samyoj.com/pricing |

Do not add conversion percentages, comparative superlatives or customer result
percentages without updating these references.

---

## Licensing note

Check [remotion.dev/license](https://remotion.dev/license) before distributing
the rendered MP4. The free tier covers individuals and companies with 3 or fewer
people. Larger teams need a Company License (“Creators” tier, $25/seat/month).

The synthesised audio (`scripts/generate-audio.mjs`) is generated by this
codebase and carries no third-party licence restrictions.
