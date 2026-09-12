/* Small, progressive enhancements. The page also works without JavaScript. */
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const motionToggle = document.getElementById('motion-toggle');
const fetchButton = document.getElementById('fetch-demo');
const demoStatus = document.getElementById('demo-status');
const demoCommand = document.getElementById('demo-command');
const stage = document.querySelector('.mascot-stage');
const steps = [
  ['01 / Sniff out a paper', 'paperhound search "attention" -n 5'],
  ['02 / Follow the trail', 'paperhound show 1706.03762'],
  ['03 / Bring back Markdown', 'paperhound get 1706.03762 -o attention.md'],
];
let paused = false;
let demoRunning = false;
let demoTimers = [];

function showStep(index) {
  demoStatus.textContent = steps[index][0];
  demoCommand.textContent = steps[index][1];
}

function finishDemo() {
  demoTimers.forEach(clearTimeout);
  demoTimers = [];
  stage.classList.remove('is-fetching');
  fetchButton.disabled = false;
  fetchButton.textContent = 'Watch again ↗';
  demoRunning = false;
}

function syncMotion() {
  const off = paused || motionPreference.matches;
  document.documentElement.classList.toggle('motion-enabled', !off);
  document.documentElement.classList.toggle('motion-paused', off);
  motionToggle.setAttribute('aria-pressed', String(off));
  motionToggle.textContent = motionPreference.matches ? 'Reduced motion on' : off ? 'Resume motion' : 'Pause motion';
  motionToggle.disabled = motionPreference.matches;
  if (off && demoRunning) {
    showStep(2);
    finishDemo();
  }
}

motionToggle.hidden = false;
fetchButton.hidden = false;
syncMotion();
motionPreference.addEventListener('change', syncMotion);
motionToggle.addEventListener('click', () => {
  paused = !paused;
  syncMotion();
});

fetchButton.addEventListener('click', () => {
  if (demoRunning) return;
  if (paused || motionPreference.matches) {
    showStep(2);
    finishDemo();
    return;
  }
  demoRunning = true;
  fetchButton.disabled = true;
  fetchButton.textContent = 'On the trail…';
  stage.classList.add('is-fetching');
  showStep(0);
  demoTimers = [
    setTimeout(() => showStep(1), 800),
    setTimeout(() => showStep(2), 1600),
    setTimeout(finishDemo, 2400),
  ];
});

document.querySelectorAll('.copy-btn').forEach(button => {
  const original = button.textContent;
  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = 'Copied';
      button.classList.add('copied');
    } catch {
      button.textContent = 'Select & copy';
    }
    setTimeout(() => {
      button.textContent = original;
      button.classList.remove('copied');
      button.disabled = false;
    }, 1600);
  });
});
