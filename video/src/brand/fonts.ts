/**
 * Font loading.
 *
 * Fonts must finish loading before Remotion captures a frame, otherwise
 * the first frames render in a fallback face and the whole film shows a
 * typography pop. @remotion/google-fonts handles the delayRender /
 * continueRender pair internally, so importing and calling loadFont()
 * at module scope is enough.
 *
 * Plus Jakarta Sans is the display face: geometric, slightly rounded,
 * reads as modern Indian SaaS rather than generic Silicon Valley.
 * Inter is the UI face used inside product frames.
 */
import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const jakarta = loadJakarta("normal", {
  weights: ["500", "600", "700", "800"],
  subsets: ["latin"],
});

const inter = loadInter("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

export const fontFamily = {
  display: jakarta.fontFamily,
  body: inter.fontFamily,
} as const;

export const waitForFonts = async (): Promise<void> => {
  await Promise.all([jakarta.waitUntilDone(), inter.waitUntilDone()]);
};
