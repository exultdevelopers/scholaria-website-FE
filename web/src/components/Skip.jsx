import { scrollToTarget } from '../lib/scroll.js';

/** A small shortcut out of a long pinned section, straight to the next one. */
export default function Skip({ to, label, tone = 'light' }) {
  return (
    <button type="button" className={`skip skip-${tone}`} onClick={() => scrollToTarget(to)}>
      {label} <span aria-hidden="true">↓</span>
    </button>
  );
}
