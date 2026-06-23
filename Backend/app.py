import os
import json
import random
import string
import time
from typing import Optional
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from fastapi.middleware.cors import CORSMiddleware
from upstash_redis import Redis
from utils.gemini_analyzer import analyze_text_with_ai, generate_oracle_forecast, generate_daily_prompt
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize the serverless Redis client securely using environment variables
redis = Redis(
    url=os.getenv("UPSTASH_REDIS_REST_URL"),
    token=os.getenv("UPSTASH_REDIS_REST_TOKEN")
)

class TextInput(BaseModel):
    text: str = Field(..., min_length=2, max_length=500, description="The user's journal entry")
    nickname: Optional[str] = Field(None, max_length=20, description="Optional user nickname")
    room_code: Optional[str] = Field(None, max_length=10, description="Optional room code")
    user_id: str = Field(..., description="The unique anonymous browser-generated UUID string")

class RoomJoinInput(BaseModel):
    room_code: str = Field(..., min_length=5, max_length=5, description="5-letter code")
    nickname: str = Field(..., min_length=2, max_length=20)
    user_id: str = Field(..., description="Unique browser tracking UUID")

app = FastAPI()

# Restrict CORS to specific Vite ports to prevent CSRF during development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/create-room")
def create_room():
    # Loops runner to generate unique 5-letter uppercase room code
    while True:
        room_code = "".join(random.choices(string.ascii_uppercase, k=5))
        # Verify that this exact room code does not collide with an active session
        if not redis.exists(f"room:{room_code}") and not redis.exists(f"room:{room_code}:status"):
            break

    # Register the room status
    redis.set(f"room:{room_code}:status", "active")
    # Enforce strict 24-hour expiration window on this room lifecycle
    redis.expire(f"room:{room_code}:status", 86400)

    return {"room_code": room_code}

@app.post("/join-room")
def join_room(input: RoomJoinInput):
    room_code = input.room_code
    nickname = input.nickname
    user_id = input.user_id

    # 1. Check if the room code exists
    if not redis.exists(f"room:{room_code}:status"):
        raise HTTPException(status_code=404, detail="This constellation has dissolved or never existed.")

    # 2. Check if that specific nickname is already taken inside that active room
    existing_user_id = redis.hget(f"room:{room_code}:identities", nickname)

    # 3. The Identity Guard Check
    if existing_user_id is not None:
        if existing_user_id == user_id:
            # allow them through (returning a 200 re-sync code)
            return {"status": "success", "detail": "Re-sync successful", "room_code": room_code}
        else:
            # block them immediately to prevent impersonation
            raise HTTPException(status_code=403, detail="Nickname already taken in this constellation")

    # 3.5. Room Capacity Guard
    current_occupants = redis.hlen(f"room:{room_code}:identities")
    if current_occupants >= 15:
        raise HTTPException(status_code=403, detail="This constellation has reached its maximum capacity of 15 stars.")

    # 4. If the name is completely fresh, claim the slot
    redis.hset(f"room:{room_code}:identities", nickname, user_id)
    
    # Mirror the global room expiry countdown onto this sub-hash
    ttl = redis.ttl(f"room:{room_code}:status")
    if ttl <= 0:
        ttl = 86400
    redis.expire(f"room:{room_code}:identities", ttl)

    return {"status": "success", "detail": "Joined successfully", "room_code": room_code}

@app.post("/analyze")
def analyze(input: TextInput):
    try:
        ai_res = analyze_text_with_ai(input.text)
    except ValueError:
        raise HTTPException(status_code=503, detail="The cosmic oracle is currently overwhelmed by high demand. Please try again in a few seconds.")

    # If room_code and nickname are provided, store in Redis
    if input.room_code and input.nickname:
        # Build the star entity payload
        star_payload = {
            "nickname": input.nickname,
            "emotion": ai_res["emotion"],
            "essence": ai_res["essence"],
            "timestamp": time.time()
        }
        # Inject inside the room's stars hash
        redis.hset(f"room:{input.room_code}:stars", input.nickname, json.dumps(star_payload))
        # Enforce 24-hour baseline expiration counter on the stars hash
        redis.expire(f"room:{input.room_code}:stars", 86400)

    return ai_res

@app.get("/room/{room_code}/stars")
async def get_room_stars(room_code: str):
    # Fetch the entire hash dictionary for that specific room's stars (ensuring uppercase)
    raw_stars = redis.hgetall(f"room:{room_code.upper()}:stars")

    # Safe Fallback: If empty, None, or room doesn't exist, return empty dict
    if not raw_stars:
        return {}

    # JSON Decoding Loop
    parsed_stars = {}
    for nickname, json_string in raw_stars.items():
        try:
            parsed_stars[nickname] = json.loads(json_string)
        except Exception:
            continue

    return parsed_stars

@app.get("/oracle/{room_code}")
def get_room_oracle(room_code: str):
    room_code_upper = room_code.upper()
    # Fetch all stars for the room
    raw_stars = redis.hgetall(f"room:{room_code_upper}:stars")
    if not raw_stars or len(raw_stars) < 3:
        return {"forecast": "The sky is too quiet to read."}
    
    # Check if an oracle forecast already exists in Redis
    cached_forecast = redis.get(f"room:{room_code_upper}:oracle")
    if cached_forecast:
        return {"forecast": cached_forecast}
        
    # Extract the emotion labels
    emotions = []
    for json_string in raw_stars.values():
        try:
            star_data = json.loads(json_string)
            if "emotion" in star_data:
                emotions.append(star_data["emotion"])
        except Exception:
            continue
            
    # Call generate_oracle_forecast
    forecast = generate_oracle_forecast(emotions)
    
    # Save to Redis with 86400 TTL
    redis.set(f"room:{room_code_upper}:oracle", forecast)
    redis.expire(f"room:{room_code_upper}:oracle", 86400)
    
    return {"forecast": forecast}

@app.post("/resonate/{room_code}/{nickname}")
def resonate_star(room_code: str, nickname: str):
    room_code_upper = room_code.upper()
    # Fetch payload
    json_string = redis.hget(f"room:{room_code_upper}:stars", nickname)
    if not json_string:
        raise HTTPException(status_code=404, detail="Star not found.")
    
    star_data = json.loads(json_string)
    # If resonance doesn't exist in the JSON, initialize to 1; otherwise increment
    resonance = star_data.get("resonance", 0) + 1
    star_data["resonance"] = resonance
    
    # Save back to Redis
    redis.hset(f"room:{room_code_upper}:stars", nickname, json.dumps(star_data))
    return {"status": "success", "resonance": resonance}

@app.get("/daily-prompt")
def get_daily_prompt():
    cached_prompt = redis.get("global:daily_prompt")
    if cached_prompt:
        return {"prompt": cached_prompt}
    
    new_prompt = generate_daily_prompt()
    redis.set("global:daily_prompt", new_prompt, ex=86400)
    return {"prompt": new_prompt}


