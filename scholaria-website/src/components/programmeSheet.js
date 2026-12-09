import { $, prefersReducedMotion } from '../lib/utils.js';
import { whatsappUrl, CONTACT } from '../config.js';
import { FAQ, LOOP_STEPS, PROGRAMMES, QUOTES, SKILLS } from '../data/content.js';

const WIPE_MS = 780;

/**
 * Full-screen programme detail page, opened and closed behind a "cloud wipe":
 * soft cloud circles cover the screen, the content swaps, the clouds clear.
 */
export function createProgrammeSheet({ onEnquire }) {
  const sheet = $('#sheet');
  const wipe = $('#wipe');
  let opener = null;

  function cloudWipe(swap) {
    if (prefersReducedMotion) {
      swap();
      return;
    }
    wipe.innerHTML = Array.from({ length: 16 }, () => {
      const size = 40 + Math.random() * 50;
      return `<i style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${size}vmax;height:${size}vmax"></i>`;
    }).join('');
    void wipe.offsetWidth; // Restart the CSS transition.
    wipe.classList.add('on');
    setTimeout(() => {
      swap();
      setTimeout(() => wipe.classList.remove('on'), 80);
    }, WIPE_MS);
  }

  function template(p, i) {
    const askText = `Hello Scholaria, I would like to know more about ${p.name}.\n\n(Sent from the Scholaria Eduzone website, ${CONTACT.site})`;
    return `
    <button type="button" class="btn gl x" id="x" data-cursor="Close">Close ✕</button>
    <div class="sh">
      <div class="top">
        <div>
          <p class="kick"><b>Quest ${i + 1}</b> ${p.shortName}</p>
          <h2>${p.name}</h2>
          ${p.gloss ? `<p class="gloss" lang="ml">${p.gloss}</p>` : ''}
          <p class="tag stag">${p.tagline}</p>
          <p class="sdesc">${p.description}</p>
          <div class="cta scta">
            <button type="button" class="btn pri" id="enq">Enquire now</button>
            <a class="btn gl" href="${whatsappUrl(askText)}" target="_blank" rel="noopener">Ask on WhatsApp</a>
          </div>
        </div>
        <figure class="shero">
          <img src="${p.photo.src}" alt="${p.photo.alt}" width="1600" height="1200">
          <svg viewBox="0 0 200 150" aria-hidden="true"><use href="#isl"/><use href="#${p.islandIcon}"/></svg>
        </figure>
      </div>
      <div class="sgrid">
        <section class="sp">
          <h3>What it covers</h3>
          <p>${p.covers}</p>
          <ul class="hi">${p.highlights.map((h) => `<li>${h}</li>`).join('')}</ul>
        </section>
        <section class="sp">
          <h3>Skills it builds</h3>
          <ul class="skd">${p.skills.map((k) => `<li><b>${SKILLS[k].name}</b><span>${SKILLS[k].meaning}</span></li>`).join('')}</ul>
        </section>
      </div>
      <section class="sp">
        <h3>How a session flows</h3>
        <ol class="flow">${LOOP_STEPS.map(
          (s, j) =>
            `<li><svg viewBox="0 0 150 130" aria-hidden="true">${s.icon}</svg><b>${j + 1}. ${s.title}</b><span>${s.summary}</span></li>`,
        ).join('')}</ol>
      </section>
      <section class="sp">
        <h3>From Scholaria scholars</h3>
        <div class="sq">
          <img src="${p.note.src}" alt="${p.note.alt}" loading="lazy">
          ${p.quotes.map((k) => `<blockquote><p>“${QUOTES[k].text}”</p><cite>${QUOTES[k].by}</cite></blockquote>`).join('')}
        </div>
      </section>
      <section class="sp">
        <h3>Good to know</h3>
        ${FAQ.map((f) => `<details><summary>${f.question}</summary><p>${f.answer}</p></details>`).join('')}
      </section>
    </div>`;
  }

  function open(i) {
    const p = PROGRAMMES[i];
    opener = document.activeElement;
    cloudWipe(() => {
      sheet.style.setProperty('--wx', p.pageBackground);
      sheet.style.setProperty('--sink', p.pageInk);
      sheet.style.setProperty('--isl', p.islandColor);
      sheet.style.setProperty('--c', p.color);
      sheet.setAttribute('aria-label', p.name);
      sheet.innerHTML = template(p, i);
      sheet.classList.add('open');
      sheet.scrollTop = 0;
      document.body.style.overflow = 'hidden';
      $('#x', sheet).addEventListener('click', close);
      $('#enq', sheet).addEventListener('click', () => {
        close();
        onEnquire(p.name);
      });
      $('#x', sheet).focus();
    });
  }

  function close() {
    cloudWipe(() => {
      sheet.classList.remove('open');
      sheet.innerHTML = '';
      document.body.style.overflow = '';
      opener?.focus?.();
    });
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && sheet.classList.contains('open')) close();
  });

  return { open };
}
