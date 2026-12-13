import { useEffect, useState, type FormEvent } from "react";
import { UserPlus } from "lucide-react";
import { useApiRequest } from "../hooks/useApiRequest";
import { createTeacher, getTeachers, updateTeacherAssignments } from "../lib/api";
import type { SchoolUser } from "../types/api";
import PageHeader from "../components/PageHeader";

const inputClass =
  "min-h-11 w-full rounded-xl border border-line bg-main/70 px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-indigo focus:bg-white focus:ring-4 focus:ring-indigo/10";

const splitAssignments = (value: string) =>
  [...new Set(value.split(/[,\n;]/).map((part) => part.trim()).filter(Boolean))];

export default function Staff() {
  const list = useApiRequest<{ users: SchoolUser[] }>();
  const create = useApiRequest<{ user: SchoolUser }>();
  const update = useApiRequest<{ user: SchoolUser }>();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [classes, setClasses] = useState("");
  const [subjects, setSubjects] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editClasses, setEditClasses] = useState("");
  const [editSubjects, setEditSubjects] = useState("");

  const load = () => list.request(() => getTeachers());

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const result = await create.request(() => createTeacher({
      fullName,
      email,
      password,
      assignedClasses: splitAssignments(classes),
      assignedSubjects: splitAssignments(subjects),
    }));
    if (!result) return;

    setFullName("");
    setEmail("");
    setPassword("");
    setClasses("");
    setSubjects("");
    await load();
  };

  const beginEdit = (teacher: SchoolUser) => {
    setEditingId(teacher._id);
    setEditClasses(teacher.assignedClasses?.join(", ") ?? "");
    setEditSubjects(teacher.assignedSubjects?.join(", ") ?? "");
    update.reset();
  };

  const handleUpdate = async (event: FormEvent) => {
    event.preventDefault();
    if (!editingId) return;
    const result = await update.request(() => updateTeacherAssignments(editingId, {
      assignedClasses: splitAssignments(editClasses),
      assignedSubjects: splitAssignments(editSubjects),
    }));
    if (result) {
      setEditingId(null);
      await load();
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        eyebrow="School administration"
        title="Teachers"
        description="Create teacher logins and limit each account to its assigned classes and subjects."
      />

      <form onSubmit={handleSubmit} className="mt-6 grid gap-4 rounded-2xl border border-line bg-white p-6 md:grid-cols-2">
        <input className={inputClass} value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Teacher full name" required />
        <input className={inputClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Teacher email" required />
        <input className={inputClass} type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Initial password (at least 8 characters)" minLength={8} required />
        <input className={inputClass} value={classes} onChange={(event) => setClasses(event.target.value)} placeholder="Assigned classes, e.g. JHS 1, JHS 2" required />
        <textarea
          className={`${inputClass} min-h-24 md:col-span-2`}
          value={subjects}
          onChange={(event) => setSubjects(event.target.value)}
          placeholder="Assigned subjects (comma-separated); leave blank for class-only access"
          rows={3}
        />
        {create.isError && <p role="alert" className="text-sm text-clay md:col-span-2">{create.errMessage}</p>}
        {create.isSuccess && <p role="status" className="text-sm text-sage md:col-span-2">Teacher account created. Share the initial password with the teacher securely.</p>}
        <button disabled={create.loading} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-light disabled:opacity-60 md:col-span-2">
          <UserPlus size={16} /> {create.loading ? "Creating account…" : "Create teacher account"}
        </button>
      </form>

      <section className="mt-8 rounded-2xl border border-line bg-white p-6">
        <h2 className="font-display text-xl font-700 text-indigo">School staff accounts</h2>
        {list.loading && <p className="mt-4 text-sm text-ink/50">Loading staff…</p>}
        {list.isError && <p role="alert" className="mt-4 text-sm text-clay">{list.errMessage}</p>}
        {!list.loading && !list.isError && (list.data?.users.length ?? 0) === 0 && (
          <p className="mt-4 text-sm text-ink/50">No teacher accounts yet.</p>
        )}
        <div className="mt-4 divide-y divide-line">
          {list.data?.users.map((teacher) => (
            <article key={teacher._id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                <div>
                  <h3 className="text-sm font-semibold text-ink">{teacher.fullName}</h3>
                  <p className="mt-1 text-xs text-ink/55">{teacher.email}</p>
                </div>
                <span className="w-fit rounded-full bg-indigo/10 px-2.5 py-1 text-xs font-medium capitalize text-indigo">{teacher.role}</span>
              </div>
              <p className="mt-3 text-xs text-ink/65">
                Classes: {teacher.assignedClasses?.length ? teacher.assignedClasses.join(", ") : "None"}
              </p>
              <p className="mt-1 text-xs text-ink/65">
                Subjects: {teacher.assignedSubjects?.length ? teacher.assignedSubjects.join(", ") : "Class management only"}
              </p>
              <button
                type="button"
                onClick={() => editingId === teacher._id ? setEditingId(null) : beginEdit(teacher)}
                className="mt-3 text-xs font-semibold text-indigo hover:text-indigo-light"
              >
                {editingId === teacher._id ? "Cancel" : "Change assignments"}
              </button>
              {editingId === teacher._id && (
                <form onSubmit={handleUpdate} className="mt-3 grid gap-2 sm:grid-cols-2">
                  <input className={inputClass} value={editClasses} onChange={(event) => setEditClasses(event.target.value)} placeholder="Assigned classes, comma-separated" required />
                  <input className={inputClass} value={editSubjects} onChange={(event) => setEditSubjects(event.target.value)} placeholder="Assigned subjects, comma-separated" />
                  {update.isError && <p role="alert" className="text-xs text-clay sm:col-span-2">{update.errMessage}</p>}
                  <button disabled={update.loading} className="min-h-10 rounded-lg bg-indigo px-3 py-2 text-xs font-semibold text-white disabled:opacity-60 sm:col-span-2">
                    {update.loading ? "Saving…" : "Save assignments"}
                  </button>
                </form>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
