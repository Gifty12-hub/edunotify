import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Building2, CheckCircle2, ClipboardList, FileUp, MapPin, MessageCircle, Users, BookOpenCheck, AlertTriangle } from "lucide-react";
import { useApiRequest } from "../hooks/useApiRequest";
import { getOrganizationStats, getStats } from "../lib/api";
import type { OrganizationStatsResponse, StatsResponse } from "../types/api";
import { useAuth } from "../context/useAuth";
import PageHeader from "../components/PageHeader";
import ParentDashboard from "./ParentDashboard";

interface LoginNavState {
  justLoggedIn?: boolean;
  schoolName?: string | null;
  schoolEmail?: string;
}

const statusDot = { sent: "bg-sage", failed: "bg-clay", pending: "bg-gold" };

/** Staff see the school overview. Parents see their own children. */
export default function Dashboard() {
  const { user } = useAuth();
  if (user?.role === "parent") return <ParentDashboard />;
  if (user?.role === "platform-admin") return <OrganizationDashboard />;
  if (user?.role === "teacher") return <TeacherDashboard />;
  return <SchoolDashboard />;
}

function TeacherDashboard() {
  const { user } = useAuth();
  const assignedClasses = Array.isArray(user?.assignedClasses) ? user.assignedClasses : [];
  const assignedSubjects = Array.isArray(user?.assignedSubjects) ? user.assignedSubjects : [];

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        eyebrow="Teacher portal"
        title={`Welcome, ${user?.fullName ?? "teacher"}.`}
        description="Manage students and enter academic records only for the classes and subjects assigned to you."
      />
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <section className="rounded-xl border border-line bg-white p-6 shadow-[0_8px_24px_rgba(38,50,56,0.04)]">
          <div className="flex items-center gap-2 text-indigo">
            <Users size={18} />
            <h2 className="font-display text-lg font-700">Your classes</h2>
          </div>
          <p className="mt-3 text-sm text-ink/65">
            {assignedClasses.length ? assignedClasses.join(", ") : "No class assignments yet. Contact your school admin."}
          </p>
        </section>
        <section className="rounded-xl border border-line bg-white p-6 shadow-[0_8px_24px_rgba(38,50,56,0.04)]">
          <div className="flex items-center gap-2 text-indigo">
            <BookOpenCheck size={18} />
            <h2 className="font-display text-lg font-700">Your subjects</h2>
          </div>
          <p className="mt-3 text-sm text-ink/65">
            {assignedSubjects.length ? assignedSubjects.join(", ") : "Class management only; no subject records assigned."}
          </p>
        </section>
      </div>
      <Link to="/dashboard/assessments" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-light">
        <ClipboardList size={17} /> Record an assessment
      </Link>
    </div>
  );
}

function OrganizationDashboard() {
  const { data, loading, isError, errMessage, request } = useApiRequest<OrganizationStatsResponse>();

  useEffect(() => {
    request(() => getOrganizationStats());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const metrics = [
    { label: "Schools on EduNotify", value: data?.schools.total, detail: "All registered schools", tone: "bg-indigo/10 text-indigo", icon: Building2 },
    { label: "Active schools", value: data?.schools.active, detail: "Currently using the platform", tone: "bg-sage/15 text-sage", icon: CheckCircle2 },
    { label: "Inactive schools", value: data?.schools.inactive, detail: "Not currently active", tone: "bg-gold/20 text-[#b85f12]", icon: Users },
  ];
  const plans = [
    { label: "Free", value: data?.byPlan.free ?? 0, tone: "bg-sage" },
    { label: "Basic", value: data?.byPlan.basic ?? 0, tone: "bg-gold" },
    { label: "Premium", value: data?.byPlan.premium ?? 0, tone: "bg-indigo-light" },
  ];
  const planTotal = Math.max(data?.schools.total ?? 0, 1);

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Organisation dashboard"
        description="Track school adoption and account activity across EduNotify."
      />

      {loading && <p role="status" className="mt-6 text-sm text-ink/50">Loading school data…</p>}
      {isError && <p role="alert" className="mt-6 text-sm text-clay">Couldn&apos;t load school data: {errMessage}</p>}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map(({ label, value, detail, tone, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-line bg-white p-5 shadow-[0_8px_24px_rgba(38,50,56,0.04)]">
            <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${tone}`}><Icon size={18} /></span>
            <p className="mt-5 text-2xl font-800 text-indigo">{value ?? "—"}</p>
            <p className="mt-1 text-sm font-semibold text-ink">{label}</p>
            <p className="mt-1 text-xs text-ink/50">{detail}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <section className="rounded-xl border border-line bg-white p-6 shadow-[0_8px_24px_rgba(38,50,56,0.04)]">
          <h2 className="font-display text-xl font-700 text-indigo">Schools by plan</h2>
          <div className="mt-5 space-y-5">
            {plans.map(({ label, value, tone }) => (
              <div key={label}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-ink">{label}</span>
                  <span className="font-semibold text-indigo">{data ? value : "—"}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-ivory-deep">
                  <div className={`h-full rounded-full ${tone}`} style={{ width: `${data ? (value / planTotal) * 100 : 0}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="min-w-0 rounded-xl border border-line bg-white p-6 shadow-[0_8px_24px_rgba(38,50,56,0.04)]">
          <h2 className="font-display text-xl font-700 text-indigo">Recently registered schools</h2>
          <div className="mt-5 divide-y divide-line">
            {data?.recent.length === 0 && <p className="text-sm text-ink/50">No schools have registered yet.</p>}
            {data?.recent.map((school) => (
              <div key={school.id} className="flex flex-col gap-2 py-4 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{school.name}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-ink/55">
                    <MapPin size={13} /> {school.town}, {school.region}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded-full bg-ivory-deep px-2.5 py-1 text-xs font-medium capitalize text-ink">{school.plan}</span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${school.isActive ? "bg-sage/10 text-sage" : "bg-clay/10 text-clay"}`}>
                    {school.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

/** School dashboard. Every number comes from GET /api/stats. */
function SchoolDashboard() {
  const location = useLocation();
  const state = location.state as LoginNavState | null;
  const { data, loading, isError, errMessage, request } = useApiRequest<StatsResponse>();

  useEffect(() => {
    request(() => getStats());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cards = [
    { label: "Students", value: data?.students, detail: `${data?.parents ?? 0} parents on file`, icon: Users, tone: "bg-indigo/10 text-indigo" },
    { label: "Scores recorded", value: data?.resultsRecorded, detail: "Across all classes", icon: BookOpenCheck, tone: "bg-gold/20 text-[#b85f12]" },
    { label: "Messages delivered", value: data?.notifications.sent, detail: data ? `WhatsApp ${data.sentByChannel.whatsapp} · Email ${data.sentByChannel.email}` : "", icon: MessageCircle, tone: "bg-sage/15 text-sage" },
    { label: "Failed messages", value: data?.notifications.failed, detail: "Check the Notifications page", icon: AlertTriangle, tone: "bg-clay/10 text-clay" },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      {state?.justLoggedIn && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-sage/30 bg-sage/10 px-4 py-3 text-sm text-sage">
          <CheckCircle2 size={17} />
          <div>
            <p className="font-semibold">
              {state.schoolName ? `Welcome to ${state.schoolName}` : "Welcome back"}
            </p>
            {state.schoolEmail && <p className="mt-1">School email: {state.schoolEmail}</p>}
          </div>
        </div>
      )}

      <PageHeader
        title="Overview"
        description="Keep families close to the learning happening in your classrooms."
        action={
          <Link to="/dashboard/results" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-light">
            <FileUp size={17} /> Upload results
          </Link>
        }
      />

      {loading && <p className="mt-6 text-sm text-ink/50">Loading…</p>}
      {isError && <p className="mt-6 text-sm text-clay">Couldn't load your numbers: {errMessage}</p>}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, detail, icon: Icon, tone }) => (
          <div key={label} className="rounded-xl border border-line bg-white p-5 shadow-[0_8px_24px_rgba(38,50,56,0.04)]">
            <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${tone}`}><Icon size={18} /></span>
            <p className="mt-5 text-2xl font-800 text-indigo">{value ?? 0}</p>
            <p className="mt-1 text-sm font-semibold text-ink">{label}</p>
            <p className="mt-1 text-xs text-ink/50">{detail}</p>
          </div>
        ))}
      </div>

      <section className="mt-8 rounded-xl border border-line bg-white p-6 shadow-[0_8px_24px_rgba(38,50,56,0.04)]">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-700 text-indigo">Recent activity</h2>
          <Link to="/dashboard/notifications" className="text-sm font-semibold text-indigo hover:text-indigo-light">See all</Link>
        </div>
        <div className="mt-5 divide-y divide-line">
          {(data?.recent ?? []).length === 0 && <p className="text-sm text-ink/50">No messages sent yet.</p>}
          {(data?.recent ?? []).map((n) => (
            <div key={n._id} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
              <span className={`mt-1 h-2.5 w-2.5 rounded-full ${statusDot[n.status]}`} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink">{n.student?.fullName ?? "Student"} · {n.channel}</p>
                <p className="mt-1 line-clamp-1 text-xs text-ink/55">{n.message}</p>
              </div>
              <span className="shrink-0 text-xs text-ink/40">{new Date(n.createdAt).toLocaleDateString()}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
