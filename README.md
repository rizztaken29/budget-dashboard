# Budget Dashboard

A personal budget and expense dashboard built with React, Vite, Tailwind CSS and Recharts.

- Income, fixed expenses, flexible budget and a €320/month savings goal
- Category caps with progress bars
- Two-account balance tracking (Expatrio / Deutsche Bank) with a recurring bill schedule
- Donut chart and six-month trend
- All data persists in your browser's `localStorage`

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173/

## Build

```bash
npm run build     # outputs to dist/
npm run preview   # serve the production build
```

## Deploy

Push to `main` — the GitHub Actions workflow in `.github/workflows/deploy.yml`
builds and publishes to GitHub Pages automatically.
