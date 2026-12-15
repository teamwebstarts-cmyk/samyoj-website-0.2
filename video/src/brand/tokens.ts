/**
 * Samyoj brand tokens for video.
 *
 * SOURCE OF TRUTH: samyoj-homepage/samyoj-theme.css
 * Every hex value below is copied verbatim from the `:root` block of the
 * live site's design system. Do not invent new colours here. If the site
 * changes, update this file so the film and the site never drift apart.
 */

/* ------------------------------------------------------------------ *
 * 1. Brand colours
 * ------------------------------------------------------------------ */

export const brand = {
  /** Primary CTAs, navigation, dominant action. */
  indigo: "#4B2EEB",
  /** Highlights, active links, secondary accent. */
  purple: "#7A3BFF",
  /** Accents, important elements, visual pops. */
  pink: "#FF3D8E",
  /** Growth, energy, success stats. */
  orange: "#FF8A3D",

  indigoHover: "#3B22C7",
  purpleHover: "#682EEB",
} as const;

/* ------------------------------------------------------------------ *
 * 2. Channel colours
 *
 * Used only to identify a channel inside authentic product UI. Never
 * used as a dominant background, because WhatsApp green or Instagram
 * pink dominating a frame can imply an official association.
 * ------------------------------------------------------------------ */

export const channel = {
  whatsapp: "#25D366",
  instagramPink: "#E4405F",
  instagramOrange: "#FCAF45",
  facebook: "#1877F2",
  metaAds: "#00A4FF",
} as const;

/* ------------------------------------------------------------------ *
 * 3. Support colours (status system)
 * ------------------------------------------------------------------ */

export const support = {
  success: "#10B981",
  warning: "#F59E0B",
  error: "#EF4444",
  info: "#3B82F6",
} as const;

/* ------------------------------------------------------------------ *
 * 4. Neutrals and surfaces
 * ------------------------------------------------------------------ */

export const neutral = {
  /** Main page background, cool soft tint. */
  bg: "#F8FAFF",
  /** Cards, panels, modals. */
  surface: "#FFFFFF",
  /** Secondary sections, table strips. */
  surfaceMuted: "#F1F5F9",
  /** Clean slate borders and dividers. */
  border: "#E2E8F0",
  /** Secondary / body helper text. */
  textMuted: "#64748B",
  /** Deep slate headings and titles. */
  textPrimary: "#0F172A",
} as const;

/**
 * Dark variants.
 *
 * The marketing site is a light product. A launch film needs darker
 * frames for the hook and the end card so the gradient logotype has
 * contrast. These are derived from the site's #0F172A slate, not
 * invented from a different palette.
 */
export const dark = {
  /** Deepest frame colour, used behind the hook and the end card. */
  canvas: "#080B1A",
  /** One step up, used for panels sitting on the dark canvas. */
  surface: "#101730",
  /** Two steps up, used for nested rows and chips. */
  surfaceRaised: "#18203C",
  /** Hairline on dark surfaces. */
  border: "rgba(255, 255, 255, 0.10)",
  /** Primary text on dark. */
  text: "#F8FAFF",
  /** Secondary text on dark. */
  textMuted: "#94A3C4",
} as const;

/* ------------------------------------------------------------------ *
 * 5. Signature gradients
 * ------------------------------------------------------------------ */

export const gradient = {
  /** Primary brand gradient. */
  primary: "linear-gradient(135deg, #6366F1 0%, #A855F7 100%)",
  /** Highlight gradient. */
  highlight: "linear-gradient(135deg, #EC4899 0%, #F59E0B 100%)",
  /** Growth gradient. */
  growth: "linear-gradient(135deg, #10B981 0%, #3B82F6 100%)",
  /** Button gradient used on every primary CTA across the site. */
  button: "linear-gradient(135deg, #4B2EEB 0%, #7A3BFF 100%)",
  /**
   * Headline accent gradient. The site applies this to highlighted words
   * inside headings via background-clip: text.
   */
  headline: "linear-gradient(135deg, #4B2EEB 0%, #7A3BFF 50%, #EC4899 100%)",
  /** Headline accent on dark frames. Brighter so it survives the canvas. */
  headlineOnDark: "linear-gradient(120deg, #FFFFFF 0%, #C9BCFF 48%, #FF8FBE 100%)",
} as const;

/* ------------------------------------------------------------------ *
 * 6. Typography
 *
 * The scale is expressed for a 1920x1080 canvas. Scenes multiply these
 * by the responsive factor from layout.ts so 1080x1920 and 1080x1080
 * stay legible without a second type scale.
 * ------------------------------------------------------------------ */

export const font = {
  /** Loaded in src/brand/fonts.ts. */
  display: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
  body: "'Inter', system-ui, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, monospace",
} as const;

export const type = {
  /** Hook and end card. */
  displayXl: 128,
  /** Scene headlines. */
  displayLg: 86,
  /** Secondary headlines. */
  displayMd: 64,
  /** Step titles. */
  titleLg: 44,
  /** Card titles, UI headings. */
  titleMd: 32,
  /** Lead paragraphs. */
  bodyLg: 30,
  /** Standard body. */
  bodyMd: 24,
  /** Product UI body, metadata. */
  bodySm: 19,
  /** Eyebrow labels, captions, pills. */
  label: 17,
  /** Smallest legible size at 1080p. */
  micro: 14,
} as const;

export const weight = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  extrabold: 800,
} as const;

export const tracking = {
  /** Large display type needs negative tracking to feel premium. */
  displayXl: "-0.055em",
  displayLg: "-0.04em",
  display: "-0.03em",
  normal: "0em",
  /** Eyebrow labels. */
  wide: "0.14em",
} as const;

/* ------------------------------------------------------------------ *
 * 7. Spacing, radius and elevation
 * ------------------------------------------------------------------ */

/** 8pt grid, expressed for the 1920x1080 master. */
export const space = {
  xs: 8,
  sm: 16,
  md: 24,
  lg: 40,
  xl: 64,
  xxl: 96,
  /** Horizontal safe margin on the landscape master. */
  gutter: 150,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  pill: 999,
} as const;

export const shadow = {
  card: "0 24px 64px rgba(8, 11, 26, 0.28)",
  panel: "0 40px 100px rgba(8, 11, 26, 0.42)",
  button: "0 8px 28px rgba(75, 46, 235, 0.42)",
  glow: "0 0 80px rgba(122, 59, 255, 0.35)",
} as const;

/* ------------------------------------------------------------------ *
 * 8. Product facts
 *
 * VERIFIED against samyoj.com on 07 Dec 2026. Anything not listed here
 * must not appear on screen as a claim.
 * ------------------------------------------------------------------ */

export const facts = {
  domain: "samyoj.com",
  brandName: "Samyoj",
  /** Source: samyoj.com page title. */
  category: "WhatsApp CRM & AI Automation Platform",
  /** Source: samyoj.com/pricing page title. */
  priceFrom: "\u20B9799",
  priceFromPeriod: "/month",
  channels: ["WhatsApp", "Instagram", "Facebook"] as const,
} as const;

export const tokens = {
  brand,
  channel,
  support,
  neutral,
  dark,
  gradient,
  font,
  type,
  weight,
  tracking,
  space,
  radius,
  shadow,
  facts,
} as const;

export type Tokens = typeof tokens;
