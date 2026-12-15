# Samyoj Launch Film

A 48-second programmatic product launch film built with [Remotion](https://remotion.dev), plus a 15-second hero cut and a 6-second bumper, each in 16:9, 9:16 and 1:1.

Everything lives in `/video`. The marketing site is never touched.

---

## Quick start

```bash
cd video
npm install
npm run audio:generate   # synthesise music bed + 5 SFX into public/audio/
npm run verify           # typecheck + audio preflight
npm run dev              # Remotion Studio
```

In Studio, pick a composition from the sidebar (for example `samyoj-master / samyoj-master-landscape`). Audio toggles default to **off** so Studio opens on a fresh clone; switch `enableMusic` and `enableSoundEffects` on in the props panel once the WAVs exist.

Render everything:

```bash
npm run render:all                                   # 9 MP4s + 3 thumbnails, Hinglish
node scripts/render-all.mjs --language=english
node scripts/render-all.mjs --cut=hero
node scripts/render-all.mjs --voiceover              # only after recording VO
```

Output goes to `video/out/` (git-ignored).

---

## Delivery matrix

| Composition ID | Length | Ratio | Size | Use |
|---|---|---|---|---|
| `samyoj-master-landscape` | 48 s | 16:9 | 1920×1080 | Website hero, YouTube, LinkedIn |
| `samyoj-master-vertical` | 48 s | 9:16 | 1080×1920 | Reels, Shorts, Stories |
| `samyoj-master-square` | 48 s | 1:1 | 1080×1080 | Feed posts |
| `samyoj-hero-landscape` | 15 s | 16:9 | 1920×1080 | Paid in-feed, skippable pre-roll |
| `samyoj-hero-vertical` | 15 s | 9:16 | 1080×1920 | Reel / Short ad |
| `samyoj-hero-square` | 15 s | 1:1 | 1080×1080 | Feed ad |
| `samyoj-bumper-landscape` | 6 s | 16:9 | 1920×1080 | YouTube bumper |
| `samyoj-bumper-vertical` | 6 s | 9:16 | 1080×1920 | Vertical bumper |
| `samyoj-bumper-square` | 6 s | 1:1 | 1080×1080 | Square bumper |
| `samyoj-thumbnail-*.png` | still | all | — | Frame 165 of the master (logo reveal) |

Language is a prop, not a separate composition:

```bash
npx remotion render samyoj-hero-vertical out/hero-vertical-en.mp4 \
  --props='{"cut":"hero","aspect":"vertical","language":"english","enableMusic":true,"enableSoundEffects":true,"enableVoiceover":false,"showSafeArea":false}'
```

Always pass the full prop set. `calculateMetadata` in `Root.tsx` derives duration and canvas size from `cut` and `aspect`, so a mismatched prop changes the output.

---

## Scene structure

| Master | Hero | Bumper | Scene | What it shows |
|---|---|---|---|---|
| 0–5 s | 0–3 s | — | Hook | Messages arriving across WhatsApp, Instagram, Facebook |
| 5–9 s | 3–5 s | 0–3 s | Reveal | Samyoj mark + wordmark |
| 9–16 s | 5–9 s | — | Inbox | Shared inbox product UI |
| 16–23 s | — | — | AI | Business-trained assistant, human in control |
| 23–30 s | — | — | Workflow | Context → owner → follow-up |
| 30–36 s | 9–12 s | — | Outcome | Less inbox chaos, more sales clarity |
| 36–42 s | — | — | Offer | Verified pricing |
| 42–48 s | 12–15 s | 3–6 s | CTA | samyoj.com + trial button |

Scenes cross-dissolve: the incoming scene starts ~0.22 s early on top, and the outgoing scene holds ~0.45 s underneath, so there is never a dip to black. Captions are timed to the nominal scene slot, so only one caption is ever on screen.

---

## Project structure

```text
video/
├─ VOICEOVER.md            every narration line, per cut, with max durations
├─ public/audio/           generated music + SFX (git-ignored)
│  └─ vo/<language>/       narration WAVs (git-ignored)
├─ scripts/
│  ├─ generate-audio.mjs   zero-dependency WAV synthesiser
│  ├─ check-assets.mjs     WAV header + duration preflight
│  └─ render-all.mjs       batch renderer
└─ src/
   ├─ brand/               tokens.ts · motion.ts · fonts.ts
   ├─ components/          logo, kinetic title, caption, backdrop, HUD, grain
   ├─ components/ui/       product window, inbox, conversation, lead card,
   │                       workflow, pricing, channel icons, pills, avatars
   ├─ scenes/              Hook · Reveal · Inbox · AI · Workflow · Outcome · Offer · CTA
   ├─ audio/cues.ts        SFX cues, VO offsets, music start per cut, file paths
   ├─ copy/content.ts      Hinglish + English on-screen copy and captions
   ├─ layout.ts            aspect-aware gutters, safe areas, caption offsets
   ├─ types.ts             schema, cut timing
   ├─ LaunchFilm.tsx       scene sequencer + dissolves
   ├─ Soundtrack.tsx       music, narration, SFX
   └─ Root.tsx             9 compositions
```

---

## Audio

**Music and SFX** are synthesised by `scripts/generate-audio.mjs`: a 50 s, 100 BPM bed (Am–F–C–G) and five hits (message, reveal, click, whoosh, success). No third-party licence applies. Each cut starts the bed at a different point (`MUSIC_START_SECONDS` in `audio/cues.ts`) so the groove lands on the reveal.

**SFX** are cued relative to each scene's start. A cue that falls after a shortened scene ends is dropped automatically.

**Voice-over** is one WAV per scene, and each cut has its own takes:

```text
public/audio/vo/hinglish/<scene>.wav          master
public/audio/vo/hinglish/hero/<scene>.wav     hero
public/audio/vo/hinglish/bumper/<scene>.wav   bumper
```

Scripts, timing limits and pronunciation notes are in [`VOICEOVER.md`](./VOICEOVER.md). When narration is on, music ducks from 0.26 to 0.15 and every clip fades out over its last 0.25 s.

```bash
npm run check:voiceover
node scripts/render-all.mjs --voiceover
```

---

## Fonts

`src/brand/fonts.ts` loads Plus Jakarta Sans and Inter using only core Remotion `delayRender` / `continueRender`. If Google Fonts is unreachable, it waits up to 20 seconds and continues with the system fallback rather than failing a batch. For a fully offline or pixel-locked final render, place licensed `.woff2` files in `public/fonts/` and point the loader there.

---

## Editing copy

On-screen text and captions live in `src/copy/content.ts`. Each scene has `eyebrow`, `title`, `accent` (rendered in the brand gradient), `body`, `caption` and `voiceover`. If you change a `voiceover` line, update `VOICEOVER.md` and re-record.

---

## Rendering in CI

`.github/workflows/render-launch-video.yml` runs on every push to `feat/launch-video-remotion` that touches `video/`, and manually from **Actions → Render launch video → Run workflow** with a cut and language choice.

Each job: install → typecheck → generate audio → preflight → render → upload. Nine jobs run in parallel; artifacts are kept 14 days. CI renders music + SFX only, never narration.

After the first successful local `npm install`, commit `video/package-lock.json` and enable the npm cache in the workflow (instructions are in a comment there).

---

## Content rules

Every claim on screen comes from samyoj.com pages read on 07 Dec 2026:

| Claim | Source |
|---|---|
| WhatsApp + Instagram + Facebook | samyoj.com, /features |
| AI trained on products, pricing, services, FAQs | /features |
| 14-day free trial | /pricing |
| WhatsApp plan ₹799/month | /pricing |
| Multi-channel plan ₹1,499/month | /pricing |
| Meta message charges at actuals, no Samyoj markup | /pricing |
| Cancel anytime | /pricing |

Deliberately excluded: conversion percentages, open-rate claims, "zero missed leads", customer results, security certifications and superlatives. Re-check `/pricing` before every publish; prices on screen must match the live page.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| Studio error about a missing WAV | Run `npm run audio:generate`, or switch audio toggles off |
| Text renders in a system font | The font request timed out; render online, or self-host licensed WOFF2 files |
| Version mismatch warning | `npx remotion upgrade`; keep `remotion` and `@remotion/cli` on the same version |
| TypeScript error on `textWrap` | Upgrade `@types/react`, or cast that style object to `React.CSSProperties` |
| Black or blank frames at the end | Props `cut` and composition ID disagree; pass the full prop set |
| VO cut off mid-word | `npm run check:voiceover` shows which take is TOO LONG; re-record shorter |
| Linux render fails | glibc 2.35+ required; Alpine/nixOS unsupported |

---

## Licensing

Check [remotion.dev/license](https://remotion.dev/license) before publishing. The free licence covers individuals and companies with up to 3 people; larger teams need a Company License (Creators tier, $25/seat/month at the time of writing).

The synthesised audio is generated by this codebase. Narration you add must have commercial-advertising rights from the voice artist or TTS provider.
