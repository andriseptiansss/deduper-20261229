[![make.fun · u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/andriseptiansss/deduper-20261229/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133/andriseptiansss/deduper-20261229/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-last-line-deduper-fastest-node-36dbe133)

# Last-line deduper

Keeps one copy of every distinct line in a text file: the last one, in the
order those last copies appear. Lines are compared byte for byte, so a
trailing blank, a capital letter, or a differently composed accent makes
a different line. Only LF ends a line.

## How it works

`main.ts` reads the one file in `/input` and writes `/output/<id>.out`.
It walks the buffer backwards, hashing each line as it scans for the
previous LF. The first time a line is met from the end is its last
occurrence, so new lines are kept and repeats are dropped. Kept lines are
compacted into the tail of the same buffer, which puts them in the right
order with no second allocation; the answer is that tail.

Seen lines live in a small open-addressing hash table over typed arrays
(start, length, hash). The hash only picks the bucket: a match still
compares every byte, so hash collisions can't merge two different lines.
The table is sized from a sample of the file and doubles if it fills up.

## Run

```sh
node main.ts
```

Node.js built-in modules only, nothing to install.
