import { scenarioData } from '../data/scenarioData.js';
import { loadDashboard } from './dashLoader.js';
import { appendChatMessage, handleAssistantResponse, isAssistantBusy } from './chatHandlers.js';
import { renderProtocolSteps } from "./checklistHandlers.js";
import { initSosBeacon } from './sosBeacon.js';
import { initVoiceInput } from './voiceInput.js';

const input = document.getElementById('ai-input'); // update ID if yours differs
const sendBtn = document.getElementById('ai-submit-btn'); // update ID if yours differs

function triggerSend() {
  if (!input) return;

  if (isAssistantBusy() || sendBtn?.disabled) return;

  const text = input.value.trim();
  if (!text || text === '.') return;

  input.value = '';
  handleAssistantResponse(text);
}

input?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (isAssistantBusy() || sendBtn?.disabled || input.disabled) return;

    const text = input.value.trim();
    if (!text || text === '.') return;

    input.value = '';
    handleAssistantResponse(text);
  }
});

export function initApp(userState) {
  
  // Initialize SOS Beacon and Voice Input
  initSosBeacon();
  initVoiceInput({ onAutoSend: triggerSend });

  // 1. Live GPS Detection
  const gpsEl = document.getElementById("gps-status");
  const gpsDot = document.getElementById("gps-dot");
  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Math.abs(pos.coords.latitude).toFixed(4) + (pos.coords.latitude >= 0 ? "° N" : "° S");
        const lon = Math.abs(pos.coords.longitude).toFixed(4) + (pos.coords.longitude >= 0 ? "° E" : "° W");
        userState.coords = `${lat}, ${lon}`;
        if (gpsEl) gpsEl.textContent = `LOCATION: ${userState.coords}`;
        if (gpsDot) gpsDot.classList.add("locked");
      },
      () => {
        if (gpsEl) gpsEl.textContent = `LOCATION: ${userState.coords}`;
        if (gpsDot) gpsDot.classList.add("locked");
      }
    );
  }

  // 2. Live Battery Detection
  const batEl = document.getElementById("bat-status");
  if ("getBattery" in navigator) {
    navigator.getBattery().then((bat) => {
      const updateBat = () => {
        userState.battery = `${Math.round(bat.level * 100)}%`;
        if (batEl) batEl.textContent = `PWR: ${userState.battery}`;
      };
      updateBat();
      bat.addEventListener("levelchange", updateBat);
    });
  } else {
    if (batEl) batEl.textContent = `PWR: ${userState.battery}`;
  }

  // 3. Theme Toggle & Demo Speed Listeners
  const modeSwitch = document.getElementById("mode-switch");
  if (modeSwitch) {
    modeSwitch.addEventListener("change", (e) => {
      document.body.classList.toggle("dark-mode", e.target.checked);
    });
  }

  const demoSpeedBtn = document.getElementById("demo-speed-btn");
  if (demoSpeedBtn) {
    demoSpeedBtn.addEventListener("click", () => {
      userState.fastDemo = !userState.fastDemo;
      demoSpeedBtn.textContent = userState.fastDemo ? "⚡ RELAY: 10X" : "⚡ RELAY: 1X";
      demoSpeedBtn.classList.toggle("active");
    });
  }

  // 4. Triage Card Selection
  document.querySelectorAll(".triage-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      userState.scenario = btn.dataset.scenario;
      loadDashboard(userState.scenario, userState);
      renderProtocolSteps(scenarioData[userState.scenario].steps);
      updateDispatchPacket(userState);
      startSequentialRelay(scenarioData[userState.scenario].queue, userState);
    });
  });

  // 5. Reset Button
  const resetBtn = document.getElementById("reset-btn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (userState.relayInterval) clearInterval(userState.relayInterval);
      document.getElementById("dashboard-view").classList.add("hidden");
      document.getElementById("triage-view").classList.remove("hidden");
      const label = document.getElementById("relay-status-label");
      if (label) {
        label.textContent = "DEMO NOT CONNECTED";
      }
      userState.customNote = "NONE";
      const aiInput = document.getElementById("ai-input");
      if (aiInput) aiInput.value = "";
      const aiStatus = document.getElementById("ai-response-status");
      if (aiStatus) aiStatus.textContent = "";
    });
  }

  // 6. AI Refinement Submit
  const aiSubmitBtn = document.getElementById("ai-submit-btn");
  if (aiSubmitBtn) {
    aiSubmitBtn.addEventListener("click", () => {
      const inputVal = document.getElementById("ai-input").value.trim();
      const statusEl = document.getElementById("ai-response-status");
      
      if (!inputVal) {
        if (statusEl) statusEl.textContent = "⚠ INPUT FIELD CONDITIONS FIRST.";
        return;
      }
      
      if (statusEl) statusEl.textContent = "⟳ SYNTHESIZING FIELD CONTEXT...";
      setTimeout(() => {
        userState.customNote = inputVal.toUpperCase();
        updateDispatchPacket(userState);
        const currentSteps = [
          `[FIELD OVERRIDE] Priority adjustment for "${inputVal}" — conserve core heat and maintain ventilation.`,
          ...scenarioData[userState.scenario].steps
        ];
        renderProtocolSteps(currentSteps);
        if (statusEl) statusEl.textContent = "✓ DIRECTIVES & PAYLOAD UPDATED.";
      }, 600);
    });
  }

  const chatInput = document.getElementById('ai-input');
  const submitBtn = document.getElementById('ai-submit-btn');

  const sendMessage = () => {
    const userText = chatInput.value.trim();
    if (!userText) return;

    appendChatMessage(userText, 'user-msg');
    chatInput.value = '';
    handleAssistantResponse(userText);
  };

  if (submitBtn && chatInput) {
    submitBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        sendMessage();
      }
    });
  }
}

window.toggleStep = function(el) {
  el.classList.toggle("checked");
  updateStepCount();
};

function updateStepCount() {
  const total = document.querySelectorAll(".directive-item").length;
  const done = document.querySelectorAll(".directive-item.checked").length;
  const counter = document.getElementById("step-counter");
  if (counter) counter.textContent = `${done}/${total} COMPLETE`;
}

function updateDispatchPacket(userState) {
  const packetContent = document.getElementById("packet-content");
  if (packetContent) {
    packetContent.textContent =
      `TYPE=${userState.scenario ? userState.scenario.toUpperCase() : 'NONE'} | COORDS="${userState.coords}" | BAT=${userState.battery} | FIELD_NOTE="${userState.customNote}"`;
  }
}

function startSequentialRelay(queueArray, userState) {
  if (userState.relayInterval) clearInterval(userState.relayInterval);
  const tracker = document.getElementById("queue-tracker");
  if (!tracker) return;
  let currentStep = 0;

  const renderQueue = (stepIndex) => {
    tracker.innerHTML = queueArray.map((q, idx) => {
      let stateClass = "";
      let statusText = "STANDBY";

      if (idx < stepIndex) {
        stateClass = "escalated";
        statusText = "TIMEOUT → ESCALATED";
      } else if (idx === stepIndex) {
        if (idx === queueArray.length - 1 || stepIndex === 1) {
          stateClass = "locked";
          statusText = "✓ ACK LOCKED";
        } else {
          stateClass = "pinging";
          statusText = "PINGING...";
        }
      }

      return `
        <div class="relay-node ${stateClass}">
          <div class="node-info">
            <span class="node-code mono">${q.code}</span>
            <div>
              <div class="node-title">${q.name}</div>
              <div class="node-sub">${q.role}</div>
            </div>
          </div>
          <span class="node-status mono">${statusText}</span>
        </div>
      `;
    }).join("");
  };

  renderQueue(0);
  const delay = userState.fastDemo ? 1600 : 5500;

  userState.relayInterval = setInterval(() => {
    currentStep++;
    renderQueue(currentStep);
    if (currentStep >= 1) {
      clearInterval(userState.relayInterval);
      const label = document.getElementById("relay-status-label");
      if (label) {
        label.textContent = "RESPONDER LOCKED";
        label.style.color = "var(--signal-green)";
      }
    }
  }, delay);
}
