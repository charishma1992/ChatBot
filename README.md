
# AI Engineering Assistant

An AI-powered engineering assistant built with Python, FastAPI, Google Gemini, LangChain, LangGraph, PostgreSQL, and React Native (Expo).

The application provides a conversational interface for asking technical questions and receiving AI-generated responses.

## Features

### Mobile Application
- Chat interface with Google Gemini.
- Conversation history.
- Create new conversations.
- Rename and delete conversations.
- Search previous conversations.
- Markdown rendering for AI responses.
- Local conversation persistence using AsyncStorage.
- Light-mode UI.

### Backend
- FastAPI REST API.
- Google Gemini integration.
- LangChain and LangGraph components.
- PostgreSQL connectivity and conversation checkpoint support.

## Technology Stack

| Layer | Technology |
|---|---|
| Mobile frontend | React Native |
| Mobile framework | Expo |
| Navigation | Expo Router |
| Local storage | AsyncStorage |
| Backend | Python, FastAPI |
| LLM | Google Gemini |
| LLM integration | Google GenAI SDK |
| AI orchestration | LangChain, LangGraph |
| Database | PostgreSQL |
| Checkpoint persistence | LangGraph Postgres Checkpointer |

## Project Structure

```text
AIEngineeringAssistant/
│
├── app/
│   ├── services/
│   │   └── gemini_service.py
│   └── __init__.py
│
├── mobile-app/
│   ├── src/
│   │   ├── app/
│   │   │   ├── _layout.tsx
│   │   │   ├── index.tsx
│   │   │   └── history.tsx
│   │   ├── context/
│   │   │   └── ConversationContext.tsx
│   │   └── constants/
│   │       └── theme.ts
│   ├── package.json
│   └── package-lock.json
│
├── tests/
│
├── main.py
├── app.py
├── requirements.txt
├── .env.example
├── .gitignore
└── README.md
```

## Prerequisites

Install the following:

- Python 3.13 or compatible version.
- Node.js and npm.
- PostgreSQL (for database-backed features).
- Google Gemini API key.
- Git.

## Backend Setup

### 1. Clone the repository

```bash
git clone YOUR_PRIVATE_REPOSITORY_URL
cd AIEngineeringAssistant
```

### 2. Create a virtual environment

Windows PowerShell:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

### 3. Install Python dependencies

```powershell
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 4. Configure environment variables

Create a `.env` file in the project root.

Add:

```dotenv
GEMINI_API_KEY=your_gemini_api_key

AI_ASSISTANT_DATABASE_URL=postgresql://postgres:your_password@localhost:5432/ai_engineering_assistant
```

Replace the placeholders with your actual credentials.

Never commit your `.env` file.

### 5. Start the FastAPI backend

```powershell
uvicorn main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

## Mobile Application Setup

### 1. Navigate to mobile application

```powershell
cd mobile-app
```

### 2. Install dependencies

```powershell
npm install
```

### 3. Start Expo

```powershell
npx expo start
```

For web preview:

```powershell
npx expo start --web
```

## API Endpoint

### Chat API

**Endpoint**

```http
POST /chat
```

**Request**

```json
{
  "question": "Explain React hooks"
}
```

**Response**

```json
{
  "question": "Explain React hooks",
  "answer": "React Hooks are functions..."
}
```

## Database

PostgreSQL is used for database-backed conversation checkpoint functionality.

The connection string is configured through:

```text
AI_ASSISTANT_DATABASE_URL
```

The mobile application currently uses AsyncStorage for local conversation history. This is separate from PostgreSQL checkpoint persistence; cross-device synchronization is not yet implemented.

## Development Workflow

Start the backend:

```powershell
uvicorn main:app --reload
```

Start the mobile application in another terminal:

```powershell
cd mobile-app
npx expo start
```

TypeScript validation:

```powershell
npx tsc --noEmit
```

## Security

- Store API keys in environment variables.
- Never commit `.env` files.
- Do not expose database credentials in frontend code.
- Use restricted CORS origins before production deployment.
- Keep production credentials outside source control.

## Future Enhancements

- Persistent conversation synchronization with PostgreSQL.
- User authentication.
- Conversation management across devices.
- Streaming AI responses.
- Reusable prompt management.
- Android application packaging.
- Production deployment.

## License

Private project. All rights reserved.
