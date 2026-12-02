# SolarVision AI — Rooftop Solar Intelligence (Google Gemini + Cloud Run)

SolarVision AI helps Indian homeowners, housing societies, and small businesses evaluate rooftop solar potential using real satellite/geospatial data, transparent financial & carbon math, and a multilingual **Google Gemini API** advisor (English, हिन्दी, मराठी).

## Features
- **Geospatial Rooftop Measurement:** Esri World Imagery, OpenStreetMap Nominatim search, Overpass building footprints, and custom polygon drawing (`Leaflet` + `Leaflet.Draw`).
- **Solar Resource & Financial Model:** NASA POWER solar climatology (with transparent engineering fallback), capacity (`kWp`), 550 Wp panel count, capex, annual savings, payback period, and optional monthly bill offset.
- **Environmental Impact:** Annual CO₂ avoided, 25-year lifetime CO₂ reduction, and tree equivalents.
- **Google Gemini AI Solar Advisor (`@google/genai`):**
  - Structured AI explanations & prioritized recommendations (`POST /api/ai/analyze`).
  - Interactive multi-turn Q&A assistant (`POST /api/ai/chat`).
- **Multilingual UI & AI Responses:** Switch seamlessly between **English**, **Hindi (हिन्दी)**, and **Marathi (मराठी)**.
- **Project History & Reports:** Browser persistence (`localStorage`), client-side PDF export (`jsPDF`), and print-ready multilingual PDF view.

## Prerequisites
- Node.js 20+
- A Google AI Studio API key (`GEMINI_API_KEY`) from [Google AI Studio](https://aistudio.google.com/apikey)

## Local Setup
1. Copy `.env.example` to `.env` and add your real Google AI Studio key:
   ```bash
   cp .env.example .env
   ```
   Edit `.env`:
   ```env
   GEMINI_API_KEY=your_real_gemini_api_key
   GEMINI_MODEL=gemini-3.5-flash-lite
   PORT=8080
   ```
2. Install dependencies and start the server:
   ```bash
   npm install
   npm start
   ```
3. Open `http://localhost:8080`.

## Security Notes
- `GEMINI_API_KEY` is read **only on the server** (`server.js`) and never exposed to client-side JavaScript.
- `.env` is listed in `.gitignore` and `.dockerignore` so secrets are never committed to your public repo or baked into Docker images.
- Only public frontend folders (`/css`, `/js`, `/pages`, `index.html`) are served over HTTP.

## Deploy to Google Cloud Run
Using Google Cloud CLI (`gcloud`):
```bash
gcloud run deploy solarvision-ai \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars "GEMINI_MODEL=gemini-3.5-flash-lite" \
  --set-env-vars "GEMINI_API_KEY=YOUR_GOOGLE_AI_STUDIO_KEY"
```
(For production, store `GEMINI_API_KEY` in Google Cloud Secret Manager and mount it with `--set-secrets`.)
