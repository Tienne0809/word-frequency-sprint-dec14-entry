// Top-10 word frequency sprint entry (make.fun, program/v1 style, Node 22).
//
// Strategy: one byte-scan over the whole input, a custom open-addressing
// hash table keyed by (offset, length) into the input buffer so repeated
// words allocate nothing, then a bounded top-10 selection pass over the
// table. No regex, no sorting of the full vocabulary, no per-occurrence
// string creation.
//
// Word definition (verified against kit 2026-12-15): input is ASCII
// lowercase words a-z separated by whitespace. Maximal runs of ASCII
// letters; uppercase folds to lowercase; every other byte separates.
// Ranking: count descending, ties broken by word ascending (lexicographic),
// including at the 10th-place boundary.
// I/O (kit-verified): read the only file /input/<id>.in, write
// /output/<id>.out, one "word count" line per result, at most 10 lines.
// stdin is closed and stdout is not read in grading.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const inFiles: string[] = readdirSync("/input").filter((f) => f.endsWith(".in"));
const inName: string = inFiles[0];
const outPath: string = "/output/" + inName.slice(0, -3) + ".out";
const input: Buffer = readFileSync("/input/" + inName);

const n: number = input.length;
const bytes = new Uint8Array(input.buffer, input.byteOffset, n);

// --- hash table (parallel typed arrays, power-of-two capacity) ---
// Initial capacity ~ n/128 slots (clamped): big enough that typical
// vocabularies never trigger a rehash, small enough to stay cache-hot
// and cheap to zero. Measured on synthetic corpora against fixed sizes.
let cap: number = 256;
while (cap < 65536 && cap * 128 < n) cap <<= 1;
let mask: number = cap - 1;
let hashes = new Uint32Array(cap);
let starts = new Uint32Array(cap);
let lens = new Uint32Array(cap); // 0 = empty slot
let counts = new Uint32Array(cap);
let used: number = 0;
let growAt: number = (cap * 7) / 10;

function grow(): void {
  const oldHashes = hashes;
  const oldStarts = starts;
  const oldLens = lens;
  const oldCounts = counts;
  cap <<= 1;
  mask = cap - 1;
  growAt = (cap * 7) / 10;
  hashes = new Uint32Array(cap);
  starts = new Uint32Array(cap);
  lens = new Uint32Array(cap);
  counts = new Uint32Array(cap);
  for (let i = 0; i < oldLens.length; i++) {
    const l = oldLens[i];
    if (l === 0) continue;
    const h = oldHashes[i];
    let slot = h & mask;
    while (lens[slot] !== 0) slot = (slot + 1) & mask;
    hashes[slot] = h;
    starts[slot] = oldStarts[i];
    lens[slot] = l;
    counts[slot] = oldCounts[i];
  }
}

// --- single scan, table insert inlined into the loop ---
// Inlining (vs a per-word insert() call) and the final hash mix were both
// measured wins on synthetic corpora; dropping the mix caused severe
// clustering in the low slot bits. The i <= n sentinel flushes a trailing
// word at EOF through the same code path.
let wordStart = -1;
let hash = 0;
for (let i = 0; i <= n; i++) {
  let c = i < n ? bytes[i] : 32;
  if (c >= 97 && c <= 122) {
    if (wordStart < 0) {
      wordStart = i;
      hash = 2166136261;
    }
    hash = Math.imul(hash ^ c, 16777619);
    continue;
  }
  if (c >= 65 && c <= 90) {
    c += 32;
    if (wordStart < 0) {
      wordStart = i;
      hash = 2166136261;
    }
    hash = Math.imul(hash ^ c, 16777619);
    continue;
  }
  if (wordStart < 0) continue;
  const len = i - wordStart;
  // Final mix so low bits (used for slotting) depend on the whole word.
  let h = hash ^ len;
  h = Math.imul(h ^ (h >>> 16), 2246822519);
  h ^= h >>> 13;
  h >>>= 0;
  let slot = h & mask;
  for (;;) {
    const l = lens[slot];
    if (l === 0) {
      hashes[slot] = h;
      starts[slot] = wordStart;
      lens[slot] = len;
      counts[slot] = 1;
      used++;
      if (used >= growAt) grow();
      break;
    }
    if (l === len && hashes[slot] === h) {
      // Byte-compare against the stored occurrence, folding A-Z on the
      // rare mismatch path only (the common path is already lowercase).
      const s = starts[slot];
      let eq = true;
      for (let j = 0; j < len; j++) {
        let a = bytes[s + j];
        let b = bytes[wordStart + j];
        if (a !== b) {
          if (a >= 65 && a <= 90) a += 32;
          if (b >= 65 && b <= 90) b += 32;
          if (a !== b) {
            eq = false;
            break;
          }
        }
      }
      if (eq) {
        counts[slot]++;
        break;
      }
    }
    slot = (slot + 1) & mask;
  }
  wordStart = -1;
}

// --- bounded top-10 selection: count desc, word asc on ties ---
const TOP = 10;
const topSlots = new Int32Array(TOP).fill(-1);
let topSize = 0;

// Lexicographic compare of two table entries by folded bytes.
// Returns <0 if entry a sorts before entry b.
function compareWords(a: number, b: number): number {
  const sa = starts[a];
  const sb = starts[b];
  const la = lens[a];
  const lb = lens[b];
  const m = la < lb ? la : lb;
  for (let i = 0; i < m; i++) {
    let ca = bytes[sa + i];
    let cb = bytes[sb + i];
    if (ca >= 65 && ca <= 90) ca += 32;
    if (cb >= 65 && cb <= 90) cb += 32;
    if (ca !== cb) return ca - cb;
  }
  return la - lb;
}

// True if entry a ranks strictly ahead of entry b.
function ahead(a: number, b: number): boolean {
  if (counts[a] !== counts[b]) return counts[a] > counts[b];
  return compareWords(a, b) < 0;
}

for (let slot = 0; slot < cap; slot++) {
  if (lens[slot] === 0) continue;
  if (topSize === TOP) {
    const worst = topSlots[TOP - 1];
    // Fast reject on count alone; lex compare only on an exact tie.
    if (counts[slot] < counts[worst]) continue;
    if (counts[slot] === counts[worst] && compareWords(slot, worst) >= 0) {
      continue;
    }
  }
  // Insertion into the small ranked array.
  let pos = topSize < TOP ? topSize : TOP - 1;
  while (pos > 0 && ahead(slot, topSlots[pos - 1])) {
    topSlots[pos] = topSlots[pos - 1];
    pos--;
  }
  topSlots[pos] = slot;
  if (topSize < TOP) topSize++;
}

// --- output ---
let out = "";
for (let i = 0; i < topSize; i++) {
  const slot = topSlots[i];
  const s = starts[slot];
  const l = lens[slot];
  let word = "";
  for (let j = 0; j < l; j++) {
    let c = bytes[s + j];
    if (c >= 65 && c <= 90) c += 32;
    word += String.fromCharCode(c);
  }
  out += word + " " + counts[slot] + "\n";
}
mkdirSync("/output", { recursive: true });
writeFileSync(outPath, out);
