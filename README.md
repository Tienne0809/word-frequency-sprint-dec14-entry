# Fastest Top-10 Word Frequency Sprint

[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/Tienne0809/word-frequency-sprint-dec14-entry/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/Tienne0809/word-frequency-sprint-dec14-entry/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)


Entry for the make.fun bounty:
https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636

Finds the 10 most frequent lowercase ASCII words in a large text stream
with the least CPU time. Single-pass byte scan, a custom open-addressing
hash table keyed by offsets into the input buffer (repeated words allocate
nothing), and a bounded top-10 selection pass — no regex, no sorting the
full vocabulary, no per-occurrence string creation.

## Run

Node 22, standard library only:

```sh
node main.ts < input.txt
# or
node main.ts input.txt
```

Output is one `word count` line per result, at most 10 lines, ordered by
count descending with lexicographic order breaking ties.

Built for make.fun: https://make.fun
