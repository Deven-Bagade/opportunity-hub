import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { Logo } from "../components/ListingCard";
import { trackClick, trackListingView } from "../lib/analytics";
import { deadlineText, factsFor, formatDate, isExpired, payLabel, typeLabel } from "../lib/constants";
import { buildListingSchema, clearDynamicJsonLd, setPageSEO } from "../lib/seo";
import { useAuth } from "../AuthContext";

export default function ListingDetail() {
  const { id } = useParams();
  const { loading, isAdmin, saved, toggleSave } = useAuth();
  const [l, setL] = useState(undefined);

  useEffect(() => {
    getDoc(doc(db, "listings", id))
      .then((s) => setL(s.exists() ? { id: s.id, ...s.data() } : null))
      .catch(() => setL(null));
  }, [id]);

  useEffect(() => {
    if (l && !loading && !isAdmin) trackListingView(l);
  }, [l, loading, isAdmin]);

  // Dynamic SEO + Google JobPosting / Event JSON-LD
  useEffect(() => {
    if (!l) return;
    const url = `${window.location.origin}/listing/${l.id}`;
    const summary = [
      l.company && `${l.company} is hiring for ${l.title}`,
      l.location && `in ${l.location}`,
      l.mode && `(${l.mode})`,
      l.pay && `— ${l.pay}`,
      l.deadline && `Apply before ${formatDate(l.deadline)}.`,
    ]
      .filter(Boolean)
      .join(" ");

    setPageSEO({
      title: `${l.title} at ${l.company} — OpportunityHub`,
      description: (l.description ? `${summary} ${l.description}` : summary).slice(0, 155),
      url,
      jsonLd: buildListingSchema(l, url),
    });

    return () => clearDynamicJsonLd();
  }, [l]);

  if (l === undefined) return <div className="card skeleton tall" />;
  if (l === null)
    return (
      <div className="empty"><h2>This listing doesn't exist</h2><Link to="/">Back to all listings</Link></div>
    );

  const expired = isExpired(l);
  const tagList = l.tags?.length ? l.tags : l.skills || [];
  const facts = [
    l.pay && [payLabel(l.type), l.pay],
    ["Deadline", l.deadline ? `${formatDate(l.deadline)} (${deadlineText(l.deadline)})` : "Open until filled"],
    l.mode && ["Mode", l.mode],
    l.location && ["Location", l.location],
    ...factsFor(l),
    ["Listed on", l.source],
  ].filter(Boolean);

  return (
    <article className={`detail t-${l.type}`}>
      <Link to="/" className="back">← All listings</Link>
      <span className={`pill type-${l.type}`}>{typeLabel(l.type)}</span>
      <div className="detail-head">
        <Logo l={l} />
        <div><h1>{l.title}</h1><div className="muted">{l.company}</div></div>
      </div>
      {!!tagList.length && <div className="tags">{tagList.map((t) => <span key={t} className="tag">{t}</span>)}</div>}
      <dl className="facts">
        {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      {l.description && (<><h2>About this {typeLabel(l.type).toLowerCase()}</h2><p className="desc">{l.description}</p></>)}
      <div className="detail-actions">
        {expired ? <span className="pill">Applications closed</span> : (
          <a className="btn" href={l.applyUrl} target="_blank" rel="noopener noreferrer" onClick={() => trackClick(l)}>
            Apply on {l.source === "Company Careers Page" ? "the careers page" : l.source} ↗
          </a>
        )}
        <button className="btn ghost" onClick={() => toggleSave(l.id)}>{saved.includes(l.id) ? "Saved ✓" : "Save +"}</button>
      </div>
    </article>
  );
}