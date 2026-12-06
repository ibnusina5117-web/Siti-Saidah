import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

// Dedicated v1beta client for Gemini TTS (speechMetadata & speechConfig require v1beta)
const ttsAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

const ALLOWED_VOICES = new Set(["Puck", "Charon", "Kore", "Fenrir", "Zephyr"]);
const audioCache = new Map<string, string>();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/tts", async (req, res) => {
    try {
      const { text, voiceName = "Kore", slow = false } = req.body ?? {};

      if (typeof text !== "string" || !text.trim() || text.length > 400) {
        return res.status(400).json({ error: "Valid Arabic text (1-400 chars) is required." });
      }

      const safeVoice = ALLOWED_VOICES.has(voiceName) ? voiceName : "Kore";
      const cacheKey = `${safeVoice}::${slow ? "slow" : "normal"}::${text.trim()}`;

      const cached = audioCache.get(cacheKey);
      if (cached) {
        return res.json({ audioBase64: cached, mimeType: "audio/wav", cached: true });
      }

      if (!ttsAi) {
        return res.status(503).json({
          error: "Gemini API key is not configured on the server.",
        });
      }

      const styleInstruction = slow
        ? "Clear, slow, deliberate Modern Standard Arabic teacher articulating every short vowel (fatha, kasra, damma) distinctly"
        : "Warm, natural, clear Modern Standard Arabic speaker in an everyday polite conversation";

      const response = await ttsAi.models.generateContent({
        model: "gemini-3.8-flash-lite-tts",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: text.trim(),
                speechMetadata: {
                  style: styleInstruction,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: safeVoice },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        return res.status(502).json({ error: "No audio returned from TTS model." });
      }

      // Limit in-memory cache size politely
      if (audioCache.size > 150) {
        const firstKey = audioCache.keys().next().value;
        if (firstKey) audioCache.delete(firstKey);
      }
      audioCache.set(cacheKey, base64Audio);

      return res.json({
        audioBase64: base64Audio,
        mimeType: "audio/wav",
        cached: false,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to synthesize speech.";
      console.error("TTS generation error:", message);
      return res.status(500).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Al-Hiwar Studio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
