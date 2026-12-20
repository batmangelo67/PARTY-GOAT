# PARTY GOAT: Pack quality and quantity plan

Status: **Stages A and B done (2026-12-20)**. Next: C (Bomb packs). Written 2026-12-20. `docs/TAXONOMY.md` stays the source of truth for what packs should exist; this file is the order of work.

## Where we are

41 builtin packs (EN 20, IT 21), 1,391 items in total.

| Game | Packs per language | Items per pack | Target (TAXONOMY) |
|---|---|---|---|
| Impostor + Bomb (shared `words` packs) | 15-16 | 27-42 (7 packs under 30) | 40-60 words, about 40 packs |
| Who's the Liar | 3 | 20 pairs | 25-40 pairs, 11 themes |
| Never have I ever | 3 | 40-42 | 40-60, 10 themes |

## Problems found

1. **Impostor hints give the word away.** Most hints are the single most obvious attribute, which TAXONOMY forbids: Lion -> "Mane", Giraffe -> "Long neck", Elephant -> "Trunk", Pizza -> "Italian", Carbonara -> "Guanciale", Hat-trick -> "Three". In `hint` mode the impostor basically gets the answer. All 1,024 hints need a rewrite. No `difficulty` on words yet.
2. **Bomb shares Impostor's packs**, and the pack title is the category. With the new 5-pack cap, a Bomb game only has 5 categories, so rounds repeat fast. TAXONOMY already plans Bomb `prompts` packs (one pack = 60-100 categories); that fixes it.
3. **Too few packs and items** for Who's the Liar and Never have I ever (3 packs each, Liar packs only 20 pairs).
4. **Structure not done yet**: no `group`/`section`, packs serve two games, `docs/CONTENT.md` still shows the old close-hint examples.

## Done

- **A**: per-game folders and ids, `group`/`section`, Bomb on `prompts` with examples (one 50-category General pack per language), picker folders, spicy packs in Adults (never picked by default).
- **B**: every Impostor hint rewritten (one step removed), `difficulty` on every word, thin packs topped up to 40, 8 new packs per language. Impostor now has 22 EN + 23 IT packs (about 1,780 words). Difficulty filter on the Impostor setup. Tests enforce 30+ words, difficulty mix, short hints that never repeat the word or the pack title.

- **Quality pass (2026-12-20)**: no new content, only better fit. Every Impostor hint rewritten as a "zone" hint (fits 3+ words, never a riddle). Obscure or near-duplicate words dropped (packs now 34-42). Who's the Liar: opposite and mismatched-scale pairs replaced (20 per language). Never Have I Ever: cards almost everyone or no one has done replaced. Bomb: thin categories (shapes, colours, pets…) swapped for broad ones. Rules live in `docs/TAXONOMY.md`.

## Stages (one commit each, EN first then IT written natively)

| # | Stage | Output |
|---|---|---|
| A | **Schema refactor** (code): `group` + `section` on packs, `difficulty` on words, Bomb moves to `prompts` with `examples`, one game per pack, migrate existing packs, picker shows folder headings | Bomb no longer limited by the cap; tests updated |
| B | **Impostor rework**: rewrite every hint with the "further, not closer" rule, add difficulty, top up thin packs to 40+, add about 8 packs per language (Vehicles, Kitchen, Space, Superheroes, Brands, Apps & Social, Gaming, Celebrities; IT: TV italiana, Sanremo, Regioni) | ~24 packs/lang, ~1,000 words/lang |
| C | **Bomb packs**: 8 folders (General, Entertainment, Food & Drink, Geography, Sports, Word Rules, Lifestyle, Other) x 60-80 prompts, 3-6 examples each; IT native set | ~550 prompts/lang |
| D | **Who's the Liar**: top up the 3 packs to 30 pairs, add Food & Taste, Travel, Money & Work, Friends, Hypotheticals | 8 packs x 30/lang |
| E | **Never have I ever**: top up to 50, add Travel & Erasmus, School, Social Media, Food, Work, True Friends, Deep & Dark | 10 packs x 50/lang |
| F | **Adults folders** (spice 2-3) for each game, last | optional |

## Quality gate (every stage)

- Automated (vitest + `validate:packs`): min/max items per kind, no duplicates or near-duplicates across packs of the same game and language, hint never contains the word or the pack title, prompts length limits.
- Hint closeness check: a script lists hints that appear in a "too obvious" pattern (body part, colour, country of origin) for a manual look.
- Manual: Claude samples 10 items per pack and reports only problems; the user play-tests one round per new pack on the phone.

## Open decisions

1. Start with Stage A (needed so Bomb works well with the 5-pack cap)? Recommended.
2. Include adult (spice 2-3) packs in this round, or leave them for the end?
3. Sizes above OK, or aim smaller/bigger?
