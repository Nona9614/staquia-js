# Staquia: a full gap

Moving items again and again into the same gap makes the new positions longer. Before they get too long, `move` returns
an `Err` and changes nothing; `repair` spaces the positions around the gap again and returns the rows to save.

[Open in StackBlitz](https://stackblitz.com/github/Nona9614/staquia-js/tree/master/examples/full-gap?file=src%2Fmain.ts)

Locally: `pnpm install`, then `pnpm run dev`.
