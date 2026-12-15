# StudyBuddy AI — Generative AI Study Assistant

A full-stack GenAI application for students, built with HTML, CSS, JavaScript, Node.js, Express and Google's Gemini API.

## Features

- AI Chat: ask questions and have a multi-turn conversation
- Notes Summarizer: turn long notes into structured summaries
- Quiz Generator: create MCQs with answers and explanations
- Interview Prep: practise technical interview questions
- Explain a Concept: learn difficult topics step by step
- Responsive UI for desktop and mobile
- API key stays on the server; it is never exposed in frontend JavaScript

## Tech stack

- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Node.js and Express
- GenAI: Google Gemini API using the official `@google/genai` JavaScript SDK and Interactions API

## Requirements

- Node.js 18+
- Internet connection
- Gemini API key from Google AI Studio

## Run locally on Windows

1. Extract the ZIP and open the `ai-study-buddy` folder in VS Code.
2. Open the VS Code terminal and install packages:

   ```powershell
   npm install
   ```

3. Create a Gemini API key in Google AI Studio: https://aistudio.google.com/app/apikey
4. Copy `.env.example` and rename the copy to `.env`.
5. Open `.env` and add your key:

   ```env
   PORT=3000
   GEMINI_API_KEY=paste_your_real_key_here
   GEMINI_MODEL=gemini-3.8-flash
   ```

6. Start the server:

   ```powershell
   npm start
   ```

7. Open http://localhost:3000 in your browser.

## API endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check server and AI configuration |
| POST | `/api/generate` | Generate an AI response |

Example request body for `/api/generate`:

```json
{
  "mode": "chat",
  "prompt": "Explain SQL joins with examples.",
  "history": []
}
```

Supported modes: `chat`, `summarize`, `quiz`, `interview`, `explain`.

## Push to GitHub

Create a new GitHub repository named `ai-study-buddy`, then run these commands from the project folder:

```powershell
git init
git add .
git commit -m "Initial AI Study Buddy project"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/ai-study-buddy.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username. If `origin` already exists, use:

```powershell
git remote set-url origin https://github.com/YOUR-USERNAME/ai-study-buddy.git
```

Never upload `.env`, API keys, or `node_modules`. The included `.gitignore` excludes them.

## Deploy online

GitHub hosts your source code, not the running Node.js service. Deploy the Node.js app to a Node-compatible host such as Render or Railway.

Set these environment variables in the hosting dashboard:

- `GEMINI_API_KEY` — your private Gemini API key
- `GEMINI_MODEL` — model ID supported by your API key
- `NODE_ENV` — `production` (optional)

The server listens on the `PORT` value provided by the host. Do not put your Gemini key in frontend files or commit it to GitHub.

## Important notes

- Gemini API access, model availability, quotas and billing depend on Google's current account and region policies.
- API calls may incur charges depending on your account and usage. Check your usage and limits in Google AI Studio.
- The app sends the prompt and recent conversation turns to Gemini to generate answers. Avoid submitting passwords or sensitive personal information.
- This starter project does not include user accounts or persistent chat storage.
