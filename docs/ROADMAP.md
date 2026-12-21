# PARTY GOAT: Roadmap and game specs

Read this to see what's built, what's next, and how each game should behave.
Update the Status column at the end of every stage.

## Status

| Stage | Scope | Status |
|---|---|---|
| 1 | Scaffold, PWA, i18n, storage, schema, loader, shared engine | done |
| 2 | Impostor (clue modes) + Who's the Liar + starter EN/IT packs | done |
| 3 | Custom pack editor, pack browser, import/export, bulk packs | done (bulk packs came with stage 10) |
| 4 | Who's got the bomb, Never have I ever | done |
| 5 | Truth or dare, Most likely to, 10/10 but... | done |
| 6 | Forbidden words, Mind match | done |
| 7 | Circa + Circa Impostor | done (one game, impostor is a setup toggle) |
| 8 | Polish: animations, sounds, themes, spice filters | done (settings: accent colour, sound, animations, global spice limit) |
| 9 | UX audit + fixes: quick start, pack picker, exit anywhere, visual identity | done (audit harness in `tests/audit`, findings and before/after in `docs/UX-AUDIT.md`, style in `docs/DESIGN.md`) |
| 10 | Taxonomy refactor + full content: per-game packs from `docs/TAXONOMY.md` (EN + IT) | done (schema has `group`, `section`, `difficulty`, `examples`, `format`; Bomb and Mind match use prompt packs; 343 packs, about 15,000 items; picker topic and section chips; Impostor / Forbidden words difficulty filter) |
| 11 | Pack limit + content quality pass | done (max 5 packs per game, simpler picker; Impostor zone hints and obscure words dropped, fair Liar pairs, Bomb categories with 30+ easy answers, NHIE cards that fit part of the group; rules in `docs/TAXONOMY.md`) |
| 12 | Polish pass: player colours, night scoreboard, rules, swipe cards, suspense, fixes | done (decisions below, look in `docs/DESIGN.md`) |

## Decisions already made
- Single-phone, pass-the-phone play only. No realtime backend.
- Web app (PWA) on Vercel free tier, not native iOS.
- UI and content in English and Italian; packs carry a `language` field.
- Impostor clue mode: `none | category | hint | both`, default `category`. Missing hint falls back to category.
- Who's the Liar: liar gets a similar question; answers typed or spoken; liar doesn't know they're the liar by default.
- No in-app AI generation (no API key, no cost). Packs are generated offline and added as JSON.
- UX audit (see `docs/UX-AUDIT.md`), flow and exit decisions:
  - Every game's options and pack choice are saved per game (`config:<gameId>` in IndexedDB) and validated field by field with zod on load, so one bad value falls back to its default without losing the rest.
  - `packIds: null` means "the default mix": every pack for the game in the app language within the spice limit (any language if the app language has none). Choosing exactly the default set is stored back as `null`, so the mix keeps picking up new packs and language changes. An explicit choice keeps packs of any language but drops deleted or too-spicy ones.
  - Home shows a "Play again" card for the last game started. It opens setup with `?go=1`, which starts at once when setup is complete and otherwise just shows setup with the problem. Setup stays the single place that knows whether a game can start.
  - Setup has one shared layout: players as a compact row once there are enough (editor on tap), packs as one summary row, the one or two options that change the game, the rest under "More options" (collapsed every time).
  - The pack picker is its own screen, one level deep: search, a selection bar ("3 of 5 picked", Surprise me, Clear), a star per pack, and language and spice chips below the list. At most 5 packs per game (`MAX_SELECTED_PACKS`); once 5 are ticked the other rows lock until one is unticked. The default mix is 5 packs spread across topics. Folders and sections from TAXONOMY.md are extra chip rows, not extra levels: a Topics row (one chip per `group`, shown when a game has two or more) and, for a topic with sections (Sports), a Sections row. Topics narrow the list and Surprise me; search still covers every pack.
  - Exit anywhere: inside a game every screen's header shows ✕ instead of a back arrow. It leaves at once when nothing would be lost, otherwise it opens the pause menu (Keep playing, Change setup, Home). "Would be lost" = any tap since the round started, cleared on result screens (`Screen settled`).
  - The system back gesture inside a running round opens the same pause menu (react-router `useBlocker`; the app now uses `createHashRouter`). In-app navigation (End game, Back to setup) is never blocked.
  - Timers, the bomb fuse and Forbidden words turns stop while the pause menu is open, and the menu opens by itself when the app goes to the background during one, so locking the phone never costs a turn or blows up the bomb.
  - The running game lives only in memory. A reload, an app kill or a forward navigation lands on setup with options intact; there is never a half-finished round in storage.
  - Leaving steps back in history when the target is where the game was started from, so the back gesture afterwards does not land inside a finished game.
  - Default spice limit stays "Cheeky"; the picker shows it as a labelled chip so it is visible where packs are chosen.
- Visual identity (see `docs/DESIGN.md`): an original goat mascot with six moods, one glyph and one colour per game
  (in the game's folder, `icon.tsx`), the theme accent for actions and the game colour for identity. All art is code;
  app icons are rendered from the mascot's shape data with the audit's Playwright Chromium. The goat never appears on
  secret screens. Every animation is skipped with reduced motion or Settings > Animations off.
- Polish pass (stage 12):
  - Every player has a colour (12 fixed ones, `player-colors.ts`), given on creation and changed by tapping the avatar.
  - One scoreboard for the night (`night-scores.ts`): it survives a reload, resets by itself after 12 hours without a point,
    and is shown and reset on the Players screen. Games with points add them; games with only a winner give each winner 2 (`GAME_WIN_POINTS`).
  - Every game declares `taglineKey`, `ruleKeys` and `minPlayers`. "How to play" is on setup and in the pause menu; home tiles show the tagline and the minimum players.
  - "Let the goat pick" on home draws only from games the current group can play.
  - Card games share one screen (`prompt-card-screen.tsx`): swipe left for next, right for back; the buttons stay.
  - Votes in Impostor, Who's the Liar and Circa Impostor end with a short drumroll, skipped with animations off.
  - After an app update, a missing screen file reloads the app once instead of showing an error (`chunk-reload.ts`).
  - Backups also carry game options, recents, stars and scores (`extras`, optional, so older backups still import).

## Game specs

**Impostor** (words): everyone sees the secret word except impostor(s), who see role + clues per clue mode. Discuss, vote, reveal. Options: impostor count, impostors know each other, impostor may guess the word if caught, discussion timer.

**Who's the Liar** (question-pairs): non-liars get question A, liar gets similar question B. Answers revealed side by side (typed) or said aloud (spoken). Discuss, vote, reveal both questions.

**Who's got the bomb** (prompts, one prompt = one category, with 3-6 examples): a category appears, a hidden random timer runs (set automatically from player count, category size and the group's own passing pace; `src/games/bomb/fuse-plan.ts`), players name an item and pass the phone. Whoever holds it at the explosion loses the round. Sound and flash instead of vibration.

**Never have I ever** (prompts): prompt cards with spice filter. Optional "fingers" mode with per-player counters.

**Truth or dare** (prompts with `type: truth | dare`): player picks, gets a prompt, optional skip that counts against them in the final ranking, spice filter. Untyped cards (custom packs) work for both choices.

**Most likely to** (prompts): prompt appears, group counts to three and points; the app can optionally tally votes per player.

**10/10 but...** (prompts): a person is a 10/10 but has a quirk; group rates how bad it is. Optional rating tally.

**Forbidden words** (cards): describe the target word without saying it or the banned words. Two random teams (4+ players), timed turns, Correct and Skip buttons plus a "Banned word!" button (-1) for the other team, describer rotates inside each team.

**Mind match** (prompts): the first round opens with a one-word prompt ("A breakfast food"); everyone says (spoken mode) or secretly writes (typed mode) a word that links them, and the words of each round become the next prompt until two players match. Typed mode finds matches ignoring case and accents and awards a point per matching player.

**Circa** (numeric): everyone secretly enters a number, closest wins. **Circa Impostor** (a setup toggle on the same game): one player gets the decoy question and must bluff, then the group discusses and votes; only items with a decoy are used. Needs verified answers.

## Shared engine contract
Every game exports a `GameDefinition` (`src/games/types.ts`) and is registered in `src/games/registry.ts`. Games reuse: players, PassPhone, Timer, Voting, random, history, content picker. If a game needs something new in the engine, add it generically, not per game.

## Next up
All twelve stages are done. Open work, most valuable first. Remove an item when it ships.

1. **Update dependencies with known security holes.** `npm audit` (2026-12-21) reports Vite 8.3.0-8.3.6 as critical: someone on the same network can run code on the computer while `npm run dev -- --host` is running, which is how the app is tried on a phone. React Router 8.5.0 is flagged high, but only for server rendering, which this app doesn't use. Done when `npm audit` shows no critical or high entry, or the rest is explained here, and `check`, `build` and the offline audit pass.
2. **Make `npm run audit` fail on what it finds.** It records layout, exit, wake lock, sound and offline results, but almost nothing asserts them, so it prints "passed" with problems in the data. Done when recorded issues fail the run and a deliberately broken screen has been seen failing.
3. **Clipped text on the iPhone SE** (audit run, 2026-12-21): the Truth or dare "1 done · 0 skipped" line (EN), the title of the Amusement Park pack on its detail screen (EN), and the name "Alessandra" in Circa (IT).
4. **Packs under their size in `docs/TAXONOMY.md`:** 32 Impostor packs under 40 items, 12 Never have I ever packs under 40, 18 Bomb packs under 60. All pass the 25-item floor. Grow them, or lower the targets.
5. **Real iPhone checklist.** The audit can't cover the on-screen keyboard, safe areas on notched phones or the back swipe in the installed app.
6. Split the shared vendor chunk (React, router, zod) for a faster first load. Low value: it is cached after the first visit.

### Needs a decision
- **Default spice limit.** The code, the README and the decision above say 1 ("Cheeky"). `docs/TAXONOMY.md` (sections 1 and 6) and `docs/CONTENT.md` say every level is shown by default. The code stands until this is decided; then correct the losing side.
- **Checks before deploy.** Vercel builds `main` with `npm run build`, which doesn't check types or run tests, so a broken pack or a type error can reach the live app.
