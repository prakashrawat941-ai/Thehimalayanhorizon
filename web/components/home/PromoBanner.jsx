'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Photo } from '@/components/Photo';

const STEP_MS = 6000;

/**
 * Sliding highlight banner on the homepage.
 * slides: [{ id, tag, title, text, cta, href, photo, tone }] — tone is 'blue' | 'pine' | 'night'.
 * Auto-rotates every 6 s; pauses while hovered or focused and for visitors who ask for reduced motion.
 */
export function PromoBanner({ slides, labels, lang }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const still = useRef(false);
  useEffect(() => { try { still.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { /* old browser */ } }, []);
  useEffect(() => {
    if (paused || still.current || slides.length < 2) return undefined;
    const t = setTimeout(() => setI((n) => (n + 1) % slides.length), STEP_MS);
    return () => clearTimeout(t);
  }, [i, paused, slides.length]);
  useEffect(()=>{if(i>=slides.length)setI(0);},[i,slides.length]);
  if (!slides.length) return null;
  return (
    <section className="wrap pb2" aria-roledescription="carousel" aria-label={labels.title}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="pb2-frame">
        <div className="pb2-track" style={{ transform: `translateX(-${i * 100}%)` }}>
          {slides.map((s, n) => (
            <div key={s.id} className={`pb2-slide pb2-${s.tone || 'blue'}`} role="group" aria-roledescription="slide"
              aria-label={`${n + 1} / ${slides.length}`} aria-hidden={n !== i} inert={n !== i ? true : undefined}>
              <div className="pb2-copy">
                <span className="pb2-tag">{s.tag}</span>
                <h2>{s.title}</h2>
                <p>{s.text}</p>
                {s.href?<Link className="btn btn-light" href={s.href}>{s.cta}</Link>:null}
              </div>
              <div className="pb2-img">{s.mediaUrl?<img src={s.mediaUrl} alt={s.alt||''}/>:<Photo name={s.photo} lang={lang} alt="" sizes="(min-width: 900px) 600px, 100vw" />}</div>
            </div>
          ))}
        </div>
        {slides.length > 1 ? (
          <div className="pb2-dots">
            {slides.map((s, n) => (
              <button key={s.id} type="button" aria-label={`${labels.show} ${n + 1}`} aria-current={n === i ? 'true' : undefined} onClick={() => setI(n)} />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
