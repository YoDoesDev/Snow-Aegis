const scenarioData = {
  injury: {
    tier: "TIER 1 // CRITICAL",
    title: "Injury & Medical Exposure Protocol",
    steps: [
      "Move the individual out of direct wind and isolate them from snow/ice contact using a barrier.",
      "Remove wet outer layers *only* if dry shelter is available to prevent flash freezing.",
      "Apply direct pressure to any bleeding; wrap exposed skin loosely to prevent further heat loss.",
      "Keep the person awake and talking. Do not give alcohol or caffeine."
    ],
    queue: [
      { name: "EMS / Medical Dispatch", status: "Pinged & Dispatched" },
      { name: "Local Search & Rescue Backup", status: "Queued (Waiting 30s)" },
      { name: "Community Emergency Node", status: "Standby" }
    ]
  },
  stranded: {
    tier: "TIER 2 // URGENT",
    title: "Stranded Vehicle / Outage Protocol",
    steps: [
      "Stay inside your vehicle or shelter. Do not wander into open whiteout conditions.",
      "Clear snow away from the tailpipe every hour if running the engine to prevent carbon monoxide poisoning.",
      "Run the heater for 10 minutes every hour to conserve fuel.",
      "Tie a brightly colored cloth or emergency marker to your antenna or door handle."
    ],
    queue: [
      { name: "Municipal Snow & Road Crew", status: "GPS Logged & Dispatched" },
      { name: "Local Sheriff / Non-Emergency", status: "Queued (Waiting 30s)" },
      { name: "Emergency Warming Shelter", status: "Standby" }
    ]
  },
  contact: {
    tier: "TIER 1.5 // BEACON",
    title: "Loss of Contact Imminent Protocol",
    steps: [
      "Your final GPS coordinates and battery percentage have been securely broadcasted.",
      "Put your phone on extreme battery saver mode or power it down to preserve last-known ping history.",
      "Stay exactly where you are—moving makes you harder to track.",
      "Prepare a whistle, flashlight, or reflective surface for when rescuers approach."
    ],
    queue: [
      { name: "All-Channel Beacon Blast", status: "Broadcast Complete" },
      { name: "Primary Emergency Contacts", status: "SMS Sent with Last Known Pin" },
      { name: "Local Dispatch Dead-Man Switch", status: "Armed" }
    ]
  }
};