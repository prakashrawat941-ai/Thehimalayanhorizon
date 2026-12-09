'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Photo } from '@/components/Photo';

const SEEN_KEY = 'thh_stories_seen';
const STEP_MS = 5000;

/**
 * Instagram-style story circles under the hero, with a full-screen viewer.
 * items: [{ id, label, photo, tag, title, text, cta, href }] — photo is a name from lib/photos.js.
 * Taps on the right half go forward, the left half goes back; Esc closes; arrows work on a keyboard.
 * Stories advance by themselves unless the visitor asks for reduced motion.
 */
export function Stories({ items, labels, lang }) {
  const [open, setOpen] = useState(-1);
  useEffect(()=>{if(open>=items.length)setOpen(-1);},[open,items.length]);
  const [seen, setSeen] = useState({});
  const [still, setStill] = useState(false);
  const closeBtn = useRef(null);
  const opener = useRef(null);

  useEffect(() => {
    try { setSeen(JSON.parse(localStorage.getItem(SEEN_KEY) || '{}')); } catch { /* storage blocked */ }
    try { setStill(window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch { /* old browser */ }
  }, []);

  const go = useCallback((i) => {
    if (i < 0) i = 0;
    if (i >= items.length) { setOpen(-1); return; }
    setOpen(i);
    setSeen((s) => {
      const next = { ...s, [items[i].id]: true };
      try { localStorage.setItem(SEEN_KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
      return next;
    });
  }, [items]);

  // Auto-advance and keyboard while the viewer is open.
  useEffect(() => {
    if (open < 0 || open >= items.length) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(-1);
      else if (e.key === 'ArrowRight') go(open + 1);
      else if (e.key === 'ArrowLeft') go(open - 1);
    };
    window.addEventListener('keydown', onKey);
    const timer = still || items[open]?.mediaType==='video' ? null : setTimeout(() => go(open + 1), STEP_MS);
    return () => { window.removeEventListener('keydown', onKey); if (timer) clearTimeout(timer); };
  }, [open, go, still, items]);

  // Focus moves into the dialog and back to the circle that opened it.
  useEffect(() => {
    if (open >= 0) closeBtn.current?.focus();
    else opener.current?.focus?.();
  }, [open >= 0]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!items.length) return null;
  const cur = open >= 0 ? items[open] : null;
  return (
    <section className="st2" aria-label={labels.title}>
      <div className="wrap st2-rail">
        {items.map((s, i) => (
          <button key={s.id} type="button" className={seen[s.id] ? 'st2-dot seen' : 'st2-dot'} aria-label={`${labels.open}: ${s.label}`}
            onClick={(e) => { opener.current = e.currentTarget; go(i); }}>
            <span className="st2-ring">{s.mediaUrl?s.mediaType==='video'?<video src={s.mediaUrl} muted preload="metadata" aria-label={s.alt||s.label}/>:<img src={s.mediaUrl} alt={s.alt||''}/>:<Photo name={s.photo} lang={lang} alt="" sizes="80px" />}</span>
            <span className="st2-label">{s.label}</span>
          </button>
        ))}
      </div>

      {cur ? (
        <div className="st2-back" role="dialog" aria-modal="true" aria-label={`${labels.title}: ${cur.label}`} onClick={(e) => { if (e.target === e.currentTarget) setOpen(-1); }}>
          <div className="st2-card">
            {cur.mediaUrl?cur.mediaType==='video'?<video key={cur.id} src={cur.mediaUrl} className="st2-img" controls autoPlay muted playsInline onEnded={()=>go(open+1)}/>:<img src={cur.mediaUrl} alt={cur.alt||''} className="st2-img"/>:<Photo name={cur.photo} lang={lang} alt="" className="st2-img" sizes="420px" />}
            <div className="st2-bars" aria-hidden="true">
              {items.map((s, i) => <span key={s.id}><i className={i < open ? 'done' : i === open ? (still ? 'done' : 'run') : ''} /></span>)}
            </div>
            <div className="st2-top">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/brand/mark.png" alt="" width={34} height={34} />
              <b>{labels.brand}</b><span>{cur.label}</span>
              <button ref={closeBtn} type="button" className="st2-x" aria-label={labels.close} onClick={() => setOpen(-1)}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
            <button type="button" className="st2-prev" aria-label={labels.prev} onClick={() => go(open - 1)} />
            <button type="button" className="st2-next" aria-label={labels.next} onClick={() => go(open + 1)} />
            <div className="st2-body" key={cur.id}>
              {cur.tag ? <span className="st2-tag">{cur.tag}</span> : null}
              <h3>{cur.title}</h3>
              <p>{cur.text}</p>
              {cur.href?<Link className="btn btn-light st2-cta" href={cur.href} onClick={() => setOpen(-1)}>{cur.cta}</Link>:null}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
