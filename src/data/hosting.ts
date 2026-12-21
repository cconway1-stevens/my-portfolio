/**
 * Where the site is built and how the contact form is delivered.
 * Decided at build time from the host's own environment variables:
 *  - Netlify sets NETLIFY=true, Vercel sets VERCEL=1.
 *  - PUBLIC_FORM_ENDPOINT, when set to a Formspree form address
 *    (https://formspree.io/f/...), sends the form through Formspree on any host.
 *  - With no endpoint, Netlify handles the form itself. On any other host the
 *    form is replaced by the email and Calendly links, so nothing is lost.
 */
const env = process.env;

export const host: 'Netlify' | 'Vercel' = env.VERCEL ? 'Vercel' : 'Netlify';

const endpoint = (import.meta.env.PUBLIC_FORM_ENDPOINT ?? env.PUBLIC_FORM_ENDPOINT ?? '').trim();
export const formEndpoint = /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(endpoint) ? endpoint : '';

export const formMode: 'formspree' | 'netlify' | 'none' = formEndpoint
  ? 'formspree'
  : host === 'Netlify'
    ? 'netlify'
    : 'none';

