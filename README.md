# Voice Life-Logger

Speak your day. Automatically logs to Google Calendar.

---

## What it does

Tap the mic, speak naturally, and the app detects and logs entries to Google Calendar.

Supported categories: **Food · Mood · Meds · Exercise · Prayer · Expenses**

Supports: English, Arabic, Hindi, Urdu, French, Filipino

---

## Stack

- **Frontend** — Next.js 14, NextAuth, Tailwind, Web Speech API
- **AI Service** — Python, FastAPI, GPT-4o
- **Calendar** — Google Calendar API

---

## Setup

### 1. Google Cloud

1. Go to https://console.cloud.google.com
2. Create a project
3. Enable **Google Calendar API**
4. Create **OAuth 2.0 credentials** (Web application)
   - Redirect URI: `http://localhost:3000/api/auth/callback/google`
5. Add your Gmail as a **test user** in OAuth consent screen

### 2. Fill in environment files

**`voice-logger-ai/.env`**

```
OPENAI_API_KEY=your_openai_api_key
WEBHOOK_SECRET=any_random_string
FRONTEND_URL=http://localhost:3000
```

**`voice-logger-frontend/.env.local`**

```
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
NEXTAUTH_SECRET=any_random_string
NEXTAUTH_URL=http://localhost:3000
WEBHOOK_URL=http://localhost:8000
WEBHOOK_SECRET=same_value_as_ai_env
```

> `WEBHOOK_SECRET` must be the same in both files.

---

## Run with Docker

```bash
docker-compose up --build
```

Open http://localhost:3000

---

## Run locally (without Docker)

**AI service:**

```bash
cd voice-logger-ai
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Frontend:**

```bash
cd voice-logger-frontend
npm install
npm run dev
```

---

## Usage examples

- _"I had chicken and rice for lunch"_
- _"Feeling stressed this afternoon"_
- _"Yesterday I spent 50 dirhams on groceries"_
- _"Took my vitamin D this morning"_
- _"Did a 30 minute run"_
- _"Prayed Maghrib"_
- _"Tomorrow morning I need to take my blood pressure pill"_
