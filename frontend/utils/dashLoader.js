import { scenarioData } from '../data/scenarioData.js';

export function loadDashboard(key, userState) {
  const data = scenarioData[key];
  if (!data) return;

  const banner = document.getElementById("active-banner");
  if (banner) banner.style.borderLeftColor = data.accent;

  const tierBadge = document.getElementById("tier-badge");
  if (tierBadge) {
    tierBadge.textContent = data.tier;
    tierBadge.style.color = data.accent;
  }

  const titleEl = document.getElementById("scenario-title");
  if (titleEl) titleEl.textContent = data.title;

  const metaEl = document.getElementById("protocol-meta");
  if (metaEl) {
    metaEl.innerHTML = `
      <span>LOC: ${userState.coords}</span>
      <span>//</span>
      <span>PWR: ${userState.battery}</span>
      <span>//</span>
      <span>UTC: ${new Date().toISOString().slice(11, 16)}Z</span>
    `;
  }

  document.getElementById("triage-view").classList.add("hidden");
  document.getElementById("dashboard-view").classList.remove("hidden");
  window.scrollTo(0, 0);
}
