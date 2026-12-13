export function initVoiceInput({ onAutoSend } = {}) {
  const voiceBtn = document.getElementById('voice-btn');
  const aiInput = document.getElementById('ai-input');
  const statusEl = document.getElementById('ai-response-status');

  if (!voiceBtn || !aiInput) return;

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  // Hide or disable cleanly on unsupported browsers (e.g., Firefox)
  if (!SpeechRecognition) {
    voiceBtn.disabled = true;
    voiceBtn.title = 'Voice input not supported in this browser';
    voiceBtn.style.opacity = '0.4';
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = true;
  recognition.continuous = false;

  let isListening = false;
  let startingText = '';

  function setListeningState(active) {
    isListening = active;
    voiceBtn.classList.toggle('listening', active);
    voiceBtn.setAttribute('aria-pressed', String(active));
    voiceBtn.textContent = active ? '⏹' : '🎤';
  }

  voiceBtn.addEventListener('click', () => {
    if (aiInput.disabled) return;

    if (isListening) {
      recognition.stop();
      return;
    }

    startingText = aiInput.value.trim();
    try {
      recognition.start();
    } catch {
      // Ignore duplicate start calls
    }
  });

  recognition.onstart = () => {
    setListeningState(true);
    if (statusEl) statusEl.textContent = 'Listening... speak clearly.';
  };

  recognition.onresult = (event) => {
    let transcript = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
    }

    const combined = startingText
      ? `${startingText} ${transcript.trim()}`
      : transcript.trim();

    aiInput.value = combined.slice(0, aiInput.maxLength || 300);

    // Optional: auto-submit once speech finishes
    const lastResult = event.results[event.results.length - 1];
    if (lastResult && lastResult.isFinal && typeof onAutoSend === 'function') {
      onAutoSend();
    }
  };

  recognition.onerror = (event) => {
    if (statusEl) {
      statusEl.textContent = event.error === 'not-allowed'
        ? 'Microphone permission denied.'
        : `Voice error: ${event.error}`;
    }
    setListeningState(false);
  };

  recognition.onend = () => {
    setListeningState(false);
    if (statusEl && statusEl.textContent === 'Listening... speak clearly.') {
      statusEl.textContent = '';
    }
  };
}