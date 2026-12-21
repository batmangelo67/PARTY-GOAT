// Turns what a journey recorded into a list of problems, one readable line each. A spec writes its
// raw data first and asserts second, so a failing run still leaves everything for the report.
import type { LayoutIssue } from "./layout";

export interface ErrorRecord {
  console: string[];
  page: string[];
}

export interface ExitRecord {
  game: string;
  screens: { id: string; exit: string | null }[];
  back: { landedOn: string; pauseMenu: boolean };
  reload: { landedOn: string };
  background: { timerBefore: string | null; timerAfter: string | null; soundsWhileHidden: number };
  leak: { locksInGame: number; locksAfterExit: number; soundsAfterExit: number };
  landscape: LayoutIssue[];
}

export function layoutFindings(where: string, issues: readonly LayoutIssue[]): string[] {
  return issues.map((issue) => `${issue.type} on ${where}: ${issue.detail}`);
}

export function screenFindings(screens: Iterable<{ id: string; issues: readonly LayoutIssue[] }>): string[] {
  return [...screens].flatMap((screen) => layoutFindings(screen.id, screen.issues));
}

export function errorFindings(errors: ErrorRecord): string[] {
  return [...errors.page.map((text) => `page error: ${text}`), ...errors.console.map((text) => `console error: ${text}`)];
}

// Lists the problems whose condition is true.
export function failedChecks(checks: readonly (readonly [boolean, string])[]): string[] {
  return checks.filter(([failed]) => failed).map(([, problem]) => problem);
}

export function exitFindings(record: ExitRecord): string[] {
  const { back, reload, background, leak } = record;
  const setupRoute = `#/play/${record.game}/setup`;
  return [
    ...record.screens.filter((screen) => !screen.exit).map((screen) => `no way out of ${screen.id}`),
    ...failedChecks([
      [!back.pauseMenu, `back mid-game did not open the pause menu (landed on ${back.landedOn})`],
      [reload.landedOn !== setupRoute, `reload mid-game landed on ${reload.landedOn}, not ${setupRoute}`],
      [background.timerBefore !== background.timerAfter, `timer went from ${background.timerBefore} to ${background.timerAfter} while hidden`],
      [background.soundsWhileHidden > 0, `${background.soundsWhileHidden} sounds played while hidden`],
      [leak.locksInGame === 0, "the screen was not kept awake during the game"],
      [leak.locksAfterExit > 0, `${leak.locksAfterExit} wake locks still held after leaving`],
      [leak.soundsAfterExit > 0, `${leak.soundsAfterExit} sounds played after leaving`],
    ]),
    ...layoutFindings(`${record.game} in landscape`, record.landscape),
  ];
}
