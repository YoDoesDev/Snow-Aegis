(() => {
  function loadDashboard(key, userState) {
    const data = window.SnowAegisScenarioData?.[key];
    const app = window.SnowAegis;
    if (!data || !app) return;

    const banner = document.getElementById("active-banner");
    banner.style.borderLeftColor = data.accent;

    const tierBadge = document.getElementById("tier-badge");
    tierBadge.textContent = data.tier;
    tierBadge.style.color = data.accent;
    document.getElementById("scenario-title").textContent = data.title;

    app.renderSteps(data.steps);
    app.updateProtocolMeta();
    app.updateDispatchPacket();
    app.startSequentialRelay(data.queue);

    document.getElementById("triage-view").classList.add("hidden");
    document.getElementById("dashboard-view").classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  window.SnowAegisDashboard = { loadDashboard };
})();
