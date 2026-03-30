import os
import threading
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from langchain_community.vectorstores import FAISS
from langchain_huggingface.embeddings import HuggingFaceEmbeddings
from pydantic import BaseModel


EMBEDDING_MODEL_NAME = os.getenv(
    "CHAT_EMBEDDING_MODEL",
    "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2",
)
SIMILARITY_THRESHOLD = float(os.getenv("CHAT_RAG_SIMILARITY_THRESHOLD", "0.5"))
TOP_K = int(os.getenv("CHAT_RAG_TOP_K", "2"))
RAG_INDEX_PATH = os.getenv("CHAT_RAG_FAISS_PATH", "myanmar-agriculture-rag-faiss")

embedding_model: HuggingFaceEmbeddings | None = None
vector_db: FAISS | None = None
init_lock = threading.Lock()
is_initializing = False
init_error: str | None = None


def _ensure_vector_db() -> None:
    global embedding_model, vector_db, is_initializing, init_error
    if embedding_model is not None and vector_db is not None:
        return

    with init_lock:
        if embedding_model is not None and vector_db is not None:
            return

        is_initializing = True
        init_error = None
        try:
            embedding_model = HuggingFaceEmbeddings(
                model_name=EMBEDDING_MODEL_NAME,
                model_kwargs={
                    "device": "cpu",
                    "use_safetensors": False,
                },
            )
            index_path = Path(RAG_INDEX_PATH)
            if not index_path.exists():
                raise RuntimeError(
                    f"RAG FAISS path not found: {index_path}. "
                    "Create/export your index folder first (for example: Ai_models/myanmar-agriculture-rag)."
                )

            vector_db = FAISS.load_local(
                str(index_path),
                embedding_model,
                allow_dangerous_deserialization=True,
            )
        except Exception as exc:
            init_error = str(exc)
            raise
        finally:
            is_initializing = False


def ask(question: str, k: int = TOP_K, threshold: float = SIMILARITY_THRESHOLD) -> tuple[str, float | None, bool]:
    if vector_db is None:
        raise RuntimeError("RAG vector index is not initialized")

    results = vector_db.similarity_search_with_score(question, k=k)
    if not results:
        return "❗️ မေးခွန်းနှင့်ကိုက်ညီသောအဖြေမတွေ့ပါ။", None, False

    best_doc, best_score = results[0]

    if best_score > threshold:
        return "❗️ မေးခွန်းနှင့်ကိုက်ညီသောအဖြေမတွေ့ပါ။", float(best_score), False

    page_text = (best_doc.page_content or "").strip()
    if "ဖြေချက်:" in page_text:
        answer = page_text.split("ဖြေချက်:")[-1].strip()
    else:
        answer = page_text

    if not answer:
        answer = "❗️ မေးခွန်းနှင့်ကိုက်ညီသောအဖြေမတွေ့ပါ။"

    return answer, float(best_score), True


class ChatResponse(BaseModel):
    reply: str


app = FastAPI(title="Lelya FastAPI Chat Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in os.getenv("FASTAPI_ALLOWED_ORIGINS", "*").split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup() -> None:
    # Warm in background so first user chat doesn't hang for model/index load.
    thread = threading.Thread(target=_ensure_vector_db, daemon=True)
    thread.start()


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "lelya-fastapi-chat"}


@app.post("/v1/chat", response_model=ChatResponse)
def chat(payload: dict) -> ChatResponse:
    message = str(payload.get("message", "")).strip()
    if not message:
        raise HTTPException(status_code=400, detail="message is required")

    if init_error:
        raise HTTPException(status_code=500, detail=f"RAG initialization failed: {init_error}")

    if is_initializing and (embedding_model is None or vector_db is None):
        raise HTTPException(status_code=503, detail="RAG model is initializing. Please retry in a few seconds.")

    try:
        _ensure_vector_db()
        answer, _, _ = ask(message, k=TOP_K, threshold=SIMILARITY_THRESHOLD)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    return ChatResponse(
        reply=answer,
    )