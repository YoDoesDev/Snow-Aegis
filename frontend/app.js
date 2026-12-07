import { initApp } from './utils/events.js';
import { addChecklistStep } from './utils/checklistHandlers.js';

const userState = {
  coords: "44.9778° N, 93.2650° W",
  battery: "84%",
  scenario: null,
  customNote: "NONE",
  fastDemo: false,
  relayInterval: null
};

document.addEventListener("DOMContentLoaded", () => {
  initApp(userState);
});
