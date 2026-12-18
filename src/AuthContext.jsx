import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { doc, getDoc, setDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { auth, db, googleProvider } from "./firebase";
import { ADMIN_FLAG } from "./lib/analytics";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(
    () =>
      onAuthStateChanged(auth, async (u) => {
        setUser(u);
        if (u) {
          try {
            const [a, s] = await Promise.all([
              getDoc(doc(db, "admins", u.uid)),
              getDoc(doc(db, "users", u.uid)),
            ]);
            const admin = a.exists();
            setIsAdmin(admin);
            if (admin) localStorage.setItem(ADMIN_FLAG, "1");
            else localStorage.removeItem(ADMIN_FLAG);
            setSaved(s.exists() ? s.data().saved || [] : []);
          } catch (e) {
            console.error(e);
          }
        } else {
          setIsAdmin(false);
          setSaved([]);
        }
        setLoading(false);
      }),
    []
  );

  const login = () => signInWithPopup(auth, googleProvider).catch((e) => console.error(e));
  const logout = () => signOut(auth);

  const toggleSave = async (id) => {
    if (!user) return login();
    const has = saved.includes(id);
    setSaved(has ? saved.filter((x) => x !== id) : [...saved, id]);
    try {
      await setDoc(
        doc(db, "users", user.uid),
        { saved: has ? arrayRemove(id) : arrayUnion(id) },
        { merge: true }
      );
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <Ctx.Provider value={{ user, isAdmin, saved, loading, login, logout, toggleSave }}>
      {children}
    </Ctx.Provider>
  );
}
