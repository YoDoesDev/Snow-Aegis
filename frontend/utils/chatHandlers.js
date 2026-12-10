import { addChecklistStep } from './checklistHandlers.js';

const chatHistory = [];
let isRequestInFlight = false;

export function isAssistantBusy() {
  return isRequestInFlight;
}

export function appendChatMessage(text, className) {
  const feed = document.getElementById('ai-chat-feed');
  if (!feed) return;

  const cleanText = String(text ?? '').trim();
  if (!cleanText || cleanText === '.') return;

  const div = document.createElement('div');
  div.className = `chat-msg ${className}`;
  div.textContent = cleanText;
  feed.appendChild(div);
  feed.scrollTop = feed.scrollHeight;
}

function setAssistantControlsDisabled(disabled) {
  const input = document.getElementById('ai-input');
  const submitBtn = document.getElementById('ai-submit-btn');
  if (submitBtn) submitBtn.disabled = disabled;
  if (input) {
    input.disabled = disabled;
    if (!disabled) {
      input.focus();
    }
  }
}

export async function handleAssistantResponse(userText) {
  const trimmed = String(userText ?? '').trim();
  if (!trimmed || trimmed === '.' || isRequestInFlight) return;

  isRequestInFlight = true;
  setAssistantControlsDisabled(true);

  try {
    const response = await fetch('https://snow-aegis-backend.onrender.com/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userMessage: trimmed,
        scenario: document.getElementById('scenario-title')?.textContent || 'General Winter Triage',
        history: chatHistory
      })
    });

    const rawText = await response.text();
    let data;

    try {
      data = JSON.parse(rawText);
    } catch {
      throw new Error(`HTTP ${response.status} non-JSON response`);
    }

    if (!response.ok) {
      throw new Error(data.debug || data.reply || `HTTP ${response.status}`);
    }

    chatHistory.push({ role: 'user', content: trimmed });
    chatHistory.push({ role: 'assistant', content: data.reply });

    appendChatMessage(data.reply, 'ai-msg');

    if (Array.isArray(data.steps) && data.steps.length > 0) {
      data.steps.forEach(step => {
        addChecklistStep(step.text, step.urgent);
      });
    }
  } catch (err) {
    console.error('Frontend AI Error:', err);
    appendChatMessage('Signal relay interrupted. Conserve device power and maintain core temperature.', 'ai-msg');
  } finally {
    isRequestInFlight = false;
    setAssistantControlsDisabled(false);
  }
}
