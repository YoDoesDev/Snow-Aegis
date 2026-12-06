const userState = {
  coords: "NOT SHARED",
  battery: "UNAVAILABLE",
  scenario: null,
  customNote: "NONE",
  fastDemo: false,
  relayInterval: null
};

const scenarioData = window.SnowAegisScenarioData;

function updateProtocolMeta() {
  const meta = document.getElementById("protocol-meta");
  const time = new Date().toISOString().slice(11, 16) + "Z";
  meta.replaceChildren();
  [
    `LOC: ${userState.coords}`,
    `PWR: ${userState.battery}`,
    `UTC: ${time}`
  ].forEach((value) => {
    const item = document.createElement("span");
    item.textContent = value;
    meta.append(item);
  });
}

function renderSteps(steps) {
  const list = document.getElementById("steps-list");
  list.replaceChildren();
  steps.forEach((step) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    const square = document.createElement("span");
    const text = document.createElement("span");
    button.type = "button";
    button.className = "directive-item";
    button.setAttribute("aria-pressed", "false");
    square.className = "check-square mono";
    square.setAttribute("aria-hidden", "true");
    square.textContent = "✓";
    text.textContent = step;
    button.append(square, text);
    button.addEventListener("click", () => {
      const checked = button.classList.toggle("checked");
      button.setAttribute("aria-pressed", String(checked));
      updateStepCount();
    });
    item.append(button);
    list.append(item);
  });
  updateStepCount();
}

function updateStepCount() {
  const total = document.querySelectorAll(".directive-item").length;
  const done = document.querySelectorAll(".directive-item.checked").length;
  document.getElementById("step-counter").textContent = `${done}/${total} COMPLETE`;
}

function updateDispatchPacket() {
  const scenario = userState.scenario ? userState.scenario.toUpperCase() : "NONE";
  document.getElementById("packet-content").textContent =
    `DEMO ONLY | TYPE=${scenario} | LOC="${userState.coords}" | PWR=${userState.battery} | FIELD_NOTE="${userState.customNote}" | NOT SENT`;
}

function startSequentialRelay(queue) {
  if (userState.relayInterval) window.clearInterval(userState.relayInterval);
  const tracker = document.getElementById("queue-tracker");
  const statusLabel = document.getElementById("relay-status-label");
  let currentStep = 0;
  statusLabel.textContent = "SIMULATED RELAY";
  statusLabel.style.color = "var(--muted)";

  const renderQueue = (stepIndex) => {
    tracker.replaceChildren();
    queue.forEach((node, index) => {
      const row = document.createElement("div");
      const info = document.createElement("div");
      const code = document.createElement("span");
      const details = document.createElement("div");
      const title = document.createElement("div");
      const role = document.createElement("div");
      const status = document.createElement("span");
      let stateClass = "";
      let statusText = "STANDBY";

      if (index < stepIndex) {
        stateClass = "escalated";
        statusText = "DEMO: NO ACK";
      } else if (index === stepIndex) {
        stateClass = "pinging";
        statusText = "SIMULATED PING";
      }
      row.className = `relay-node ${stateClass}`;
      info.className = "node-info";
      code.className = "node-code mono";
      code.textContent = node.code;
      title.className = "node-title";
      title.textContent = node.name;
      role.className = "node-sub";
      role.textContent = node.role;
      details.append(title, role);
      info.append(code, details);
      status.className = "node-status mono";
      status.textContent = statusText;
      row.append(info, status);
      tracker.append(row);
    });
  };

  renderQueue(currentStep);
  userState.relayInterval = window.setInterval(() => {
    currentStep += 1;
    renderQueue(currentStep);
    if (currentStep >= queue.length) {
      window.clearInterval(userState.relayInterval);
      userState.relayInterval = null;
      statusLabel.textContent = "DEMO COMPLETE — NOT SENT";
      statusLabel.style.color = "var(--signal-green)";
    }
  }, userState.fastDemo ? 1600 : 5500);
}

function updateFieldContext() {
  const input = document.getElementById("ai-input");
  const status = document.getElementById("ai-response-status");
  const value = input.value.trim();
  if (!value) {
    status.textContent = "Enter field conditions first.";
    input.focus();
    return;
  }
  if (!userState.scenario || !scenarioData[userState.scenario]) {
    status.textContent = "Select a situation before updating the demo.";
    return;
  }

  userState.customNote = value;
  renderSteps([`FIELD NOTE (not assessed): ${value}`, ...scenarioData[userState.scenario].steps]);
  updateDispatchPacket();
  status.textContent = "Local demo steps and packet updated. Nothing was transmitted.";
}

function reset() {
  if (userState.relayInterval) window.clearInterval(userState.relayInterval);
  userState.relayInterval = null;
  userState.scenario = null;
  userState.customNote = "NONE";
  document.getElementById("dashboard-view").classList.add("hidden");
  document.getElementById("triage-view").classList.remove("hidden");
  document.getElementById("ai-input").value = "";
  document.getElementById("ai-response-status").textContent = "";
  document.getElementById("relay-status-label").textContent = "DEMO NOT CONNECTED";
  document.getElementById("relay-status-label").style.color = "";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

window.SnowAegis = {
  renderSteps,
  updateProtocolMeta,
  updateDispatchPacket,
  startSequentialRelay,
  updateFieldContext,
  reset
};

// Browser location is requested only through the browser's permission prompt.
const gpsEl = document.getElementById("gps-status");
const gpsDot = document.getElementById("gps-dot");
if ("geolocation" in navigator) {
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = Math.abs(position.coords.latitude).toFixed(4);
      const lon = Math.abs(position.coords.longitude).toFixed(4);
      userState.coords = `${lat}° ${position.coords.latitude >= 0 ? "N" : "S"}, ${lon}° ${position.coords.longitude >= 0 ? "E" : "W"}`;
      gpsEl.textContent = "LOCATION: AVAILABLE IN THIS BROWSER";
      gpsDot.classList.add("locked");
      if (userState.scenario) {
        updateProtocolMeta();
        updateDispatchPacket();
      }
    },
    () => {
      userState.coords = "NOT SHARED";
      gpsEl.textContent = "LOCATION: NOT SHARED";
    },
    { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
  );
} else {
  gpsEl.textContent = "LOCATION: UNSUPPORTED";
}

// Battery percentage is optional and available only in some browsers.
const batteryEl = document.getElementById("bat-status");
if (typeof navigator.getBattery === "function") {
  navigator.getBattery().then((battery) => {
    const updateBattery = () => {
      userState.battery = `${Math.round(battery.level * 100)}%`;
      batteryEl.textContent = `PWR: ${userState.battery}`;
      if (userState.scenario) {
        updateProtocolMeta();
        updateDispatchPacket();
      }
    };
    updateBattery();
    battery.addEventListener("levelchange", updateBattery);
  }).catch(() => {
    batteryEl.textContent = "PWR: UNAVAILABLE";
  });
}

// Toggle Dark Mode
const toggleButton = document.getElementById('theme-toggle');
toggleButton.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
  
  // Optional: Save preference to localStorage
  const isDark = document.body.classList.contains('dark-mode');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

window.SnowAegisEvents.enableEvents(userState);
