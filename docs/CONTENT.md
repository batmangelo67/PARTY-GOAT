# PARTY GOAT: Content guide

Read this when creating or editing packs, the schema, or the loader.

## Pack shape
Discriminated union on `kind`. One JSON file per pack in `src/content/packs/{en,it}/`.

```json
{
  "id": "en-food",
  "title": "Food",
  "icon": "🍔",
  "language": "en",
  "spice": 0,
  "kind": "words",
  "games": ["impostor"],
  "items": [{ "word": "Pizza", "hint": "Italian" }]
}
```

- `id`: `<lang>-<slug>`, unique, kebab-case. File name = `<slug>.json`.
- `icon` (optional): one emoji shown on the pack tile in the topic picker. Packs without one fall back to the kind's icon.
- `language`: `"en" | "it"`.
- `spice`: 0 clean, 1 mild/cheeky, 2 spicy, 3 very spicy. Default UI filter shows 0-1.
- `games`: ids of games that can use the pack.
- `source`: `"builtin"` (set by loader) or `"custom"` (user-made, stored in IndexedDB).
- Item IDs are derived (pack id + index/hash), never hand-written, and must stay stable.

## Kinds

| kind | item shape | used by |
|---|---|---|
| `words` | `{ word, hint? }` | Impostor, Who's got the bomb, Mind match |
| `question-pairs` | `{ question, liarQuestion }` | Who's the Liar |
| `prompts` | `{ text, type?: "truth" \| "dare" }` | Never have I ever, Truth or dare, Most likely to, 10/10 but... |
| `cards` (later) | `{ word, banned: string[] }` | Forbidden words |
| `numeric` (later) | `{ question, answer, unit, decoyQuestion?, decoyAnswer? }` | Circa, Circa Impostor |

Adding a kind = new zod schema in the union + loader support + tests. Don't change existing kinds in a breaking way.

## Authoring rules

**words**
- The pack title is the category. Every item fits it clearly.
- `hint`: 1-3 words, related to the word but never containing it or a direct synonym. A good hint narrows it down without giving it away (Pizza -> "Italian", Messi -> "Argentina").
- 40+ items per pack, no duplicates, mix of easy and medium.

**question-pairs**
- Both questions must be answerable with similar-looking answers (same answer type: number, name, short phrase).
- They must differ enough that a thoughtful group can spot the liar from the answers.
- Example: "What's the best age to get married?" / "What's the best age to have kids?"
- Mostly light and funny; use `spice` for the cheekier ones.

**numeric (later)**
- Answers must be factually correct and verifiable. Include the unit. Prefer stable facts over ones that change yearly. Flag any doubtful answer instead of guessing.

**prompts**
- `text` is the full card as it is read aloud (for Never have I ever, include the "Never have I ever" / "Non ho mai" opening).
- 3-200 characters. `type` is only for Truth or dare (`truth` or `dare`); leave it out otherwise.
- 40+ items per pack. Put the cheekier cards in a separate pack with a higher `spice`.

**cards (later)**
- 4-5 banned words per target word. Banned words must be the most obvious clues, not random.

**General**
- Clean fun by default. Nothing demeaning, no real private individuals, no slurs, no political or religious baiting.
- Original content only. Never copy lists from other apps or sites.
- No duplicates within a pack. Avoid near-duplicates across packs of the same language.

## Italian content
- Write natively for Italian players: Serie A, Italian cities and regions, cucina italiana, TV, memes, uni and daily life. Do not translate the English packs word for word.
- Use natural, informal Italian (tu form). Short items.
- Same schema and spice rules as English. Pack ids start with `it-`.

## Generating packs (token-efficient workflow)
1. Generate in batches of about 5 packs at a time, directly into files.
2. Run `npm run validate:packs`. Fix errors and report only counts and failures.
3. Check duplicates with a script (`jq` or node), not by reading files.
4. Never paste full pack contents into chat.

## Custom packs (user-made)
- Same schema, `source: "custom"`, stored in IndexedDB, merged by `loader.ts`. Builtin packs win on id clashes.
- Ids are generated once as `custom-<slug>-<6 hex>` and never change on edit.
- Editor (`src/content/pack-text.ts`): one item per line, blank lines ignored, minimum 5 items. `words`: `word` or `word | hint`. `question-pairs`: `question | liarQuestion`. `prompts`: the text (a `|` is kept as text).
- Export: one pack as an object, all custom packs as an array. The Settings backup also contains every custom pack.
- Import (`src/content/pack-import.ts`): one pack object or an array, each validated with zod. Invalid entries are rejected with a reason; the rest are saved in one IndexedDB transaction. On id clash the user picks overwrite (custom only), keep both (new id) or skip. Imported packs always become `source: "custom"`.

## Tests that must exist
- Every builtin pack validates (vitest, so a bad pack fails CI).
- No duplicate pack ids, no duplicate items in a pack.
- `words` hints never contain their own word.
- Custom pack save/load round trip.
