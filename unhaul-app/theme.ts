/**
 * UNHAUL design tokens. Every screen reads colours, type, spacing and sizes
 * from here (directly or through ui.tsx) so the brand stays consistent.
 *
 * Contrast ratios (WCAG 2.x) are noted for text pairings; all body-text
 * pairings meet AA 4.5:1.
 */
export const colors = {
  /** Primary Deep Navy. Replaces the retired near-black brand colour. */
  navy: "#1F253D",
  /** Accent Acid Lime. Navy text on lime: 11.5:1. */
  lime: "#C5F040",
  /** Background Warm Beige. Navy text on beige: 12.8:1. */
  beige: "#F4EBDD",
  white: "#FFFFFF",
  /** Secondary text on beige (6.4:1) and white (7.5:1). */
  muted: "#4F5468",
  /** Secondary text on navy (7.2:1). */
  mutedOnDark: "#AEB3C4",
  /** Input placeholder on beige (5.4:1). */
  placeholder: "#5B5F70",
  /** Progress-bar track on light surfaces (decorative). */
  track: "#DCD2C2",
  /** Progress-bar track and dividers on navy (decorative). */
  trackOnDark: "#3A4160",
  /** Hairline dividers on light surfaces (decorative). */
  hairline: "#CFC4B2",
  /** Destructive actions and errors on beige (5.6:1). */
  danger: "#B42318",
  /** Positive confirmation on beige (5.5:1). */
  success: "#1F6B3A",
  /** Caution text on beige (5.0:1). */
  warning: "#8A5A00",
  /** Disabled controls (paired with a text label, never colour alone). */
  disabled: "#9CA0AE",
} as const;

/** Font family keys registered in app/_layout.tsx. All bundled locally. */
export const fonts = {
  display: "Anton",
  body: "Body", // Montserrat 500
  semibold: "Semi", // Montserrat 600
  bold: "Bold", // Montserrat 700
} as const;

/**
 * Type scale in logical (dp) units. Text scales with the system font size;
 * only display headings cap their growth (maxFontSizeMultiplier) so a 2x
 * setting cannot push a single word off screen.
 */
export const type = {
  display: { min: 32, max: 40 }, // campaign statements
  title: { min: 28, max: 36 }, // screen titles
  section: 22,
  card: 18,
  body: 15,
  support: 13,
  label: 12,
  button: 15,
  figure: { small: 28, large: 40 }, // headline money values
  displayScaleCap: 1.5,
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  screen: 20, // horizontal screen padding
  section: 18, // vertical gap between blocks on a screen
} as const;

export const radius = {
  sm: 6,
  md: 8,
  pill: 999,
} as const;

export const border = {
  hairline: 1,
  regular: 1.5,
  strong: 2,
} as const;

export const size = {
  /** Minimum touch target (Android guidance 48 dp). */
  touch: 48,
  button: 56,
  icon: 20,
  iconLarge: 24,
  /** Content never stretches wider than this on tablets and foldables. */
  maxContent: 640,
} as const;

/** Clamp a size between min and max using the available window width. */
export function fluid(width: number, min: number, max: number, ratio = 0.1) {
  return Math.round(Math.min(max, Math.max(min, width * ratio)));
}
