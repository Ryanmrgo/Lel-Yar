const FASTAPI_CHAT_URL = process.env.FASTAPI_CHAT_URL || 'http://127.0.0.1:8000/v1/chat';
const FASTAPI_CHAT_TIMEOUT_MS = Number(process.env.FASTAPI_CHAT_TIMEOUT_MS || 180000);

export async function requestFastApiChat({ message, language = 'mm' }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FASTAPI_CHAT_TIMEOUT_MS);

  try {
    const response = await fetch(FASTAPI_CHAT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message, language }),
      signal: controller.signal,
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = payload?.detail || payload?.error || 'FastAPI chat request failed.';
      throw new Error(typeof detail === 'string' ? detail : JSON.stringify(detail));
    }

    return {
      advice: payload.reply,
      explanation: payload.explanation || 'RAG answer from FastAPI embedding service.',
      source: payload.source || 'fastapi-rag',
      language: payload.language || language,
      model: payload.model || null,
    };
  } catch (error) {
    const messageText = error instanceof Error ? error.message : 'Unknown chat service error.';
    throw new Error(`FastAPI chat service unavailable: ${messageText}`);
  } finally {
    clearTimeout(timeout);
  }
}