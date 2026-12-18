import { collection, getDocs, orderBy, query, limit } from "firebase/firestore";
import { db } from "../firebase";

// Session cache keeps Firestore reads low (free plan: 50k reads/day).
const KEY = "oh_listings_cache";
const TTL = 5 * 60 * 1000;

export const clearListingsCache = () => sessionStorage.removeItem(KEY);

export async function fetchListings(force = false) {
  if (!force) {
    try {
      const c = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (c && Date.now() - c.t < TTL) return c.data;
    } catch {}
  }
  const snap = await getDocs(query(collection(db, "listings"), orderBy("createdAt", "desc"), limit(300)));
  const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), data }));
  } catch {}
  return data;
}
