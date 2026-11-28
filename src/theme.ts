import { defineTheme } from "@hyper-elements/react";

export const COLORS = {
  paper: "#F4F2EA",
  surface: "#FFFFFF",
  surfaceMuted: "#EAE6DA",
  ink: "#0D1117",
  inkSecondary: "#333B48",
  muted: "#5A6270",
  border: "#0D1117",
  borderSoft: "#C8C3B4",
  orange: "#FF4400",
  orangeSoft: "#FFF0EB",
  // Safety orange darkened for text and links: 4.9:1 on paper, 5.6:1 on white (WCAG AA body text).
  orangeText: "#C23400",
  cobalt: "#0047AB",
  cobaltSoft: "#EBF2FC",
  emerald: "#047857",
  emeraldSoft: "#ECFDF5",
  white: "#FFFFFF",
} as const;

export const FONTS = {
  heading: "Archivo, Inter, Arial, sans-serif",
  body: "Inter, Arial, sans-serif",
  mono: "JetBrains Mono, Courier, monospace",
} as const;

export const aeropassTheme = defineTheme({
  colors: {
    background: COLORS.paper,
    foreground: COLORS.ink,
    primary: COLORS.orange,
    // Ink on safety orange (5.4:1), as on airside signage; white on #FF4400 is only 3.45:1.
    primaryForeground: COLORS.ink,
    muted: COLORS.muted,
    border: COLORS.border,
    surface: COLORS.surface,
    cobalt: COLORS.cobalt,
    emerald: COLORS.emerald,
  },
  fonts: {
    heading: FONTS.heading,
    body: FONTS.body,
    mono: FONTS.mono,
  },
  fontSizes: {
    body: 14,
    sm: 12,
    xs: 11,
    lg: 18,
    xl: 24,
    display: 44,
  },
  lineHeights: {
    body: 1.5,
  },
  elements: {
    Heading: {
      fontFamily: "{fonts.heading}",
      color: "{colors.foreground}",
      fontWeight: 900,
      lineHeight: 1.1,
      by: {
        level: {
          1: { fontSize: 36 },
          2: { fontSize: 22 },
          3: { fontSize: 16 },
          4: { fontSize: 13 },
        },
      },
    },
    Button: {
      fontFamily: "{fonts.mono}",
      fontSize: 12,
      fontWeight: 700,
      letterSpacing: 1,
      textTransform: "uppercase",
      padding: [13, 22],
      borderRadius: 0,
      backgroundColor: "{colors.primary}",
      color: "{colors.primaryForeground}",
      variants: {
        ink: {
          backgroundColor: COLORS.ink,
          color: COLORS.white,
        },
        outline: {
          backgroundColor: COLORS.surface,
          color: COLORS.ink,
          border: { width: 2, style: "solid", color: COLORS.ink },
        },
      },
    },
    Divider: {
      borderTop: { width: 1, style: "solid", color: COLORS.borderSoft },
    },
  },
  styles: {
    card: {
      backgroundColor: COLORS.surface,
      border: { width: 2, style: "solid", color: COLORS.ink },
      padding: 24,
      gap: 16,
    },
    darkBand: {
      backgroundColor: COLORS.ink,
      color: COLORS.white,
      padding: 20,
      gap: 12,
    },
    orangeAlert: {
      backgroundColor: COLORS.orange,
      color: COLORS.white,
      padding: 18,
      gap: 8,
    },
    monoLabel: {
      fontFamily: FONTS.mono,
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: 1,
      textTransform: "uppercase",
      color: COLORS.muted,
    },
  },
});

declare module "@hyper-elements/react" {
  interface Register {
    theme: typeof aeropassTheme;
  }
}
