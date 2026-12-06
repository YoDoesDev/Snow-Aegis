const scenarioData = {
  injury: {
    tier: "PRIORITY 01 // CRITICAL MEDICAL",
    accent: "var(--red)",
    title: "Injury & Cold Exposure Safety Steps",
    steps: [
      "Call your local emergency number for a serious injury, severe cold exposure, or an unresponsive person.",
      "Get the person out of wind and off frozen ground; insulate them with dry layers or a barrier.",
      "If it is safe to do so, move wet clothing aside and cover the person with dry insulation. Handle them gently.",
      "For bleeding, apply firm direct pressure. Do not rub frostbitten skin or use direct high heat; follow dispatcher instructions."
    ],
    queue: [
      { code: "NODE-A", name: "Emergency Medical Services", role: "Contact directly by local emergency number" },
      { code: "NODE-B", name: "Search & Rescue", role: "Use official local emergency channels" },
      { code: "NODE-C", name: "Trusted Nearby Contact", role: "Ask for help only when safe" }
    ]
  },
  stranded: {
    tier: "PRIORITY 02 // URGENT SHELTER",
    accent: "var(--amber)",
    title: "Stranded Vehicle / Outage Safety Steps",
    steps: [
      "If you are in immediate danger, call your local emergency number. Stay with your vehicle if it is safer than walking in a whiteout.",
      "Keep the exhaust outlet clear of snow. Never run an engine in an enclosed space; carbon monoxide can be fatal.",
      "If you must run the engine for warmth, do so only outdoors, check the exhaust outlet frequently, and follow vehicle and local safety guidance. A cracked window is not a guarantee of CO safety.",
      "Make your vehicle visible with hazard lights or a bright marker when safe, and conserve phone battery while keeping a way to call for help."
    ],
    queue: [
      { code: "NODE-A", name: "Emergency Services", role: "Contact directly for urgent help" },
      { code: "NODE-B", name: "Road Assistance", role: "Use an official local service" },
      { code: "NODE-C", name: "Warming Shelter", role: "Confirm availability through local channels" }
    ]
  },
  contact: {
    tier: "PRIORITY 1.5 // BEACON",
    accent: "var(--glacier)",
    title: "Loss of Contact Preparedness Steps",
    steps: [
      "If possible, send your location and situation directly to emergency services or a trusted contact before signal is lost.",
      "Enable battery saver, dim the screen, and close unneeded apps. Keep enough battery to call or message for help.",
      "If it is safe, stay in a known location and tell your contact before moving; do not assume anyone is tracking your device.",
      "Use a whistle, flashlight, or reflective material to signal if rescuers are nearby."
    ],
    queue: [
      { code: "NODE-A", name: "Emergency Services", role: "Call or text through an available official channel" },
      { code: "NODE-B", name: "Trusted Emergency Contact", role: "Share your location directly if possible" },
      { code: "NODE-C", name: "Local Rescue Information", role: "Follow official local instructions" }
    ]
  }
};

// Browser global used by app.js and the dashboard helpers.
window.SnowAegisScenarioData = scenarioData;
