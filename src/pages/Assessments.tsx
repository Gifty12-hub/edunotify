import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ClipboardPlus } from "lucide-react";
import { useAuth } from "../context/useAuth";
import PageHeader from "../components/PageHeader";
import { useApiRequest } from "../hooks/useApiRequest";
import { createAssessment, getAssessments, getStudents } from "../lib/api";
import type { AssessmentNotification, AssessmentRecord, StudentRecord } from "../types/api";

const inputClass =
  "min-h-11 w-full rounded-xl border border-line bg-main/70 px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-indigo focus:bg-white focus:ring-4 focus:ring-indigo/10";
const thisYear = new Date().getFullYear();

export default function Assessments() {
  const { user } = useAuth();
  const roster = useApiRequest<{ students: StudentRecord[] }>();
  const records = useApiRequest<{ assessments: AssessmentRecord[] }>();
  const save = useApiRequest<{ assessment: AssessmentRecord; notification?: AssessmentNotification }>();
  const [className, setClassName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [subject, setSubject] = useState(() =>
    user?.role === "teacher" ? user.assignedSubjects?.[0] ?? "" : ""
  );
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<"assessment" | "assignment" | "quiz" | "classwork" | "homework">("assessment");
  const [score, setScore] = useState("");
  const [maxScore, setMaxScore] = useState("100");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [term, setTerm] = useState("Term 1");
  const [academicYear, setAcademicYear] = useState(`${thisYear - 1}/${thisYear}`);
  const [remarks, setRemarks] = useState("");
  const [notifyParent, setNotifyParent] = useState(true);

  useEffect(() => {
    roster.request(() => getStudents());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const classNames = useMemo(
    () => [...new Set((roster.data?.students ?? []).map((student) => student.className))].sort(),
    [roster.data]
  );
  const students = useMemo(
    () => (roster.data?.students ?? []).filter((student) => student.className === className),
    [roster.data, className]
  );

  useEffect(() => {
    if (!className) {
      records.reset();
      return;
    }
    records.request(() => getAssessments({ className }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [className]);

  const handleClassChange = (nextClass: string) => {
    setClassName(nextClass);
    setStudentId(roster.data?.students.find((student) => student.className === nextClass)?._id ?? "");
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const result = await save.request(() => createAssessment({
      studentId,
      subject: subject.trim(),
      title: title.trim(),
      category,
      score: Number(score),
      maxScore: Number(maxScore),
      date,
      term,
      academicYear,
      remarks: remarks.trim() || undefined,
      notifyParent,
    }));
    if (!result) return;
    setTitle("");
    setScore("");
    setRemarks("");
    setNotifyParent(true);
    await records.request(() => getAssessments({ className }));
  };

  const teacherSubjects = user?.role === "teacher" ? user.assignedSubjects ?? [] : [];

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        eyebrow="Class records"
        title="Assessments & assignments"
        description="Record each student's marks as they complete class assessments and assignments."
      />

      {roster.isError && <p role="alert" className="mt-4 text-sm text-clay">{roster.errMessage}</p>}
      {user?.role === "teacher" && teacherSubjects.length === 0 && (
        <p role="status" className="mt-4 rounded-xl bg-gold/15 p-4 text-sm text-ink">
          Your account is assigned to classes but no subjects yet. Ask a school admin to add your subject assignments before entering marks.
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-6 grid gap-4 rounded-2xl border border-line bg-white p-6 md:grid-cols-2">
        <select className={inputClass} value={className} onChange={(event) => handleClassChange(event.target.value)} required>
          <option value="">Choose assigned class</option>
          {classNames.map((name) => <option key={name}>{name}</option>)}
        </select>
        <select className={inputClass} value={studentId} onChange={(event) => setStudentId(event.target.value)} required disabled={!students.length}>
          <option value="">Choose student</option>
          {students.map((student) => <option key={student._id} value={student._id}>{student.fullName} · {student.studentId ?? "No ID"}</option>)}
        </select>
        {user?.role === "teacher" ? (
          <select className={inputClass} value={subject} onChange={(event) => setSubject(event.target.value)} required>
            <option value="">Choose assigned subject</option>
            {teacherSubjects.map((name) => <option key={name}>{name}</option>)}
          </select>
        ) : (
          <input className={inputClass} value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="Subject" required />
        )}
        <select className={inputClass} value={category} onChange={(event) => setCategory(event.target.value as typeof category)}>
          <option value="assessment">Assessment / test</option>
          <option value="assignment">Assignment</option>
          <option value="quiz">Quiz</option>
          <option value="classwork">Classwork</option>
          <option value="homework">Homework</option>
        </select>
        <input className={inputClass} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Record title, e.g. Fractions quiz" required />
        <div className="grid grid-cols-2 gap-3">
          <input className={inputClass} type="number" min="0" step="0.1" value={score} onChange={(event) => setScore(event.target.value)} placeholder="Score" required />
          <input className={inputClass} type="number" min="0.1" step="0.1" value={maxScore} onChange={(event) => setMaxScore(event.target.value)} aria-label="Maximum score" placeholder="Out of" required />
        </div>
        <input className={inputClass} type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
        <select className={inputClass} value={term} onChange={(event) => setTerm(event.target.value)}>
          <option>Term 1</option><option>Term 2</option><option>Term 3</option>
        </select>
        <input className={inputClass} value={academicYear} onChange={(event) => setAcademicYear(event.target.value)} placeholder="Academic year, e.g. 2025/2026" required />
        <textarea className={`${inputClass} min-h-20 md:col-span-2`} value={remarks} onChange={(event) => setRemarks(event.target.value)} placeholder="Optional feedback for the parent" rows={2} />
        <label className="flex items-start gap-3 text-sm text-ink md:col-span-2">
          <input
            type="checkbox"
            className="mt-1 accent-indigo"
            checked={notifyParent}
            onChange={(event) => setNotifyParent(event.target.checked)}
          />
          <span>Send this update to the parent after saving, using their preferred channel (including WhatsApp).</span>
        </label>
        {save.isError && <p role="alert" className="text-sm text-clay md:col-span-2">{save.errMessage}</p>}
        {save.isSuccess && (
          <p role="status" className={`text-sm md:col-span-2 ${save.data?.notification?.status === "failed" ? "text-clay" : "text-sage"}`}>
            Record saved and visible in the linked parent's portal.
            {save.data?.notification?.status === "sent" && ` Parent notified by ${save.data.notification.channel}.`}
            {save.data?.notification?.status === "failed" && ` Parent notification failed: ${save.data.notification.error ?? "delivery issue"}`}
            {save.data?.notification?.status === "skipped" && ` Parent was not notified: ${save.data.notification.error}`}
          </p>
        )}
        <button
          disabled={save.loading || !className || !studentId || (user?.role === "teacher" && !teacherSubjects.length)}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-light disabled:opacity-60 md:col-span-2"
        >
          <ClipboardPlus size={16} /> {save.loading ? "Saving record…" : "Save student record"}
        </button>
      </form>

      <section className="mt-8 rounded-2xl border border-line bg-white p-6">
        <h2 className="font-display text-xl font-700 text-indigo">Recent class records</h2>
        {!className && <p className="mt-4 text-sm text-ink/50">Choose a class to see its recent records.</p>}
        {records.loading && <p className="mt-4 text-sm text-ink/50">Loading records…</p>}
        {records.isError && <p role="alert" className="mt-4 text-sm text-clay">{records.errMessage}</p>}
        {className && !records.loading && !records.isError && (records.data?.assessments?.length ?? 0) === 0 && (
          <p className="mt-4 text-sm text-ink/50">No assessment or assignment records for this class yet.</p>
        )}
        <div className="mt-4 divide-y divide-line">
          {(records.data?.assessments ?? []).map((record) => (
            <article key={record._id} className="flex flex-col justify-between gap-2 py-4 first:pt-0 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-semibold text-ink">{record.student.fullName} · {record.subject}</p>
                <p className="mt-1 text-xs text-ink/55">{record.title} · {record.category} · {record.term} {record.academicYear}</p>
                {record.remarks && <p className="mt-1 text-xs text-ink/65">{record.remarks}</p>}
              </div>
              <div className="shrink-0 text-sm font-semibold text-indigo">{record.score} / {record.maxScore}</div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
