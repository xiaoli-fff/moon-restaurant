// One-Sentence Moon Restaurant Review — one sentence reviewing the Moon
// as a restaurant, written to /output/entry.txt.
//
// The joke, and why it only fits the Moon: a lunar day lasts 29.5 Earth
// days, so the Sun does not set for a fortnight. A diner who pays for the
// "sunset table" is buying a sunset that will not happen for two weeks —
// the complaint, the verdict and the recommendation all turn on that one
// fact. The named waiter, Yuri, has watched eleven sunsets in his whole
// life (about one lunar year of sunsets), and the closing event is new:
// he dims the lights himself so the diner can finish dessert in the dark.
//
// The entry is a single fixed text. Nothing is fetched, nothing is timed,
// nothing is random, so repeated runs always write the same file.
// Validation happens before any I/O, so a bad entry fails loudly instead
// of leaving a half-written output behind.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Contest gate: entry.txt must be UTF-8 text of 1 to 240 characters.
const ENTRY_LIMIT = 240;

// The sentence, as its beats in order: the verdict and recommendation,
// the complaint, and the closing event that lands the joke. The beats are
// joined with single spaces, so the sentence reads as one breath.
const ENTRY_PARTS = [
  "Two stars, and save your money for the daylight sitting:",
  "I paid for the sunset table, the Sun did not set for a fortnight,",
  "and Yuri — who has watched eleven sunsets in his life — dimmed the lights so I could finish dessert in the dark.",
];

// How the output directory is chosen: the harness sets
// MAKEFUN_OUTPUT_DIR; outside the harness we fall back to /output.
const DEFAULT_OUTPUT_DIR = "/output";
// The entry is written as-is, with no trailing newline added.
const OUTPUT_FILENAME = "entry.txt";

// Length in code points, so characters outside the BMP count once each
// instead of twice the way a plain `.length` would count them.
function measure(line: string): number {
  return [...line].length;
}

function assemble(): string {
  return ENTRY_PARTS.join(" ");
}

// Each rule the contest imposes on the entry, as its own named check.
// The checks run in order and the first failure throws, naming the rule.
type EntryCheck = { name: string; test: (line: string) => string | null };

const ENTRY_CHECKS: EntryCheck[] = [
  {
    name: "non-empty",
    test: (line) =>
      line.length === 0 || line.trim().length === 0
        ? "entry is empty or only whitespace"
        : null,
  },
  {
    name: "length",
    test: (line) => {
      const len = measure(line);
      return len < 1 || len > ENTRY_LIMIT
        ? `entry is ${len} characters, outside the 1 to ${ENTRY_LIMIT} limit`
        : null;
    },
  },
  {
    name: "no-surrounding-whitespace",
    test: (line) =>
      line.trim() !== line ? "entry has leading or trailing whitespace" : null,
  },
  {
    name: "single-line",
    test: (line) =>
      line.includes("\n") || line.includes("\r")
        ? "entry must be a single line"
        : null,
  },
  {
    name: "no-control-characters",
    test: (line) => {
      for (const ch of line) {
        if (ch.charCodeAt(0) < 0x20) {
          return "entry contains a control character";
        }
      }
      return null;
    },
  },
];

function validateEntry(line: string): void {
  for (const check of ENTRY_CHECKS) {
    const problem = check.test(line);
    if (problem !== null) {
      throw new Error(`${check.name}: ${problem}`);
    }
  }
}

function resolveOutputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? DEFAULT_OUTPUT_DIR;
}

function emitEntry(line: string, dir: string): string {
  mkdirSync(dir, { recursive: true });
  const target = join(dir, OUTPUT_FILENAME);
  writeFileSync(target, line, "utf8");
  return target;
}

// Pipeline: build, validate, then write, then report. Nothing is written
// until every check has passed, so a failed run leaves no output behind.
function main(): void {
  const entry = assemble();
  validateEntry(entry);
  const target = emitEntry(entry, resolveOutputDir());
  console.log(`wrote ${measure(entry)}-character entry to ${target}`);
}

main();
