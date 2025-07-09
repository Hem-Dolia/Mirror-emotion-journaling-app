# MIRROR: Emotion-Responsive Journaling Companion 🪞

_MIRROR_ is an emotion-aware journaling web application designed to reflect, not quantify. It listens gently, responds softly, and helps you reconnect with yourself in moments of emotional intensity.

Built with ❤️ using:
- **Frontend**: React + Chakra UI + Framer Motion
- **Backend**: FastAPI + Transformers (emotion detection model from HuggingFace)
- **Storage**: LocalStorage (for now)

---

## 🌟 Features

- 📝 **Journaling** with soft reflections
- 🧠 **Emotion Analysis** using pre-trained NLP models
- 🌸 **Reflection History** with gentle tone-based UI
- 🌬️ **Venting Mode**: Freely express without saving
- 🎨 **Dynamic Styling** based on emotional tone
- 📦 **Export/Download Entries** as `.txt`
- 🧹 **Clear History** with confirmation

---

## 📁 Project Structure
Mirror/
├── Backend/ # FastAPI app for emotion analysis
│ └── app.py
│ └── model/
│ └── emotion_analyzer.py
│ └── init.py
│ └── requirements.txt
├── Frontend/mirror-frontend-ts # React + TypeScript + Chakra UI
│ └── src/
│ └── components/
│ └── JournalInput.tsx
│ └── Reflect.tsx
│ └── App.tsx
│ └── main.tsx
│ └── package.json
│ └── tailwind.config.js (optional)
├── README.md
└── .gitignore

### How to run Locally 

### Backend (FAST Api)

```bash
cd Backend
pip install -r requirements.txt
uvicorn app:app --reload

### Frontend

```bash
cd Frontend
npm install
npm run dev

Make sure the backend is running at http://localhost:8000
Frontend should be available at http://localhost:5173

🧠 Model Info
Uses a pre-trained model from HuggingFace:
j-hartmann/emotion-english-distilroberta-base

✨ Vision
This is not just an app. It’s a space.
A gentle companion for reflection.
A safe container for emotions.
A poetic conversation between feeling and form.

🤝 Contributions
This is a personal project. Fork it, feel it, remix it.
Pull requests welcome for accessibility improvements and emotion handling!