const AVATAR_COLORS = ["#d7ff3e", "#9b8cff", "#ff7ac6", "#ffb547", "#4fe3ff", "#ff5d55"] as const;

// Seat order decides the color, so a player keeps theirs for the whole session.
export function avatarColor(seat: number): string {
  const index = ((seat % AVATAR_COLORS.length) + AVATAR_COLORS.length) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index]!;
}

export function avatarInitial(name: string): string {
  const first = [...name.trim()][0];
  return first ? first.toLocaleUpperCase() : "?";
}
