# Samyoj Website

Static marketing site for Samyoj. Site files live in `samyoj-homepage/`.

- [Official Samyoj website](https://samyoj.com/)
- [Product pricing](https://samyoj.com/pricing)
- [WhatsApp Business API provider comparison](https://samyoj.com/blog/top-7-whatsapp-business-api-providers)

## Deploy source of truth

**Production is Vercel.** Verified 2026-12-08: `https://samyoj.com/` returns `Server: Vercel`.

| Target | Role | Config |
|--------|------|--------|
| **Vercel** | Production | Project root = `samyoj-homepage`, config = `samyoj-homepage/vercel.json` |
| **GitHub Pages** | Manual mirror only, not production | `.github/workflows/main.yml`, `workflow_dispatch` only |

GitHub Pages cannot serve clean URLs (`/features` → `/features.html`) without a build step. The site links roughly 2,500 internal URLs in clean form, so a Pages deploy 404s on almost every internal link. The Pages workflow is kept as a manual-dispatch fallback and is deliberately not triggered by pushes.

`_redirects` (Netlify-style) and `serve.json` (local dev) mirror the Vercel rewrites. When you change a route, change all three.

## Prerequisites

- Node.js 18+

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). URL rewrites for local dev come from `samyoj-homepage/serve.json`.

If port 3000 is taken, `serve` fails loudly (`--no-port-switching`). Free the port rather than letting it drift to a random one.

## Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | Serve `samyoj-homepage` on port 3000 |
| `npm run seo:audit` | SEO audit. Exits 0 on critical-only, 1 with `--strict` |
| `npm run seo:audit -- --all` | Full report including INFO items |
| `npm run seo:audit -- --json` | Machine-readable output |
| `npm run build:css` | Minify the 5 entry CSS files in place |

`build:css` writes minified output over its own inputs (`--allow-overwrite`). That is intentional but destructive: after running it, the readable source is gone. See `docs/css-source-of-truth.md`.

## Layout

```
samyoj-homepage/    HTML pages, blog, legal, CSS, images
scripts/            Audit and maintenance scripts
docs/               Engineering notes and baselines
.github/workflows/  CI and the manual Pages mirror
video/              Local-only media, not deployed, not tracked
```
