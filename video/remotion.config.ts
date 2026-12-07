/**
 * Remotion configuration for the Samyoj launch film.
 *
 * Kept deliberately conservative. Most render settings are passed through
 * the CLI/CI command so this file does not become a compatibility risk when
 * Remotion's Config API changes.
 */
import { Config } from "@remotion/cli/config";

// H.264 in an MP4 container plays everywhere: YouTube, Meta, LinkedIn,
// WhatsApp and an <video> tag on samyoj.com itself.
Config.setCodec("h264");

// CRF 18 is visually clean for flat UI motion graphics with large areas
// of solid colour. Lower values mostly add file size here.
Config.setCrf(18);

// Overwrite out/*.mp4 on every render so CI artifacts stay deterministic.
Config.setOverwriteOutput(true);

// Fonts and <Img> assets must finish loading before a frame is captured.
Config.setDelayRenderTimeoutInMilliseconds(60000);
