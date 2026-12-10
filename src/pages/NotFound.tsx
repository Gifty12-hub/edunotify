import { Link } from "react-router-dom";
import { ArrowLeft, CircleHelp } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-6xl flex-col items-center justify-center px-5 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo/10 text-indigo">
        <CircleHelp size={28} />
      </span>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-sage">Page not found</p>
      <h1 className="mt-2 font-display text-5xl font-800 text-indigo">404</h1>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink/60">This page may have moved, or the link may be incorrect.</p>
      <Link
        to="/"
        className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-light"
      >
        <ArrowLeft size={16} /> Back home
      </Link>
    </div>
  );
}