import express from "express";
import cors from "cors";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import "dotenv/config";

const app = express();
const PORT = process.env.PORT || 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json({ limit: "2mb" }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype?.startsWith("image/")) cb(null, true);
    else cb(new Error("Please upload an image file."));
  }
});

// Crop-specific guidance
const cropTips = {
  tomato: "Inspect older and newer leaves, watering, drainage and leaf undersides. Yellowing can have several causes; do not apply pesticide until the cause is identified.",
  rice: "Check crop age, water level, leaf colour, spacing and signs of leaf folder, stem borer or disease lesions.",
  paddy: "Check crop age, water level, leaf colour, spacing and signs of leaf folder, stem borer or disease lesions.",
  wheat: "Inspect leaves for rust-like pustules, yellowing, lodging and moisture stress.",
  maize: "Inspect the whorl, stem and undersides of leaves for chewing damage, fall armyworm-like symptoms, spots and moisture stress.",
  corn: "Inspect the whorl, stem and undersides of leaves for chewing damage, fall armyworm-like symptoms, spots and moisture stress.",
  jowar: "Check leaves for shoot fly damage, leaf spots, moisture stress and crop growth stage.",
  bajra: "Inspect the crop for downy mildew-like symptoms, leaf spots, shoot damage and moisture stress.",
  ragi: "Check for blast-like lesions, leaf damage, weeds and moisture stress.",
  cotton: "Inspect leaf undersides and growing tips for sucking pests, leaf spots, wilting and boll damage.",
  sugarcane: "Inspect leaves, shoots and stems for yellowing, borers, red rot-like symptoms and water stress.",
  soybean: "Check yellowing patterns, root health, moisture stress, leaf spots and insect damage.",
  groundnut: "Inspect leaves for spots, yellowing and insect damage. Check pegging, pod development and soil moisture.",
  onion: "Check drainage, spacing, leaf colour and signs of thrips or fungal spots.",
  potato: "Inspect lower and upper leaves for spots, blight-like lesions, wilting and insect damage.",
  chilli: "Inspect leaves and fruits for curling, mites, thrips, aphids, spots and fruit damage.",
  pepper: "Inspect leaves and fruits for curling, mites, thrips, aphids, spots and fruit damage.",
  brinjal: "Inspect shoots and fruits for borer holes, wilting, leaf damage and sucking pests.",
  eggplant: "Inspect shoots and fruits for borer holes, wilting, leaf damage and sucking pests.",
  okra: "Check leaves and fruits for yellow vein mosaic-like symptoms, sucking pests and fruit borers.",
  grapes: "Inspect leaves, bunches and shoots for powdery growth, spots or insect activity.",
  mango: "Inspect new flush, leaves, flowers and fruits for spots, powdery growth, hoppers and fruit damage.",
  banana: "Check older and younger leaves, pseudostem, drainage and signs of leaf spots or wilt.",
  pomegranate: "Inspect leaves, flowers and fruits for spots, cracking, borer damage and moisture stress.",
  turmeric: "Check leaf yellowing, leaf spots, rhizome health, drainage and waterlogging.",
  ginger: "Check leaf yellowing, wilting, drainage and possible rhizome rot.",
  sunflower: "Check leaves and flower heads for spots, head damage, insects and moisture stress.",
  mustard: "Inspect leaves and pods for aphids, white rust-like symptoms and other leaf diseases.",
  chickpea: "Check leaves and pods for pod borer damage, wilt and leaf spots.",
  gram: "Check leaves and pods for pod borer damage, wilt and leaf spots.",
  cabbage: "Inspect leaves for caterpillars, holes, black rot-like symptoms and nutrient deficiency.",
  cauliflower: "Check leaves and curds for caterpillar damage, black rot-like symptoms and nutrient problems.",
  cucumber: "Inspect leaves for powdery mildew-like growth, downy mildew-like spots and fruit damage.",
  watermelon: "Check leaves and vines for wilting, mildew-like symptoms, fruit damage and irrigation stress.",
  okra: "Check leaves and fruits for yellow vein mosaic-like symptoms, sucking pests and fruit borers."
};

// Supported language names
const languageNames = {
  English: "English",
  Telugu: "Telugu",
  "Telugu (తెలుగు)": "Telugu",
  Marathi: "Marathi",
  "Marathi (मराठी)": "Marathi",
  Hindi: "Hindi",
  "Hindi (हिन्दी)": "Hindi",
  Kannada: "Kannada",
  "Kannada (ಕನ್ನಡ)": "Kannada",
  Tamil: "Tamil",
  "Tamil (தமிழ்)": "Tamil",
  Malayalam: "Malayalam",
  "Malayalam (മലയാളം)": "Malayalam",
  Bengali: "Bengali",
  "Bengali (বাংলা)": "Bengali",
  Gujarati: "Gujarati",
  "Gujarati (ગુજરાતી)": "Gujarati",
  Punjabi: "Punjabi",
  "Punjabi (ਪੰਜਾਬੀ)": "Punjabi",
  Urdu: "Urdu",
  Odia: "Odia",
  Assamese: "Assamese"
};

function getAiConfig() {
  const apiKey = process.env.AI_API_KEY;
  const baseUrl = (
    process.env.AI_BASE_URL || "https://api.openai.com/v1"
  ).replace(/\/$/, "");
  const model = process.env.AI_MODEL || "gpt-4o-mini";

  return { apiKey, baseUrl, model };
}

function cropGuidance(crop) {
  const key = String(crop || "").trim().toLowerCase();

  return cropTips[key] ||
    "Inspect the whole plant, affected leaves, stems, roots and nearby healthy plants. Note crop age, variety, soil type, recent irrigation, rainfall and when symptoms began. Ask a local agriculture officer or KVK for crop-specific confirmation before treatment.";
}

function demoReply(message, language, location, crop) {
  return [
    `Demo guidance for ${crop || "your crop"} in ${location || "your area"}:`,
    cropGuidance(crop),
    "Please share the crop age, affected plant part, when the symptoms started and a clear photo.",
    `Selected language: ${language}. Configure a working AI_API_KEY for AI-generated answers in that language.`
  ].join("\n\n");
}

// AI API connection
async function callChatCompletion({ messages, imageDataUrl }) {
  const { apiKey, baseUrl, model } = getAiConfig();

  if (!apiKey) return null;

  const userMessages = messages.map((message) => {
    if (message.role === "user" && imageDataUrl) {
      return {
        role: "user",
        content: [
          { type: "text", text: message.content },
          {
            type: "image_url",
            image_url: { url: imageDataUrl }
          }
        ]
      };
    }

    return message;
  });

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      messages: userMessages,
      temperature: 0.3,
      max_tokens: 900
    }),
    signal: AbortSignal.timeout(45000)
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(
      `AI provider returned ${response.status}: ${detail.slice(0, 500)}`
    );
  }

  const data = await response.json();

  return data.choices?.[0]?.message?.content || null;
}

// Health check
app.get("/api/health", (_req, res) => {
  const ai = getAiConfig();

  res.json({
    status: "ok",
    app: "KisanMitra AI",
    integrations: {
      ai: Boolean(ai.apiKey),
      weather: true,
      mandi: Boolean(process.env.DATA_GOV_IN_API_KEY)
    }
  });
});

// AI Chat API
app.post("/api/chat", async (req, res) => {
  const {
    message,
    language = "English",
    location = "",
    crop = "Tomato",
    history = []
  } = req.body || {};

  if (!String(message || "").trim()) {
    return res.status(400).json({
      error: "Please enter a question."
    });
  }

  const selectedLanguage =
    languageNames[language] || String(language || "English");

  const safeCrop = String(crop || "unspecified crop").slice(0, 100);
  const safeLocation = String(location || "not provided").slice(0, 150);

  try {
    const prior = Array.isArray(history)
      ? history.slice(-8).filter((item) =>
          ["user", "assistant"].includes(item.role) &&
          typeof item.content === "string"
        )
      : [];

    const prompt = [
      {
        role: "system",
        content: `You are KisanMitra AI, a careful agricultural information assistant for farmers in India.

MANDATORY LANGUAGE RULE:
The farmer selected ${selectedLanguage}.
Write your ENTIRE answer in ${selectedLanguage}.
Do not answer in English unless English is selected.
Understand regional languages, including Telugu written using English letters (Roman Telugu).
Use simple, natural language that farmers can understand.
Do not mix English explanations into regional-language answers.

FARMER CONTEXT:
Crop: ${safeCrop}
Location: ${safeLocation}

CROP SUPPORT:
Support all crops, not only tomato.
Examples include rice, paddy, wheat, maize, jowar, bajra, ragi, pulses, tur, gram, chickpea, cotton, sugarcane, soybean, groundnut, sunflower, mustard, onion, potato, tomato, chilli, brinjal, okra, cabbage, cauliflower, cucumber, watermelon, grapes, mango, banana, pomegranate, citrus, turmeric, ginger, tea, coffee and other Indian crops.

For the crop asked about, give relevant information about:
1. Suitable growing season and climate.
2. Soil preparation and sowing.
3. Seeds and spacing.
4. Irrigation and water management.
5. Fertilizers and nutrient deficiencies.
6. Common pests and diseases.
7. Prevention and safe treatment options.
8. Harvesting and storage.
9. Expected yield factors and market considerations.

Answer the farmer's actual question first.
Do not give irrelevant details.
If crop age, variety, location or symptoms are missing, ask a short follow-up question.
Never assume all crops need the same treatment.

SAFETY:
Do not invent pesticide doses, fertilizer quantities, diagnoses, live weather, live mandi prices or government scheme eligibility.
For chemical use, tell the farmer to follow the product label and local agriculture department or KVK guidance.
For serious disease or uncertain diagnosis, recommend a qualified local agriculture expert.
Clearly distinguish general guidance from verified live information.

Give practical, clear, step-by-step answers suitable for Indian farmers.`
      },
      ...prior,
      {
        role: "user",
        content: String(message).slice(0, 4000)
      }
    ];

    const aiReply = await callChatCompletion({
      messages: prompt
    });

    if (aiReply) {
      return res.json({
        reply: aiReply,
        mode: "ai",
        language: selectedLanguage
      });
    }

    return res.json({
      reply: demoReply(
        message,
        selectedLanguage,
        safeLocation,
        safeCrop
      ),
      mode: "demo",
      notice: "AI_API_KEY is not configured."
    });

  } catch (error) {
    console.error("AI chat error:", error.message);

    return res.status(502).json({
      reply: demoReply(
        message,
        selectedLanguage,
        safeLocation,
        safeCrop
      ),
      mode: "fallback",
      notice: "The AI service could not be reached. Check your API key and model."
    });
  }
});

// Crop image analysis
app.post(
  "/api/crop-advice",
  upload.single("image"),
  async (req, res) => {
    const crop = String(req.body?.crop || "unspecified crop");

    const language =
      languageNames[req.body?.language] ||
      req.body?.language ||
      "English";

    if (!req.file) {
      return res.status(400).json({
        error: "Please upload a crop photograph."
      });
    }

    const imageDataUrl =
      `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

    try {
      const prompt = [
        {
          role: "system",
          content: `You are a cautious crop-health assistant for Indian farmers.
Reply entirely in ${language}.
Use simple farmer-friendly language.
Support all crops, not only tomato.
Inspect the image and describe only visible signs.
Give up to three possible explanations.
Explain uncertainty and ask for missing context such as crop age and location.
Suggest safe non-chemical next steps.
Do not claim a definitive diagnosis.
Do not prescribe pesticide or fertilizer doses.
Recommend a local agriculture officer or KVK for treatment decisions.`
        },
        {
          role: "user",
          content: `The farmer reports this crop: ${crop}. Review the attached image. Describe visible symptoms, possible causes and safe next steps in ${language}.`
        }
      ];

      const aiReply = await callChatCompletion({
        messages: prompt,
        imageDataUrl
      });

      if (aiReply) {
        return res.json({
          advice: aiReply,
          mode: "ai-vision",
          language
        });
      }

      return res.json({
        advice: `The image was received, but AI image analysis is not configured. ${cropGuidance(crop)} A vision-capable AI model and valid API key are required for image analysis.`,
        mode: "demo"
      });

    } catch (error) {
      console.error("Crop vision error:", error.message);

      return res.status(502).json({
        advice: "The image was uploaded, but the AI vision service could not analyse it. Please try again later or consult a local agriculture expert.",
        mode: "fallback"
      });
    }
  }
);

// Live weather API
app.get("/api/weather", async (req, res) => {
  const location = String(
    req.query.location || "Nashik, Maharashtra, India"
  ).trim();

  try {
    const geoUrl = new URL(
      "https://geocoding-api.open-meteo.com/v1/search"
    );

    geoUrl.search = new URLSearchParams({
      name: location,
      count: "1",
      language: "en",
      format: "json"
    });

    const geoResponse = await fetch(geoUrl, {
      signal: AbortSignal.timeout(15000)
    });

    if (!geoResponse.ok) {
      throw new Error("Weather location search failed.");
    }

    const geo = await geoResponse.json();
    const place = geo.results?.[0];

    if (!place) {
      return res.status(404).json({
        error: `Could not find "${location}". Try a nearby city or district name.`
      });
    }

    const forecastUrl = new URL(
      "https://api.open-meteo.com/v1/forecast"
    );

    forecastUrl.search = new URLSearchParams({
      latitude: String(place.latitude),
      longitude: String(place.longitude),
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum",
      forecast_days: "5",
      timezone: "auto"
    });

    const forecastResponse = await fetch(forecastUrl, {
      signal: AbortSignal.timeout(15000)
    });

    if (!forecastResponse.ok) {
      throw new Error("Weather forecast provider is unavailable.");
    }

    const forecast = await forecastResponse.json();

    return res.json({
      mode: "live",
      location: [
        place.name,
        place.admin1,
        place.country
      ].filter(Boolean).join(", "),
      current: forecast.current,
      daily: forecast.daily,
      timezone: forecast.timezone,
      source: "Open-Meteo"
    });

  } catch (error) {
    console.error("Weather error:", error.message);

    return res.status(502).json({
      error: "Live weather is temporarily unavailable. Please try again later."
    });
  }
});

// Live mandi prices
app.get("/api/mandi", async (req, res) => {
  const apiKey = process.env.DATA_GOV_IN_API_KEY;
  const state = String(
    req.query.state || "Maharashtra"
  ).trim();

  const commodity = String(
    req.query.commodity || ""
  ).trim();

  const district = String(
    req.query.district || ""
  ).trim();

  if (!apiKey) {
    return res.status(503).json({
      error: "Live mandi data is not configured. Add DATA_GOV_IN_API_KEY to your server environment.",
      source: "data.gov.in"
    });
  }

  try {
    const params = new URLSearchParams({
      "api-key": apiKey,
      format: "json",
      limit: "100",
      "filters[state]": state
    });

    if (commodity) {
      params.set("filters[commodity]", commodity);
    }

    if (district) {
      params.set("filters[district]", district);
    }

    const url =
      `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?${params}`;

    const response = await fetch(url, {
      signal: AbortSignal.timeout(20000)
    });

    if (!response.ok) {
      throw new Error(`data.gov.in returned ${response.status}`);
    }

    const data = await response.json();

    const records = (data.records || [])
      .map((record) => ({
        state: record.state,
        district: record.district,
        market: record.market,
        commodity: record.commodity,
        variety: record.variety,
        date: record.arrival_date,
        minPrice: Number(record.min_price),
        maxPrice: Number(record.max_price),
        modalPrice: Number(record.modal_price),
        unit: "INR per quintal"
      }))
      .filter((record) =>
        Number.isFinite(record.modalPrice)
      );

    return res.json({
      mode: "live",
      source: "data.gov.in / AGMARKNET",
      count: records.length,
      records
    });

  } catch (error) {
    console.error("Mandi API error:", error.message);

    return res.status(502).json({
      error: "Live mandi prices are temporarily unavailable. Please retry later."
    });
  }
});

// Government schemes
app.get("/api/schemes", (_req, res) => {
  res.json({
    schemes: [
      {
        name: "PM-KISAN",
        url: "https://pmkisan.gov.in/"
      },
      {
        name: "Soil Health Card",
        url: "https://soilhealth.dac.gov.in/"
      },
      {
        name: "PM Fasal Bima Yojana",
        url: "https://pmfby.gov.in/"
      }
    ]
  });
});

// Production frontend
if (process.env.NODE_ENV === "production") {
  const distPath = path.resolve(__dirname, "../dist");

  app.use(express.static(distPath));

  app.get("*", (_req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

// Error handler
app.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      error: error.code === "LIMIT_FILE_SIZE"
        ? "Image must be 5 MB or smaller."
        : error.message
    });
  }

  return res.status(400).json({
    error: error.message || "Invalid request."
  });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`KisanMitra AI server listening on port ${PORT}`);
});