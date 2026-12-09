import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { BRAND, CONTACT, ENQUIRY, ENQUIRY_TO, FOOTER, GOOD_TO_KNOW, NAV, PROGRAMMES, WHATSAPP } from '../../content/site.js';
import { scrollToTarget } from '../../lib/scroll.js';
import MotionToggle from '../MotionToggle.jsx';
import { useReveal } from './reveal.js';
import './Contact.css';

/* ∞: the top of the climb, under the night sky. "What will you wonder about next?"
   Ways to reach Scholaria, and the enquiry console: "Launch" emails it through FormSubmit
   (a free form-to-email service); WhatsApp opens a chat with the same message. */
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const EMAIL = CONTACT.find(c => c.k === 'email');

const ICONS = {
  call: (
    <>
      <rect width="42" height="42" rx="13" fill="#2E9E5F" />
      <path d="M15 11l4 6-2.5 2.5a12 12 0 0 0 6 6L25 23l6 4-2 4c-9 0-18-9-18-18z" fill="#fff" />
    </>
  ),
  email: (
    <>
      <rect width="42" height="42" rx="13" fill="#2F86D6" />
      <rect x="10" y="13" width="22" height="16" rx="3" fill="#fff" />
      <path d="M11 15l10 8 10-8" stroke="#2F86D6" strokeWidth="2.4" fill="none" />
    </>
  ),
  instagram: (
    <>
      <rect width="42" height="42" rx="13" fill="#E0457A" />
      <rect x="11" y="11" width="20" height="20" rx="6" stroke="#fff" strokeWidth="2.6" fill="none" />
      <circle cx="21" cy="21" r="4.6" stroke="#fff" strokeWidth="2.6" fill="none" />
      <circle cx="27" cy="15" r="1.6" fill="#fff" />
    </>
  ),
  youtube: (
    <>
      <rect width="42" height="42" rx="13" fill="#D0362F" />
      <rect x="9" y="13" width="24" height="16" rx="5" fill="#fff" />
      <path d="M19 17l6 4-6 4z" fill="#D0362F" />
    </>
  ),
};

export default function Contact() {
  const ref = useRef(null);
  const goBtn = useRef(null);
  const nameRef = useRef(null);
  const reachRef = useRef(null);
  const [f, setF] = useState({ name: '', reach: '', age: '', prog: '', msg: '', honey: '' });
  const [note, setNote] = useState(['', '']);
  const [invalid, setInvalid] = useState('');
  const [sending, setSending] = useState(false);
  useReveal(ref);
  const set = k => e => setF(s => ({ ...s, [k]: e.target.value }));

  // a programme's sheet can preselect it here ("Enquire about Akam")
  useEffect(() => {
    const on = e => setF(s => ({ ...s, prog: e.detail }));
    addEventListener('scholaria:programme', on);
    return () => removeEventListener('scholaria:programme', on);
  }, []);

  const progName = PROGRAMMES.find(p => p.id === f.prog)?.name || 'Not sure yet';
  const compose = () =>
    [
      'Hello Scholaria,',
      '',
      f.msg.trim(),
      f.msg.trim() ? '' : null,
      `Programme: ${progName}`,
      f.age.trim() ? `Child's age: ${f.age.trim()}` : null,
      f.name.trim() ? `— ${f.name.trim()}` : null,
      f.reach.trim() ? `Reach me at: ${f.reach.trim()}` : null,
    ]
      .filter(l => l !== null)
      .join('\n');

  const fail = (text, field) => {
    setNote([text, 'error']);
    setInvalid(field?.id || '');
    field?.focus();
    if (!RM()) gsap.fromTo(field, { x: -6 }, { x: 0, duration: 0.5, ease: 'elastic.out(1.2, 0.3)' });
  };

  // the button lifts off like a rocket, then comes back for the next one
  const launch = () => {
    if (RM()) return;
    gsap
      .timeline()
      .to(goBtn.current, { y: 6, scale: 0.97, duration: 0.25, ease: 'power2.out' })
      .to(goBtn.current, { x: '40vw', y: '-80vh', rotation: -20, scale: 0.3, autoAlpha: 0, duration: 0.8, ease: 'power3.in' })
      .set(goBtn.current, { x: 0, y: 30, rotation: 0, scale: 1 })
      .to(goBtn.current, { y: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out', delay: 0.6 });
  };

  const send = async (e, via = 'mail') => {
    e.preventDefault();
    if (sending) return;
    setInvalid('');
    if (!f.name.trim()) return fail(ENQUIRY.needName, nameRef.current);
    if (via === 'whatsapp') {
      // opened inside the click, so browsers allow it
      window.open(`https://wa.me/${WHATSAPP.number}?text=${encodeURIComponent(compose())}`, '_blank', 'noopener');
      return setNote(['', '']);
    }
    if (!f.reach.trim()) return fail(ENQUIRY.needReach, reachRef.current);
    if (f.honey) return setNote([ENQUIRY.sent, 'ok']); // a bot: pretend all went well

    setSending(true);
    setNote([ENQUIRY.sending, '']);
    const isEmail = /\S+@\S+\.\S+/.test(f.reach.trim());
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${ENQUIRY_TO}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `Enquiry from ${f.name.trim()}: ${progName}`,
          _template: 'box',
          _captcha: 'false',
          ...(isEmail ? { _replyto: f.reach.trim() } : {}),
          Name: f.name.trim(),
          'Phone or email': f.reach.trim(),
          "Child's age": f.age.trim() || '–',
          Programme: progName,
          Message: f.msg.trim() || '–',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && String(data.success) === 'true') {
        setNote([ENQUIRY.sent, 'ok']);
        setF(s => ({ ...s, msg: '' }));
        launch();
      } else if (/activat/i.test(data.message || '')) {
        setNote([ENQUIRY.activate, 'info']);
      } else setNote([ENQUIRY.failed, 'fail']);
    } catch {
      setNote([ENQUIRY.failed, 'fail']);
    } finally {
      setSending(false);
    }
  };

  const mailto = `mailto:${ENQUIRY_TO}?subject=${encodeURIComponent('Enquiry for Scholaria')}&body=${encodeURIComponent(compose())}`;
  const err = id => (invalid === id ? { 'aria-invalid': true, 'aria-describedby': 'enq-note' } : {});

  return (
    <section className="alt night contact" id="contact" data-page aria-labelledby="contact-h" ref={ref}>
      <div className="wrap">
        <p className="kick rv">
          <b className="inf">∞</b> Contact
        </p>
        <h2 id="contact-h" className="rv">
          What will you <em>wonder</em> about next?
        </h2>
        <p className="lead rv">{BRAND.contactLead}</p>

        <div className="contact-grid">
          <ul className="links">
            {CONTACT.map(c => (
              <li key={c.k} className="rv">
                <a className="lk glass" href={c.href} {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}>
                  <svg viewBox="0 0 42 42" aria-hidden="true">
                    {ICONS[c.k]}
                  </svg>
                  <span>
                    <b>{c.label}</b>
                    <span>{c.value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <form className="console glass rv" onSubmit={send} noValidate aria-labelledby="enq-h">
            <h3 id="enq-h">{ENQUIRY.h}</h3>
            <p className="console-sub">{ENQUIRY.sub}</p>
            <div className="two">
              <div>
                <label htmlFor="enq-name">Your name</label>
                <input id="enq-name" ref={nameRef} value={f.name} onChange={set('name')} autoComplete="name" required {...err('enq-name')} />
              </div>
              <div>
                <label htmlFor="enq-reach">Phone, WhatsApp or email</label>
                <input id="enq-reach" ref={reachRef} value={f.reach} onChange={set('reach')} autoComplete="tel" required {...err('enq-reach')} />
              </div>
            </div>
            <div className="two">
              <div>
                <label htmlFor="enq-age">Child’s age or class</label>
                <input id="enq-age" value={f.age} onChange={set('age')} />
              </div>
              <div>
                <label htmlFor="enq-prog">Programme</label>
                <select id="enq-prog" value={f.prog} onChange={set('prog')}>
                  <option value="">Not sure yet</option>
                  {PROGRAMMES.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <label htmlFor="enq-msg">
              Anything you’d like to ask? <span className="opt">(optional)</span>
            </label>
            <textarea id="enq-msg" rows={3} value={f.msg} onChange={set('msg')} />
            <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.honey} onChange={set('honey')} name="_honey" />
            <div className="console-go">
              <button className="btn pri" ref={goBtn} type="submit" disabled={sending}>
                {sending ? ENQUIRY.sending : ENQUIRY.send} <span aria-hidden="true">✦</span>
              </button>
              <button className="btn gl" type="button" onClick={e => send(e, 'whatsapp')}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l4.8-1.3A9.5 9.5 0 1 0 12 2.5z" />
                  <path d="M8.6 7.6c.3-.6.6-.6.9-.6h.6c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.6.8c-.1.2-.2.3 0 .6.6 1 1.6 2 2.7 2.6.3.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.2.4.4 0 .7-.4 1.5-1.2 1.8-.8.3-1.8.3-3.6-.6a10 10 0 0 1-4-4c-.9-1.5-.8-2.7-.4-3.4z" />
                </svg>
                {WHATSAPP.label}
              </button>
            </div>
            <p id="enq-note" className={`console-note ${note[1]}`} role="status">
              {note[0]}
              {note[1] === 'fail' && (
                <>
                  {' '}
                  <a href={mailto}>{EMAIL.value}</a>
                </>
              )}
            </p>
          </form>
        </div>

        <div className="gtk rv">
          <h3>Good to know</h3>
          <div className="gtk-list">
            {GOOD_TO_KNOW.map(([q, a]) => (
              <details key={q} className="glass">
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>

        <footer className="foot">
          <a className="foot-wm" href="#top" onClick={e => (e.preventDefault(), scrollToTarget('#top'))}>
            {BRAND.wordmark}
            <span>{BRAND.sub}</span>
          </a>
          <nav aria-label="Footer">
            {NAV.map(n => (
              <a key={n.href} href={n.href} onClick={e => (e.preventDefault(), scrollToTarget(n.href))}>
                {n.label}
              </a>
            ))}
          </nav>
          <MotionToggle className="foot-motion" />
          <p className="foot-small">
            {BRAND.pillars.join(' · ')} · {BRAND.tagline}
            <br />
            {FOOTER.copy} {FOOTER.credit} <b>{FOOTER.by}</b>
          </p>
        </footer>
      </div>
    </section>
  );
}
