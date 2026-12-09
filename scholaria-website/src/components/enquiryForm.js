import { $, prefersReducedMotion } from '../lib/utils.js';
import { burst } from '../lib/effects.js';
import { CONTACT, SOURCE_NOTE, whatsappUrl } from '../config.js';

const GENERAL_ENQUIRY = 'I would like to know more about your programmes.';

/**
 * The enquiry form. There is no backend: "Launch enquiry" opens the visitor's email app
 * with the message filled in, and the WhatsApp button opens a chat with the same text.
 * Gmail and copy-to-clipboard fallbacks cover devices without an email app.
 */
export function createEnquiryForm() {
  const form = $('#form');
  const status = $('#sent');
  const programme = $('#f-g');
  const launch = $('#go');
  const value = (id) => $(`#${id}`).value.trim();

  function composeMessage() {
    const age = value('f-a');
    return [
      'Hello Scholaria,',
      '',
      value('f-m') || GENERAL_ENQUIRY,
      '',
      `Parent's name: ${value('f-n') || '-'}`,
      `Phone / WhatsApp: ${value('f-p') || '-'}`,
      age ? `Child's age: ${age}` : null,
      `Programme: ${programme.value}`,
      '',
      '—',
      SOURCE_NOTE,
    ]
      .filter((line) => line !== null)
      .join('\n');
  }

  function showStatus(text, extraHtml = '') {
    status.textContent = text;
    if (extraHtml) status.insertAdjacentHTML('beforeend', extraHtml);
    status.classList.add('on');
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const required = [$('#f-n'), $('#f-p')];
    required.forEach((input) => input.setAttribute('aria-invalid', String(!input.value.trim())));
    const missing = required.filter((input) => !input.value.trim());
    if (missing.length) {
      missing[0].focus();
      showStatus('Add your name and a phone number so we can call you back.');
      return;
    }

    const subject = `Website enquiry: ${programme.value} · ${value('f-n')}`;
    const body = composeMessage();
    const enc = encodeURIComponent;
    // Email clients expect CRLF line breaks in mailto bodies.
    const mailto = `mailto:${CONTACT.email}?subject=${enc(subject)}&body=${enc(body.replace(/\n/g, '\r\n'))}`;
    const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(CONTACT.email)}&su=${enc(subject)}&body=${enc(body)}`;

    // Open the mail app synchronously, inside the click, so browsers do not block it.
    const link = document.createElement('a');
    link.href = mailto;
    link.rel = 'noopener';
    document.body.append(link);
    link.click();
    link.remove();

    const box = launch.getBoundingClientRect();
    burst(box.left + box.width / 2, box.top + box.height / 2);
    launch.classList.add('fly');
    setTimeout(() => launch.classList.remove('fly'), prefersReducedMotion ? 0 : 1000);

    showStatus(
      'Your email app should open with the enquiry ready to send. No email app on this device? Use one of these:',
      `<span class="fallb"><a class="btn sm pri" href="${gmail}" target="_blank" rel="noopener">Open in Gmail</a><button type="button" class="btn sm gl" id="cp">Copy message</button></span>`,
    );
    const copy = $('#cp');
    copy.addEventListener('click', () => {
      const text = `To: ${CONTACT.email}\nSubject: ${subject}\n\n${body}`;
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(
        () => (copy.textContent = 'Copied ✓'),
        () => (copy.textContent = 'Copy failed'),
      );
    });
  });

  $('#wa-go').addEventListener('click', () => {
    window.open(whatsappUrl(composeMessage()), '_blank', 'noopener');
    showStatus('WhatsApp opens in a new tab with your message ready. Just press send.');
  });

  $('#wa-link').href = whatsappUrl(
    `Hello Scholaria, ${GENERAL_ENQUIRY}\n\n(Sent from the Scholaria Eduzone website, ${CONTACT.site})`,
  );

  /** Pre-select a programme (used by "Enquire now" on programme pages). */
  function selectProgramme(name) {
    programme.value = name;
  }

  return { selectProgramme };
}
