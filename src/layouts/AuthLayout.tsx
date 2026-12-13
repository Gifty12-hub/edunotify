import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Outlet, useLocation } from "react-router-dom";
import Wrapper from "./Wrapper";
import Sidebar from "../components/Sidebar";
import PortalErrorBoundary from "../components/PortalErrorBoundary";

/**
 * Layout for every authenticated page (the school dashboard area).
 * Renders a persistent Sidebar and hands the routed page to <Outlet />.
 * Only reachable once ProtectedRoute (see src/routes) confirms the user
 * is logged in.
 */
export default function AuthLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <Wrapper>
      <div className="flex min-w-0 flex-1">
        <Sidebar />
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-[70] lg:hidden">
            <button
              type="button"
              className="absolute inset-0 h-full w-full bg-indigo/45 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
            />
            <Sidebar mobile onNavigate={() => setMobileMenuOpen(false)} />
          </div>
        )}
        <main className="min-w-0 flex-1 bg-main px-4 py-5 sm:px-6 sm:py-7 lg:p-10">
          <div className="mb-5 flex items-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-white text-indigo shadow-sm transition-colors hover:bg-ivory-deep"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <span className="font-display text-lg font-700 text-indigo">EduNotify</span>
          </div>
          <PortalErrorBoundary key={pathname}>
            <Outlet />
          </PortalErrorBoundary>
        </main>
      </div>
    </Wrapper>
  );
}