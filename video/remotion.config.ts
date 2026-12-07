/**
 * Remotion configuration for the Samyoj launch film.
 *
 * Only affects CLI behaviour (`npm run dev`, `npm run render:*`).
 * Programmatic renders through @remotion/renderer pass their own options.
 *
 * Docs: https://www.remotion.dev/docs/config
 */
import { Config } from "@remotion/cli/config";

/* ------------------------------------------------------------------ *
 * Output quality
 * ------------------------------------------------------------------ */

// H.264 in an MP4 container plays everywhere: YouTube, Meta, LinkedIn,
// WhatsApp and an <video> tag on samyoj.com itself.
Config.setVideoImageFormat("jpeg");
Config.setCodec("h264");

// CRF 18 is visually lossless for flat UI motion graphics with large areas
// of solid colour. Lower values mostly add file size here.
Config.setCrf(18);

// Flat vector-like frames compress well, but gradient backdrops can band.
// JPEG quality 95 keeps the indigo -> purple hero gradient clean.
Config.setJpegQuality(95);

// Required so the exported MP4 streams correctly when embedded on the site.
Config.setEnableMultiprocessOnLinux(true);

/* ------------------------------------------------------------------ *
 * Rendering behaviour
 * ------------------------------------------------------------------ */

// Overwrite out/*.mp4 on every render so CI artifacts stay deterministic.
Config.setOverwriteOutput(true);

// Fonts and <Img> assets must finish loading before a frame is captured.
// 60s is generous for CI runners with a cold font cache.
Config.setDelayRenderTimeoutInMilliseconds(60000);

// Surface browser console errors in CI logs instead of silently rendering
// a broken frame.
Config.setChromiumOpenGlRenderer("angle");
Config.setLevel("info");

/* ------------------------------------------------------------------ *
 * Studio behaviour
 * ------------------------------------------------------------------ */

// Keyframe edits made in Studio are written back into the source files.
Config.setStudioPort(3001);
