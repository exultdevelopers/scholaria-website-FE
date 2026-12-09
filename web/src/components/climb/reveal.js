import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Elements marked .rv inside the section rise into place, one after another, as the section arrives. */
export function useReveal(scope) {
  useGSAP(
    () => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const els = scope.current.querySelectorAll('.rv');
      if (!els.length) return;
      gsap.from(els, {
        y: 34,
        opacity: 0,
        duration: 1.1,
        ease: 'power3.out',
        stagger: 0.09,
        scrollTrigger: { trigger: scope.current, start: 'top 72%', once: true },
      });
    },
    { scope }
  );
}
