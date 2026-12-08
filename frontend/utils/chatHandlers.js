import { addChecklistStep } from './checklistHandlers.js';

export function appendChatMessage(text, className) {
  const feed = document.getElementById('ai-chat-feed');
  if (!feed) return;

  const div = document.createElement('div');
  div.className = `chat-msg ${className}`;
  div.textContent = text;
  feed.appendChild(div);
  feed.scrollTop = feed.scrollHeight;
}

export async function handleAssistantResponse(userText) {
  let rawText = '';

  try {
    const response = await fetch('https://snow-aegis-backend.onrender.com/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userMessage: userText,
        scenario: document.getElementById('scenario-title')?.textContent || 'General Winter Triage'
      })
    });

    rawText = await response.text();
    let data;

    try {
      data = JSON.parse(rawText);
    } catch {
      throw new Error(`HTTP ${response.status} non-JSON: ${rawText.slice(0, 250)}`);
    }

    if (!response.ok) {
      throw new Error(data.debug || data.reply || `HTTP ${response.status}`);
    }

    appendChatMessage(data.reply, 'ai-msg');

    if (Array.isArray(data.steps) && data.steps.length > 0) {
      data.steps.forEach(step => {
        addChecklistStep(step.text, step.urgent);
      });
    }
  } catch (err) {
    console.error('Frontend AI Error:', err);

    // Temporary debug bubble showing exact server output/error
    appendChatMessage(`[Debug] ${err.message}`, 'ai-msg');

    // Local offline fallback
    const lower = userText.toLowerCase();
    let reply = "Signal relay interrupted. Conserve device power and maintain core temperature.";

    if (lower.includes('shivering') || lower.includes('cold')) {
      reply = "Offline mode: Severe shivering detected. Adding emergency warming protocols.";
      addChecklistStep("Isolate from frozen ground using extra layers or mats", true);
    } else if (lower.includes('battery') || lower.includes('phone')) {
      reply = "Offline mode: Power preservation protocol triggered.";
      addChecklistStep("Enable battery saver mode and close background apps", false);
    }

    setTimeout(() => {
      appendChatMessage(reply, 'ai-msg');
    }, 400);
  }
}
