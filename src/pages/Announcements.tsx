import { useEffect, useState, type FormEvent } from "react";
import { Megaphone } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { useApiRequest } from "../hooks/useApiRequest";
import { createAnnouncement, getAnnouncements, getStudents } from "../lib/api";
import type { AnnouncementRecord, StudentRecord } from "../types/api";

const inputClass =
  "min-h-11 w-full rounded-xl border border-line bg-main/70 px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-indigo focus:bg-white focus:ring-4 focus:ring-indigo/10";

export default function Announcements() {
  const roster = useApiRequest<{ students: StudentRecord[] }>();
  const history = useApiRequest<{ announcements: AnnouncementRecord[] }>();
  const publish = useApiRequest<{ announcement: AnnouncementRecord }>();
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [className, setClassName] = useState("");
  const [translate, setTranslate] = useState(false);

  const load = () => history.request(() => getAnnouncements());

  useEffect(() => {
    roster.request(() => getStudents());
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const classes = [...new Set((roster.data?.students ?? []).map((student) => student.className))].sort();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const result = await publish.request(() => createAnnouncement({
      title: title.trim(),
      message: message.trim(),
      className: className || undefined,
      translate,
    }));
    if (!result) return;
    setTitle("");
    setMessage("");
    await load();
  };

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="School-wide communication"
        title="Announcements"
        description="Publish a notice to all families or a class. Delivery uses each guardian's saved channel, including WhatsApp."
      />

      <form onSubmit={handleSubmit} className="mt-6 grid gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
        <input className={inputClass} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Announcement title" maxLength={160} required />
        <select className={inputClass} value={className} onChange={(event) => setClassName(event.target.value)}>
          <option value="">All classes</option>
          {classes.map((name) => <option key={name}>{name}</option>)}
        </select>
        <textarea className={`${inputClass} min-h-32`} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Write the announcement for parents" maxLength={3000} rows={5} required />
        <label className="flex items-start gap-3 text-sm text-ink/70">
          <input type="checkbox" checked={translate} onChange={(event) => setTranslate(event.target.checked)} />
          Translate for each parent's preferred language where translation is configured.
        </label>
        {publish.isError && <p role="alert" className="text-sm text-clay">{publish.errMessage}</p>}
        {publish.data && <p role="status" className="text-sm text-sage">{publish.data.announcement.delivery.sent} delivered; {publish.data.announcement.delivery.failed} failed.</p>}
        <button disabled={publish.loading} className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-indigo px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-light disabled:opacity-60">
          <Megaphone size={16} /> {publish.loading ? "Publishing…" : "Publish and notify parents"}
        </button>
      </form>

      <section className="mt-8 rounded-2xl border border-line bg-white p-5">
        <h2 className="font-display text-xl font-700 text-indigo">Published announcements</h2>
        {history.loading && <p className="mt-4 text-sm text-ink/50">Loading announcements…</p>}
        {history.isError && <p role="alert" className="mt-4 text-sm text-clay">{history.errMessage}</p>}
        <div className="mt-4 divide-y divide-line">
          {(history.data?.announcements ?? []).map((item) => (
            <article key={item._id} className="py-4 first:pt-0">
              <div className="flex flex-col justify-between gap-2 sm:flex-row">
                <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                <span className="text-xs text-ink/50">{new Date(item.createdAt).toLocaleString()}</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm text-ink/70">{item.message}</p>
              <p className="mt-2 text-xs text-ink/50">{item.className ? `Class: ${item.className}` : "All classes"} · {item.delivery.sent} sent · {item.delivery.failed} failed</p>
            </article>
          ))}
          {!history.loading && !history.isError && !(history.data?.announcements.length ?? 0) && <p className="py-3 text-sm text-ink/50">No announcements yet.</p>}
        </div>
      </section>
    </div>
  );
}
