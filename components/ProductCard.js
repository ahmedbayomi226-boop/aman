import Link from 'next/link';
import { egp } from '../lib/format';
import { publicUrl } from '../lib/storage';

export default function ProductCard({ p }) {
  const cover = publicUrl(p.cover_path);
  const rating = Number(p.rating || 0);
  return (
    <Link href={'/product/' + p.id} className="pcard">
      <div className="pcard-cover">
        {cover ? (
          <img src={cover} alt={p.title} loading="lazy" />
        ) : (
          <div className="placeholder">{(p.title || 'أ').trim().charAt(0)}</div>
        )}
      </div>
      <div className="pcard-body">
        <div className="pcard-title">{p.title}</div>
        <div className="seller">
          <span>بواسطة {p.seller_name}</span>
        </div>
        <div className="pcard-meta">
          <div className="price">
            {egp(p.price)}
          </div>
          {rating > 0 ? (
            <div className="rating">★ {rating.toFixed(1)} <span className="muted small">({p.reviews})</span></div>
          ) : (
            <span className="tag">جديد</span>
          )}
        </div>
      </div>
    </Link>
  );
}
