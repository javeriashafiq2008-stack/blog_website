# Readium — Frontend

React 19 + Vite + Material UI client for the Readium blog.

The full project documentation (demo mode, demo accounts, XAMPP backend setup, and Vercel deployment) lives in the [root README](../README.md).

## Quick start

```bash
npm install
copy .env.example .env   # optional (macOS/Linux: cp .env.example .env)
npm run dev
```

- Local API: `http://localhost:3000/blogapp`
- Dev server: `http://localhost:5173`
- Demo mode: run with `?demo=1`, or set `VITE_DEMO_MODE=true`, or build without `VITE_API_URL`

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | ESLint |
| `npm run test:demo` | Headless smoke test of the demo data layer |

## Vercel

Deploy this folder as the Vercel Root Directory. `vercel.json` handles SPA rewrites. With no environment variables the build runs entirely on the bundled demo content.
