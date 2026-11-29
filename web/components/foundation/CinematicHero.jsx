'use client';

import { useEffect, useRef } from 'react';
import GradientText from './GradientText';

export default function CinematicHero() {
  const root = useRef(null);
  useEffect(() => {
    let cleanup;
    let active = true;
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (!active) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia(root.current);
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const scrollTrigger = { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true };
        gsap.fromTo('[data-mountain]', { yPercent: -8 }, { yPercent: 8, scrollTrigger });
        gsap.fromTo('[data-cab]', { xPercent: -120 }, { xPercent: 170, scrollTrigger });
      });
      cleanup = () => media.revert();
    }).catch(() => {});
    return () => {
      active = false;
      cleanup?.();
    };
  }, []);
  return <div ref={root} className="thh-lab-hero">
    <div data-mountain className="thh-lab-mountain" />
    <div className="thh-lab-hero-copy"><h2><GradientText colors={["#fff5d6", "#ffdb81", "#ffffff"]}>Live a little deeper</GradientText></h2><p>Village stays and mountain roads in Kumaon</p></div>
    <span data-cab className="thh-lab-cab" role="img" aria-label="Cab">🚕</span>
  </div>;
}
