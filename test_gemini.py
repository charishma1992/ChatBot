
from app.services.gemini_service import GeminiService

gemini = GeminiService()

answer = gemini.generate_response(
    "Explain FastAPI in simple terms with one example."
)

print("\nGemini Response:\n")
print(answer)
