import { GoogleGenAI, Type } from "@google/genai";

const USER_AGENT_HEADERS = {
  "User-Agent": "aistudio-build",
};

const TEXT_MODEL = "gemini-4-hydrogen";
const TEXT_FALLBACK_MODEL = "gemini-3.1-flash-lite";
const IMAGE_MODEL = "gemini-3.1-flash-lite-image";
const TTS_MODEL = "gemini-3.8-flash-lite-tts";

let cachedAi: GoogleGenAI | null = null;
let cachedTtsAi: GoogleGenAI | null = null;
let cachedApiKey: string | undefined;

function ensureApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      "GEMINI_API_KEY belum tersedia di server. Silakan atur melalui Settings > Secrets."
    ) as Error & { statusCode?: number };
    err.statusCode = 500;
    throw err;
  }
  return apiKey;
}

function getAiClients(): { ai: GoogleGenAI; ttsAi: GoogleGenAI } {
  const apiKey = ensureApiKey();
  if (!cachedAi || !cachedTtsAi || cachedApiKey !== apiKey) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: USER_AGENT_HEADERS,
      },
    });
    // speechMetadata and speechConfig require v1beta on SDK 3.x
    cachedTtsAi = new GoogleGenAI({
      apiKey,
      apiVersion: "v1beta",
      httpOptions: {
        headers: USER_AGENT_HEADERS,
      },
    });
    cachedApiKey = apiKey;
  }
  return { ai: cachedAi, ttsAi: cachedTtsAi };
}

export class ValidationError extends Error {
  statusCode = 400;
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/gif",
]);

const ALLOWED_VOICES = new Set(["Puck", "Charon", "Kore", "Fenrir", "Zephyr"]);

const ASPECT_RATIO_MAP: Record<string, string> = {
  "1:1": "1:1",
  "3:4": "3:4",
  "4:3": "4:3",
  "4:5": "3:4",
  "9:16": "9:16",
  "16:9": "16:9",
};

function parseImageDataUrl(dataUrl: unknown): { mimeType: string; data: string } {
  if (typeof dataUrl !== "string" || !dataUrl.trim()) {
    throw new ValidationError("Format gambar base64 tidak valid.");
  }
  const match = dataUrl
    .trim()
    .match(/^data:(image\/[a-zA-Z0-9+.-]+)(?:;[^,]*)?;base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) {
    throw new ValidationError("Format data URL gambar tidak valid.");
  }
  const mimeType = match[1].toLowerCase() === "image/jpg" ? "image/jpeg" : match[1].toLowerCase();
  if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
    throw new ValidationError(`Tipe MIME gambar tidak didukung: ${mimeType}`);
  }
  return { mimeType, data: match[2].replace(/\s+/g, "") };
}

function resolveAspectRatio(ratio: unknown, fallback = "1:1"): string {
  if (typeof ratio !== "string") return fallback;
  return ASPECT_RATIO_MAP[ratio.trim()] || fallback;
}

function asNonEmptyString(value: unknown, fieldName: string, maxLength = 20000): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new ValidationError(`Field "${fieldName}" wajib diisi.`);
  }
  if (value.length > maxLength) {
    throw new ValidationError(`Field "${fieldName}" melebihi batas panjang maksimum.`);
  }
  return value.trim();
}

function asOptionalString(value: unknown, maxLength = 20000): string {
  if (typeof value !== "string") return "";
  return value.slice(0, maxLength).trim();
}

function extractErrorStatus(err: unknown): number {
  const anyErr = err as { statusCode?: number; status?: number; code?: number };
  if (typeof anyErr?.statusCode === "number") return anyErr.statusCode;
  if (typeof anyErr?.status === "number") return anyErr.status;
  if (typeof anyErr?.code === "number" && anyErr.code >= 400 && anyErr.code <= 599) {
    return anyErr.code;
  }
  return 500;
}

function isRetryableError(err: unknown): boolean {
  const status = extractErrorStatus(err);
  return status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (!isRetryableError(err) || attempt === maxAttempts) {
        throw err;
      }
      const delayMs = 500 * Math.pow(2, attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

async function generateTextWithFallback(
  ai: GoogleGenAI,
  buildParams: (model: string) => any
) {
  try {
    return await withRetry(() => ai.models.generateContent(buildParams(TEXT_MODEL)), 3);
  } catch (err) {
    if (extractErrorStatus(err) === 503) {
      return await withRetry(
        () => ai.models.generateContent(buildParams(TEXT_FALLBACK_MODEL)),
        2
      );
    }
    throw err;
  }
}

function extractFirstImageDataUrl(response: any): string | null {
  const parts = response?.candidates?.[0]?.content?.parts ?? [];
  for (const part of parts) {
    if (part?.inlineData?.data) {
      const mime = part.inlineData.mimeType || "image/png";
      return `data:${mime};base64,${part.inlineData.data}`;
    }
  }
  return null;
}

export interface CampaignFilePayload {
  fileName: string;
  campaigns: unknown[];
}

export async function analyzePerformanceServer(filesData: unknown) {
  if (!Array.isArray(filesData) || filesData.length === 0) {
    throw new ValidationError("Minimal 1 file data kampanye diperlukan.");
  }
  if (filesData.length > 20) {
    throw new ValidationError("Maksimal 20 file dapat dianalisis sekaligus.");
  }

  const normalizedFiles: CampaignFilePayload[] = filesData.map((file, idx) => {
    if (!file || typeof file !== "object") {
      throw new ValidationError(`Format file ke-${idx + 1} tidak valid.`);
    }
    const f = file as { fileName?: unknown; campaigns?: unknown };
    const fileName = asOptionalString(f.fileName, 200) || `file-${idx + 1}.csv`;
    const campaigns = Array.isArray(f.campaigns) ? f.campaigns.slice(0, 200) : [];
    return { fileName, campaigns };
  });

  const { ai } = getAiClients();
  const isComparative = normalizedFiles.length > 1;
  const dataString = normalizedFiles
    .map((f) => `FILE: ${f.fileName}\nDATA: ${JSON.stringify(f.campaigns)}`)
    .join("\n\n");

  const systemInstruction = isComparative
    ? "Sebagai Senior Media Buyer & Strategic Analyst, lakukan ANALISIS KOMPARATIF mendalam untuk membandingkan performa antar file/periode iklan ini."
    : "Sebagai Senior Media Buyer & Strategic Analyst, lakukan AUDIT HARIAN mendalam untuk data performa iklan tunggal ini.";

  const response = await generateTextWithFallback(ai, (model) => ({
    model,
    contents: `${systemInstruction}\n\nDATA IKLAN:\n${dataString}\n\nOUTPUT: JSON. Verdict: UPSCALE, DOWNSCALE, KILL, atau CONTINUE.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            verdict: { type: Type.STRING, enum: ["UPSCALE", "DOWNSCALE", "KILL", "CONTINUE"] },
            comparisonNote: { type: Type.STRING },
            babyExplanation: { type: Type.STRING },
            technicalAnalysis: { type: Type.STRING },
            actionPlan: { type: Type.ARRAY, items: { type: Type.STRING } },
            hint: { type: Type.STRING },
            impact: { type: Type.STRING, enum: ["Tinggi", "Sedang", "Rendah"] },
          },
          required: [
            "title",
            "verdict",
            "comparisonNote",
            "babyExplanation",
            "technicalAnalysis",
            "actionPlan",
            "impact",
          ],
        },
      },
    },
  }));

  return JSON.parse((response.text ?? "[]").trim());
}

export async function chatWithAnalyzerServer(
  contextData: unknown,
  userMessage: unknown,
  chatHistory: unknown
) {
  const message = asNonEmptyString(userMessage, "userMessage", 5000);
  const safeHistory = Array.isArray(chatHistory) ? chatHistory.slice(-30) : [];
  const historyString = safeHistory
    .filter((h): h is { role?: string; content?: string } => !!h && typeof h === "object")
    .map(
      (h) =>
        `${h.role === "user" ? "USER" : "AI"}: ${asOptionalString(h.content, 4000)}`
    )
    .join("\n");

  const systemInstruction = `Anda adalah Senior Media Buyer Expert di AdsCuanTIX (Powered By Mesin Digital RDA).
  KONTEKS DATA IKLAN USER:
  ${JSON.stringify(Array.isArray(contextData) ? contextData.slice(0, 200) : contextData ?? [])}
  
  ATURAN JAWABAN:
  1. Jawablah dengan SANGAT TERSTRUKTUR.
  2. Gunakan **Bold** untuk terminologi penting (CTR, ROAS, Hook, dll).
  3. Gunakan Bullet Points (•) atau penomoran untuk membagi insight agar enak dilihat.
  4. Berikan spasi antar paragraf agar teks tidak menumpuk.
  5. Jika ada kampanye spesifik yang bermasalah, sebutkan namanya dengan jelas.
  6. Gunakan Bahasa Indonesia yang profesional, solutif, dan tidak bertele-tele.`;

  const { ai } = getAiClients();
  const response = await generateTextWithFallback(ai, (model) => ({
    model,
    contents: `RIWAYAT CHAT:\n${historyString}\n\nPERTANYAAN USER: ${message}`,
    config: {
      systemInstruction,
    },
  }));

  return response.text ?? "";
}

export async function generateTestimonialImageServer(data: Record<string, unknown>) {
  const productName = asNonEmptyString(data.productName, "productName", 200);
  const aboutProduct = asOptionalString(data.aboutProduct, 1000);
  const firstImpression = asOptionalString(data.firstImpression, 1000);
  const usageResult = asOptionalString(data.usageResult, 1000);
  const screenshotType = asOptionalString(data.screenshotType, 100) || "WhatsApp";
  const customerName = asOptionalString(data.customerName, 100) || "Pelanggan";
  const chatStyle = asOptionalString(data.chatStyle, 100) || "Natural";
  const lightMode = asOptionalString(data.lightMode, 50) || "Light Mode";
  const extraNotes = asOptionalString(data.extraNotes, 1000);

  const prompt = `Create a highly realistic and natural SMARTPHONE SCREENSHOT of a ${screenshotType} conversation.
  VISUAL UI SPECIFICATIONS:
  - APP STYLE: Identical to ${screenshotType} messenger (${lightMode}).
  - CONTACT / SENDER NAME: ${customerName}
  - PRODUCT: ${productName}${aboutProduct ? ` (${aboutProduct})` : ""}
  - FIRST IMPRESSION: ${firstImpression || "Sangat puas dengan produknya"}
  - USAGE RESULT: ${usageResult || "Hasil terlihat nyata setelah pemakaian rutin"}
  - CHAT STYLE: ${chatStyle}
  - EXTRA DETAILS: ${extraNotes || "Include realistic Indonesian chat bubbles, timestamps, and blue checkmarks."}
  - Style: Authentic Indonesian customer testimonial screenshot.`;

  const { ai } = getAiClients();
  const response = await withRetry(() =>
    ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: { parts: [{ text: prompt }] },
      config: { imageConfig: { aspectRatio: "4:3" } },
    })
  );

  return extractFirstImageDataUrl(response);
}

export async function generateAestheticProductPhotoServer(data: Record<string, unknown>) {
  const brandName = asNonEmptyString(data.brandName, "brandName", 200);
  const ambiance = asOptionalString(data.ambiance, 100) || "Studio";
  const bgColor = asOptionalString(data.bgColor, 100) || "Putih";
  const productPosition = asOptionalString(data.productPosition, 100) || "Center";
  const brightness = asOptionalString(data.brightness, 100);
  const humanTalent = asOptionalString(data.humanTalent, 100);
  const productQuantity = asOptionalString(data.productQuantity, 20);
  const accessories = asOptionalString(data.accessories, 200);
  const detailedDescription = asOptionalString(data.detailedDescription, 2000);

  const textPart = {
    text: `Professional Product Photo for ${brandName}. Style: ${ambiance}, ${bgColor} background. Position: ${productPosition}.${brightness ? ` Brightness: ${brightness}.` : ""}${humanTalent ? ` Talent: ${humanTalent}.` : ""}${productQuantity ? ` Quantity: ${productQuantity}.` : ""}${accessories ? ` Props/Setting: ${accessories}.` : ""}${detailedDescription ? ` Details: ${detailedDescription}.` : ""} Realistic studio lighting, commercial photography.`,
  };

  const parts: any[] = [textPart];
  if (data.image) {
    const parsed = parseImageDataUrl(data.image);
    parts.push({ inlineData: { data: parsed.data, mimeType: parsed.mimeType } });
  }

  const { ai } = getAiClients();
  const response = await withRetry(() =>
    ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: { parts },
      config: { imageConfig: { aspectRatio: "1:1" } },
    })
  );

  return extractFirstImageDataUrl(response);
}

export async function generateAdImageServer(data: Record<string, unknown>) {
  const brandName = asNonEmptyString(data.brandName, "brandName", 200);
  const fullDescription = asOptionalString(data.fullDescription, 4000);
  const adSize = asOptionalString(data.adSize, 20) || "1:1";
  const adText = asOptionalString(data.adText, 500);
  const visualStyle = asOptionalString(data.visualStyle, 100);
  const problemAngle = asOptionalString(data.problemAngle, 1000);
  const colors = asOptionalString(data.colors, 200);
  const modelType = asOptionalString(data.modelType, 100);

  const textPart = {
    text: `Professional Advertising Creative for ${brandName}.
    Description: ${fullDescription}.
    ${problemAngle ? `Problem Angle: ${problemAngle}.` : ""}
    ${visualStyle ? `Visual Style: ${visualStyle}.` : ""}
    ${colors ? `Colors: ${colors}.` : ""}
    ${modelType && modelType !== "Mohon untuk pilih satu" ? `Model: ${modelType}.` : ""}
    Size: ${adSize}.
    Style: Photorealistic, high-end commercial photography, 8k resolution, cinematic lighting.
    Instruction: If multiple images are provided (product and person), integrate them seamlessly with matching lighting, shadows, and natural interaction.
    No text unless requested: ${adText}.`,
  };

  const parts: any[] = [textPart];
  if (data.image) {
    const parsed = parseImageDataUrl(data.image);
    parts.push({ inlineData: { data: parsed.data, mimeType: parsed.mimeType } });
  }
  if (data.creatorImage) {
    const parsed = parseImageDataUrl(data.creatorImage);
    parts.push({ inlineData: { data: parsed.data, mimeType: parsed.mimeType } });
  }

  const { ai } = getAiClients();
  const response = await withRetry(() =>
    ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: { parts },
      config: { imageConfig: { aspectRatio: resolveAspectRatio(adSize, "1:1") } },
    })
  );

  return extractFirstImageDataUrl(response);
}

export async function editAdImageServer(
  base64Image: unknown,
  prompt: unknown,
  aspectRatio: unknown
) {
  const parsed = parseImageDataUrl(base64Image);
  const cleanPrompt = asNonEmptyString(prompt, "prompt", 2000);
  const ratio = resolveAspectRatio(aspectRatio, "1:1");

  const { ai } = getAiClients();
  const response = await withRetry(() =>
    ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: {
        parts: [
          { inlineData: { data: parsed.data, mimeType: parsed.mimeType } },
          {
            text: `${cleanPrompt}. IMPORTANT: Maintain product identity but modify background/setting as requested.`,
          },
        ],
      },
      config: { imageConfig: { aspectRatio: ratio } },
    })
  );

  return extractFirstImageDataUrl(response);
}

export async function generateVideoPromptServer(data: Record<string, unknown>) {
  const brandName = asNonEmptyString(data.brandName, "brandName", 200);
  const isUGC = Boolean(data.isUGC) || Boolean(data.modelImage);
  const isAffiliate = Boolean(data.isAffiliate);
  const sceneInputs = Array.isArray(data.sceneInputs)
    ? data.sceneInputs.slice(0, 12).map((s) => asOptionalString(s, 1000))
    : null;

  const customScenesContext = sceneInputs
    ? `Berikut adalah instruksi spesifik untuk masing-masing adegan:\n${sceneInputs.map((s, i) => `Adegan ${i + 1}: ${s}`).join("\n")}`
    : "";

  const colorPalette = asOptionalString(data.colorPalette, 300) || "Warm and natural";
  const background = asOptionalString(data.background, 500) || "Natural home/office setting";
  const videoModel = asOptionalString(data.videoModel, 100) || "Review";
  const productFeatures =
    asOptionalString(data.productFeatures, 3000) ||
    asOptionalString(data.detailedDescription, 3000);
  const numberOfScenes = Number(data.numberOfScenes) || 3;
  const aspectRatio = asOptionalString(data.aspectRatio, 20) || "9:16";

  let systemInstruction = "";
  if (isAffiliate) {
    systemInstruction = `You are a Top-Tier Affiliate Marketing Specialist and Video Director. Your goal is to create a high-conversion Affiliate Video storyboard for ${brandName}.
       
       VIDEO MODEL: ${videoModel}.
       
       STRICT DIRECTORIAL RULES:
       1. CONVERSION FOCUS: The script must be highly persuasive, focusing on benefits, unboxing, and a strong call-to-action.
       2. AUDIO-VISUAL SYNC: The 'technicalPrompt' MUST explicitly include the 'audioNarration' text for perfect lip-syncing.
       3. CINEMATOGRAPHY: Use Close-ups for product details and Medium shots for the affiliator's reaction.
       4. REALISM: The 'technicalPrompt' must describe the interaction between the person and the product in a highly realistic, photorealistic manner, with matching lighting and natural shadows.
       5. LIGHTING & COLOR: Maintain the Color Palette "${colorPalette}" and Background "${background}".
       6. DURATION: Each scene < 8 seconds.
       
       FORMAT: Return ONLY valid JSON.`;
  } else if (isUGC) {
    systemInstruction = `You are an elite Hollywood Video Director and UGC Strategist. Your goal is to create a high-conversion, professional-grade UGC video storyboard for ${brandName}.
       
       STRICT DIRECTORIAL RULES:
       1. AUDIO-VISUAL SYNC: The 'technicalPrompt' MUST be a comprehensive English prompt for a high-end AI Video Generator (like Sora, Kling, or Runway). It MUST explicitly include the 'audioNarration' text to ensure the AI model performs perfect lip-syncing. Example: "A creator says '[Audio Narration Text]' with natural mouth movements..."
       2. LIP-SYNC PRECISION: Describe the mouth movements, jaw tension, and facial micro-expressions as the model speaks the specific words in the script.
       3. CINEMATOGRAPHY: Specify camera angles (Close-up, Medium Shot), lens type (e.g., 35mm, 85mm for bokeh), and camera movements (Slow zoom, Pan, Tilt).
       4. REALISM: Ensure the 'technicalPrompt' describes a photorealistic scene with seamless integration between the person and the product, including matching lighting and shadows.
       5. LIGHTING & COLOR: Use professional lighting terminology (Three-point lighting, Rim light, High-key, Low-key). Ensure the Color Palette "${colorPalette}" is maintained.
       6. BACKGROUND CONSISTENCY: The background MUST be "${background}" in every scene.
       7. DURATION: Each scene's audioNarration must be speakable in under 8 seconds.
       8. INTERACTION: The creator must interact with the product naturally (unboxing, applying, tasting, showing texture).
       
       FORMAT: Return ONLY valid JSON.`;
  } else {
    systemInstruction = `Bertindaklah sebagai Cinematic Director. Buat storyboard vision JSON untuk ${brandName}.`;
  }

  const parts: any[] = [
    {
      text: `${systemInstruction}
    
    KONTEKS: ${brandName} - ${productFeatures}.
    JUMLAH ADEGAN: ${numberOfScenes}.
    ASPEK RASIO: ${aspectRatio}.
    ${customScenesContext}
    
    WAJIB:
    - audioNarration maksimal 20 kata per adegan (untuk menjamin < 8 detik).
    - technicalPrompt detail dalam Bahasa Inggris, bertindak sebagai sutradara, mencakup script narasi di dalamnya untuk sinkronisasi bibir.`,
    },
  ];

  if (data.productImage) {
    const parsed = parseImageDataUrl(data.productImage);
    parts.push({ inlineData: { data: parsed.data, mimeType: parsed.mimeType } });
  }
  if (data.modelImage) {
    const parsed = parseImageDataUrl(data.modelImage);
    parts.push({ inlineData: { data: parsed.data, mimeType: parsed.mimeType } });
  }

  const { ai } = getAiClients();
  const response = await generateTextWithFallback(ai, (model) => ({
    model,
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          masterCreativeStyle: { type: Type.STRING },
          scenes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                sceneNumber: { type: Type.INTEGER },
                description: { type: Type.STRING },
                audioNarration: { type: Type.STRING },
                technicalPrompt: { type: Type.STRING },
                duration: { type: Type.INTEGER },
                cameraAngle: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
  }));

  return response.text ?? "{}";
}

export async function generateAudioServer(rawText: unknown, rawVoiceName: unknown = "Kore") {
  const inputText = asNonEmptyString(rawText, "text", 5000);
  const requestedVoice = typeof rawVoiceName === "string" ? rawVoiceName.trim() : "Kore";
  const voiceName = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : "Kore";

  // Split optional intonation directive generated by AudioStudio ("Speak ...: <script>")
  const intonationMatch = inputText.match(/^(Speak [^:\n]{1,200}):\s*([\s\S]+)$/);
  const speechPart: Record<string, unknown> = intonationMatch
    ? {
        text: intonationMatch[2].trim(),
        speechMetadata: { style: intonationMatch[1].trim() },
      }
    : { text: inputText };

  const { ttsAi } = getAiClients();
  const response = await withRetry(() =>
    ttsAi.models.generateContent({
      model: TTS_MODEL,
      contents: [
        {
          role: "user",
          parts: [speechPart],
        },
      ],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    })
  );

  const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (!inlineData?.data) {
    throw new Error("Server TTS tidak mengembalikan data audio.");
  }

  return {
    audioBase64: inlineData.data,
    mimeType: inlineData.mimeType || "audio/wav",
  };
}

export async function generateCopyVariationsServer(data: Record<string, unknown>) {
  const brandName = asNonEmptyString(data.brandName, "brandName", 200);
  const extraContext = [
    data.productType ? `Jenis Produk: ${asOptionalString(data.productType, 300)}` : "",
    data.targetAudience ? `Target Audiens: ${asOptionalString(data.targetAudience, 500)}` : "",
    data.painPoint ? `Masalah Utama: ${asOptionalString(data.painPoint, 1000)}` : "",
    data.usp ? `Keunggulan/USP: ${asOptionalString(data.usp, 1000)}` : "",
    data.tone ? `Gaya Bahasa: ${asOptionalString(data.tone, 100)}` : "",
    data.cta ? `CTA: ${asOptionalString(data.cta, 200)}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const { ai } = getAiClients();
  const response = await generateTextWithFallback(ai, (model) => ({
    model,
    contents: `Buat 3 variasi copywriting Bahasa Indonesia yang persuasif untuk ${brandName}.${extraContext ? `\n\nDETAIL KONTEKS:\n${extraContext}` : ""}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            hook: { type: Type.STRING },
            body: { type: Type.STRING },
            cta: { type: Type.STRING },
            hashtags: { type: Type.STRING },
          },
        },
      },
    },
  }));

  return JSON.parse((response.text ?? "[]").trim());
}

export async function generateVideoScriptServer(data: Record<string, unknown>) {
  const brandName = asNonEmptyString(data.brandName, "brandName", 200);
  const details = Object.entries(data)
    .filter(([k, v]) => k !== "brandName" && typeof v === "string" && v.trim())
    .map(([k, v]) => `${k}: ${asOptionalString(v, 1000)}`)
    .join("\n");

  const { ai } = getAiClients();
  const response = await generateTextWithFallback(ai, (model) => ({
    model,
    contents: `Buat naskah video iklan Bahasa Indonesia yang terstruktur (Hook, Problem, Solution, Proof, CTA) untuk ${brandName}.${details ? `\n\nSPESIFIKASI:\n${details}` : ""}`,
  }));

  return response.text ?? "";
}

export async function generateLandingPageStructureServer(data: Record<string, unknown>) {
  const brandName = asNonEmptyString(data.brandName, "brandName", 200);
  const targetAudience = asOptionalString(data.targetAudience, 500);
  const details = Object.entries(data)
    .filter(
      ([k, v]) => k !== "brandName" && k !== "targetAudience" && typeof v === "string" && v.trim()
    )
    .map(([k, v]) => `${k}: ${asOptionalString(v, 1500)}`)
    .join("\n");

  const { ai } = getAiClients();
  const response = await generateTextWithFallback(ai, (model) => ({
    model,
    contents: `Rancang struktur landing page berkonversi tinggi dalam Bahasa Indonesia untuk ${brandName}.${targetAudience ? ` Target: ${targetAudience}.` : ""}${details ? `\n\nDETAIL PRODUK:\n${details}` : ""}`,
  }));

  return response.text ?? "";
}

export async function generateAdStrategyServer(data: Record<string, unknown>) {
  const brandName = asNonEmptyString(data.brandName, "brandName", 200);
  const details = Object.entries(data)
    .filter(([k, v]) => k !== "brandName" && typeof v === "string" && v.trim())
    .map(([k, v]) => `${k}: ${asOptionalString(v, 1500)}`)
    .join("\n");

  const { ai } = getAiClients();
  const response = await generateTextWithFallback(ai, (model) => ({
    model,
    contents: `Rancang strategi Meta Ads lengkap dan taktis dalam Bahasa Indonesia untuk ${brandName}.${details ? `\n\nKONTEKS KAMPANYE:\n${details}` : ""}`,
  }));

  return response.text ?? "";
}

export function formatApiError(err: unknown): { statusCode: number; message: string } {
  const statusCode = extractErrorStatus(err);
  const rawMessage = err instanceof Error ? err.message : String(err);

  if (statusCode === 403 || rawMessage.includes("PERMISSION_DENIED")) {
    return {
      statusCode: 403,
      message:
        "Akses Gemini API ditolak. Periksa API key Anda pada panel Settings > Secrets.",
    };
  }
  if (statusCode === 400 && rawMessage.includes("API_KEY_INVALID")) {
    return {
      statusCode: 400,
      message:
        "API key tidak valid. Periksa atau perbarui API key pada panel Settings > Secrets.",
    };
  }
  if (statusCode === 429 || rawMessage.includes("RESOURCE_EXHAUSTED")) {
    return {
      statusCode: 429,
      message:
        "Kuota API terlampaui. Pastikan API key berbayar aktif pada panel Settings > Secrets atau coba lagi sesaat lagi.",
    };
  }

  if (
    statusCode === 503 ||
    rawMessage.includes("UNAVAILABLE") ||
    rawMessage.includes("high demand")
  ) {
    return {
      statusCode: 503,
      message:
        "Server model AI sedang mengalami lonjakan permintaan sementara. Silakan tunggu beberapa detik lalu coba lagi.",
    };
  }

  let parsedMessage = rawMessage;
  try {
    if (rawMessage.trim().startsWith("{")) {
      const parsed = JSON.parse(rawMessage) as { error?: { message?: string } };
      if (typeof parsed?.error?.message === "string") {
        parsedMessage = parsed.error.message;
      }
    }
  } catch {
    // Keep rawMessage when not JSON
  }

  return {
    statusCode: statusCode >= 400 && statusCode <= 599 ? statusCode : 500,
    message: parsedMessage || "Terjadi kesalahan pada server AI.",
  };
}
