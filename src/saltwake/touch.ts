import { unlock } from './sound';
import { clamp } from './world';

export function touchControls(command: (key: string) => void) {
  const game = document.querySelector<HTMLElement>('#game')!;
  const stick = document.querySelector<HTMLElement>('#touch-stick')!;
  const spells = document.querySelector<HTMLElement>('#touch-spells')!;
  const cast = game.querySelector<HTMLButtonElement>('[data-command="magic"]')!;
  const coarse = matchMedia('(pointer: coarse)');
  let usedTouch = false, active = false, quickCast = false;
  let held: number | null = null, x = 0, y = 0;

  function reveal() {
    active = coarse.matches || usedTouch;
    game.classList.toggle('touch-mode', active);
    if (!active) release();
  }

  function place(dx: number, dy: number) {
    x = dx;
    y = dy;
    stick.style.setProperty('--stick-x', `${dx}px`);
    stick.style.setProperty('--stick-y', `${dy}px`);
  }

  function release() {
    const id = held;
    held = null;
    if (id !== null && stick.hasPointerCapture(id)) stick.releasePointerCapture(id);
    place(0, 0);
  }

  function track(e: PointerEvent) {
    const box = stick.getBoundingClientRect();
    const dx = e.clientX - box.left - box.width / 2, dy = e.clientY - box.top - box.height / 2;
    const ratio = Math.min(1, 31 / (Math.hypot(dx, dy) || 1));
    place(dx * ratio, dy * ratio);
  }

  stick.addEventListener('pointerdown', e => {
    if (held !== null || e.button !== 0) return;
    held = e.pointerId;
    stick.setPointerCapture(held);
    track(e);
  });
  stick.addEventListener('pointermove', e => { if (held === e.pointerId) track(e); });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    stick.addEventListener(event, e => { if (held === e.pointerId) release(); });
  }
  window.addEventListener('blur', release);

  function showSpells(open: boolean) {
    quickCast = open;
    spells.hidden = !open;
    cast.setAttribute('aria-expanded', String(open));
  }

  function press(button: HTMLButtonElement) {
    const key = button.dataset.command!;
    unlock();
    if (key === 'magic') { showSpells(!quickCast); return; }
    if (button.parentElement === spells) showSpells(false);
    command(key);
  }

  for (const button of game.querySelectorAll<HTMLButtonElement>('[data-command]')) {
    button.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      if (e.pointerType === 'touch') e.preventDefault();
      button.setPointerCapture(e.pointerId);
    });
    button.addEventListener('pointerup', e => {
      if (e.button !== 0 || !button.hasPointerCapture(e.pointerId)) return;
      const b = button.getBoundingClientRect();
      if (e.clientX >= b.left && e.clientX < b.right && e.clientY >= b.top && e.clientY < b.bottom) press(button);
    });
    button.addEventListener('click', e => {
      if (e.detail === 0) press(button);
    });
  }

  // Safari can require the end of the first touch for transient user activation.
  game.addEventListener('touchstart', unlock, { capture: true, passive: true });
  game.addEventListener('touchend', unlock, { capture: true, passive: true });
  game.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') unlock();
  }, { capture: true });
  for (const event of ['pointerup', 'pointercancel'] as const) {
    game.addEventListener(event, e => {
      if (e.pointerType === 'touch' && !usedTouch) {
        usedTouch = true;
        reveal();
      }
    });
  }
  coarse.addEventListener('change', reveal);
  reveal();

  return {
    get active() { return active; },
    release,
    motion() {
      const distance = Math.hypot(x, y);
      if (distance <= 6) return;
      const sector = Math.round(Math.atan2(y, x) / (Math.PI / 4)) * (Math.PI / 4);
      const horizontal = Math.round(Math.cos(sector)), vertical = Math.round(Math.sin(sector));
      const strength = clamp((distance - 6) / 16, .25, 1);
      return { x: (vertical + horizontal) * 100, y: (vertical - horizontal) * 100,
        running: distance >= 23, strength };
    },
    setModal(open: boolean) {
      if (game.classList.toggle('modal-open', open) && open) {
        if (held !== null) release();
        if (quickCast) showSpells(false);
      }
    },
  };
}
