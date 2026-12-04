// Simiyu Charles - portfolio scripts
// Opens the CV, Story, Archives and project write-ups in a pop-up window,
// and shows the flower burst when some buttons are tapped.

const modal = document.getElementById('modal');
const modalBody = document.getElementById('mbody');
const modalTitle = document.getElementById('mtitle');
const flowerLayer = document.getElementById('fx');

let history = [];       // ids we came from (used by the Back button)
let currentId = '';

// Buttons that trigger the flower burst
const FLOWER_BUTTONS = ['cv', 'story', 'awards'];

// Copy a hidden <section> into the pop-up window
function show(id) {
  const source = document.getElementById(id);
  const temp = document.createElement('div');
  temp.innerHTML = source.innerHTML;

  const heading = temp.querySelector('h2');
  modalTitle.textContent = heading.textContent;
  heading.remove();

  currentId = id;
  const backButton = history.length
    ? '<p><button class="btn alt small" data-back type="button">\u2190 Back</button></p>'
    : '';
  modalBody.innerHTML = backButton + temp.innerHTML;
  modalBody.scrollTop = 0;
}

// Buttons on the page that open the pop-up
document.querySelectorAll('[data-target]').forEach(function (button) {
  button.addEventListener('click', function () {
    history = [];
    show(button.dataset.target);
    document.body.style.overflow = 'hidden';   // lock the page behind
    modal.showModal();
    if (FLOWER_BUTTONS.includes(button.dataset.target)) bloom(button);
  });
});

// Clicks inside the pop-up (zoom on images, Back button, inner links)
modalBody.addEventListener('click', function (e) {
  if (e.target.classList && e.target.classList.contains('pg')) {
    e.target.classList.toggle('zoom');
    return;
  }
  const button = e.target.closest('[data-target],[data-back]');
  if (!button) return;

  if (button.hasAttribute('data-back')) {
    const previous = history.pop();
    if (previous) show(previous);
    return;
  }
  history.push(currentId);
  show(button.dataset.target);
});

// Flower burst from the tapped button across the whole screen
function bloom(button) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const rect = button.getBoundingClientRect();
  const startX = rect.left + rect.width / 2;
  const startY = rect.top + rect.height / 2;
  const reach = Math.max(innerWidth, innerHeight);
  const flowers = ['\u{1F338}', '\u{1F33C}', '\u{1F33A}', '\u{1F337}', '\u{1F33B}', '\u{1F4AE}'];

  // Top layer so the flowers appear above the open pop-up
  try { if (!flowerLayer.matches(':popover-open')) flowerLayer.showPopover(); } catch (e) {}

  for (let i = 0; i < 36; i++) {
    const flower = document.createElement('span');
    flower.className = 'fl';
    flower.textContent = flowers[i % flowers.length];
    flower.style.left = startX + 'px';
    flower.style.top = startY + 'px';
    flower.style.fontSize = (20 + Math.random() * 20) + 'px';
    flowerLayer.appendChild(flower);

    const angle = Math.random() * Math.PI * 2;
    const distance = reach * (0.35 + Math.random() * 0.8);
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - reach * 0.1;
    const size = 0.7 + Math.random() * 0.8;
    const spin = (Math.random() - 0.5) * 540;

    flower.animate([
      { transform: 'translate(-50%,-50%) scale(.2) rotate(0deg)', opacity: 0 },
      { opacity: 1, offset: 0.15 },
      { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(${size}) rotate(${spin}deg)`, opacity: 1, offset: 0.7 },
      { transform: `translate(calc(-50% + ${dx * 1.1}px),calc(-50% + ${dy * 1.1}px)) scale(${size}) rotate(${spin * 1.1}deg)`, opacity: 0 }
    ], {
      duration: 3000 + Math.random() * 1000,   // 3 to 4 seconds
      delay: Math.random() * 150,
      easing: 'cubic-bezier(.15,.7,.3,1)',
      fill: 'forwards'
    });
  }

  // Clean up when the animation is over
  clearTimeout(bloom.timer);
  bloom.timer = setTimeout(function () {
    flowerLayer.innerHTML = '';
    try { flowerLayer.hidePopover(); } catch (e) {}
  }, 4500);
}

// Closing is instant: Close button, tap outside, or Esc
function closeModal() { if (modal.open) modal.close(); }
document.getElementById('mclose').addEventListener('click', closeModal);
modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
modal.addEventListener('cancel', function (e) { e.preventDefault(); closeModal(); });
modal.addEventListener('close', function () {
  document.body.style.overflow = '';
  modalBody.innerHTML = '';
});