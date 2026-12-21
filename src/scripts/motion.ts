/**
 * "Motion" on/off toggle in the header.
 * Starts from the visitor's system setting (prefers-reduced-motion) and
 * remembers their choice in localStorage on this device only.
 */
export type Motion = 'on' | 'off';

export function getMotion(): Motion {
  return document.documentElement.dataset.motion === 'off' ? 'off' : 'on';
}

export function initMotionToggle(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-motion-toggle]');
  const label = document.querySelector<HTMLElement>('[data-motion-label]');
  if (!button || !label) return;

  const render = () => {
    const motion = getMotion();
    button.setAttribute('aria-pressed', String(motion === 'on'));
    label.textContent = motion;
  };

  button.addEventListener('click', () => {
    const next: Motion = getMotion() === 'on' ? 'off' : 'on';
    document.documentElement.dataset.motion = next;
    try {
      localStorage.setItem('motion', next);
    } catch {
      /* storage blocked: the choice lasts for this page view */
    }
    render();
    document.dispatchEvent(new CustomEvent('motionchange', { detail: next }));
  });

  render();
}
