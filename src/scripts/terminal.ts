import { getMotion } from './motion';

/**
 * Rev F, first boot: the boot log types itself out when the terminal scrolls into view,
 * ending on the name and "system online". The full text is already in the page, so with
 * scripts or motion off it simply shows, finished. Hidden from screen readers: the same
 * facts are in the page's real headings.
 */

const boot = document.querySelector<HTMLElement>('[data-term-boot]');

if (boot) {
  const lines = Array.from(boot.querySelectorAll<HTMLElement>('[data-line]'));
  const texts = lines.map((l) => l.textContent ?? '');
  const cursor = document.createElement('span');
  cursor.className = 'term-cursor';
  let timer = 0;
  let started = false;
  let done = false;

  const finish = () => {
    window.clearTimeout(timer);
    lines.forEach((l, i) => {
      l.textContent = texts[i];
      l.classList.remove('pending');
    });
    boot.appendChild(cursor);
    boot.classList.add('booted');
    done = true;
  };

  const type = () => {
    started = true;
    lines.forEach((l) => {
      l.textContent = '';
      l.classList.add('pending');
    });
    let li = 0;
    let ci = 0;
    const step = () => {
      if (done) return;
      if (li >= lines.length) {
        finish();
        return;
      }
      const line = lines[li];
      const text = texts[li];
      line.classList.remove('pending');
      line.appendChild(cursor);
      // Log lines from the kernel arrive whole; what "cameron" types arrives a key at a time.
      const typed = line.hasAttribute('data-typed');
      if (!typed) {
        line.textContent = text;
        li++;
        ci = 0;
        timer = window.setTimeout(step, 140 + Math.random() * 120);
        return;
      }
      ci++;
      line.textContent = text.slice(0, ci);
      line.appendChild(cursor);
      if (ci >= text.length) {
        li++;
        ci = 0;
        timer = window.setTimeout(step, 420);
      } else {
        timer = window.setTimeout(step, 45 + Math.random() * 45);
      }
    };
    step();
  };

  if (getMotion() === 'off' || !('IntersectionObserver' in window)) {
    finish();
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          if (!done && !started) type();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(boot);
  }

  document.addEventListener('motionchange', (e) => {
    if ((e as CustomEvent<string>).detail === 'off' && !done) finish();
  });
}
