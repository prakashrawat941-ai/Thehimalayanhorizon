'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Photo } from '@/components/Photo';
import { Cover } from '@/components/Cover';

/**
 * "Where to go in <month>" — month pills and a card for the best published places that month.
 * months: [{ short, name, places: [{ id, name, slug, summary, photo, image_url }] }] (12 items, Jan first).
 * Places come from each destination's best_season text; a month with none shows a clear empty state.
 */
export function MonthPicker({ months, start, labels, lang }) {
  const [m, setM] = useState(start);
  const cur = months[m];
  const top = cur.places[0];
  const rest = cur.places.slice(1, 4);
  return (
    <div className="mp2">
      <div className="mp2-pills" role="group" aria-label={labels.choose}>
        {months.map((x, i) => (
          <button key={x.short} type="button" aria-pressed={i === m} onClick={() => setM(i)}>{x.short}</button>
        ))}
      </div>
      <h3 className="mp2-title">{labels.where} {cur.name}</h3>
      {top ? (
        <div className="mp2-card">
          <Link className="mp2-img" href={`/destinations/${top.slug}`} aria-label={top.name}>
            {top.photo && !top.image_url ? <Photo name={top.photo} lang={lang} alt="" sizes="(min-width: 900px) 600px, 100vw" /> : <Cover url={top.image_url || null} seed={top.slug} className="rf-art" />}
          </Link>
          <div className="mp2-body">
            <span className="mp2-tag">{labels.best} {cur.name}</span>
            <strong>{top.name}</strong>
            {top.summary ? <p>{top.summary}</p> : null}
            <p className="mp2-note">{labels.note}</p>
            <div className="mp2-acts">
              <Link className="btn" href={`/plan?place=${encodeURIComponent(top.slug)}`}>{labels.plan}</Link>
              <Link className="btn btn-ghost" href={`/destinations/${top.slug}`}>{labels.view}</Link>
            </div>
            {rest.length ? (
              <p className="mp2-more">{labels.also} {rest.map((p, i) => (
                <span key={p.id}>{i ? ', ' : ''}<Link href={`/destinations/${p.slug}`}>{p.name}</Link></span>
              ))}</p>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="mp2-empty"><p>{labels.empty}</p><Link className="btn btn-ghost" href="/destinations">{labels.browse}</Link></div>
      )}
    </div>
  );
}
