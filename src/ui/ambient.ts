export function mountAmbient() {
  const background = document.createElement('div');
  background.className = 'forge-ambient';
  background.setAttribute('aria-hidden', 'true');
  background.append(document.createElement('span'), document.createElement('span'));
  document.body.prepend(background);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(pointer: fine)');
  let frame = 0;
  let x = 0;
  let y = 0;
  window.addEventListener('pointermove', (event) => {
    if (motion.matches || !pointer.matches) return;
    x = (event.clientX / innerWidth - 0.5) * 52;
    y = (event.clientY / innerHeight - 0.5) * 44;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      background.style.setProperty('--ambient-x', `${x}px`);
      background.style.setProperty('--ambient-y', `${y}px`);
      frame = 0;
    });
  }, { passive: true });
}
