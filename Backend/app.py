from fastapi import FastAPI
from pydantic import BaseModel
from model.emotion_analyzer import analyze_emotion
from utils.reflection_generator import generate_reflection
from fastapi.middleware.cors import CORSMiddleware

class TextInput(BaseModel):
    text: str

app = FastAPI()

# Allow frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For dev; restrict in prod
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/analyze")
def analyze(input: TextInput):
    emotions = analyze_emotion(input.text)
    reflection = generate_reflection(emotions[0]["label"])
    return {"emotions": emotions[:3], "reflection": reflection}
