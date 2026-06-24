# Mirror: An Ephemeral 3D Emotion Journaling Application

Mirror is a full-stack web application that transforms personal journaling into an interactive, collaborative, and entirely ephemeral 3D visual ecosystem. Rather than storing user historical data permanently or mapping emotions onto traditional graphs, Mirror maps human emotion into a shared cosmic void where user entries exist safely and privately as glowing 3D stars for exactly 24 hours before dissolving.

## Key Features

* **Poetic Emotion Extraction**: Powered by Google Gemini, the backend uses natural language processing to extract a core emotion and a brief, 2-to-3-word poetic metaphor ("Essence") from a user's text entry.
* **Multiplayer Constellations**: Users can create a unique, non-duplicable constellation room or enter an existing 5-letter room code (similar to party game mechanics) to share an anonymous emotional sky with friends.
* **Interactive 3D WebGL Space Viewport**: Built with Three.js and React Three Fiber, the interface renders room inhabitants as interactive orbs floating within a cosmic void, complete with dynamic mesh pathing vectors linking active stars together.
* **Dynamic Animation and Resonance Logic**: Stars physically animate and pulse based on the underlying emotional classification and intensity metrics. Users can click a "Resonate" button on a star to trigger a live visual pulse, communicating anonymous empathy through the database tier.
* **Visual Aging (Data Expiration)**: Stars naturally dim and dissolve over time based on database creation timestamps, reflecting the self-cleaning data philosophy.
* **Cosmic Snapshot Capture**: Features high-resolution WebGL canvas buffer capture allowing users to instantly generate and download vertical layout snapshots of their constellation map for external social sharing.
* **Mobile-First Responsive Interface**: All 2D HTML glassmorphic control overlays feature absolute positioning and touch event damping, allowing smooth panning and rotation tracking natively across mobile device viewports.

## System Architecture and Security Guardrails

The application is engineered to stay strictly within 100% free-tier provider allocations with zero long-term data footprint or cumulative operational costs.

1.  **No Authentication Frameworks**: By omitting passwords, emails, and persistent user profiles, user privacy is absolute and the backend remains immune to credential leaks.
2.  **Invisible Cryptographic Device Signatures**: To prevent users from maliciously overwriting another user's star position or nickname within a room, the React client automatically generates a random UUID on mount, storing it locally in the browser cache. The FastAPI gatekeeper uses an Identity Guard Check to block unauthorized write requests with a 403 Forbidden error if incoming signatures do not match the star's original owner.
3.  **Strict Input Capping and Validation**: Input ingestion fields use Pydantic validation models enforcing strict length constraints (minimum 2 characters, maximum 500 characters) to prevent client-side denial of service (DoS) resource abuse and payload stuffing.
4.  **Prompt Injection Delimiters**: User strings are securely wrapped behind triple-equal system prompt delimiters (`===`) in the backend utility wrapper to safely isolate user inputs from core model instructions.
5.  **Strict CORS Origin Configurations**: Cross-Origin Resource Sharing middleware restricts api routes strictly to approved development ports and production frontend distribution networks to block cross-site request forgery.

## Production and Infrastructure Stack

* **Frontend Deployment**: Hosted on Netlify, distributing the compiled React production bundle edge-to-edge globally.
* **Backend Deployment**: Hosted on Koyeb using an Eco instance, ensuring low-latency 24/7 endpoint readiness with zero backend cold starts.
* **Database Memory Tier**: Supported via Upstash Serverless Redis, using explicit Time-To-Live (TTL) parameters set at 86,400 seconds (24 hours) to automatically reclaim cloud memory.
* **Core Inference Processing**: Powered by the Google Gemini SDK using the `gemini-1.5-flash` model configured with a strict native JSON MIME response type configuration.

## File Hierarchy

```text
Mirror/
├── Backend/
│   ├── app.py                      # Main FastAPI server initialization, validation, and routes
│   ├── requirements.txt            # Python dependencies (fastapi, uvicorn, pydantic, google-genai, etc.)
│   └── utils/
│       └── gemini_analyzer.py      # Core Gemini client setup, system prompts, and failure handling
├── Frontend/
│   └── mirror-frontend-ts/
│       ├── package.json            # React/Vite layout configuration dependencies
│       ├── src/
│       │   ├── App.tsx             # Core route definitions
│       │   └── pages/
│       │       └── Home.tsx        # Responsive 3D Canvas, WebGL mesh rendering, and state workflows
└── README.md
Local Development Setup
Backend Configuration
Navigated to the Backend directory:

Bash
cd Backend
Initialize and activate a Python virtual environment:

Bash
python -m venv venv
.\venv\Scripts\Activate.ps1   # PowerShell configuration
Install dependencies:

Bash
pip install -r requirements.txt
Create a .env file in the root of the Backend/ directory:

Plaintext
GEMINI_API_KEY=your_google_ai_studio_api_key
UPSTASH_REDIS_REST_URL=your_upstash_rest_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_rest_token
Spin up the development server:

Bash
uvicorn app:app --reload
The interactive API sandbox can be verified directly at http://127.0.0.1:8000/docs.

Frontend Configuration
Navigate to the frontend path:

Bash
cd Frontend/mirror-frontend-ts
Install the asset packages utilizing peer dependency overrides for the React 18 layer:

Bash
npm install --legacy-peer-deps
Boot up the local Vite engine:

Bash
npm run dev
Open http://localhost:5173 to test the client space layout locally. To view the implementation natively on a local mobile device over a shared Wi-Fi network, add the custom server broadcasting config block inside the vite.config.ts setup.