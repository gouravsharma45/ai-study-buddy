const $ = (selector) => document.querySelector(selector);
const modeDetails = {
  chat: { title: "AI Chat", hint: "✦ Ask anything — your AI tutor is ready.", placeholder: "Message StudyBuddy AI..." },
  summarize: { title: "Notes Summarizer", hint: "✦ Paste your notes and get a clear, structured summary.", placeholder: "Paste your class notes here..." },
  quiz: { title: "Quiz Generator", hint: "✦ Enter a topic or paste notes to generate practice MCQs.", placeholder: "e.g. Create a quiz on DBMS normalization..." },
  interview: { title: "Interview Prep", hint: "✦ Choose a role or topic to practise technical interviews.", placeholder: "e.g. Prepare me for a C++ developer interview..." },
  explain: { title: "Explain a Concept", hint: "✦ Tell me which concept feels difficult. We'll break it down.", placeholder: "e.g. Explain recursion with a simple example..." }
};
let currentMode = "chat";
let history = [];
let busy = false;

function notify(message) {
  const toast = $("#toast"); toast.textContent = message; toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3200);
}
function setMode(mode) {
  currentMode = mode;
  const details = modeDetails[mode];
  $("#heading").textContent = details.title;
  $("#mode-hint").textContent = details.hint;
  $("#prompt").placeholder = details.placeholder;
  document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item.dataset.mode === mode));
  clearConversation();
}
document.querySelectorAll(".nav-item").forEach(item => item.addEventListener("click", () => setMode(item.dataset.mode)));

function clearConversation() {
  history = [];
  $("#chat-area").innerHTML = "";
  $("#chat-area").classList.remove("has-messages");
  $("#welcome").style.display = "block";
  $("#prompt").value = "";
  $("#prompt").focus();
}
$("#clear-chat").addEventListener("click", clearConversation);

function addMessage(role, text, extraClass = "") {
  const area = $("#chat-area");
  area.classList.add("has-messages");
  $("#welcome").style.display = "none";
  const article = document.createElement("article");
  article.className = `message ${role} ${extraClass}`;
  const icon = document.createElement("div"); icon.className = "message-icon"; icon.textContent = role === "user" ? "S" : "✳";
  const bubble = document.createElement("div"); bubble.className = "bubble"; bubble.textContent = text;
  article.append(icon, bubble); area.appendChild(article);
  area.scrollTop = area.scrollHeight;
  return article;
}
async function submitPrompt(value) {
  const prompt = value.trim();
  if (!prompt || busy) return;
  busy = true;
  $("#send-btn").disabled = true;
  $("#prompt").value = "";
  addMessage("user", prompt);
  const typing = addMessage("assistant", "StudyBuddy is thinking…", "typing");
  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: currentMode, prompt, history })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Request failed.");
    typing.remove();
    addMessage("assistant", data.answer);
    history.push({ role: "user", text: prompt }, { role: "model", text: data.answer });
    history = history.slice(-8);
  } catch (error) {
    typing.remove();
    addMessage("assistant", `Sorry, I couldn't complete that request.\n\n${error.message}`);
  } finally {
    busy = false;
    $("#send-btn").disabled = false;
    $("#prompt").focus();
  }
}
$("#prompt-form").addEventListener("submit", event => {
  event.preventDefault();
  submitPrompt($("#prompt").value);
});
$("#prompt").addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    $("#prompt-form").requestSubmit();
  }
});
$("#prompt").addEventListener("input", event => {
  event.target.style.height = "auto";
  event.target.style.height = `${Math.min(event.target.scrollHeight, 180)}px`;
});
document.querySelectorAll("[data-prompt]").forEach(button => button.addEventListener("click", () => {
  const prompt = button.dataset.prompt;
  if (prompt.toLowerCase().includes("multiple-choice")) setMode("quiz");
  else if (prompt.toLowerCase().includes("interview")) setMode("interview");
  else setMode("chat");
  submitPrompt(prompt);
}));

fetch("/api/health").then(r => r.json()).then(data => {
  if (!data.aiConfigured) notify("Setup needed: add your Gemini API key to .env to enable AI responses.");
}).catch(() => notify("Could not reach the server. Start the app with npm start."));
