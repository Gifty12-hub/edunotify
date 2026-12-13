import type { ReactNode } from "react";
import Home from "../pages/Home";
import About from "../pages/About";
import Contact from "../pages/Contact";
import Login from "../pages/Login";
import Signup from "../pages/Signup";
import ForgotPassword from "../pages/ForgotPassword";
import ResetPassword from "../pages/ResetPassword";
import Dashboard from "../pages/Dashboard";
import Students from "../pages/Students";
import Results from "../pages/Results";
import Notifications from "../pages/Notifications";
import Staff from "../pages/Staff";
import Assessments from "../pages/Assessments";
import Medical from "../pages/Medical";
import Fees from "../pages/Fees";
import Announcements from "../pages/Announcements";

export interface AppRoute {
  path: string;
  element: ReactNode;
}

/**
 * Public pages. Anyone can view these, logged in or not. Rendered inside
 * UnauthLayout (Navbar + Footer). Add a new public page by adding one line
 * here; AppRoutes.tsx maps over this array so nothing else needs to change.
 */
export const publicRoutes: AppRoute[] = [
  { path: "/", element: <Home /> },
  { path: "/about", element: <About /> },
  { path: "/contact", element: <Contact /> },
  { path: "/login", element: <Login /> },
  { path: "/signup", element: <Signup /> },
  { path: "/forgot-password", element: <ForgotPassword /> },
  { path: "/reset-password", element: <ResetPassword /> },
];

/** Pages every logged in user can open. The dashboard shows the staff or parent view by role. */
export const sharedRoutes: AppRoute[] = [
  { path: "/dashboard", element: <Dashboard /> },
];

/** Pages for school staff only (admin and teacher). */
export const staffRoutes: AppRoute[] = [
  { path: "/dashboard/students", element: <Students /> },
  { path: "/dashboard/results", element: <Results /> },
  { path: "/dashboard/assessments", element: <Assessments /> },
  { path: "/dashboard/medical", element: <Medical /> },
];

/** School-wide account management is restricted to administrators. */
export const adminRoutes: AppRoute[] = [
  { path: "/dashboard/staff", element: <Staff /> },
  { path: "/dashboard/fees", element: <Fees /> },
  { path: "/dashboard/announcements", element: <Announcements /> },
  { path: "/dashboard/notifications", element: <Notifications /> },
];
