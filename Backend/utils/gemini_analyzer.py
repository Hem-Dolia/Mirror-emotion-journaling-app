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
        return fallback
