import { describe, expect, it } from "vitest";
import { GAMES } from "../games/registry";
import { LANGUAGES } from "../i18n/languages";
import { importBuiltinPacks, loadBuiltinPacks, parsePackFile } from "./loader";

const MIN_WORD_PACKS_PER_LANGUAGE = 8;
const MIN_PAIR_PACKS_PER_LANGUAGE = 3;
const MIN_PROMPT_PACKS_PER_LANGUAGE = 3;
const MIN_BOMB_PACKS_PER_LANGUAGE = 1;
const MIN_BOMB_EXAMPLES = 3;
const MAX_HINT_WORDS = 3;
const MIN_IMPOSTOR_WORDS = 30;
const MIN_EASY_SHARE = 0.2;
const MAX_HARD_SHARE = 0.4;

const { entries } = await importBuiltinPacks();
const { packs, errors } = await loadBuiltinPacks();

describe("builtin packs", () => {
  it("are found by the loader", () => {
    expect(entries.length).toBeGreaterThan(0);
  });

  it.each(entries)("%s matches the schema", (path, raw) => {
    expect(() => parsePackFile(raw, path)).not.toThrow();
  });

  it("all load without errors", () => {
    expect(errors).toEqual([]);
  });

  it.each(entries)("%s id, language and game match its folders", (path, raw) => {
    const [, language, game, slug] = path.match(/packs\/(\w+)\/([\w-]+)\/([\w-]+)\.json$/) ?? [];
    expect(raw).toMatchObject({ id: `${language}-${game}-${slug}`, language, games: [game] });
  });

  it("each sit in a picker folder", () => {
    for (const pack of packs) expect(pack.group, pack.id).toBeDefined();
  });

  it("give every bomb prompt a few example answers", () => {
    for (const pack of packs) {
      if (!pack.games.includes("bomb") || pack.kind !== "prompts") continue;
      for (const item of pack.items) expect(item.examples?.length ?? 0, `${pack.id}: ${item.text}`).toBeGreaterThanOrEqual(MIN_BOMB_EXAMPLES);
    }
  });

  it("have unique ids", () => {
    const ids = packs.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(packs.map((p) => [p.id, p] as const))("%s has no duplicate items", (_id, pack) => {
    const ids = pack.items.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("only target registered games that accept their kind", () => {
    for (const pack of packs) {
      for (const gameId of pack.games) {
        const game = GAMES.find((g) => g.id === gameId);
        expect(game, `${pack.id} targets unknown game ${gameId}`).toBeDefined();
        expect(game?.acceptsKinds, `${pack.id} kind`).toContain(pack.kind);
      }
    }
  });

  it("have short hints that never contain their own word", () => {
    for (const pack of packs) {
      if (pack.kind !== "words") continue;
      for (const item of pack.items) {
        expect(item.hint, `${pack.id}: ${item.word} needs a hint`).toBeTruthy();
        const hint = item.hint!.toLowerCase();
        expect(hint.includes(item.word.toLowerCase()), `${pack.id}: hint of ${item.word}`).toBe(false);
        expect(hint.split(/\s+/).length, `${pack.id}: hint of ${item.word}`).toBeLessThanOrEqual(MAX_HINT_WORDS);
      }
    }
  });

  it("give every impostor word a difficulty and keep a sensible mix", () => {
    for (const pack of packs) {
      if (pack.kind !== "words") continue;
      expect(pack.items.length, `${pack.id} size`).toBeGreaterThanOrEqual(MIN_IMPOSTOR_WORDS);
      const share = (level: string) => pack.items.filter((i) => i.difficulty === level).length / pack.items.length;
      for (const item of pack.items) expect(item.difficulty, `${pack.id}: ${item.word}`).toBeDefined();
      expect(share("easy"), `${pack.id} easy share`).toBeGreaterThanOrEqual(MIN_EASY_SHARE);
      expect(share("hard"), `${pack.id} hard share`).toBeGreaterThan(0);
      expect(share("hard"), `${pack.id} hard share`).toBeLessThanOrEqual(MAX_HARD_SHARE);
    }
  });

  it("never use the pack title as a hint", () => {
    for (const pack of packs) {
      if (pack.kind !== "words") continue;
      const title = pack.title.toLowerCase();
      for (const item of pack.items) expect(item.hint?.toLowerCase().includes(title), `${pack.id}: ${item.word}`).toBe(false);
    }
  });

  it("have no duplicate words across word packs of the same language", () => {
    for (const language of LANGUAGES) {
      const words = packs.flatMap((p) => (p.kind === "words" && p.language === language ? p.items.map((i) => i.word.toLowerCase()) : []));
      expect(words.filter((word, i) => words.indexOf(word) !== i), language).toEqual([]);
    }
  });

  it("have liar questions that differ from the main question", () => {
    for (const pack of packs) {
      if (pack.kind !== "question-pairs") continue;
      for (const item of pack.items) expect(item.liarQuestion, pack.id).not.toBe(item.question);
    }
  });

  it.each(LANGUAGES)("cover the starter set in %s", (language) => {
    const ofLanguage = packs.filter((p) => p.language === language);
    expect(ofLanguage.filter((p) => p.kind === "words").length).toBeGreaterThanOrEqual(MIN_WORD_PACKS_PER_LANGUAGE);
    expect(ofLanguage.filter((p) => p.kind === "question-pairs").length).toBeGreaterThanOrEqual(MIN_PAIR_PACKS_PER_LANGUAGE);
    expect(ofLanguage.filter((p) => p.kind === "prompts").length).toBeGreaterThanOrEqual(MIN_PROMPT_PACKS_PER_LANGUAGE);
    expect(ofLanguage.filter((p) => p.games.includes("bomb")).length).toBeGreaterThanOrEqual(MIN_BOMB_PACKS_PER_LANGUAGE);
  });
});
