import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import ClickSpark from '../reactbits/ClickSpark.jsx';
import Noise from '../reactbits/Noise.jsx';
import SplitText from '../reactbits/SplitText.jsx';
import CuriousWord from './CuriousWord.jsx';
import IdeaField, { PULSE_SPEED } from './IdeaField.jsx';
import { BRAND, HERO_WHO } from '../../content/site.js';
import { scrollToTarget } from '../../lib/scroll.js';
import './Hero.css';
import { useMotionPaused } from '../../lib/motion.js';
import MotionToggle from '../MotionToggle.jsx';

gsap.registerPlugin(useGSAP);

// the rotating word needs the Motion library (172 KB); it loads just after the page appears,
// and until then the first word simply sits there
const RotatingText = lazy(() => import('../reactbits/RotatingText.jsx'));

const FINE = typeof matchMedia !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches;

export default function Hero() {
  const heroRef = useRef(null);
  const wordRef = useRef(null);
  const field = useRef(null); // IdeaField api: pulse(x, y)
  const letterPulse = useRef(null); // CuriousWord: letters hop as a pulse passes

  useGSAP(
    () => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.from('.bg', { opacity: 0, duration: 1.4, ease: 'power2.out', delay: 0.05 });
      gsap.from('.q', { opacity: 0, y: 24, duration: 1.1, ease: 'power3.out', delay: 0.5 });
      gsap.from('.hero-cta', { opacity: 0, y: 16, duration: 1, ease: 'power3.out', delay: 0.75 });
      gsap.from('.wm, .foot', { opacity: 0, duration: 1, delay: 0.3 });
    },
    { scope: heroRef }
  );

  // pause the hero's animations (CSS and the rotating word) while it's off screen
  const [onScreen, setOnScreen] = useState(true);
  const paused = useMotionPaused();
  useEffect(() => {
    const el = heroRef.current;
    const io = new IntersectionObserver(
      ([en]) => {
        el.classList.toggle('off', !en.isIntersecting);
        setOnScreen(en.isIntersecting);
      },
      { rootMargin: '-2px 0px' } // touching the screen edge (one page down) doesn't count as visible
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // click or tap anywhere: a pulse runs through the ideas and the letters hop as it reaches them
  const onPointerDown = e => {
    field.current?.pulse(e.clientX, e.clientY);
    letterPulse.current?.(e.clientX, e.clientY, PULSE_SPEED);
  };

  return (
    <ClickSpark
      sparkColor={['#FF5E57', '#FFC94D', '#0E1A3A']}
      shape="star"
      sparkSize={11}
      sparkRadius={34}
      sparkCount={9}
      duration={700}
      randomness={0.35}
      ring
      style={{ height: 'auto' }}
    >
      <section className="hero" id="top" data-page ref={heroRef} onPointerDown={onPointerDown}>
        <div className="bg" aria-hidden="true">
          <div className="paper" />
          <div className="glow g1" />
          <div className="glow g2" />
          <IdeaField apiRef={field} wordRef={wordRef} />
          <Noise opacity={0.045} fps={0} blendMode="multiply" contrast={0.35} />
        </div>

        <header className="top">
          <a className="wm" href="#top">
            scholaria<span>eduzone</span>
          </a>
          <MotionToggle className="hero-motion" />
          <span className="pillars">
            <SplitText
              tag="span"
            text={BRAND.pillars.join(' · ')}
            splitType="words"
            effect="blur"
            trigger="load"
            delay={140}
            duration={1.1}
          />
          </span>
        </header>

        <div className="stage">
          <CuriousWord wordRef={wordRef} pulseRef={letterPulse} />
          <p className="q">
            …why every{' '}
            <Suspense fallback={<span className="q-rot">{HERO_WHO[0]}</span>}>
            <RotatingText
              texts={HERO_WHO}
              mainClassName="q-rot"
              effect="blur"
              splitBy="characters"
              staggerDuration={0.025}
              rotationInterval={2400}
              auto={onScreen && !paused}
            />
            </Suspense>{' '}
            loves <b className="q-brand">Scholaria</b>.
          </p>
          <div className="hero-cta">
            <a href="#programmes" onClick={e => (e.preventDefault(), scrollToTarget('#programmes'))}>
              See the programmes <span aria-hidden="true">→</span>
            </a>
            <a className="ghost" href="#contact" onClick={e => (e.preventDefault(), scrollToTarget('#contact'))}>
              Enquire
            </a>
          </div>
        </div>

        <div className="foot">
          <span className="hint">
            <i aria-hidden="true" />
            {FINE ? 'Move over the letters · scroll for the answer' : 'Tap the letters · swipe up'}
          </span>
          <span className="tag">{BRAND.tagline}</span>
        </div>
      </section>
    </ClickSpark>
  );
}
