import { describe, expect, it } from "vitest";

// Guards the hard rules in CLAUDE.md that can be read off the source text.
const SOURCES = import.meta.glob<string>(["../**/*.{ts,tsx,css}", "!../**/*.test.ts", "../../index.html"], {
  query: "?raw",
  import: "default",
  eager: true,
});

interface Rule {
  name: string;
  forbidden: RegExp;
  appliesTo?: RegExp;
  except?: RegExp;
}

const RULES: Rule[] = [
  { name: "randomness only through engine/random.ts", forbidden: /Math\.random/ },
  {
    name: "no network at runtime",
    forbidden: /\bfetch\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|https?:\/\/(?!www\.w3\.org\/)/,
  },
  { name: "no Vibration API", forbidden: /\.vibrate\b/ },
  { name: "logging only through engine/logger.ts", forbidden: /\bconsole\./, except: /\/engine\/logger\.ts$/ },
  { name: "persistence only through src/storage", forbidden: /\blocalStorage\b|\bindexedDB\b|from "idb"/, except: /\/storage\// },
  { name: "the engine never imports a game", forbidden: /from "(\.\.\/)+games\//, appliesTo: /\/engine\// },
];

function violations({ forbidden, appliesTo, except }: Rule): string[] {
  return Object.entries(SOURCES)
    .filter(([path]) => (!appliesTo || appliesTo.test(path)) && !except?.test(path))
    .flatMap(([path, text]) => text.split("\n").flatMap((line, i) => (forbidden.test(line) ? [`${path}:${i + 1}`] : [])));
}

describe("project rules", () => {
  it("reads the whole source tree", () => {
    const paths = Object.keys(SOURCES);
    for (const part of ["/engine/", "/games/", "/storage/", "index.html", "index.css"]) {
      expect(paths.some((path) => path.includes(part)), part).toBe(true);
    }
  });

  it.each(RULES.map((rule) => [rule.name, rule] as const))("%s", (_name, rule) => {
    expect(violations(rule)).toEqual([]);
  });
});
