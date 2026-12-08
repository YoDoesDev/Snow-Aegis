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
  try {
    const response = await fetch('https://snow-aegis-backend/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        userMessage: userText,
        scenario: document.getElementById('scenario-title')?.textContent || 'General Winter Triage'
      })
    });

    const rawText = await response.text();
    let data;
    
    try {
      data = JSON.parse(rawText);
    } catch (e) {
      throw new Error(`Server returned non-JSON: ${rawText.slice(0, 100)}`);
    }

    if (!response.ok) {
      throw new Error(data.reply || 'Server error occurred');
    }

    // Display the AI's response text in the chat feed
    appendChatMessage(data.reply, 'ai-msg');

    // Automatically inject any checklist steps returned by the backend
    if (data.steps && data.steps.length > 0) {
      data.steps.forEach(step => {
        addChecklistStep(step.text, step.urgent);
      });
    }

  } catch (err) {
    console.error('Frontend AI Error:', err);

    // Smart local fallback for zero-connectivity/offline simulation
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