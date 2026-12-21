/**
 * When the form is sent through Formspree, send it in the background and say
 * the result on the page. Without scripts, the browser posts it to Formspree
 * directly and Formspree shows its own confirmation page.
 */
const form = document.querySelector<HTMLFormElement>('form[data-ajax-form]');
const statusLine = form?.querySelector<HTMLElement>('[data-form-status]');

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!statusLine) return;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  button?.setAttribute('disabled', '');
  statusLine.textContent = 'Sending your message…';
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error(String(response.status));
    form.reset();
    statusLine.textContent = "Thanks, your message was sent. I'll reply to the email address you gave.";
  } catch {
    statusLine.textContent =
      "Sorry, your message didn't send. Please try again, or email me using the link on this page.";
  } finally {
    button?.removeAttribute('disabled');
  }
});
export {};
