import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { trackClick } from "../lib/analytics";
import { deadlineText, daysLeft, formatDate, highlights, isExpired, payLabel, typeLabel } from "../lib/constants";

export function Logo({ l }) {
  return l.logoUrl ? (
    <img className="co-logo" src={l.logoUrl} alt="" loading="lazy" referrerPolicy="no-referrer"
      onError={(e) => (e.currentTarget.style.display = "none")} />
  ) : (
    <span className="co-logo ph">{(l.company || "?")[0]}</span>
  );
}

export default function ListingCard({ l }) {
  const { saved, toggleSave } = useAuth();
  const expired = isExpired(l);
  const n = daysLeft(l.deadline);
  const urgent = n !== null && n >= 0 && n <= 3;
  const isSaved = saved.includes(l.id);
  return (
    <article className={`card t-${l.type} ${expired ? "expired" : ""}`}>
      <div className="card-top">
        <span className={`pill type-${l.type}`}>{typeLabel(l.type)}</span>
        <button className={`save ${isSaved ? "on" : ""}`} onClick={() => toggleSave(l.id)}
          aria-label={isSaved ? "Remove from saved" : "Save listing"}>
          {isSaved ? "Saved ✓" : "Save +"}
        </button>
      </div>
      <div className="card-main">
        <Logo l={l} />
        <div>
          <Link to={`/listing/${l.id}`} className="card-title">{l.title}</Link>
          <div className="muted">{l.company}</div>
        </div>
      </div>
      {l.pay && <div className="pay"><small>{payLabel(l.type)}</small>{l.pay}</div>}
      <div className="tags">
        {[l.mode, l.location, ...highlights(l)].filter(Boolean).map((t) => <span key={t} className="tag">{t}</span>)}
      </div>
      <div className="card-foot">
        <div className={`deadline ${urgent ? "urgent" : ""}`}>
          <strong>{deadlineText(l.deadline)}</strong>
          {l.deadline && <span className="muted"> · {formatDate(l.deadline)}</span>}
          <div className="muted src">via {l.source}</div>
        </div>
        <div className="actions">
          <Link to={`/listing/${l.id}`} className="btn ghost sm">Details</Link>
          {!expired && (
            <a className="btn sm" href={l.applyUrl} target="_blank" rel="noopener noreferrer" onClick={() => trackClick(l)}>Apply ↗</a>
          )}
        </div>
      </div>
    </article>
  );
}