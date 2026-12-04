import Link from 'next/link';
import { Icon } from '@/components/Icon';

// Homepage reviews. Only real data is shown:
// - Google box: the rating, count and links an admin enters in Admin → Settings → Google reviews.
// - Traveller cards: approved destination reviews written on this site.
// When neither exists the section is not rendered at all.

function Stars({ value, size = 18 }) {
  const full = Math.round(Number(value) || 0);
  return (
    <span className="rv2-stars" role="img" aria-label={`${full} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path d="m12 2 3 6.5 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.1l1.5-7L2 9.3l7-.8z" fill={n <= full ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" />
        </svg>
      ))}
    </span>
  );
}

export function HomeReviews({ google = {}, reviews = [], L, lang, pick, always = false }) {
  const rating = Number(google.rating);
  const count = Number(google.count);
  const hasGoogle = !!(google.url || google.write_url || (rating > 0 && count > 0));
  if (!hasGoogle && !reviews.length && !always) return null;
  const date = (d) => new Date(d).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'short', year: 'numeric' });
  return (
    <section className="wrap rf-sec rv2">
      <div className="rf-head"><div>
        <p className="eyebrow">{L('Traveller reviews', 'यात्रियों की राय')}</p>
        <h2>{L('What travellers say', 'यात्री क्या कहते हैं')}</h2>
      </div></div>
      <div className="rv2-grid">
        {hasGoogle || always ? (
          <div className="rv2-google">
            <span className="rv2-src"><b>Google</b>{L('Reviews', 'रिव्यू')}</span>
            {rating > 0 && count > 0 ? (<>
              <strong className="rv2-score">{rating.toFixed(1)}</strong>
              <Stars value={rating} size={22} />
              <span className="rv2-count">{L(`Based on ${count} Google reviews`, `${count} Google रिव्यू के आधार पर`)}</span>
            </>) : <p className="rv2-count">{hasGoogle ? L('See what travellers say about us on Google.', 'Google पर देखें यात्री हमारे बारे में क्या कहते हैं।') : L('Our Google reviews will appear here soon.', 'हमारे Google रिव्यू जल्द यहाँ दिखेंगे।')}</p>}
            <div className="rv2-acts">
              {google.url ? <a className="btn btn-light" href={google.url} target="_blank" rel="noopener noreferrer">{L('Read all on Google', 'Google पर सभी पढ़ें')}<Icon name="arrow" size={16} /></a> : null}
              {google.write_url ? <a className="btn rv2-ghost" href={google.write_url} target="_blank" rel="noopener noreferrer">{L('Write a review', 'रिव्यू लिखें')}</a> : null}
            </div>
          </div>
        ) : null}
        {reviews.length ? (
          <div className="rv2-cards">
            {reviews.map((r) => (
              <figure className="rv2-card" key={r.id}>
                <Stars value={r.rating} size={16} />
                <blockquote>{r.body}</blockquote>
                <figcaption>
                  {r.locations ? <Link href={`/destinations/${r.locations.slug}`}>{pick(r.locations, 'name')}</Link> : null}
                  <span>{date(r.created_at)}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="rv2-empty">
            <Stars value={0} size={22} />
            <b>{L('No traveller reviews yet', 'अभी कोई यात्री रिव्यू नहीं')}</b>
            <p>{L('Travelled with us? Share your experience on the place you visited — approved reviews appear here.', 'हमारे साथ घूमे? जिस जगह गए, वहाँ अपना अनुभव लिखिए — मंज़ूर रिव्यू यहाँ दिखेंगे।')}</p>
            <Link className="btn btn-ghost" href="/destinations">{L('Write a review', 'रिव्यू लिखें')}</Link>
          </div>
        )}
      </div>
      {reviews.length ? <p className="rv2-note">{L('Traveller cards are approved reviews written on Ghumo Pahad.', 'ये कार्ड Ghumo Pahad पर लिखे गए मंज़ूर रिव्यू हैं।')}</p> : null}
    </section>
  );
}
