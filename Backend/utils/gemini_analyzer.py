import os
import json
from google import genai
from google.genai import types

def analyze_text_with_ai(user_text: str) -> dict:
    fallback = {"emotion": "Calm", "essence": "Quiet Reflection"}

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return fallback

    try:
        # Initialize client using the new SDK
        client = genai.Client(api_key=api_key)
        
        # Strict system prompt isolating user input with === delimiters
        prompt = (
            "You are an emotion classification API. Output ONLY a raw JSON object with exactly two keys: \"emotion\" (1-2 words) and \"essence\" (2-3 word poetic metaphor).\n"
            "User Text:\n"
            "===\n"
            f"{user_text}\n"
            "==="
        )

        # Generate content using the new SDK syntax, model, and json config
        response = client.models.generate_content(
            model='gemini-2.5-flash-lite',
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json"
            )
        )
        
        # Parse the JSON response
        result = json.loads(response.text)
        
        return {
            "emotion": result["emotion"],
            "essence": result["essence"]
        }
    except Exception as e:
        # Catch generation or parsing errors and output detailed log
        print(f"--- GEMINI API ERROR ---: {e}")
        raise ValueError("AI_UNAVAILABLE")

def generate_oracle_forecast(emotions_list: list) -> str:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return "The oracle is silent."
    try:
        client = genai.Client(api_key=api_key)
        prompt = f"Read these emotions: {emotions_list}. Generate a single, poetic, one-sentence forecast of the current collective mood."
        response = client.models.generate_content(
            model='gemini-2.5-flash-lite',
            contents=prompt
        )
        return response.text.strip()
    except Exception as e:
        print(f"--- GEMINI ORACLE ERROR ---: {e}")
        return "A cosmic fog obscures the horizon."

def generate_daily_prompt() -> str:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return "What is on your mind today?"
    try:
        client = genai.Client(api_key=api_key)
        prompt = "Generate a single, deep, introspective journaling prompt for today. It should be one sentence, poetic, and encourage emotional reflection. Do not include quotes or extra formatting, just the question."
        response = client.models.generate_content(
            model='gemini-1.5-flash',
            contents=prompt
        )
        return response.text.strip()
    except Exception as e:
        print(f"--- GEMINI DAILY PROMPT ERROR ---: {e}")
        return "What occupies your thoughts in this quiet moment?"

