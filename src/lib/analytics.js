import { doc, setDoc, updateDoc, increment } from "firebase/firestore";
import { db } from "../firebase";

/*
  Free-plan friendly analytics: instead of one document per event, we keep ONE
  counter document per day (stats/YYYY-MM-DD) and increment it. Admin traffic is
  never counted (flag is set on any device where an admin has signed in, and the
  /admin routes are always excluded).
*/
export const ADMIN_FLAG = "oh_admin";

const day = () => new Date().toISOString().slice(0, 10);
const excluded = () =>
  localStorage.getItem(ADMIN_FLAG) === "1" || window.location.pathname.startsWith("/admin");

async function bump(extra) {
  const d = day();
  try {
    await setDoc(doc(db, "stats", d), { day: d, ...extra }, { merge: true });
  } catch (e) {
    /* analytics must never break the site */
  }
}

export function trackPageView() {
  if (excluded()) return;
  const d = day();
  const fields = { pageViews: increment(1) };
  if (localStorage.getItem("oh_last_visit") !== d) {
    fields.visitors = increment(1); // one per browser per day
    localStorage.setItem("oh_last_visit", d);
  }
  bump(fields);
}

export function trackClick(listing) {
  if (excluded()) return;
  bump({
    clicks: increment(1),
    bySource: { [listing.source || "Other"]: increment(1) },
    byType: { [listing.type || "job"]: increment(1) },
  });
  updateDoc(doc(db, "listings", listing.id), { clicks: increment(1) }).catch(() => {});
}

export function trackListingView(listing) {
  if (excluded()) return;
  const k = "oh_viewed_" + listing.id;
  if (sessionStorage.getItem(k)) return;
  sessionStorage.setItem(k, "1");
  updateDoc(doc(db, "listings", listing.id), { views: increment(1) }).catch(() => {});
}
