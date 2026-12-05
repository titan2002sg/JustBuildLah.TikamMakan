# Tikam Makan

A mobile-first Singapore meal-decision web app for anyone tired of eating the same thing every day.

## What it does
1. **Pick your mood** (Tired, Stressed, Happy, Bored, Lazy, Adventurous).
2. **Optional 3-day check** — tick cuisines you've eaten recently to shrink them to the smallest slice (or remove them completely when feeling Adventurous).
3. **Live mood + weather weighted wheel** — fetches Singapore's official 2-hour weather forecast (`data.gov.sg`), uses **Gemini 4 Hydrogen** to weight all 12 cuisines from 1 to 3 with a short explanation, and draws each slice proportionally. Flip **Pure chaos** anytime to make all slices equal.
4. **Truly random spin** — flick the wheel or tap **SPIN**. Probability matches each slice's exact size.
5. **3 dish ideas + live Google Maps** — Gemini suggests 3 mood-matched dishes (never naming restaurants or stalls), and **Find [cuisine] near me** opens Google Maps near your GPS location or typed Singapore area/postal code.

## Running locally
```bash
export GEMINI_API_KEY="your-gemini-api-key"
python3 server.py
```
Then open `http://localhost:8000`.

## Deploying to Google Cloud Run
This repo includes a zero-dependency `Dockerfile`. Connect the repo in Google Cloud Run, set the `GEMINI_API_KEY` environment variable, and deploy.
