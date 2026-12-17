// Shared UNHAUL interface palette.
export const colors = {
  blue: "#036D9A", maize: "#FDEA6F", text: "#163443", beige: "#F4EBDD", white: "#FFFFFF",
  muted: "#506370", mutedOnDark: "#FFFFFF", placeholder: "#596974",
  track: "#DFE8EC", trackOnDark: "#014965", hairline: "#D7E1E6",
  danger: "#CF0000", success: "#186247", warning: "#934000", disabled: "#A2ADB2",
  overlay: "rgba(10,40,54,0.56)",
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
  display: { min: 30, max: 36 }, // campaign statements
  title: { min: 26, max: 28 }, // screen titles
  section: 19,
  card: 16,
  body: 15,
  support: 13,
  label: 12,
  button: 15,
  figure: { small: 28, large: 34 }, // headline money values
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
  section: 20, // vertical gap between blocks on a screen
} as const;

export const radius = {
  sm: 10,
  md: 15,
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
  button: 52,
  icon: 20,
  iconLarge: 24,
  /** Content never stretches wider than this on tablets and foldables. */
  maxContent: 640,
} as const;

/** Clamp a size between min and max using the available window width. */
export function fluid(width: number, min: number, max: number, ratio = 0.1) {
  return Math.round(Math.min(max, Math.max(min, width * ratio)));
}
