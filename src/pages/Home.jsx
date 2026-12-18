import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchListings } from "../lib/listings";
import { TYPES, SOURCES, MODES, daysLeft, isExpired } from "../lib/constants";
import ListingCard from "../components/ListingCard";
import { useAuth } from "../AuthContext";

export default function Home() {
  const { user, saved } = useAuth();
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [showTop, setShowTop] = useState(false);
  const [sp, setSp] = useSearchParams();

  // every filter lives in the URL, so searches and filters can be bookmarked and shared
  const type = sp.get("type") || "all";
  const source = sp.get("source") || "all";
  const mode = sp.get("mode") || "all";
  const sort = sp.get("sort") || "new";
  const q = sp.get("q") || "";
  const showClosed = sp.get("closed") === "1";
  const onlySaved = sp.get("saved") === "1" && !!user;
  const soon = sp.get("soon") === "1";
  const set = (k, v) => {
    const n = new URLSearchParams(sp);
    v && v !== "all" && v !== false ? n.set(k, v === true ? "1" : v) : n.delete(k);
    setSp(n, { replace: true });
  };
  const activeFilters = [...sp.keys()].length > 0;

  useEffect(() => {
    fetchListings().then(setItems)
      .catch((e) => setError("Could not load listings. Check your Firebase config and Firestore rules. (" + e.code + ")"));
    const h = () => setShowTop(window.scrollY > 600);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  const sources = useMemo(
    () => [...new Set([...SOURCES, ...(items || []).map((i) => i.source).filter(Boolean)])], [items]);

  const base = useMemo(
    () => (items || []).filter((l) =>
      (showClosed || !isExpired(l)) &&
      (!onlySaved || saved.includes(l.id)) &&
      (!soon || (daysLeft(l.deadline) !== null && daysLeft(l.deadline) >= 0 && daysLeft(l.deadline) <= 7))),
    [items, showClosed, onlySaved, saved, soon]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    const out = base.filter((l) =>
      (type === "all" || l.type === type) &&
      (source === "all" || l.source === source) &&
      (mode === "all" || l.mode === mode) &&
      (!s || [l.title, l.company, l.location, l.department, l.themes, l.level, ...(l.tags || [])].join(" ").toLowerCase().includes(s)));
    if (sort === "deadline") out.sort((a, b) => (a.deadline || "9999").localeCompare(b.deadline || "9999"));
    return out;
  }, [base, type, source, mode, q, sort]);

  const count = (t) => base.filter((l) => t === "all" || l.type === t).length;

  return (
    <>
      <section className="hero">
        <p className="kicker">Jobs · Internships · Hackathons · Scholarships & more</p>
        <h1>Stop hunting across ten tabs. <em>Apply</em> from one.</h1>
        <p className="sub">Collected from Unstop, Internshala, career pages and beyond. Press <kbd>/</kbd> to search from anywhere.</p>
      </section>

      <div className="sticky-bar">
        <div className="chips" role="tablist">
          {[{ id: "all", label: "All" }, ...TYPES].map((t) => (
            <button key={t.id} role="tab" aria-selected={type === t.id}
              className={`chip ${type === t.id ? "on" : ""}`} onClick={() => set("type", t.id)}>
              {t.label} <span className="count">{count(t.id)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="filters">
        <select value={source} onChange={(e) => set("source", e.target.value)} aria-label="Source">
          <option value="all">All sources</option>
          {sources.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={mode} onChange={(e) => set("mode", e.target.value)} aria-label="Work mode">
          <option value="all">Any mode</option>
          {MODES.map((m) => <option key={m}>{m}</option>)}
        </select>
        <select value={sort} onChange={(e) => set("sort", e.target.value === "new" ? "" : e.target.value)} aria-label="Sort">
          <option value="new">Newest first</option>
          <option value="deadline">Closing soonest</option>
        </select>
        <button className={`toggle ${soon ? "on" : ""}`} onClick={() => set("soon", !soon)}>⏱ Closing this week</button>
        {user && <button className={`toggle ${onlySaved ? "on" : ""}`} onClick={() => set("saved", !onlySaved)}>★ Saved</button>}
        <label className="check"><input type="checkbox" checked={showClosed} onChange={(e) => set("closed", e.target.checked)} /> Show closed</label>
        {activeFilters && <button className="link clear" onClick={() => setSp({}, { replace: true })}>Clear all</button>}
        <span className="results">{items ? `${filtered.length} result${filtered.length === 1 ? "" : "s"}` : ""}</span>
      </div>

      {error && <div className="alert">{error}</div>}
      {!items && !error && <div className="grid">{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="card skeleton" />)}</div>}
      {items && filtered.length === 0 && (
        <div className="empty"><h2>Nothing here yet</h2><p>Try another filter or search term.</p>
          {activeFilters && <button className="btn" onClick={() => setSp({}, { replace: true })}>Clear all filters</button>}</div>
      )}
      <div className="grid">{filtered.map((l) => <ListingCard key={l.id} l={l} />)}</div>

      {showTop && <button className="to-top" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>↑</button>}
    </>
  );
}