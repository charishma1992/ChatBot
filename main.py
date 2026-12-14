
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.services.gemini_service import GeminiService

app = FastAPI(title="AI Engineering Assistant")

# Development configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

gemini_service = GeminiService()


class ChatRequest(BaseModel):
    question: str


@app.get("/")
def home():
    return {"message": "AI Engineering Assistant is running"}


@app.post("/chat")
def chat(request: ChatRequest):
    answer = gemini_service.generate_response(request.question)

    return {
        "question": request.question,
        "answer": answer
    }
