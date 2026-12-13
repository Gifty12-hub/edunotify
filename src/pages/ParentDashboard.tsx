import { useEffect, useState, type FormEvent } from "react";
import { BellRing, GraduationCap, KeyRound } from "lucide-react";
import { useApiRequest } from "../hooks/useApiRequest";
import { changePassword, getNotificationAudio, getPortalChildren, getPortalMessages } from "../lib/api";
import ListenButton from "../components/ListenButton";
import { useAuth } from "../context/useAuth";
import type { PortalChild, PortalMessage } from "../types/api";
import PageHeader from "../components/PageHeader";

const inputClass =
  "min-h-11 w-full rounded-xl border border-line bg-main/70 px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-indigo focus:bg-white focus:ring-4 focus:ring-indigo/10";

/** What a parent sees. Every number comes from the school's saved results. */
export default function ParentDashboard() {
  const { user } = useAuth();
  const kids = useApiRequest<{ children: PortalChild[] }>();
  const msgs = useApiRequest<{ messages: PortalMessage[] }>();
  const pw = useApiRequest<{ ok: boolean }>();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");

  useEffect(() => {
    kids.request(() => getPortalChildren());
    msgs.request(() => getPortalMessages());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePassword = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await pw.request(() => changePassword(current, next), "Password changed.");
    if (ok) {
      setCurrent("");
      setNext("");
    }
  };

  const children = kids.data?.children ?? [];
  const messages = msgs.data?.messages ?? [];

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="Parent portal"
        title={`Hello, ${user?.fullName ?? "parent"}.`}
        description="See your child's results and the messages your school sent you."
      />

      {kids.isError && <p className="mt-6 text-sm text-clay">{kids.errMessage}</p>}
      {!kids.loading && children.length === 0 && !kids.isError && (
        <p className="mt-6 text-sm text-ink/50">No children are linked to your account yet.</p>
      )}

      {children.map((child) => (
        <section key={child.id} className="mt-8 rounded-xl border border-line bg-white p-6 shadow-[0_8px_24px_rgba(38,50,56,0.04)]">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo/10 text-indigo">
              <GraduationCap size={20} />
            </span>
            <div>
              <h2 className="font-display text-xl font-700 text-indigo">{child.fullName}</h2>
              <p className="text-xs text-ink/50">{child.className}{child.school ? ` · ${child.school}` : ""}</p>
            </div>
          </div>

          {child.terms.length === 0 && <p className="mt-5 text-sm text-ink/50">No results have been shared yet.</p>}

          {child.terms.map((t) => (
            <div key={`${t.academicYear}${t.term}`} className="mt-6">
              <div className="flex items-center justify-between text-sm font-semibold text-indigo">
                <span>{t.term}, {t.academicYear}</span>
                <span>Average {t.average}%</span>
              </div>
              <div className="mt-3 space-y-4">
                {t.results.map((r) => (
                  <div key={r.subject}>
                    <div className="flex items-center justify-between text-sm text-ink">
                      <span>{r.subject}</span>
                      <span className="font-semibold">{r.score}%</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ivory-deep">
                      <div className="h-full rounded-full bg-gold" style={{ width: `${Math.min(100, r.score)}%` }} />
                    </div>
                    {r.remarks && <p className="mt-1 text-xs text-ink/50">{r.remarks}</p>}
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="mt-6 border-t border-line pt-5">
            <h3 className="text-sm font-semibold text-indigo">Assessments & assignments</h3>
            {(child.assessments ?? []).length === 0 && (
              <p className="mt-3 text-sm text-ink/50">No assessment or assignment records have been shared yet.</p>
            )}
            <div className="mt-3 divide-y divide-line">
              {(child.assessments ?? []).map((assessment) => (
                <article key={assessment._id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium text-ink">{assessment.title} · {assessment.subject}</p>
                    <p className="mt-1 text-xs capitalize text-ink/50">
                      {assessment.category} · {assessment.term} {assessment.academicYear} · {new Date(assessment.date).toLocaleDateString()}
                    </p>
                    {assessment.remarks && <p className="mt-1 text-xs text-ink/60">{assessment.remarks}</p>}
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-indigo">{assessment.score} / {assessment.maxScore}</span>
                </article>
              ))}
            </div>
          </div>
        </section>
      ))}

      <section className="mt-8 rounded-xl border border-line bg-white p-6 shadow-[0_8px_24px_rgba(38,50,56,0.04)]">
        <div className="flex items-center gap-2">
          <BellRing size={18} className="text-gold" />
          <h2 className="font-display text-xl font-700 text-indigo">Messages from school</h2>
        </div>
        <div className="mt-4 divide-y divide-line">
          {messages.length === 0 && <p className="text-sm text-ink/50">No messages yet.</p>}
          {messages.map((m) => (
            <div key={m._id} className="py-3 first:pt-0 last:pb-0">
              <p className="text-sm text-ink">{m.message}</p>
              <div className="mt-2">
                <ListenButton load={() => getNotificationAudio(m._id)} label="Listen to this message" />
              </div>
              <p className="mt-1 text-xs text-ink/40">
                {m.student?.fullName ? `${m.student.fullName} · ` : ""}{new Date(m.createdAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </section>

      <form onSubmit={handlePassword} className="mt-8 grid max-w-md gap-3 rounded-xl border border-line bg-white p-6">
        <div className="flex items-center gap-2">
          <KeyRound size={18} className="text-gold" />
          <h2 className="font-display text-lg font-700 text-indigo">Change your password</h2>
        </div>
        <input className={inputClass} type="password" value={current} onChange={(e) => setCurrent(e.target.value)} placeholder="Current password" required />
        <input className={inputClass} type="password" value={next} onChange={(e) => setNext(e.target.value)} placeholder="New password, at least 8 characters" minLength={8} required />
        {pw.isError && <p className="text-sm text-clay">{pw.errMessage}</p>}
        {pw.isSuccess && <p className="text-sm text-sage">{pw.successMessage}</p>}
        <button disabled={pw.loading} className="rounded-md bg-indigo px-4 py-2.5 text-sm font-semibold text-ivory disabled:opacity-60">
          {pw.loading ? "Saving…" : "Save new password"}
        </button>
      </form>
    </div>
  );
}
