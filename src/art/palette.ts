// Shared colors for the 3D art. Kept in step with the Tailwind tokens.
export const ART_COLORS = {
  ink: "#0e0c13",
  outline: "#120f19",
  cream: "#f4ecdc",
  horn: "#d3bf98",
  blush: "#ffc9c2",
  lime: "#d7ff3e",
  violet: "#9b8cff",
  pink: "#ff7ac6",
  orange: "#ffb547",
  cyan: "#4fe3ff",
  red: "#ff5d55",
  plum: "#2c2440",
  slate: "#4a4160",
} as const;

export const PARTY_COLORS = [ART_COLORS.lime, ART_COLORS.violet, ART_COLORS.pink, ART_COLORS.orange, ART_COLORS.cyan] as const;
export const BOOM_COLORS = [ART_COLORS.red, ART_COLORS.orange, ART_COLORS.lime, "#fff3d6", ART_COLORS.plum] as const;
