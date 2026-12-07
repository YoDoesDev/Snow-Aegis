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
  const lower = userText.toLowerCase();
  let reply = "I've recorded your notes. Keep warm and conserve your phone battery.";

  if (lower.includes('shivering') || lower.includes('cold')) {
    reply = "Severe shivering detected. Adding emergency warming protocols to your checklist.";
    addChecklistStep("Isolate from frozen ground using extra layers or mats", true);
  } else if (lower.includes('battery') || lower.includes('phone')) {
    reply = "Power preservation protocol triggered. Lower screen brightness immediately.";
    addChecklistStep("Enable battery saver mode and close background apps", false);
  }

  setTimeout(() => {
    appendChatMessage(reply, 'ai-msg');
  }, 400);
}