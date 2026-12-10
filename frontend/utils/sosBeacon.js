let audioCtx = null;
let sosActive = false;
let sosTimer = null;
let rayTimer = null;
let rayFadeTimer = null;
let relayTimers = [];

// Morse SOS timing in ms: S (3 dots), O (3 dashes), S (3 dots)
const MORSE_SEQUENCE = [
  150, 150, 150, 150, 150, 350, // ...
  450, 150, 450, 150, 450, 350, // ---
  150, 150, 150, 150, 150, 900  // ... + pause before repeat
];

const RELAY_HOPS = [
  'LOCAL DEVICE',
  'SNOWCAT RELAY #04',
  'BASE CAMP TOWER',
  'SAR DISPATCH'
];

function playTone(durationMs) {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const now = audioCtx.currentTime;
  const endTime = now + durationMs / 1000;

  // Main high-clarity tone (2500 Hz projects better on small speakers than 3000 Hz)
  const osc = audioCtx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(2500, now);

  // Bandpass filter tames harsh speaker buzz while keeping it piercing
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(2500, now);
  filter.Q.setValueAtTime(2.2, now);

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.6, now + 0.012);
  gain.gain.setValueAtTime(0.6, Math.max(now + 0.015, endTime - 0.02));
  gain.gain.exponentialRampToValueAtTime(0.001, endTime);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(now);
  osc.stop(endTime + 0.01);
}

function runMorseStep(index = 0) {
  if (!sosActive) return;

  const duration = MORSE_SEQUENCE[index];
  const isBeep = index % 2 === 0;

  if (isBeep) {
    playTone(duration);
    document.body.classList.add('sos-strobe');
  } else {
    document.body.classList.remove('sos-strobe');
  }

  const nextIndex = (index + 1) % MORSE_SEQUENCE.length;
  sosTimer = setTimeout(() => runMorseStep(nextIndex), duration);
}

function scheduleRandomRay() {
  if (!sosActive) return;

  const overlay = document.getElementById('sos-ui-overlay');
  if (overlay) {
    const x = Math.floor(Math.random() * 84) + 8;
    const y = Math.floor(Math.random() * 76) + 12;
    const angle = Math.floor(Math.random() * 360);
    const strength = (Math.random() * 0.16 + 0.08).toFixed(2);

    overlay.style.setProperty('--flash-x', `${x}%`);
    overlay.style.setProperty('--flash-y', `${y}%`);
    overlay.style.setProperty('--flash-angle', `${angle}deg`);
    overlay.style.setProperty('--flash-strength', strength);

    clearTimeout(rayFadeTimer);
    rayFadeTimer = setTimeout(() => {
      if (sosActive && overlay) {
        overlay.style.setProperty('--flash-strength', '0.03');
      }
    }, Math.floor(Math.random() * 200) + 120);
  }

  rayTimer = setTimeout(scheduleRandomRay, Math.floor(Math.random() * 1050) + 350);
}

function clearRelayTimers() {
  relayTimers.forEach(id => clearTimeout(id));
  relayTimers = [];
}

function updateSessionPacket(isActive) {
  const packetEl = document.getElementById('packet-content');
  if (!packetEl) return;

  const currentText = packetEl.textContent || '';
  const stripped = currentText
    .replace(/\s*\|\s*SOS="(?:ACTIVE|STANDBY)"/g, '')
    .trim();

  const base = stripped && stripped !== 'Standby...'
    ? stripped
    : 'MODE="SOS_BEACON"';

  packetEl.textContent = `${base} | SOS="${isActive ? 'ACTIVE' : 'STANDBY'}"`;
}

function renderRelaySequence(isActive) {
  const tracker = document.getElementById('queue-tracker');
  const statusLabel = document.getElementById('relay-status-label');
  clearRelayTimers();

  if (!tracker) return;

  if (!isActive) {
    if (statusLabel) statusLabel.textContent = 'Standby';
    tracker.innerHTML = '';
    return;
  }

  if (statusLabel) statusLabel.textContent = 'TRANSMITTING';

  tracker.innerHTML = RELAY_HOPS.map((hop, idx) => `
    <div id="relay-hop-${idx}" class="relay-node queued">
      <span>${hop}</span>
      <span id="relay-state-${idx}">QUEUED</span>
    </div>
  `).join('');

  RELAY_HOPS.forEach((_, idx) => {
    const timerId = setTimeout(() => {
      if (!sosActive) return;
      const node = document.getElementById(`relay-hop-${idx}`);
      const stateEl = document.getElementById(`relay-state-${idx}`);
      if (node) {
        node.classList.remove('queued');
        node.classList.add('relayed');
      }
      if (stateEl) stateEl.textContent = 'RELAYED';

      if (idx === RELAY_HOPS.length - 1 && statusLabel) {
        statusLabel.textContent = 'LOCKED';
      }
    }, (idx + 1) * 650);

    relayTimers.push(timerId);
  });
}

export function initSosBeacon() {
  const sosBtn = document.getElementById('sos-btn');
  if (!sosBtn) return;

  sosBtn.addEventListener('click', () => {
    sosActive = !sosActive;
    sosBtn.classList.toggle('active', sosActive);
    sosBtn.setAttribute('aria-pressed', String(sosActive));
    sosBtn.textContent = sosActive ? 'SOS: ACTIVE' : 'SOS: OFF';

    document.body.classList.toggle('sos-mode', sosActive);
    updateSessionPacket(sosActive);
    renderRelaySequence(sosActive);

    if (sosActive) {
      runMorseStep(0);
      scheduleRandomRay();
    } else {
      clearTimeout(sosTimer);
      clearTimeout(rayTimer);
      clearTimeout(rayFadeTimer);
      document.body.classList.remove('sos-strobe');
      const overlay = document.getElementById('sos-ui-overlay');
      if (overlay) {
        overlay.style.setProperty('--flash-strength', '0');
      }
    }
  });
}