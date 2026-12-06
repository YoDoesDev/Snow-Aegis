const enableEvents = require("./utils/events.js");
const scenarioData = require("./data/scenarioData.js");

// Global Application State
const userState = {
  coords: null,
  battery: null,
  scenario: null
};

// Scenario Database (Steps & Background Responder Queues)


// 1. Grab GPS automatically on page load
const gpsEl = document.getElementById("gps-status");
if ("geolocation" in navigator) {
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude.toFixed(4);
      const lon = pos.coords.longitude.toFixed(4);
      userState.coords = `${lat}, ${lon}`;
      gpsEl.textContent = `📍 GPS: ${userState.coords}`;
      gpsEl.style.color = "var(--success)";
    },
    () => {
      userState.coords = "Manual Override Active";
      gpsEl.textContent = "📍 GPS: Manual";
    }
  );
}

// 2. Grab Battery % (Chromium browsers)
const batEl = document.getElementById("bat-status");
if ("getBattery" in navigator) {
  navigator.getBattery().then((bat) => {
    const updateBat = () => {
      const pct = Math.round(bat.level * 100);
      userState.battery = `${pct}%`;
      batEl.textContent = `🔋 Battery: ${pct}%`;
    };
    updateBat();
    bat.addEventListener("levelchange", updateBat);
  });
} else {
  batEl.textContent = "🔋 Battery: Ready";
}

// 3. Triage Button Event Listeners (The Event Handler)
enableEvents(userState);