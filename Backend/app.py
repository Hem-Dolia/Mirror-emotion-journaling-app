from fastapi import FastAPI
from pydantic import BaseModel, Field
from typing import Optional
from fastapi.middleware.cors import CORSMiddleware
from utils.gemini_analyzer import analyze_text_with_ai
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

class TextInput(BaseModel):
    text: str = Field(..., min_length=2, max_length=500, description="The user's journal entry")
    nickname: Optional[str] = Field(None, max_length=20, description="Optional user nickname")
    room_code: Optional[str] = Field(None, max_length=10, description="Optional room code")

app = FastAPI()

# Restrict CORS to specific Vite ports to prevent CSRF during development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/analyze")
def analyze(input: TextInput):
    # Pass verified text to the Gemini API utility function
    result = analyze_text_with_ai(input.text)
    return result
