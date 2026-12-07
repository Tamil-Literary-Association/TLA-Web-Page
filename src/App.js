
import "./App.css";

import Router from "./Router";
import Navbar from "./Components/Home/Navbar/navbar";
import Footer from "./Components/Home/Footer/footer";
import HelpBot from "./Components/HelpBot/HelpBot";
import MaintenanceGate from "./Components/maintenance/MaintenanceGate";
import ScrollToTop from "./Components/ScrollToTop";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "./providers/AuthProvider";
import { currentUser } from "./helpers/server";
import { trackPageView } from "./analytics/tracker";
import RouteSeo from "./seo/RouteSeo";
import Splash, { shouldShowSplash } from "./Components/Splash/Splash";

function App() {
  const auth = useAuth();
  const { pathname, search } = useLocation();
  // The opening scene, once per visit (Components/Splash). Decided on the
  // first render so the page never flashes before it.
  const [splash, setSplash] = useState(() => shouldShowSplash(pathname, search));
  const endSplash = useCallback(() => setSplash(false), []);
  // Standalone pages (e.g. the QR photo-frame editor) render without the
  // site nav/footer so they work as a focused, full-screen landing.
  const standalone = pathname.startsWith("/frame") || pathname.startsWith("/admin") || pathname === "/intro";
  useEffect(() => {
    currentUser().then(auth.loggedIn).catch(() => { });
  }, []);
  // Count the visit for the admin's Traffic page (src/analytics/tracker.js).
  useEffect(() => {
    trackPageView(pathname);
  }, [pathname]);
  return (
    <MaintenanceGate>
      {splash && <Splash onDone={endSplash} />}
      <ScrollToTop />
      <RouteSeo />
      {!standalone && <Navbar />}
      {/* Admin and photo-frame pages load on demand (Router.js); nothing shows for the moment it takes. */}
      <Suspense fallback={null}>
        <Router/>
      </Suspense>
      {!standalone && <Footer />}
      {!standalone && <HelpBot />}
    </MaintenanceGate>
  );
}

export default App;
