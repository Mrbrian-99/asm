# ASM Quest

Interactive x86-64 assembly learning app: lessons, code playground, practice projects, and mini-games.

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000/

## Production build

```bash
npm run build
npm run preview
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm test` | Simulator unit + stress checks |
| `npm run test:e2e` | Headless Chrome route smoke tests |

## Deploy (Vercel)

1. Import this GitHub repo in Vercel
2. Framework preset: Vite (or use `vercel.json`)
3. Build command: `npm run build`
4. Output directory: `dist`

Routing uses hash URLs (`#/lesson/registers`), so client navigation works without server path rewrites.
