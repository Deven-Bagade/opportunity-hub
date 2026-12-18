import { useEffect, useMemo, useState } from "react";
import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import { db } from "../firebase";
import { fetchListings } from "../lib/listings";
import { typeLabel } from "../lib/constants";

const sumMap = (rows, key) => {
  const out = {};
  rows.forEach((r) => Object.entries(r[key] || {}).forEach(([k, v]) => (out[k] = (out[k] || 0) + v)));
  return Object.entries(out).sort((a, b) => b[1] - a[1]);
};

function Bars({ data, label = (x) => x }) {
  const max = Math.max(1, ...data.map((d) => d[1]));
  if (!data.length) return <p className="muted">No data yet.</p>;
  return (
    <div className="hbars">
      {data.map(([k, v]) => (
        <div key={k} className="hbar">
          <span>{label(k)}</span>
          <div className="track"><div style={{ width: `${(v / max) * 100}%` }} /></div>
          <b>{v}</b>
        </div>
      ))}
    </div>
  );
}

export default function AdminAnalytics() {
  const [days, setDays] = useState(14);
  const [stats, setStats] = useState([]);
  const [listings, setListings] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    getDocs(query(collection(db, "stats"), orderBy("day", "desc"), limit(60)))
      .then((s) => setStats(s.docs.map((d) => d.data())))
      .catch((e) => setErr("Could not load stats: " + e.code));
    fetchListings().then(setListings).catch(() => {});
  }, []);

  const rows = useMemo(() => stats.slice(0, days).reverse(), [stats, days]);
  const t = useMemo(() => {
    const s = (k) => rows.reduce((a, r) => a + (r[k] || 0), 0);
    const pv = s("pageViews"), cl = s("clicks");
    return { pv, vis: s("visitors"), cl, ctr: pv ? ((cl / pv) * 100).toFixed(1) : "0.0" };
  }, [rows]);
  const maxPv = Math.max(1, ...rows.map((r) => r.pageViews || 0));
  const top = [...listings].sort((a, b) => (b.clicks || 0) - (a.clicks || 0)).slice(0, 8);

  return (
    <>
      <div className="row-between">
        <h2>Traffic</h2>
        <select value={days} onChange={(e) => setDays(+e.target.value)} aria-label="Range">
          <option value={7}>Last 7 days</option><option value={14}>Last 14 days</option>
          <option value={30}>Last 30 days</option><option value={60}>Last 60 days</option>
        </select>
      </div>
      <p className="muted">Your own visits and clicks (any browser where you've signed in as admin) are not counted.</p>
      {err && <div className="alert">{err}</div>}

      <div className="kpis">
        <div><b>{t.pv}</b><span>Page views</span></div>
        <div><b>{t.vis}</b><span>Daily visitors (sum)</span></div>
        <div><b>{t.cl}</b><span>Apply clicks</span></div>
        <div><b>{t.ctr}%</b><span>Clicks per page view</span></div>
      </div>

      <div className="panel">
        <h3>Page views and apply clicks per day</h3>
        {rows.length === 0 ? <p className="muted">No visits recorded yet.</p> : (
          <div className="vbars">
            {rows.map((r) => (
              <div key={r.day} className="vcol" title={`${r.day}: ${r.pageViews || 0} views, ${r.clicks || 0} clicks, ${r.visitors || 0} visitors`}>
                <div className="vstack">
                  <div className="vb pv" style={{ height: `${((r.pageViews || 0) / maxPv) * 100}%` }} />
                  <div className="vb cl" style={{ height: `${((r.clicks || 0) / maxPv) * 100}%` }} />
                </div>
                <small>{r.day.slice(5)}</small>
              </div>
            ))}
          </div>
        )}
        <div className="legend"><span className="dot pv" /> Page views <span className="dot cl" /> Apply clicks</div>
      </div>

      <div className="two">
        <div className="panel"><h3>Clicks by source portal</h3><Bars data={sumMap(rows, "bySource")} /></div>
        <div className="panel"><h3>Clicks by type</h3><Bars data={sumMap(rows, "byType")} label={typeLabel} /></div>
      </div>

      <div className="panel">
        <h3>Top listings (all time)</h3>
        <div className="table-wrap flat">
          <table>
            <thead><tr><th>Listing</th><th>Source</th><th>Views</th><th>Clicks</th></tr></thead>
            <tbody>
              {top.map((l) => (<tr key={l.id}><td>{l.title}<div className="muted">{l.company}</div></td><td>{l.source}</td><td>{l.views || 0}</td><td>{l.clicks || 0}</td></tr>))}
              {top.length === 0 && <tr><td colSpan="4" className="muted">No listings yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
