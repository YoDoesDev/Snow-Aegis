export const scenarioData = {
  injury: {
    tier: "PRIORITY 01 // CRITICAL MEDICAL",
    accent: "var(--red)",
    title: "Injury & Cold Exposure Protocol",
    steps: [
      "Isolate the patient from wind and frozen ground using coats, vehicle mats, or dry branches.",
      "Remove wet outer garments ONLY inside dry shelter to prevent rapid evaporative heat loss.",
      "Apply firm direct pressure to bleeding; wrap frostbitten extremities loosely—never rub snow on skin.",
      "Keep patient conscious and monitor breathing. Do not administer alcohol or caffeine."
    ],
    queue: [
      { code: "NODE-A", name: "EMS / Primary Medical Dispatch", role: "Trauma & Hypothermia Response Unit" },
      { code: "NODE-B", name: "County Search & Rescue (SAR)", role: "All-Terrain Sub-Zero Extraction" },
      { code: "NODE-C", name: "Local Community Responder Mesh", role: "Verified Nearby First-Aid Volunteer" }
    ]
  },
  stranded: {
    tier: "PRIORITY 02 // URGENT SHELTER",
    accent: "var(--amber)",
    title: "Stranded Vehicle / Outage Protocol",
    steps: [
      "Remain inside your vehicle or structure. Whiteout disorientation occurs within meters.",
      "Clear snow away from the exhaust tailpipe BEFORE starting the engine to prevent carbon monoxide poisoning.",
      "Run heater 10 minutes per hour with a downwind window cracked 1 inch for oxygen intake.",
      "Tie high-visibility cloth to antenna or door handle and activate interior dome light for plow visibility."
    ],
    queue: [
      { code: "NODE-A", name: "Municipal Snow & Highway Ops", role: "Heavy Plow & Corridor Recovery" },
      { code: "NODE-B", name: "State Patrol / County Sheriff", role: "Stranded Motorist Tactical Unit" },
      { code: "NODE-C", name: "Regional Warming Shelter Grid", role: "Emergency Extraction & Shelter" }
    ]
  },
  contact: {
    tier: "PRIORITY 1.5 // BEACON LOCK",
    accent: "var(--glacier)",
    title: "Loss of Contact Imminent Protocol",
    steps: [
      "Final GPS coordinates, timestamp, and power telemetry have been locked and queued for broadcast.",
      "Switch device to Low Power / Airplane Mode immediately after sync to preserve reserve battery.",
      "Remain at your last broadcasted pin—SAR teams grid-search outward from final beacon coordinates.",
      "Keep a whistle, flashlight, or reflective mirror ready for auditory and visual signaling."
    ],
    queue: [
      { code: "NODE-A", name: "All-Channel Telemetry Vault", role: "Last-Known Coordinates & Heading Lock" },
      { code: "NODE-B", name: "Primary Emergency Contacts", role: "Automated SMS Satellite Map Pin" },
      { code: "NODE-C", name: "Dispatch Dead-Man Switch", role: "Auto-Triggers on 15m Signal Timeout" }
    ]
  }
};
