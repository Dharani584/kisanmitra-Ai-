# KisanMitra AI

A voice-first agricultural assistance prototype for Indian farmers.

## Features in this prototype

- Responsive farmer dashboard with assistant, crop health, weather, mandi and schemes sections.
- Browser speech recognition and speech synthesis where supported, with language selection.
- Optional AI conversations and vision-based crop image analysis through an OpenAI-compatible Chat Completions API.
- Live weather lookup and five-day forecast through Open-Meteo (no API key required for the public non-commercial endpoint).
- Optional live AGMARKNET mandi prices through the data.gov.in API (requires an API key).
- Clear demo fallbacks when optional AI or market credentials are missing.
- Official links for selected farmer schemes.
- Docker Compose setup that starts the application on port 3000 without API keys or a `.env` file.

## Requirements

- Node.js 20+ and npm for local development.
- Docker Desktop with Docker Compose for the Scaler-style container run.

## Run with Docker (recommended for evaluation)

From the project root:

```bash
docker compose up --build
```

Open:

```text
http://localhost:3000
```

Stop:

```bash
docker compose down
```

## Run locally for development

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The Express API runs on port 3000. For the Vite development proxy, add the following to `vite.config.js` if needed:

```js
server: {
  host: "0.0.0.0",
  port: 5173,
  proxy: { "/api": "http://localhost:3000" }
}
```

## API routes

- `GET /api/health`
- `POST /api/chat`
- `POST /api/crop-advice`
- `GET /api/weather`
- `GET /api/mandi`
- `GET /api/schemes`

## Optional integrations

Copy `.env.example` to `.env` for local use and configure only the services you want. The application must also start when `.env` is absent.

- `AI_API_KEY`: enables AI text and image analysis. The configured model must support image inputs for crop-photo analysis.
- `AI_BASE_URL`: OpenAI-compatible API base URL; defaults to `https://api.openai.com/v1`.
- `AI_MODEL`: model name; defaults to `gpt-4o-mini`.
- `DATA_GOV_IN_API_KEY`: enables the data.gov.in AGMARKNET resource for reported mandi prices.
- `PORT`: server port; defaults to 3000.

Never commit `.env` or API keys to GitHub. Use hosting-provider environment settings for deployed secrets.

## Important prototype limitations

- Without `AI_API_KEY`, chat and crop image analysis use clearly labelled fallback guidance, not an AI model.
- Voice recognition and spoken playback depend on browser support, permissions and installed language packs.
- Weather is fetched live from Open-Meteo; forecasts are estimates and should be checked against local advisories.
- Mandi data requires a data.gov.in API key and depends on the upstream dataset's availability and update schedule.
- Crop image analysis is an AI-assisted indication, not a definitive diagnosis. Confirm treatment decisions with a qualified local agriculture expert.
- Scheme descriptions are introductory. Confirm eligibility, dates and terms on official government websites.

## GitHub checklist for Scaler

1. Create a **public** GitHub repository named `kisanmitra-ai`.
2. Upload the project files and folders, including `Dockerfile`, `docker-compose.yml`, `.env.example`, `package.json`, `client/` and `server/`.
3. Do not upload `.env`, API secrets, or `node_modules`.
4. Test from a clean checkout with `docker compose up --build`.
5. Confirm `http://localhost:3000` shows the KisanMitra AI main screen.

## Future integrations

Connect AI, live weather and market data through backend routes using environment variables. Keep the app bootable when optional credentials are missing.


## Data provider references

- Open-Meteo forecast and geocoding services: https://open-meteo.com/en/docs and https://open-meteo.com/en/docs/geocoding-api
- Government of India AGMARKNET mandi dataset: https://data.gov.in/catalog/current-daily-price-various-commodities-various-markets-mandi
- Government of India variety-wise daily market price dataset: https://data.gov.in/resource/variety-wise-daily-market-prices-data-commodity

Weather and mandi responses are external data and may be unavailable or delayed. Show the source and date returned by the provider where possible.
