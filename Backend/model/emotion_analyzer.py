from transformers import pipeline

# Load the HuggingFace model
emotion_classifier = pipeline("text-classification", model="j-hartmann/emotion-english-distilroberta-base", top_k=None)

def analyze_emotion(text: str):
    result = emotion_classifier(text)
    return result[0]  # Return top emotions
