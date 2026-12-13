import { Component, type ErrorInfo, type ReactNode } from "react";
import { Link } from "react-router-dom";

interface PortalErrorBoundaryProps {
  children: ReactNode;
}

interface PortalErrorBoundaryState {
  hasError: boolean;
}

export default class PortalErrorBoundary extends Component<PortalErrorBoundaryProps, PortalErrorBoundaryState> {
  state: PortalErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): PortalErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Portal page failed to render:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <section role="alert" className="mx-auto mt-10 max-w-xl rounded-2xl border border-clay/20 bg-white p-6 shadow-sm">
          <h1 className="font-display text-xl font-700 text-indigo">This portal page couldn&apos;t load</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink/65">
            Your session is still active. Return to your dashboard and try again. If the problem continues, contact your school administrator.
          </p>
          <Link to="/dashboard" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-indigo px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-light">
            Return to dashboard
          </Link>
        </section>
      );
    }

    return this.props.children;
  }
}
