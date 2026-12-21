import { test } from "@playwright/test";
import { PLAYER_NAMES, Session, addPlayers, expectNoFindings, gotoHome, openGame, settle, writeJson } from "./lib/driver";
import { failedChecks } from "./lib/findings";
import { AUDIT_GAMES } from "./lib/games";
import { langOf } from "./lib/i18n";
import { instrument } from "./lib/instrument";

// Does the app remember a group's choices? Changes one option and one pack, relaunches, compares.

async function snapshotSetup(page: import("@playwright/test").Page) {
  return page.evaluate(() => ({
    radios: [...document.querySelectorAll("main [role=radio][aria-checked=true]")].map((el) => el.textContent?.trim() ?? ""),
    switches: [...document.querySelectorAll("main [role=switch]")].map((el) => el.getAttribute("aria-checked")),
    packs: [...document.querySelectorAll("main [role=checkbox]")].map((el) => el.getAttribute("aria-checked")).join(""),
  }));
}

// Packs are chosen inline on the old setup and on their own screen in the new one.
async function packStates(page: import("@playwright/test").Page): Promise<string> {
  return page.evaluate(() => [...document.querySelectorAll("main [role=checkbox]")].map((el) => el.getAttribute("aria-checked")).join(""));
}

async function withPicker<T>(page: import("@playwright/test").Page, gameId: string, action: () => Promise<T>): Promise<T> {
  const link = page.locator(`a[href="#/play/${gameId}/packs"]`);
  if (!(await link.isVisible().catch(() => false))) return action();
  await link.click();
  await settle(page);
  const result = await action();
  await page.goBack();
  await settle(page);
  return result;
}

async function togglePack(page: import("@playwright/test").Page, gameId: string): Promise<string> {
  return withPicker(page, gameId, async () => {
    const first = page.locator("main [role=checkbox]").first();
    if (await first.isVisible().catch(() => false)) await first.click();
    await settle(page);
    return packStates(page);
  });
}

async function readPacks(page: import("@playwright/test").Page, gameId: string): Promise<string> {
  return withPicker(page, gameId, () => packStates(page));
}

for (const game of AUDIT_GAMES) {
  test(`memory ${game.id}`, async ({ page }, info) => {
    const lang = langOf(info.project.name);
    await instrument(page);
    await gotoHome(page);
    const session = new Session(page, lang, info.project.name, `memory-${game.id}`, { shots: false, layout: false });
    await openGame(session, game.id);
    await addPlayers(session, PLAYER_NAMES);

    const lastRadio = page.locator("main [role=radiogroup]").last().locator("[role=radio]").last();
    if (await lastRadio.isVisible().catch(() => false)) await lastRadio.click();
    const firstSwitch = page.locator("main [role=switch]").first();
    if (await firstSwitch.isVisible().catch(() => false)) await firstSwitch.click();
    // Not every setup screen lists the players, so compare with what was there.
    const playersBefore = await page.locator("main li input, main [data-player-name]").count();
    const before = await snapshotSetup(page);
    before.packs = await togglePack(page, game.id);

    // A real reload: in-memory state is gone, only what was stored survives.
    await page.reload();
    await gotoHome(page);
    await openGame(session, game.id);
    await settle(page);
    const after = await snapshotSetup(page);
    after.packs = await readPacks(page, game.id);
    const playersKept = await page.locator("main li input, main [data-player-name]").count();
    const optionsKept = JSON.stringify(before.radios) === JSON.stringify(after.radios) && JSON.stringify(before.switches) === JSON.stringify(after.switches);
    const packsKept = before.packs === after.packs;
    writeJson(`${info.project.name}/memory-${game.id}.json`, { project: info.project.name, game: game.id, optionsKept, packsKept, before, after, playersBefore, playersKept });
    expectNoFindings(
      failedChecks([
        [!optionsKept, "options were forgotten after a relaunch"],
        [!packsKept, "the pack choice was forgotten after a relaunch"],
        [playersKept !== playersBefore, `${playersBefore} players before the relaunch, ${playersKept} after`],
      ]),
    );
  });
}
