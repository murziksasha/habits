import { describe, expect, it } from "vitest";
import { Chess } from "@eduforge/chess-core";
import { chessContent } from "./index.js";
import { CHESS_CONCEPT_CARDS } from "./chess-concept-cards.js";
import { exerciseSchema } from "@eduforge/shared";

const lessons = chessContent.units.flatMap((u) => u.lessons);
const regular = lessons.filter((l) => !l.isExam);

type ConceptLike = {
  id: string;
  type: string;
  promptUk: string;
  promptEn?: string;
  bodyUk?: string;
  bodyEn?: string;
  keyPointsUk?: string[];
  keyPointsEn?: string[];
  fen?: string;
  lineSans?: string[];
};

const FEN_RE = /(?:[pnbrqkPNBRQK1-8]+\/){7}[pnbrqkPNBRQK1-8]+ [wb] (?:K?Q?k?q?|-) (?:[a-h][36]|-) \d+ \d+/g;
/** Numbered SAN moves such as 1.Qg7#, 1…Rxb2+, 12.O-O or 3.e8=Q+. Bare squares (e4) are not treated as moves. */
/** A SAN move token, optionally prefixed by a move number ("1.", "12…", "3..."). */
const TOKEN_RE =
  /(?<![\w/])(?:(\d+)\s*(?:\.\.\.|…|\.))?\s*(O-O-O|O-O|[KQRBN][a-h]?[1-8]?x?[a-h][1-8][+#]?|[a-h]x[a-h][1-8](?:=[QRBN])?[+#]?|[a-h][1-8](?:=[QRBN])?[+#]?)(?![\w/])/g;

type Tok = { san: string; numbered: boolean };

/** Split text into move sequences: a sequence starts at a numbered move and continues through following move tokens. */
function sequences(text: string): Tok[][] {
  const out: Tok[][] = [];
  let cur: Tok[] | null = null;
  let lastEnd = 0;
  for (const m of text.matchAll(TOKEN_RE)) {
    const numbered = m[1] !== undefined;
    const between = text.slice(lastEnd, m.index);
    lastEnd = (m.index ?? 0) + m[0].length;
    const gap = /[.;:!?()«»"]/.test(between) || between.length > 12;
    if (numbered && (!cur || !/^[\s,]*$/.test(between))) {
      cur = [];
      out.push(cur);
    } else if (!cur || gap || (!numbered && !/^[\s,]*$/.test(between))) {
      cur = null;
      continue;
    }
    cur.push({ san: m[2]!, numbered });
  }
  return out.filter((s) => s.length > 0);
}

function tryMove(g: Chess, san: string): boolean {
  try {
    g.move(san);
    return true;
  } catch {
    return false;
  }
}

function replay(fen: string, seq: Tok[]): number {
  const g = new Chess(fen);
  let n = 0;
  for (const t of seq) {
    if (!tryMove(g, t.san)) return n;
    n++;
  }
  return n;
}

const START = new Chess().fen();

/**
 * A sequence is legal if it replays fully from the card position, from the initial position,
 * or from some position reached along the card's example line.
 */
function sequenceLegal(slug: string, fen: string, line: string[] | undefined, seq: Tok[]): boolean {
  const starts = [fen, START];
  if (line?.length) {
    const g = new Chess(fen);
    for (const s of line) {
      if (!tryMove(g, s)) break;
      starts.push(g.fen());
    }
  }
  const ex = EXAMPLE_LINES[slug];
  if (ex?.length) {
    const g = new Chess(fen);
    for (const s of ex) {
      if (!tryMove(g, s)) break;
      starts.push(g.fen());
    }
  }
  for (const ol of OPENING_LINES[slug] ?? []) {
    const g = new Chess();
    for (const s of ol) {
      if (!tryMove(g, s)) break;
      starts.push(g.fen());
    }
  }
  if (starts.some((f) => replay(f, seq) === seq.length)) return true;
  if (seq.length === 1) {
    const parts = fen.split(" ");
    parts[1] = parts[1] === "w" ? "b" : "w";
    parts[3] = "-";
    try {
      if (replay(parts.join(" "), seq) === 1) return true;
    } catch {
      /* invalid flipped position */
    }
  }
  return false;
}

/** Well-known opening lines quoted in cards, each replayed from the initial position. */
const EXAMPLE_LINES: Record<string, string[]> = {"ch-calc-blunder": ["Qxe5+", "Nxe5"], "ch-d-evergreen": ["Rxe7+", "Nxe7", "Qxd7+", "Kxd7", "Bf5+", "Ke8", "Bd7+", "Kf8", "Bxe7#"], "fork-drill": ["Nf3+", "Kd1", "Nxg1"], "pins-skewers": ["Rh2+", "Ke3", "Rxa2"], "skewer-intro": ["Rb2+", "Kd1", "Rb1+", "Kc2", "Rxh1"], "ch-d-viz-1": ["Qf8+", "Rxf8", "Rxf8#"], "ch-d-overload": ["Qd8+", "Qxd8", "Rxd8#"], "ch-d-opera-corr": ["Qb8+", "Nxb8", "Rd8#"], "ch-d-mix-disc": ["Nc7+", "Kf8", "Nxa8"], "ch-d-mix-back": ["Qe8+", "Rxe8", "Rxe8#"], "ch-d-lucena": ["Rf1+", "Kg6", "Rf4"], "ch-d-opera": ["Nxb5", "cxb5", "Bxb5+"], "ch-d-tal-attack": ["Qxf7", "Rxf7", "Nxf7+"]};
const OPENING_LINES: Record<string, string[][]> = {"ch-d-giuoco": [["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "c3", "Nf6", "d3", "d6", "O-O", "O-O", "Nbd2", "a6", "Bb3", "Ba7", "h3"]], "ch-d-evans-two": [["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "b4", "Bxb4", "c3", "Ba5", "d4", "exd4", "O-O"]], "ch-d-ruy-exch": [["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Bxc6", "dxc6", "O-O"]], "ch-d-ruy-closed": [["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "Nf6", "O-O", "Be7", "Re1", "b5", "Bb3", "d6", "c3", "O-O", "h3"]], "ch-d-ruy-berlin": [["e4", "e5", "Nf3", "Nc6", "Bb5", "Nf6", "O-O", "Nxe4", "d4", "Nd6", "Bxc6", "dxc6", "dxe5", "Nf5", "Qxd8+", "Kxd8"]], "ch-d-qgd": [["d4", "d5", "c4", "e6", "Nc3", "Nf6", "Bg5", "Be7", "e3", "O-O", "Nf3", "Nbd7", "Rc1", "c6"]], "ch-d-qga": [["d4", "d5", "c4", "dxc4", "Nf3", "Nf6", "e3", "e6", "Bxc4", "c5", "O-O", "a6"]], "ch-d-slav-idea": [["d4", "d5", "c4", "c6", "Nf3", "Nf6", "Nc3", "dxc4", "a4", "Bf5", "e3", "e6", "Bxc4", "Bb4", "O-O", "O-O"]], "ch-d-sic-open": [["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4"]], "ch-d-fr-advance": [["e4", "e6", "d4", "d5", "e5", "c5", "c3", "Nc6", "Nf3", "Qb6", "a3"]], "ch-d-fr-winawer": [["e4", "e6", "d4", "d5", "Nc3", "Bb4", "e5", "c5", "a3", "Bxc3+", "bxc3", "Ne7", "Qg4"]], "ch-d-caro-class": [["e4", "c6", "d4", "d5", "Nc3", "dxe4", "Nxe4", "Bf5", "Ng3", "Bg6", "h4", "h6", "Nf3", "Nd7", "h5", "Bh7", "Bd3", "Bxd3", "Qxd3"]], "ch-d-caro-adv": [["e4", "c6", "d4", "d5", "e5", "Bf5", "Nf3", "e6", "Be2", "c5", "O-O", "Nc6"]], "ch-d-kid-ideas": [["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "e4", "d6", "Nf3", "O-O", "Be2", "e5", "O-O", "Nc6", "d5", "Ne7"]], "ch-d-repertoire-build": [["e4", "e5", "Nf3", "Nc6", "Bc4"], ["d4", "d5"]], "ch-op-review": [["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5", "d5"]]};

describe("chess concept cards", () => {
  it("course has 189 lessons, 24 exams and 165 regular lessons", () => {
    expect(lessons).toHaveLength(189);
    expect(lessons.filter((l) => l.isExam)).toHaveLength(24);
    expect(regular).toHaveLength(165);
  });

  it("every regular chess lesson starts with a concept card in UK and EN", () => {
    const missing: string[] = [];
    for (const l of regular) {
      const c = l.exercises.find((e) => e.type === "concept") as ConceptLike | undefined;
      if (!c) {
        missing.push(l.slug);
        continue;
      }
      if (l.exercises[0]?.type !== "concept") missing.push(`${l.slug}: concept is not first`);
      for (const [k, v] of Object.entries({
        promptUk: c.promptUk,
        promptEn: c.promptEn,
        bodyUk: c.bodyUk,
        bodyEn: c.bodyEn,
      })) {
        if (!v || !v.trim()) missing.push(`${l.slug}: empty ${k}`);
      }
      if (l.slug !== "ch-transfer-mate-check" && (!c.keyPointsUk?.length || !c.keyPointsEn?.length))
        missing.push(`${l.slug}: no key points`);
    }
    expect(missing).toEqual([]);
  });

  it("authored cards cover every regular lesson except the pre-existing transfer card", () => {
    const slugs = new Set(regular.map((l) => l.slug));
    expect(Object.keys(CHESS_CONCEPT_CARDS)).toHaveLength(164);
    for (const slug of Object.keys(CHESS_CONCEPT_CARDS)) expect(slugs.has(slug), slug).toBe(true);
    expect(CHESS_CONCEPT_CARDS["ch-transfer-mate-check"]).toBeUndefined();
  });

  it("exams do not get an injected concept card", () => {
    for (const l of lessons.filter((x) => x.isExam)) {
      expect(l.exercises.some((e) => e.id === `${l.slug}-concept`), l.slug).toBe(false);
    }
  });

  it("every card has an example, a takeaway and a common mistake in both languages", () => {
    for (const [slug, c] of Object.entries(CHESS_CONCEPT_CARDS)) {
      expect(c.bodyUk, slug).toContain("Приклад.");
      expect(c.bodyUk, slug).toContain("Типова помилка:");
      expect(c.bodyEn, slug).toContain("Example.");
      expect(c.bodyEn, slug).toContain("Common mistake:");
      expect(c.bodyUk, slug).not.toMatch(/\.\.\./);
      expect(c.bodyEn, slug).not.toMatch(/\.\.\./);
    }
  });

  it("card ids are unique", () => {
    const ids = lessons.flatMap((l) => l.exercises.map((e) => e.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every card passes the shared exercise schema, keeping fen and lineSans", () => {
    for (const l of regular) {
      const c = l.exercises.find((e) => e.type === "concept")!;
      const parsed = exerciseSchema.safeParse(c);
      expect(parsed.success, `${l.slug}: ${parsed.success ? "" : JSON.stringify(parsed.error.issues)}`).toBe(true);
      if (parsed.success && (c as ConceptLike).fen) {
        expect((parsed.data as ConceptLike).fen).toBe((c as ConceptLike).fen);
      }
    }
  });

  it("every FEN on a card is a legal chess position", () => {
    const bad: string[] = [];
    for (const l of regular) {
      const c = l.exercises.find((e) => e.type === "concept") as ConceptLike;
      const fens = [c.fen, ...(c.bodyUk ?? "").matchAll(FEN_RE)].flatMap((x) => (typeof x === "string" ? [x] : x ? [x[0]] : []));
      for (const fen of fens) {
        if (!fen) continue;
        try {
          new Chess(fen);
        } catch {
          bad.push(`${l.slug}: ${fen}`);
        }
      }
      if (!c.fen && l.slug !== "ch-transfer-mate-check") bad.push(`${l.slug}: card has no board position`);
    }
    expect(bad).toEqual([]);
  });

  it("every example line and every move sequence in card text is legal", () => {
    const bad: string[] = [];
    let checked = 0;
    for (const l of regular) {
      const c = l.exercises.find((e) => e.type === "concept") as ConceptLike;
      if (!c.fen) continue;
      if (c.lineSans?.length) {
        checked++;
        const g = new Chess(c.fen);
        for (const san of c.lineSans) {
          if (!tryMove(g, san)) {
            bad.push(l.slug + ": line " + c.lineSans.join(" ") + " fails at " + san);
            break;
          }
        }
      }
      for (const text of [c.bodyUk ?? "", c.bodyEn ?? ""]) {
        for (const seq of sequences(text)) {
          checked++;
          if (!sequenceLegal(l.slug, c.fen, c.lineSans, seq)) bad.push(l.slug + ": " + seq.map((t) => t.san).join(" ") + " | " + c.fen);
        }
      }
    }
    expect(checked).toBeGreaterThan(100);
    expect(bad).toEqual([]);
  });

  it("every referenced opening line is legal from the initial position", () => {
    for (const [slug, ols] of Object.entries(OPENING_LINES)) {
      for (const ol of ols) {
        const g = new Chess();
        for (const san of ol) {
          expect(tryMove(g, san), slug + ": " + ol.join(" ") + " fails at " + san).toBe(true);
        }
      }
    }
  });

  it("every referenced example line is legal from the card position", () => {
    for (const [slug, ex] of Object.entries(EXAMPLE_LINES)) {
      const card = CHESS_CONCEPT_CARDS[slug];
      expect(card, slug).toBeDefined();
      const g = new Chess(card!.fen);
      for (const san of ex) {
        expect(tryMove(g, san), slug + ": " + ex.join(" ") + " fails at " + san).toBe(true);
      }
    }
  });

  it("chess exercises have no exact duplicate prompts", () => {
    const seen = new Map<string, string>();
    const dups: string[] = [];
    for (const l of lessons) {
      for (const e of l.exercises as (ConceptLike & { reviewOf?: string })[]) {
        if (e.type === "concept" || e.reviewOf) continue;
        const x = e as ConceptLike & { code?: string; sentence?: string };
        const key = [e.type, e.promptUk, x.code ?? "", x.sentence ?? "", e.fen ?? ""].join("|");
        const first = seen.get(key);
        if (first) dups.push(`${e.id} (${l.slug}) duplicates ${first}: ${e.promptUk}`);
        else seen.set(key, `${e.id} (${l.slug})`);
      }
    }
    expect(dups).toEqual([]);
  });
});
