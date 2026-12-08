async function postGemini<T>(endpoint: string, payload: unknown): Promise<T> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      (data && typeof data.error === 'string' && data.error) ||
      (response.status === 404
        ? 'Endpoint server AI tidak ditemukan (404). Muat ulang halaman atau pastikan versi aplikasi terbaru sudah aktif.'
        : `Permintaan AI gagal (${response.status}).`);
    throw new Error(message);
  }

  return data as T;
}

function base64ToBlobUrl(base64: string, mimeType: string): string {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
  return URL.createObjectURL(blob);
}

export const analyzePerformance = async (
  filesData: { fileName: string; campaigns: any[] }[]
) => {
  const res = await postGemini<{ results: any[] }>('/api/gemini/analyze', { filesData });
  return res.results ?? [];
};

export const chatWithAnalyzer = async (
  contextData: any,
  userMessage: string,
  chatHistory: { role: string; content: string }[]
) => {
  const res = await postGemini<{ text: string }>('/api/gemini/chat', {
    contextData,
    userMessage,
    chatHistory,
  });
  return res.text;
};

export const generateTestimonialImage = async (data: any) => {
  const res = await postGemini<{ imageUrl: string | null }>(
    '/api/gemini/testimonial-image',
    data
  );
  return res.imageUrl;
};

export const generateAestheticProductPhoto = async (data: any) => {
  const res = await postGemini<{ imageUrl: string | null }>(
    '/api/gemini/product-photo',
    data
  );
  return res.imageUrl;
};

export const generateAdImage = async (data: any) => {
  const res = await postGemini<{ imageUrl: string | null }>('/api/gemini/ad-image', data);
  return res.imageUrl;
};

export const editAdImage = async (
  base64Image: string,
  prompt: string,
  aspectRatio: string
) => {
  const res = await postGemini<{ imageUrl: string | null }>('/api/gemini/edit-ad-image', {
    base64Image,
    prompt,
    aspectRatio,
  });
  return res.imageUrl;
};

export const generateVideoPrompt = async (data: any) => {
  const res = await postGemini<{ text: string }>('/api/gemini/video-prompt', data);
  return res.text;
};

export const generateAudio = async (text: string, voiceName: string = 'Kore') => {
  const res = await postGemini<{ audioBase64: string; mimeType: string }>(
    '/api/gemini/audio',
    { text, voiceName }
  );
  if (!res.audioBase64) {
    throw new Error('Data audio tidak tersedia.');
  }
  return base64ToBlobUrl(res.audioBase64, res.mimeType || 'audio/wav');
};

export const generateCopyVariations = async (data: any) => {
  const res = await postGemini<{ results: any[] }>('/api/gemini/copy-variations', data);
  return res.results ?? [];
};

export const generateVideoScript = async (data: any) => {
  const res = await postGemini<{ text: string }>('/api/gemini/video-script', data);
  return res.text;
};

export const generateLandingPageStructure = async (data: any) => {
  const res = await postGemini<{ text: string }>('/api/gemini/landing-page', data);
  return res.text;
};

export const generateAdStrategy = async (data: any) => {
  const res = await postGemini<{ text: string }>('/api/gemini/ad-strategy', data);
  return res.text;
};
