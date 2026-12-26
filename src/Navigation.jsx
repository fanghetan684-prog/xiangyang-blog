import React, { useEffect } from "react";
import { HashRouter, Routes, Route, useLocation } from "react-router-dom";
export function Router({ children }) {
  return (
    <HashRouter>
      <Routes>
        {[
          "/",
          "/home",
          "/me",
          "/auth",
          "/post/:id",
          "/write",
          "/edit/:id",
          "/archive",
          "*",
        ].map((path) => (
          <Route key={path} path={path} element={children} />
        ))}
      </Routes>
    </HashRouter>
  );
}
export function usePath() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return pathname.replace(/^\//, "") || "home";
}
