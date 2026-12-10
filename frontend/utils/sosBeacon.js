let audioCtx = null;
let sosActive = false;
let sosTimer = null;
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

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(3000, audioCtx.currentTime);

  gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.4, audioCtx.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + durationMs / 1000);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start();
  osc.stop(audioCtx.currentTime + durationMs / 1000);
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

    updateSessionPacket(sosActive);
    renderRelaySequence(sosActive);

    if (sosActive) {
      runMorseStep(0);
    } else {
      clearTimeout(sosTimer);
      document.body.classList.remove('sos-strobe');
    }
  });
}