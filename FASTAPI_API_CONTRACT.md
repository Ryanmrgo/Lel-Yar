# FastAPI API Contract for AI Chat

## 1) Purpose

This contract defines the backend endpoints used by the React app for AI chat and account-related secure actions.

Base URL example:
- `https://api.lelya.example.com`

All endpoints return JSON.

## 2) Auth Model

Frontend obtains session from Supabase Auth and sends access token to FastAPI.

Required header for protected endpoints:
- `Authorization: Bearer <supabase_access_token>`

FastAPI must verify token before processing requests.

## 3) Endpoints

## Health Check

### GET `/health`

Response:

```json
{
  "status": "ok",
  "service": "lelya-fastapi",
  "time": "2026-03-29T10:00:00Z"
}
```

## AI Chat (Text or Text + Image)

### POST `/v1/chat`

Request body:

```json
{
  "message": "ကျွန်တော့်စပါးအရွက်မှာ အဝါစက်တွေ ပေါ်လာတယ်",
  "language": "my",
  "region": "Bago",
  "conversation_id": "optional-string",
  "image_url": "optional-uploaded-image-url",
  "meta": {
    "app_version": "1.0.0",
    "device": "web"
  }
}
```

Success response:

```json
{
  "id": "chat_01HQ...",
  "conversation_id": "conv_123",
  "reply": "အရွက်ဝါစက်များကို ကြည့်ပြီး သံသယရှိနိုင်သောရောဂါများမှာ...",
  "language": "my",
  "model": "gpt-4.1-mini",
  "usage": {
    "input_tokens": 245,
    "output_tokens": 178
  },
  "created_at": "2026-03-29T10:02:03Z"
}
```

Validation error response (`400`):

```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "message is required"
  }
}
```

Auth error (`401`):

```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "invalid or expired token"
  }
}
```

Upstream provider error (`502`):

```json
{
  "error": {
    "code": "MODEL_UPSTREAM_ERROR",
    "message": "failed to get model response"
  }
}
```

## Signed Upload URL (optional)

### POST `/v1/chat/upload-url`

Request body:

```json
{
  "content_type": "image/jpeg",
  "extension": "jpg"
}
```

Success response:

```json
{
  "path": "<user_id>/chat/2026/03/file_abc.jpg",
  "signed_upload_url": "https://...",
  "public_or_signed_read_url": "https://...",
  "expires_in": 300
}
```

## Account Deletion (secure)

### POST `/v1/account/delete`

Request body:

```json
{
  "confirm": true,
  "reason": "privacy-request"
}
```

Success response:

```json
{
  "status": "deleted",
  "deleted_user_id": "uuid",
  "timestamp": "2026-03-29T10:10:00Z"
}
```

## 4) Frontend Integration Notes

## Typing Indicator Flow

1. Add user message to UI immediately.
2. Set `isTyping = true`.
3. Call `POST /v1/chat`.
4. On success, add assistant message and set `isTyping = false`.
5. On error, show retry UI and set `isTyping = false`.

## Recommended Timeouts

- Connect timeout: 10s
- Read timeout: 45s

## 5) FastAPI Internal Pipeline (Reference)

1. Verify bearer token with Supabase JWT secret/JWKS.
2. Validate payload fields.
3. Optionally load recent conversation context.
4. Build safe prompt template.
5. Call model provider SDK.
6. Post-process for farmer-friendly response style.
7. Return structured response.
8. Optional: persist chat messages.

## 6) OpenAPI Response Shape Convention

Success:

```json
{
  "data": {},
  "request_id": "uuid",
  "timestamp": "ISO-8601"
}
```

Error:

```json
{
  "error": {
    "code": "STRING_CODE",
    "message": "Human readable message",
    "details": {}
  },
  "request_id": "uuid",
  "timestamp": "ISO-8601"
}
```

## 7) Environment Variables

FastAPI service:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` (only if needed for specific flows)
- `SUPABASE_SERVICE_ROLE_KEY` (server only)
- `MODEL_PROVIDER` (`openai` or `gemini`)
- `OPENAI_API_KEY` or provider equivalent
- `ALLOWED_ORIGINS`

React app:

- `PUBLIC_SUPABASE_URL`
- `PUBLIC_SUPABASE_ANON_KEY`
- `PUBLIC_FASTAPI_BASE_URL`

Never expose service-role or model private keys to browser code.
