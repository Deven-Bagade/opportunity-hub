import { useEffect, useState } from "react";
import { addDoc, collection, deleteDoc, deleteField, doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { clearListingsCache, fetchListings } from "../lib/listings";
import { FIELDS, MODES, SOURCES, TYPES, isExpired, payLabel, typeLabel, typeOf } from "../lib/constants";

const EMPTY = {
  title: "", company: "", type: "job", source: "Unstop", mode: "Remote", location: "", pay: "",
  deadline: "", applyUrl: "", logoUrl: "", tags: "", description: "",
  ...Object.fromEntries(Object.entries(FIELDS).map(([k, f]) => [k, f.kind === "check" ? false : ""])),
};

function Extra({ k, form, setForm }) {
  const f = FIELDS[k];
  const val = form[k] ?? "";
  if (f.kind === "check")
    return (
      <label className="tick"><input type="checkbox" checked={!!form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.checked })} /> {f.label}</label>
    );
  const on = (e) => setForm({ ...form, [k]: e.target.value });
  return (
    <label>{f.label}
      {f.kind === "select" ? (
        <select value={val} onChange={on}><option value="">—</option>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
      ) : (
        <input type={f.kind} value={val} onChange={on} placeholder={f.ph} min={f.kind === "number" ? 0 : undefined} />
      )}
    </label>
  );
}

export default function AdminListings() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () => fetchListings(true).then(setItems).catch((e) => setMsg("Load failed: " + e.code));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const startEdit = (l) => {
    setForm({ ...EMPTY, ...l, tags: (l.tags || []).join(", ") });
    setEditId(l.id); setOpen(true); window.scrollTo(0, 0);
  };
  const reset = () => { setForm(EMPTY); setEditId(null); setOpen(false); };

  const save = async (e) => {
    e.preventDefault();
    if (!/^https?:\/\//i.test(form.applyUrl)) return setMsg("Apply link must start with http:// or https://");
    setBusy(true); setMsg("");
    const used = typeOf(form.type).fields;
    const extra = {};
    Object.keys(FIELDS).forEach((k) => {
      const v = typeof form[k] === "string" ? form[k].trim() : form[k];
      if (used.includes(k) && v) extra[k] = v;
      else if (editId) extra[k] = deleteField(); // drop fields that don't apply to this type
    });
    const data = {
      title: form.title.trim(), company: form.company.trim(), type: form.type, source: form.source.trim(),
      mode: form.mode, location: form.location.trim(), pay: form.pay.trim(), deadline: form.deadline,
      applyUrl: form.applyUrl.trim(), logoUrl: form.logoUrl.trim(), description: form.description.trim(),
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      ...extra,
    };
    try {
      if (editId) await updateDoc(doc(db, "listings", editId), { ...data, updatedAt: Date.now() });
      else await addDoc(collection(db, "listings"), { ...data, createdAt: Date.now(), clicks: 0, views: 0 });
      clearListingsCache(); await load();
      setMsg(editId ? "Listing updated" : "Listing published"); reset();
    } catch (err) { setMsg("Save failed: " + err.code); }
    setBusy(false);
  };

  const remove = async (l) => {
    if (!window.confirm(`Delete "${l.title}"? This can't be undone.`)) return;
    try { await deleteDoc(doc(db, "listings", l.id)); clearListingsCache(); await load(); setMsg("Listing deleted"); }
    catch (err) { setMsg("Delete failed: " + err.code); }
  };

  return (
    <>
      <div className="row-between">
        <h2>{items.length} listings</h2>
        {!open && <button className="btn" onClick={() => setOpen(true)}>Add listing</button>}
      </div>
      {msg && <div className="alert info">{msg}</div>}

      {open && (
        <form className="form" onSubmit={save}>
          <h3>{editId ? "Edit listing" : "New listing"}</h3>
          <div className="fgrid">
            <label>Type<select value={form.type} onChange={set("type")}>{TYPES.map((t) => <option key={t.id} value={t.id}>{typeLabel(t.id)}</option>)}</select></label>
            <label>Title<input required value={form.title} onChange={set("title")} /></label>
            <label>Company / organiser<input required value={form.company} onChange={set("company")} /></label>
            <label>Source portal
              <input list="sources" required value={form.source} onChange={set("source")} />
              <datalist id="sources">{SOURCES.map((s) => <option key={s} value={s} />)}</datalist>
            </label>
            <label>Mode<select value={form.mode} onChange={set("mode")}>{MODES.map((m) => <option key={m}>{m}</option>)}</select></label>
            <label>Location<input value={form.location} onChange={set("location")} placeholder="Mumbai, Pune, India…" /></label>
            <label>{payLabel(form.type)}<input value={form.pay} onChange={set("pay")} placeholder="₹15,000/month" /></label>
            <label>Apply by<input type="date" value={form.deadline} onChange={set("deadline")} /></label>
            <label className="span2">Apply link (original page)<input required type="url" value={form.applyUrl} onChange={set("applyUrl")} placeholder="https://…" /></label>
            <label className="span2">Logo image URL (optional)<input type="url" value={form.logoUrl} onChange={set("logoUrl")} placeholder="https://…" /></label>
          </div>

          <fieldset className="extra">
            <legend>{typeLabel(form.type)} details</legend>
            <div className="fgrid">
              {typeOf(form.type).fields.map((k) => <Extra key={k} k={k} form={form} setForm={setForm} />)}
            </div>
          </fieldset>

          <div className="fgrid">
            <label className="span2">Tags / skills (comma separated)<input value={form.tags} onChange={set("tags")} placeholder="React, Data, Fresher" /></label>
            <label className="span2">Description<textarea rows={6} value={form.description} onChange={set("description")} /></label>
          </div>
          <div className="row">
            <button className="btn" disabled={busy}>{busy ? "Saving…" : editId ? "Save changes" : "Publish listing"}</button>
            <button type="button" className="btn ghost" onClick={reset}>Cancel</button>
          </div>
        </form>
      )}

      <div className="table-wrap">
        <table>
          <thead><tr><th>Title</th><th>Type</th><th>Source</th><th>Deadline</th><th>Views</th><th>Clicks</th><th></th></tr></thead>
          <tbody>
            {items.map((l) => (
              <tr key={l.id} className={isExpired(l) ? "dim" : ""}>
                <td><strong>{l.title}</strong><div className="muted">{l.company}</div></td>
                <td>{typeLabel(l.type)}</td><td>{l.source}</td><td>{l.deadline || "—"}</td>
                <td>{l.views || 0}</td><td>{l.clicks || 0}</td>
                <td className="nowrap">
                  <button className="link" onClick={() => startEdit(l)}>Edit</button>
                  <button className="link danger" onClick={() => remove(l)}>Delete</button>
                </td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan="7" className="muted">No listings yet. Use "Add listing" to publish the first one.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}