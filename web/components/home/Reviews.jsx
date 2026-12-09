import Link from 'next/link';
import { Icon } from '@/components/Icon';

// Homepage reviews. Only real data is shown:
// - Google box: the rating, count and links an admin enters in Admin → Settings → Google reviews.
// - Traveller cards: approved destination reviews written on this site.
// Always show the section, including honest empty/unavailable states.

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

export function HomeReviews({ google = {}, reviews = [], unavailable = false, L, lang, pick,title,note }) {
  const rating = Number(google.rating);
  const count = Number(google.count);
  const hasGoogle = !!(google.url || google.write_url || (rating > 0 && count > 0));
  const hasRating = Number.isFinite(rating) && rating >= 1 && rating <= 5 && Number.isInteger(count) && count > 0;
  const date = (d) => new Date(d).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'short', year: 'numeric' });
  return (
    <section className="wrap rf-sec rv2" id="customer-reviews" aria-labelledby="customer-reviews-title">
      <div className="rf-head"><div>
        <p className="eyebrow">{L('Traveller reviews', 'यात्रियों की राय')}</p>
        <h2 id="customer-reviews-title">{title||L('Customer Reviews', 'ग्राहक रिव्यू')}</h2><p className="muted">{note||L('Real feedback from travellers, published after moderation.', 'यात्रियों की वास्तविक राय, जाँच के बाद प्रकाशित।')}</p>
      </div></div>
      <div className="rv2-grid">
        {hasGoogle ? (
          <div className="rv2-google">
            <span className="rv2-src"><b>Google</b>{L('Reviews', 'रिव्यू')}</span>
            {hasRating ? (<>
              <strong className="rv2-score">{rating.toFixed(1)}</strong>
              <Stars value={rating} size={22} />
              <span className="rv2-count">{L(`Based on ${count} Google reviews`, `${count} Google रिव्यू के आधार पर`)}</span>
            </>) : <p className="rv2-count">{L('See what travellers say about us on Google.', 'Google पर देखें यात्री हमारे बारे में क्या कहते हैं।')}</p>}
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
        ) : <div className="rv2-empty"><h3>{unavailable?L('Reviews temporarily unavailable','रिव्यू अभी उपलब्ध नहीं हैं'):L('No published customer reviews yet','अभी प्रकाशित ग्राहक रिव्यू नहीं हैं')}</h3><p>{L('Visited a destination? Share your experience on its page. Reviews appear after approval.','किसी जगह गए हैं? उसके पेज पर अपना अनुभव लिखें। मंज़ूरी के बाद रिव्यू दिखेंगे।')}</p><Link className="btn" href="/destinations">{L('Write a destination review','जगह का रिव्यू लिखें')}</Link></div>}
      </div>
      <div className="rv2-review-actions"><Link className="btn btn-ghost" href="/account/reviews">{L('My reviews','मेरे रिव्यू')}</Link>{reviews.length?<Link className="btn btn-ghost" href="/destinations">{L('Write a review','रिव्यू लिखें')}</Link>:null}</div>
      {reviews.length ? <p className="rv2-note">{L('Traveller cards are approved reviews written on The Himalayan Horizon.', 'ये कार्ड The Himalayan Horizon पर लिखे गए मंज़ूर रिव्यू हैं।')}</p> : null}
    </section>
  );
}
