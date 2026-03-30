export type ChatApiRequest = {
  message: string;
  language?: 'en' | 'mm';
  conversation_id?: string;
  image_url?: string;
};

export type ChatApiResponse = {
  reply: string;
  explanation?: string;
  source?: string;
  conversation_id?: string;
};

const baseUrl =
  process.env.PUBLIC_BACKEND_BASE_URL ||
  process.env.REACT_APP_BACKEND_BASE_URL ||
  process.env.PARCEL_PUBLIC_BACKEND_BASE_URL ||
  process.env.PUBLIC_FASTAPI_BASE_URL ||
  process.env.REACT_APP_FASTAPI_BASE_URL ||
  process.env.PARCEL_PUBLIC_FASTAPI_BASE_URL ||
  '';

export async function sendChatMessage(request: ChatApiRequest, accessToken?: string): Promise<ChatApiResponse> {
  if (!baseUrl) {
    return {
      reply: 'Backend endpoint is not configured yet. Set PUBLIC_BACKEND_BASE_URL in your env file.',
      conversation_id: request.conversation_id,
    };
  }

  const response = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Chat API failed with status ${response.status}`);
  }

  const payload = (await response.json()) as Partial<ChatApiResponse>;
  return {
    reply: payload.reply ?? 'No response received from AI service.',
    explanation: payload.explanation,
    source: payload.source,
    conversation_id: payload.conversation_id,
  };
}
