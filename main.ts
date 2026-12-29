import { readdirSync, readFileSync, writeFileSync } from "node:fs";

// Keep the last copy of every distinct line, in order of last occurrence.
// Walk the file backwards: the first time a line is met from the end is
// its last occurrence. Kept lines are compacted into the tail of the same
// buffer (last kept line at the very end), so the answer is one slice.
// Lines are compared byte-exactly; the hash only picks a bucket.

const name = readdirSync("/input")[0];
const buf = readFileSync("/input/" + name);
const n = buf.length;
const u8 = new Uint8Array(buf.buffer, buf.byteOffset, n);

// Size the table from a sample: count LFs in the first chunk to estimate
// the line count, then take a power of two a bit above it. The table
// still grows if the estimate was low (or nearly every line is distinct).
let cap = 1024;
{
  const sample = n < 32768 ? n : 32768;
  let lf = 0;
  for (let i = 0; i < sample; i++) if (u8[i] === 10) lf++;
  const estLines = sample > 0 ? (lf * n) / sample : 0;
  while (cap < estLines * 1.25 && cap < 4194304) cap <<= 1;
}
let mask = cap - 1;
let starts = new Int32Array(cap).fill(-1); // start of kept copy, -1 = empty
let lens = new Int32Array(cap); // line length including its LF
let hashes = new Uint32Array(cap);
let count = 0;
let growAt = (cap * 7) / 10;

let w = n; // kept lines occupy buf[w..n]
let e = n; // current line is buf[s..e], LF at e-1

while (e > 0) {
  // Scan backwards to the previous LF, hashing the line's bytes.
  let h = 0x811c9dc5;
  let i = e - 2;
  for (; i >= 0; i--) {
    const b = u8[i];
    if (b === 10) break;
    h = Math.imul(h ^ b, 0x01000193);
  }
  const s = i + 1;
  const len = e - s;

  // Mix so short / similar lines spread over the table.
  let x = h ^ len;
  x ^= x >>> 16;
  x = Math.imul(x, 0x45d9f3b);
  x ^= x >>> 16;
  x >>>= 0;

  let idx = x & mask;
  let dup = false;
  while (starts[idx] !== -1) {
    if (hashes[idx] === x && lens[idx] === len) {
      const ds = starts[idx];
      let same = true;
      for (let j = 0; j < len - 1; j++) {
        if (u8[s + j] !== u8[ds + j]) { same = false; break; }
      }
      if (same) { dup = true; break; }
    }
    idx = (idx + 1) & mask;
  }

  if (!dup) {
    if (count >= growAt) {
      // Grow and rehash before inserting.
      const oldStarts = starts, oldLens = lens, oldHashes = hashes;
      cap <<= 1;
      mask = cap - 1;
      growAt = (cap * 7) / 10;
      starts = new Int32Array(cap).fill(-1);
      lens = new Int32Array(cap);
      hashes = new Uint32Array(cap);
      for (let k = 0; k < oldStarts.length; k++) {
        if (oldStarts[k] !== -1) {
          let p = oldHashes[k] & mask;
          while (starts[p] !== -1) p = (p + 1) & mask;
          starts[p] = oldStarts[k];
          lens[p] = oldLens[k];
          hashes[p] = oldHashes[k];
        }
      }
      idx = x & mask;
      while (starts[idx] !== -1) idx = (idx + 1) & mask;
    }
    const dest = w - len;
    if (dest !== s) {
      if (len <= 32) {
        for (let j = len - 1; j >= 0; j--) u8[dest + j] = u8[s + j];
      } else {
        u8.copyWithin(dest, s, e);
      }
    }
    starts[idx] = dest;
    lens[idx] = len;
    hashes[idx] = x;
    count++;
    w = dest;
  }
  e = s;
}

writeFileSync("/output/" + name.slice(0, -3) + ".out", u8.subarray(w, n));
