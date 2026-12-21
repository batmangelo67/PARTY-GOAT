# PARTY GOAT

Personal, ad-free party-game PWA for one phone passed around the table. English + Italian.
Installed on iPhone from Safari, hosted on Vercel. No backend, accounts, analytics or ads.

## Commands
- `npm run check`: types, unit tests and pack validation, about 5 s. A task is done when it passes. The commit hook runs it too.
- `npm run dev`: local app. `npm run build`: also run it after touching config, dependencies or the PWA setup.
- `npm run validate:packs`: only the pack tests.
- `npm run audit -- --project=webkit-se-en`: plays every game in a real browser, 2-3 min per project. Run it after changing flow, navigation or layout.
  It fails on layout, exit, wake lock, sound, memory, offline and error problems. Summarise a run with `npm run audit:report -- latest`.

Merging to `main` deploys the live app. Work on a branch and open a PR; a hook blocks Claude's direct pushes to `main`.

## Hard rules
`src/app/project-rules.test.ts` enforces the ones marked (tested).
1. **Originality.** Never copy or reference another app's name, branding, words, questions, art or sounds.
2. **No network at runtime** (tested). Everything works offline after the first load: no CDNs, external fonts or APIs.
3. **iOS Safari.** No Vibration API (tested): use sound and visuals. Unlock AudioContext on the first tap. Wake Lock needs a fallback.
   Use `100dvh`, safe-area insets and big tap targets; no accidental zoom or text selection.
4. **Every visible string goes through `t()`.** Italian is written natively, not translated. A missing key is a type error.
5. **Randomness** only through `src/engine/random.ts` (tested).
6. **Secrets** (words, roles, private questions) render only inside `PassPhone`, never on a shared screen.
7. **Content is data.** Packs are JSON; no word lists in code. Item ids come from the item's content and must stay stable, because history depends on them.
8. **`src/engine` never knows about a specific game** (tested). If a game needs something new there, add it generically.
9. Persisted data goes through `src/storage` (tested), and is validated with zod when read back.

## Conventions
- Game logic is pure, separate from the UI, and unit tested; components stay thin.
- Dark theme only. Use the tokens in `tailwind.config.js`, not raw values.
- Log through `src/engine/logger.ts`, not `console` (tested).
- Ask before adding a dependency.

## Working style
- Go ahead with in-scope decisions and state the assumptions; no plan approval needed.
- Never print pack JSON: write packs straight to files, then report counts and errors only.
- Finish a stage by updating `docs/ROADMAP.md` and making one conventional commit (`feat:`, `fix:`, ...).
- Keep game code in the main session. Worth delegating: pack writing (Sonnet, one game and language per agent, no shared files),
  audit runs and wide searches (Haiku), and a fresh review of larger changes (Sonnet or Opus).

## Read when relevant
- `docs/ROADMAP.md`: what to do next, decisions already made, game specs
- `docs/CONTENT.md`: pack format and writing rules. `docs/TAXONOMY.md`: which packs exist and their sizes; it wins over CONTENT
- `docs/DESIGN.md`: before touching UI, art, icons or motion
- `README.md`: steps for adding a game or a pack
