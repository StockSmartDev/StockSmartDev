StockSmart — Landing Scaffold

This repository is a scaffold for the StockSmart landing site and minimal API stubs.

Local dev (install deps):

```powershell
npm install
npm run dev # starts vite on :5173
npm run dev:api # starts minimal express api on :4000
```

Available scripts:
- `npm run dev` - frontend dev (Vite)
- `npm run dev:api` - starts the local API server (Express stub)
- `npm run build` - build frontend
- `npm run preview` - preview build

Notes:
- Replace assets in `/public/assets` or `/assets` as needed: `logo.svg`, `hero-placeholder.png`, `demo-poster.png`, marquee images `m1.png..m5.png`.
- Add `MAILERLITE_API_KEY` as env var and implement server-side call in `server/index.js` for production.
- PDF generation: recommended server-side rendering with Puppeteer; a stub endpoint exists at `/api/generate-report`.

Design tokens are in `src/styles/tailwind.css` and `tailwind.config.cjs`.

Accessibility & testing:
- Vitest included for unit tests. Run `npm test` to run the basic calculator test.
- Integrate axe-core and CI as next steps.
