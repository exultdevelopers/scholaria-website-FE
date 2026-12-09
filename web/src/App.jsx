import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Hero from './components/hero/Hero.jsx';
import Island from './components/island/Island.jsx';
import Notes from './components/notes/Notes.jsx';
import Programmes from './components/programmes/Programmes.jsx';
import About from './components/about/About.jsx';
import Contact from './components/contact/Contact.jsx';
import BackToTop from './components/BackToTop.jsx';
import { setLenis, enablePaging } from './lib/scroll.js';

gsap.registerPlugin(ScrollTrigger);

// dev only: lets automated checks slow animations down (e.g. gsap.globalTimeline.timeScale(0.1))
if (import.meta.env.DEV) window.gsap = gsap;

export default function App() {
  // One scroll = one section. The pager decides where to go; Lenis performs the smooth glide,
  // driven by GSAP's ticker so scroll-linked animations (like the island) stay in sync.
  useEffect(() => {
    const stopPaging = enablePaging();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return stopPaging;
    const lenis = new Lenis({ virtualScroll: () => false }); // raw wheel/touch input is handled by the pager
    setLenis(lenis);
    lenis.on('scroll', ScrollTrigger.update);
    const tick = time => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
      stopPaging();
    };
  }, []);

  return (
    <>
      <a className="skiplink" href="#main">
        Skip to content
      </a>
      <Island />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Notes />
        <Programmes />
        <About />
        <Contact />
      </main>
      <BackToTop />
    </>
  );
}
