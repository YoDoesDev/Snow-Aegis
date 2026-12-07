// Generates a clean unique key from the step text
function generateStepKey(text) {
  return 'step-' + text.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32);
}

export function renderProtocolSteps(stepsArray) {
  const stepsList = document.getElementById('steps-list');
  if (!stepsList) return;

  // Clear only old protocol steps (preserves AI-added steps if re-rendered)
  stepsList.querySelectorAll('[data-source="protocol"]').forEach(el => el.remove());

  stepsArray.forEach((stepText, index) => {
    addChecklistStep(stepText, {
      isUrgent: false,
      source: 'protocol',
      customId: `protocol-${index}-${generateStepKey(stepText)}`
    });
  });
}

export function addChecklistStep(stepText, options = {}) {
  // Support legacy boolean second argument: addChecklistStep("...", true)
  const opts = typeof options === 'boolean' 
    ? { isUrgent: options, source: 'ai' } 
    : { isUrgent: false, source: 'ai', ...options };

  const stepsList = document.getElementById('steps-list');
  if (!stepsList) return;

  const stepId = opts.customId || `${opts.source}-${generateStepKey(stepText)}`;

  // Prevent duplicate steps from being added twice
  if (stepsList.querySelector(`[data-step-id="${stepId}"]`)) {
    return;
  }

  const li = document.createElement('li');
  li.className = 'directive-item';
  li.dataset.stepId = stepId;
  li.dataset.source = opts.source;

  if (opts.isUrgent) {
    li.style.borderColor = 'rgba(251, 113, 133, 0.5)';
  }

  li.innerHTML = `
    <span class="check-square mono" aria-hidden="true">✓</span>
    <span>${stepText}</span>
  `;

  li.addEventListener('click', () => {
    li.classList.toggle('checked');
    updateStepCounter();
  });

  stepsList.appendChild(li);
  updateStepCounter();
}

export function updateStepCounter() {
  const total = document.querySelectorAll('#steps-list .directive-item').length;
  const completed = document.querySelectorAll('#steps-list .directive-item.checked').length;
  const counterEl = document.getElementById('step-counter');
  if (counterEl) {
    counterEl.textContent = `${completed}/${total} Complete`;
  }
}