export function addChecklistStep(stepText, isUrgent = false) {
  const stepsList = document.getElementById('steps-list');
  if (!stepsList) return;

  const li = document.createElement('li');
  li.className = 'directive-item';
  if (isUrgent) {
    li.style.borderColor = 'rgba(251, 113, 133, 0.5)';
  }

  li.innerHTML = `
    <span class="check-square" aria-hidden="true">✓</span>
    <span>${stepText}</span>
  `;

  // Toggle checked state on click and update counter
  li.addEventListener('click', () => {
    li.classList.toggle('checked');
    updateStepCounter();
  });

  stepsList.appendChild(li);
  updateStepCounter();
}

function updateStepCounter() {
  const total = document.querySelectorAll('#steps-list .directive-item').length;
  const completed = document.querySelectorAll('#steps-list .directive-item.checked').length;
  const counterEl = document.getElementById('step-counter');
  if (counterEl) {
    counterEl.textContent = `${completed}/${total} Complete`;
  }
}
