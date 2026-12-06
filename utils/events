(() => {
  function enableEvents(userState) {
    document.querySelectorAll(".triage-card").forEach((button) => {
      button.addEventListener("click", () => {
        userState.scenario = button.dataset.scenario;
        window.SnowAegisDashboard.loadDashboard(userState.scenario, userState);
      });
    });

    document.getElementById("reset-btn").addEventListener("click", () => {
      window.SnowAegis.reset();
    });

    document.getElementById("oled-btn").addEventListener("click", (event) => {
      const button = event.currentTarget;
      const enabled = document.body.classList.toggle("oled-mode");
      button.classList.toggle("active", enabled);
      button.setAttribute("aria-pressed", String(enabled));
    });

    document.getElementById("demo-speed-btn").addEventListener("click", (event) => {
      const button = event.currentTarget;
      userState.fastDemo = !userState.fastDemo;
      button.textContent = userState.fastDemo ? "⚡ RELAY: 10X" : "⚡ RELAY: 1X";
      button.classList.toggle("active", userState.fastDemo);
      button.setAttribute("aria-pressed", String(userState.fastDemo));
      if (userState.scenario) {
        window.SnowAegis.startSequentialRelay(window.SnowAegisScenarioData[userState.scenario].queue);
      }
    });

    document.getElementById("ai-submit-btn").addEventListener("click", () => {
      window.SnowAegis.updateFieldContext();
    });
  }

  window.SnowAegisEvents = { enableEvents };
})();
