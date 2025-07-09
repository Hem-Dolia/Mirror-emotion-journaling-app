def generate_reflection(emotion: str) -> str:
    reflections = {
        "sadness": "You sound like you've been carrying quiet pain.",
        "joy": "There's a lightness in your words. Let that warmth guide you.",
        "anger": "You're allowed to feel what you feel. You're not alone.",
        "anxiety": "You're holding a lot in your mind — breathe, let go for a moment.",
        "neutral": "Even neutral spaces are worth listening to. Your silence matters.",
        "love": "Love is powerful — thank you for trusting it.",
    }
    return reflections.get(emotion, "Your emotions are valid.")
