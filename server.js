require("dotenv").config();
const express = require("express");
const path = require("path");
const { GoogleGenAI } = require("@google/genai");

const app = express();
const PORT = process.env.PORT || 3000;
const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

const modeInstructions = {
  chat: "You are StudyBuddy, a friendly and accurate AI tutor. Explain clearly, use examples when helpful, and adapt to a college student's level.",
  summarize: "You are an expert study-notes summarizer. Summarize the supplied text into a clear title, key points, important terms, and a short takeaway. Preserve important facts and do not invent details.",
  quiz: "You are an exam question creator. Create multiple-choice questions from the supplied topic or notes. Include four options (A-D), mark the correct answer, and briefly explain why it is correct. Use a numbered format.",
  interview: "You are a technical interview coach for computer science students. Create realistic interview questions with concise model answers, then add a few follow-up questions. Focus on understanding, not memorization.",
  explain: "You are a patient teacher. Explain the requested concept in simple language, step by step, with a practical example and a short recap."
};

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", aiConfigured: Boolean(ai), model: MODEL });
});

app.post("/api/generate", async (req, res) => {
  const { mode = "chat", prompt, history = [] } = req.body || {};
  if (!ai) {
    return res.status(503).json({
      message: "Gemini API key is missing. Create a .env file and add GEMINI_API_KEY."
    });
  }
  if (!modeInstructions[mode]) return res.status(400).json({ message: "Unsupported assistant mode." });
  if (typeof prompt !== "string" || !prompt.trim()) return res.status(400).json({ message: "Please enter a prompt." });
  if (prompt.length > 12000) return res.status(400).json({ message: "Please keep your input under 12,000 characters." });

  const safeHistory = Array.isArray(history)
    ? history.slice(-8).filter(item =>
        item && ["user", "model"].includes(item.role) &&
        typeof item.text === "string" && item.text.length <= 4000
      )
    : [];

  const conversation = [
    ...safeHistory.map(item => `${item.role === "user" ? "Student" : "StudyBuddy"}: ${item.text}`),
    `Student: ${prompt}`
  ].join("\n\n");

  try {
    const response = await ai.interactions.create({
      model: MODEL,
      store: false,
      input: `${modeInstructions[mode]}\n\nRespond in well-structured, readable plain text. Use headings and bullets when useful. Do not claim to have accessed external sources.\n\n${conversation}`
    });
    const answer = response.output_text;
    if (!answer) throw new Error("The AI returned an empty response. Please try again.");
    res.json({ answer, model: MODEL });
  } catch (error) {
    console.error("Gemini request failed:", error.message);
    res.status(502).json({ message: "The AI request could not be completed. Check your API key, model access and internet connection, then try again." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.listen(PORT, () => console.log(`AI Study Buddy running at http://localhost:${PORT}`));
