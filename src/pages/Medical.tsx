import { useEffect, useState, type FormEvent } from "react";
import { HeartPulse, Save } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../context/useAuth";
import { useApiRequest } from "../hooks/useApiRequest";
import { getMedicalRecords, getStudents, saveMedicalRecord } from "../lib/api";
import type { MedicalStudent, StudentMedicalRecord, StudentRecord } from "../types/api";

const inputClass =
  "min-h-11 w-full rounded-xl border border-line bg-main/70 px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-indigo focus:bg-white focus:ring-4 focus:ring-indigo/10";

const blankRecord: StudentMedicalRecord = {
  allergies: "",
  conditions: "",
  medications: "",
  bloodGroup: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
  notes: "",
};

export default function Medical() {
  const { user } = useAuth();
  const roster = useApiRequest<{ students: StudentRecord[] }>();
  const records = useApiRequest<{ records: MedicalStudent[] }>();
  const save = useApiRequest<{ record: StudentMedicalRecord }>();
  const [className, setClassName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<StudentMedicalRecord>(blankRecord);

  const load = () => records.request(() => getMedicalRecords(className || undefined));

  useEffect(() => {
    roster.request(() => getStudents());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [className]);

  const classes = [...new Set((roster.data?.students ?? []).map((student) => student.className))].sort();
  const beginEdit = (record: MedicalStudent) => {
    setEditingId(record.student._id);
    setForm({ ...blankRecord, ...(record.record ?? {}) });
    save.reset();
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!editingId) return;
    const result = await save.request(() => saveMedicalRecord(editingId, form));
    if (result) {
      setEditingId(null);
      await load();
    }
  };

  const fields: { key: keyof StudentMedicalRecord; label: string; multiline?: boolean }[] = [
    { key: "allergies", label: "Allergies" },
    { key: "conditions", label: "Medical conditions" },
    { key: "medications", label: "Medications" },
    { key: "bloodGroup", label: "Blood group" },
    { key: "emergencyContactName", label: "Emergency contact name" },
    { key: "emergencyContactPhone", label: "Emergency contact phone" },
    { key: "notes", label: "Care notes", multiline: true },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        eyebrow="Private student information"
        title="Medical records"
        description="Administrators maintain student health and emergency details. Teachers see records only for their assigned classes; parents see their own child's record."
      />
      <div className="mt-5 flex items-center gap-2 rounded-xl border border-gold/30 bg-gold/10 p-4 text-sm text-ink/70">
        <HeartPulse size={18} className="shrink-0 text-[#b85f12]" />
        <p>Only enter information needed for student safety and care. Keep access within the school and the child's linked family.</p>
      </div>

      {user?.role === "admin" && (
        <select className={`${inputClass} mt-5 max-w-sm`} value={className} onChange={(event) => setClassName(event.target.value)} aria-label="Filter medical records by class">
          <option value="">All classes</option>
          {classes.map((name) => <option key={name}>{name}</option>)}
        </select>
      )}

      {roster.isError && <p role="alert" className="mt-4 text-sm text-clay">{roster.errMessage}</p>}
      {records.loading && <p className="mt-5 text-sm text-ink/50">Loading medical records…</p>}
      {records.isError && <p role="alert" className="mt-5 text-sm text-clay">{records.errMessage}</p>}
      {!records.loading && !records.isError && !(records.data?.records.length ?? 0) && (
        <p className="mt-5 text-sm text-ink/50">No students are assigned to this view.</p>
      )}

      <div className="mt-5 space-y-4">
        {(records.data?.records ?? []).map(({ student, record }) => (
          <article key={student._id} className="rounded-2xl border border-line bg-white p-5">
            <div className="flex flex-col justify-between gap-2 sm:flex-row">
              <div>
                <h2 className="font-display text-lg font-700 text-indigo">{student.fullName}</h2>
                <p className="mt-1 text-xs text-ink/55">{student.className} · {student.schoolLevel ?? "Level not set"} · ID {student.studentId ?? "—"}</p>
              </div>
              {user?.role === "admin" && (
                <button type="button" onClick={() => editingId === student._id ? setEditingId(null) : beginEdit({ student, record })} className="text-sm font-semibold text-indigo hover:text-indigo-light">
                  {editingId === student._id ? "Cancel" : record ? "Edit medical details" : "Add medical details"}
                </button>
              )}
            </div>

            {editingId === student._id ? (
              <form onSubmit={handleSave} className="mt-4 grid gap-3 md:grid-cols-2">
                {fields.map(({ key, label, multiline }) => multiline ? (
                  <textarea
                    key={key}
                    className={`${inputClass} min-h-20 ${key === "notes" ? "md:col-span-2" : ""}`}
                    value={String(form[key] ?? "")}
                    onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}
                    placeholder={label}
                    rows={3}
                  />
                ) : (
                  <input
                    key={key}
                    className={inputClass}
                    value={String(form[key] ?? "")}
                    onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.value }))}
                    placeholder={label}
                  />
                ))}
                {save.isError && <p role="alert" className="text-sm text-clay md:col-span-2">{save.errMessage}</p>}
                <button disabled={save.loading} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60 md:col-span-2">
                  <Save size={16} /> {save.loading ? "Saving…" : "Save medical record"}
                </button>
              </form>
            ) : record ? (
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                {fields.map(({ key, label }) => {
                  const value = record[key];
                  if (typeof value !== "string" || !value.trim()) return null;
                  return (
                    <div key={key} className="rounded-lg bg-ivory/70 p-3">
                      <dt className="text-xs font-semibold text-ink/50">{label}</dt>
                      <dd className="mt-1 whitespace-pre-wrap text-sm text-ink">{value}</dd>
                    </div>
                  );
                })}
              </dl>
            ) : <p className="mt-4 text-sm text-ink/50">No medical information recorded.</p>}
          </article>
        ))}
      </div>
    </div>
  );
}
