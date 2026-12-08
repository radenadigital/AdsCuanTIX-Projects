import express from "express";
import type { NextFunction, Request, Response } from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  analyzePerformanceServer,
  chatWithAnalyzerServer,
  editAdImageServer,
  formatApiError,
  generateAdImageServer,
  generateAdStrategyServer,
  generateAestheticProductPhotoServer,
  generateAudioServer,
  generateCopyVariationsServer,
  generateLandingPageStructureServer,
  generateTestimonialImageServer,
  generateVideoPromptServer,
  generateVideoScriptServer,
} from "./server/gemini.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

async function startServer() {
  const app = express();

  app.use(express.json({ limit: "25mb" }));

  const wrap =
    (handler: (req: Request, res: Response) => Promise<void>) =>
    async (req: Request, res: Response) => {
      try {
        await handler(req, res);
      } catch (err) {
        const { statusCode, message } = formatApiError(err);
        res.status(statusCode).json({ error: message });
      }
    };

  app.post(
    "/api/gemini/analyze",
    wrap(async (req, res) => {
      const results = await analyzePerformanceServer(req.body?.filesData);
      res.json({ results });
    })
  );

  app.post(
    "/api/gemini/chat",
    wrap(async (req, res) => {
      const text = await chatWithAnalyzerServer(
        req.body?.contextData,
        req.body?.userMessage,
        req.body?.chatHistory
      );
      res.json({ text });
    })
  );

  app.post(
    "/api/gemini/testimonial-image",
    wrap(async (req, res) => {
      const imageUrl = await generateTestimonialImageServer(req.body ?? {});
      res.json({ imageUrl });
    })
  );

  app.post(
    "/api/gemini/product-photo",
    wrap(async (req, res) => {
      const imageUrl = await generateAestheticProductPhotoServer(req.body ?? {});
      res.json({ imageUrl });
    })
  );

  app.post(
    "/api/gemini/ad-image",
    wrap(async (req, res) => {
      const imageUrl = await generateAdImageServer(req.body ?? {});
      res.json({ imageUrl });
    })
  );

  app.post(
    "/api/gemini/edit-ad-image",
    wrap(async (req, res) => {
      const imageUrl = await editAdImageServer(
        req.body?.base64Image,
        req.body?.prompt,
        req.body?.aspectRatio
      );
      res.json({ imageUrl });
    })
  );

  app.post(
    "/api/gemini/video-prompt",
    wrap(async (req, res) => {
      const text = await generateVideoPromptServer(req.body ?? {});
      res.json({ text });
    })
  );

  app.post(
    "/api/gemini/audio",
    wrap(async (req, res) => {
      const audio = await generateAudioServer(req.body?.text, req.body?.voiceName);
      res.json(audio);
    })
  );

  app.post(
    "/api/gemini/copy-variations",
    wrap(async (req, res) => {
      const results = await generateCopyVariationsServer(req.body ?? {});
      res.json({ results });
    })
  );

  app.post(
    "/api/gemini/video-script",
    wrap(async (req, res) => {
      const text = await generateVideoScriptServer(req.body ?? {});
      res.json({ text });
    })
  );

  app.post(
    "/api/gemini/landing-page",
    wrap(async (req, res) => {
      const text = await generateLandingPageStructureServer(req.body ?? {});
      res.json({ text });
    })
  );

  app.post(
    "/api/gemini/ad-strategy",
    wrap(async (req, res) => {
      const text = await generateAdStrategyServer(req.body ?? {});
      res.json({ text });
    })
  );

  app.use("/api", (req, res) => {
    res.status(404).json({
      error: `Endpoint API tidak ditemukan: ${req.method} ${req.originalUrl}`,
    });
  });

  // Return JSON errors for malformed JSON or oversized payloads on /api routes
  app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith("/api/")) {
      if (err?.type === "entity.too.large") {
        res.status(413).json({ error: "Ukuran payload gambar/data terlalu besar (maks 25MB)." });
        return;
      }
      if (err instanceof SyntaxError && "body" in err) {
        res.status(400).json({ error: "Format body JSON tidak valid." });
        return;
      }
      const { statusCode, message } = formatApiError(err);
      res.status(statusCode).json({ error: message });
      return;
    }
    next(err);
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*splat", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AdsCuanTIX server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
