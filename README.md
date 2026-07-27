# asm quest

a small web app for learning x86-64 assembly without installing a full toolchain.

you get lessons, a code playground that actually runs instructions in the browser, a few practice tools, and some mini-games. progress (xp, levels, badges) stays in local storage.

## run it

```bash
npm install
npm run dev
```

open http://localhost:3000

## build

```bash
npm run build
npm run preview
```

## what's in here

- **lessons** — registers, stack, arithmetic, bitwise, strings, file i/o
- **playground** — write / run / step assembly, watch registers and stack
- **projects** — xor cipher, base converter, sorting visualiser
- **games** — match registers, decode instructions, bitwise and stack puzzles

## stack

vanilla js, vite, codemirror. no backend.

## deploy

point vercel at this repo. build: `npm run build`, output: `dist`. routing uses hash urls (`#/editor`), so it works as a static site.
