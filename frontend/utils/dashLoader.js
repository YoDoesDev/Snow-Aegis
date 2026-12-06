const { scenarioData } = require("../data/scenarioData");

const loadDashboard = (key) => {
  const data = scenarioData[key];
  if (!data) return;

  // Populate header and tier badge
  document.getElementById("tier-badge").textContent = data.tier;
  document.getElementById("scenario-title").textContent = data.title;

  // Populate step-by-step checklist
  const stepsList = document.getElementById("steps-list");
  stepsList.innerHTML = data.steps.map(step => `<li>${step}</li>`).join("");

  // Populate sequential responder queue
  const queueTracker = document.getElementById("queue-tracker");
  queueTracker.innerHTML = data.queue.map((q, index) => `
    <div class="queue-item ${index === 0 ? 'active' : ''}">
      <span>${q.name}</span>
      <span style="font-size: 0.8rem; font-weight: 700;">${q.status}</span>
    </div>
  `).join("");

  // Smooth view switch: hide Triage, show Dashboard
  document.getElementById("triage-view").classList.add("hidden");
  document.getElementById("dashboard-view").classList.remove("hidden");
  window.scrollTo(0, 0);
}

module.exports = loadDashboard;