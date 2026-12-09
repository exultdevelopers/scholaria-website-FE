/** Small celebratory effects: a particle burst and a short chime. */

/** Scatter 16 glowing dots from a point on screen (styles: .dot in hud.css). */
export function burst(x, y) {
  for (let i = 0; i < 16; i++) {
    const dot = document.createElement('i');
    const angle = Math.random() * Math.PI * 2;
    const distance = 40 + Math.random() * 70;
    dot.className = 'dot';
    dot.style.left = `${x}px`;
    dot.style.top = `${y}px`;
    dot.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
    dot.style.setProperty('--dy', `${Math.sin(angle) * distance}px`);
    document.body.append(dot);
    setTimeout(() => dot.remove(), 950);
  }
}

/** A quiet rising "ding". Silently skipped where Web Audio is unavailable. */
export function chime() {
  try {
    const audio = new (window.AudioContext || window.webkitAudioContext)();
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    const now = audio.currentTime;
    tone.type = 'sine';
    tone.frequency.setValueAtTime(880, now);
    tone.frequency.exponentialRampToValueAtTime(1760, now + 0.15);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    tone.connect(gain).connect(audio.destination);
    tone.start();
    tone.stop(now + 0.6);
    tone.addEventListener('ended', () => audio.close());
  } catch {
    // Audio is a nice-to-have.
  }
}
