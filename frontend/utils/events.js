const { loadDashboard } = require("./dashLoader.js");

const enableState = (userState) => {
    document.querySelectorAll(".triage-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            // Extract the scenario key from data-scenario attribute
            const scenarioKey = btn.dataset.scenario;
            userState.scenario = scenarioKey;
            
            // Load the matching dashboard content
            loadDashboard(scenarioKey);
        });
    });

    document.getElementById("reset-btn").addEventListener("click", () => {
        document.getElementById("dashboard-view").classList.add("hidden");
        document.getElementById("triage-view").classList.remove("hidden");
        userState.scenario = null;
    });

    // 6. AI Refinement Placeholder Button
    document.getElementById("ai-submit-btn").addEventListener("click", () => {
        const inputVal = document.getElementById("ai-input").value.trim();
        const statusEl = document.getElementById("ai-response-status");
        
        if (!inputVal) {
            statusEl.textContent = "Please enter some specific details first.";
            return;
        }
        
        statusEl.textContent = "Analyzing context with AI model...";
        setTimeout(() => {
            statusEl.textContent = "✓ Protocols updated with custom context!";
            // Next: We will plug in your Groq / OpenRouter API fetch call here!
        }, 800);
    });
}

module.exports = enableState;