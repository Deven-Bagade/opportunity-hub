import { useEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import ListingDetail from "./pages/ListingDetail";
import Admin from "./pages/Admin";
import { useAuth } from "./AuthContext";
import { trackPageView } from "./lib/analytics";

export default function App() {
  const { loading, isAdmin } = useAuth();
  const { pathname } = useLocation();

  // Count page views once auth is resolved, and never for admins.
  useEffect(() => {
    window.scrollTo(0, 0);
    if (!loading && !isAdmin) trackPageView();
  }, [pathname, loading, isAdmin]);

  return (
    <>
      <Navbar />
      <main className="wrap">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/listing/:id" element={<ListingDetail />} />
          <Route path="/admin" element={<Admin />} />
          <Route
            path="*"
            element={
              <div className="empty">
                <h2>Page not found</h2>
                <Link to="/">Back to all listings</Link>
              </div>
            }
          />
        </Routes>
      </main>
      <footer className="foot">
        <div className="wrap">OpportunityHub collects listings from other portals. Always confirm details on the original page before applying.</div>
      </footer>
    </>
  );
}
