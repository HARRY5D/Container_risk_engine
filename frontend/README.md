# SmartContainer Risk Engine — Frontend

AI-powered container shipment risk intelligence dashboard built with Next.js 14 + Tailwind CSS.

---

## Quick Start (Dev)

```bash
# 1. Start the Flask ML API (from notebook root)
cd D:\JAVA\CODE\Projects\Nirma_Hackathon
python api.py

# 2. Start the frontend
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — it redirects to `/dashboard`.

---

## Pages

| Route | Description |
|---|---|
| `/dashboard` | Live risk intelligence dashboard with charts + alerts |
| `/predict` | Single container form — instant risk score + gauge |
| `/batch` | CSV upload → batch prediction → filterable table + charts |

---

## Full Docker Stack

```bash
cd D:\JAVA\CODE\Projects\Nirma_Hackathon\frontend

# Builds both Flask API + Next.js frontend
docker compose up --build
```

- Frontend: http://localhost:3000  
- Flask API: http://localhost:5000

---

## Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout (QueryClient, dark mode)
│   │   ├── page.tsx            # Redirects → /dashboard
│   │   ├── dashboard/page.tsx  # Main risk dashboard
│   │   ├── predict/page.tsx    # Single container analysis
│   │   └── batch/page.tsx      # CSV batch upload + results
│   ├── components/
│   │   ├── cards/MetricCard.tsx
│   │   ├── charts/
│   │   │   ├── RiskScoreGauge.tsx   # SVG dial gauge
│   │   │   └── RiskCharts.tsx       # Histogram, Pie, TopN, Dwell scatter
│   │   ├── tables/ContainerTable.tsx # TanStack Table w/ filters + export
│   │   ├── forms/ContainerForm.tsx   # react-hook-form
│   │   ├── BatchUpload.tsx           # react-dropzone CSV parser
│   │   ├── ContainerDetailDrawer.tsx # Slide-in detail panel
│   │   ├── Navbar.tsx
│   │   └── RiskBadge.tsx
│   ├── services/api.ts          # Axios client → Flask API
│   ├── hooks/usePrediction.ts   # React Query mutations
│   ├── types/container.ts       # TypeScript interfaces
│   ├── lib/utils.ts             # clsx + tailwind-merge helpers
│   └── data/demo.json           # Offline demo data
├── Dockerfile
├── docker-compose.yml
├── next.config.ts               # Rewrites /api/risk/* → Flask
├── tailwind.config.ts
└── .env.local
```

---

## API Integration

The frontend proxies all API calls through Next.js rewrites:

```
Browser → /api/risk/predict → Flask http://localhost:5000/api/predict
```

To point at a different backend host:

```bash
# .env.local
RISK_API_URL=http://your-flask-server:5000
```

---

## Features

- **Dashboard** — metric cards, risk histogram, pie chart, top-10 bar chart, dwell scatter, full sortable/filterable table  
- **Alerts banner** — containers with score > 85 shown at top  
- **Single predict** — animated gauge, confidence %, AI explanation  
- **Batch predict** — drag-drop CSV, progress, summary stats, export  
- **Detail drawer** — click any row for full risk breakdown + triggered flags  
- **Dark mode** — persisted in localStorage  
- **API health indicator** — shows online/offline status + feature count  
- **Demo mode** — works offline with seed data before API is started
