import { useState } from "react";
import { useAuth } from "../AuthContext";
import AdminListings from "./AdminListings";
import AdminAnalytics from "./AdminAnalytics";

export default function Admin() {
  const { user, isAdmin, loading, login } = useAuth();
  const [tab, setTab] = useState("listings");

  if (loading) return <div className="card skeleton tall" />;
  if (!user)
    return (
      <div className="empty">
        <h2>Admin sign-in</h2>
        <p>Sign in with the Google account that has admin access.</p>
        <button className="btn" onClick={login}>Sign in with Google</button>
      </div>
    );
  if (!isAdmin)
    return (
      <div className="empty">
        <h2>No admin access</h2>
        <p>This account isn't an admin. To grant access, add a document in the Firestore collection <code>admins</code> with this ID:</p>
        <code className="uid">{user.uid}</code>
      </div>
    );

  return (
    <>
      <div className="chips">
        <button className={`chip ${tab === "listings" ? "on" : ""}`} onClick={() => setTab("listings")}>Listings</button>
        <button className={`chip ${tab === "analytics" ? "on" : ""}`} onClick={() => setTab("analytics")}>Traffic</button>
      </div>
      {tab === "listings" ? <AdminListings /> : <AdminAnalytics />}
    </>
  );
}
