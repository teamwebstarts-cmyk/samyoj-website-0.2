/**
 * Font loading.
 *
 * Fonts must finish loading before Remotion captures a frame. Otherwise
 * the first frames render in a fallback face and the film opens with a
 * visible typography pop.
 *
 * Why this is hand-rolled instead of using @remotion/google-fonts
 * --------------------------------------------------------------
 * That package exposes one sub-module per family and must stay pinned to
 * exactly the same version as `remotion`. A mismatch, or a renamed
 * sub-module path, breaks the build at import time, before anything can
 * fall back. This file uses only `delayRender` / `continueRender` from
 * the core package, which are stable, and degrades to a system face
 * instead of failing the render.
 *
 * Plus Jakarta Sans is the display face: geometric, slightly rounded,
 * reads as modern Indian SaaS rather than generic Silicon Valley.
 * Inter is the UI face used inside product frames.
 */
import { continueRender, delayRender } from "remotion";

const STYLESHEET =
  "https://fonts.googleapis.com/css2" +
  "?family=Plus+Jakarta+Sans:wght@500;600;700;800" +
  "&family=Inter:wght@400;500;600;700" +
  "&display=swap";

/**
 * One representative face per weight that actually appears on screen.
 * document.fonts.load() resolves only once the matching file is parsed,
 * so listing every weight prevents a late swap mid-film.
 */
const FACES = [
  '500 1rem "Plus Jakarta Sans"',
  '600 1rem "Plus Jakarta Sans"',
  '700 1rem "Plus Jakarta Sans"',
  '800 1rem "Plus Jakarta Sans"',
  '400 1rem "Inter"',
  '500 1rem "Inter"',
  '600 1rem "Inter"',
  '700 1rem "Inter"',
] as const;

export const fontFamily = {
  display: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
  body: "'Inter', system-ui, sans-serif",
} as const;

let loadPromise: Promise<void> | null = null;

const injectStylesheet = (): void => {
  const existing = document.querySelector<HTMLLinkElement>(
    'link[data-samyoj-fonts="true"]'
  );
  if (existing) return;

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = STYLESHEET;
  link.dataset.samyojFonts = "true";
  document.head.appendChild(link);
};

/**
 * Blocks rendering until both families are ready.
 *
 * Safety net: if Google Fonts is unreachable (offline CI, blocked
 * network), the render continues with the system fallback after 20
 * seconds rather than hanging until Remotion's own timeout kills it.
 * A slightly off-brand frame beats a failed batch.
 */
export const waitForFonts = (): Promise<void> => {
  if (loadPromise) return loadPromise;

  loadPromise = new Promise<void>((resolve) => {
    if (typeof document === "undefined") {
      resolve();
      return;
    }

    const handle = delayRender("Loading Plus Jakarta Sans and Inter");
    let settled = false;
    let timeout = 0;

    // The timeout and document.fonts promise race. Guarding this function
    // matters because calling continueRender(handle) twice throws in some
    // Remotion versions after the first call has already released it.
    const finish = (): void => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      continueRender(handle);
      resolve();
    };

    timeout = window.setTimeout(() => {
      // eslint-disable-next-line no-console
      console.warn(
        "[samyoj] Web fonts did not load in 20s. Rendering with the system fallback."
      );
      finish();
    }, 20_000);

    try {
      injectStylesheet();

      if (!("fonts" in document)) {
        finish();
        return;
      }

      Promise.all(FACES.map((face) => document.fonts.load(face)))
        .then(() => document.fonts.ready)
        .then(() => finish())
        .catch(() => finish());
    } catch {
      // Network and CSS parsing errors are non-fatal: fallback typography
      // is already part of every font-family stack.
      finish();
    }
  });

  return loadPromise;
};

// Start loading as soon as the module is imported by LaunchFilm.
void waitForFonts();
