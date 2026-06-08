import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Gemini Initialization
const genAI = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API Routes
app.post("/api/ai/enrich-place", async (req, res) => {
  try {
    const { lat, lng, name } = req.body;
    if (lat === undefined || lng === undefined) {
      return res.status(400).json({ error: "Coordinates are required to map location" });
    }

    const searchName = name || `Coordinate Locus [${parseFloat(lat).toFixed(4)}, ${parseFloat(lng).toFixed(4)}]`;

    const prompt = `As SARVATRA's Quantum Cartographer, analyze this geocoordinate and place name:
    Name: ${searchName}
    Latitude: ${lat}
    Longitude: ${lng}

    Create a highly detailed, cinematic, and accurate exploration profile for this location.
    Make sure to identify what TYPE of place it is (e.g., Monument, Park, Mall, Museum, Historical Site, Sacred Temple, Mountain Peak, Cafe, Landmark) and its IMPORTANCE (why it matters, its relevance, historical context, or local community/visitor significance).

    Your return MUST be a JSON object with:
    1. 'name': clean name of the place (e.g., 'Eiffel Tower', 'Central Park', 'Mall of America')
    2. 'city': the city or nearest town name
    3. 'country': country name
    4. 'lat': ${lat}
    5. 'lng': ${lng}
    6. 'desc': a cinematic 1-2 sentence overview of the location.
    7. 'image': a high quality, relevant Unsplash image URL matching the specific place type (e.g. scenic photography of that landmark, or high quality representative aesthetic view).
    8. 'facts': an array of exactly 3 unique, fascinating facts, milestones, or design characteristics.
    9. 'history': a paragraph discussing its historical or developmental background (when was it built, who built it, or how did it form).
    10. 'culture': a paragraph explaining its anthropological essence, cultural identity, or current place in people's lives today.
    11. 'landmarks': an array of 3 or 4 interesting neighboring spots, roads, or viewpoints.
    12. 'weather': a brief description of typical climate conditions.
    13. 'insights': 1-2 practical visitor or exploration recommendations (what to wear, what time to go, local etiquette).
    14. 'category': one of 'Adventure' | 'Devotional' | 'Nature' | 'Science' | 'Historical' based on what matches best.
    15. 'typeOfPlace': the type of the location (e.g., 'Monument', 'Park', 'Mall', 'Museum', 'Historical Site', 'Ancient Ruins', 'Scenic Lookout', 'Religious Site', etc.)
    16. 'importanceOfPlace': why this site carries significant historical, architectural, environmental, or cultural importance.

    Response MUST be valid JSON conforming strictly to the requested schema.`;

    const model = genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            name: { type: "string" },
            city: { type: "string" },
            country: { type: "string" },
            lat: { type: "number" },
            lng: { type: "number" },
            desc: { type: "string" },
            image: { type: "string" },
            facts: {
              type: "array",
              items: { type: "string" }
            },
            history: { type: "string" },
            culture: { type: "string" },
            landmarks: {
              type: "array",
              items: { type: "string" }
            },
            weather: { type: "string" },
            insights: { type: "string" },
            category: { type: "string" },
            typeOfPlace: { type: "string" },
            importanceOfPlace: { type: "string" }
          },
          required: [
            "name", "city", "country", "lat", "lng", "desc", "image", "facts", 
            "history", "culture", "landmarks", "weather", "insights", "category",
            "typeOfPlace", "importanceOfPlace"
          ]
        }
      }
    });

    const result = await model;
    res.json(JSON.parse(result.text));
  } catch (error) {
    console.error("Enrich Place Error:", error);
    res.status(500).json({ error: "Failed to dynamically enrich this location" });
  }
});

app.post("/api/ai/chat", async (req, res) => {
  try {
    const { message, context } = req.body;
    const model = genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        { text: `You are SARVATRA, a futuristic AI travel companion for the SARVATRA: Beyond Boundaries platform. 
        Your goal is to provide cinematic, insightful, and adventurous travel recommendations.
        Context: ${JSON.stringify(context)}` },
        { text: message }
      ],
      config: {
        temperature: 0.8,
        topP: 0.95,
      }
    });

    const result = await model;
    res.json({ text: result.text });
  } catch (error) {
    console.error("AI Chat Error:", error);
    res.status(500).json({ error: "Failed to generate AI response" });
  }
});

app.post("/api/ai/itinerary", async (req, res) => {
  try {
    const { destination, duration, interests } = req.body;
    const model = genAI.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `Generate a detailed, cinematic travel itinerary for ${duration} days in ${destination}. 
      Interests: ${interests.join(", ")}. 
      Format the output as a JSON object with 'title', 'summary', and 'days' (array of objects with 'day', 'activities').`,
      config: {
        responseMimeType: "application/json",
      }
    });

    const result = await model;
    res.json(JSON.parse(result.text));
  } catch (error) {
    console.error("Itinerary Error:", error);
    res.status(500).json({ error: "Failed to generate itinerary" });
  }
});

app.post("/api/ai/route-suggestion", async (req, res) => {
  try {
    const { origin, destination, preferences, history } = req.body;
    
    const prompt = `As SARVATRA's AI Route Optimizer, analyze this journey:
    Origin: ${JSON.stringify(origin)}
    Destination: ${JSON.stringify(destination)}
    Preferences: ${preferences.join(", ")}
    User History Context: ${JSON.stringify(history)}

    Goal: Suggest the most 'optimized' route (scenic, fastest, or balanced).
    Return a JSON object with:
    1. 'suggestedMode': one of ['car', 'bicycle', 'foot']
    2. 'strategy': a short name for the route (e.g., 'The Coastal Breeze', 'Urban Sprint')
    3. 'reasoning': a cinematic 1-2 sentence explanation.
    4. 'additionalWaypoints': an array of 0-2 coordinates (lat, lng) for scenic detours.
    
    Response MUST be valid JSON.`;

    const model = genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            suggestedMode: { type: "string" },
            strategy: { type: "string" },
            reasoning: { type: "string" },
            additionalWaypoints: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  lat: { type: "number" },
                  lng: { type: "number" },
                  name: { type: "string" }
                }
              }
            }
          },
          required: ["suggestedMode", "strategy", "reasoning"]
        }
      }
    });

    const result = await model;
    res.json(JSON.parse(result.text));
  } catch (error) {
    console.error("Route Suggestion Error:", error);
    res.status(500).json({ error: "Failed to generate route suggestion" });
  }
});

// Vite/Static Setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SARVATRA Server running on http://localhost:${PORT}`);
  });
}

startServer();
