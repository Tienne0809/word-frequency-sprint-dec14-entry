# Fastest Top-10 Word Frequency Sprint

[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/Tienne0809/word-frequency-sprint-dec14-entry/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/Tienne0809/word-frequency-sprint-dec14-entry/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

Entry for the make.fun bounty:
https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636

Finds the 10 most frequent lowercase ASCII words in a large text stream
with the least CPU time. One byte scan packs each word base-27 into an
integer as it is read: words of up to four letters are counted by direct
indexing into a flat counter array (no hashing, no probing, no string
allocation), longer words go to a custom open-addressing table keyed by
the packed integer with exact byte comparison, and the top 10 are picked
by a native typed-array sort of the vocabulary counts. No regex, no
per-occurrence strings, no sorting of the full vocabulary.

## Run

Node 22, standard library only. In grading it reads the only
`/input/<id>.in` file and writes `/output/<id>.out`:

```sh
node main.mjs
# local check (argv file or stdin also accepted):
node main.mjs input.txt
node main.ts input.txt
```

Output is one `word count` line per result, at most 10 lines, ordered by
count descending with lexicographic order breaking ties.

Built for make.fun: https://make.fun
