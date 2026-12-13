import { useEffect, useState, type FormEvent } from "react";
import { Banknote, Plus } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { useApiRequest } from "../hooks/useApiRequest";
import { createSchoolFee, getSchoolFees, getStudents, recordFeePayment } from "../lib/api";
import type { SchoolFeeRecord, StudentRecord } from "../types/api";

const inputClass =
  "min-h-11 w-full rounded-xl border border-line bg-main/70 px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-indigo focus:bg-white focus:ring-4 focus:ring-indigo/10";
const currentYear = new Date().getFullYear();
const money = (amount: number) => new Intl.NumberFormat("en-GH", { style: "currency", currency: "GHS" }).format(amount);

export default function Fees() {
  const roster = useApiRequest<{ students: StudentRecord[] }>();
  const list = useApiRequest<{ fees: SchoolFeeRecord[] }>();
  const create = useApiRequest<{ fee: SchoolFeeRecord }>();
  const payment = useApiRequest<{ fee: SchoolFeeRecord }>();
  const [studentId, setStudentId] = useState("");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [academicYear, setAcademicYear] = useState(`${currentYear - 1}/${currentYear}`);
  const [term, setTerm] = useState("Term 1");
  const [dueDate, setDueDate] = useState("");
  const [payingFee, setPayingFee] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [method, setMethod] = useState<"cash" | "bank" | "mobile_money">("cash");
  const [reference, setReference] = useState("");

  const load = () => list.request(() => getSchoolFees());

  useEffect(() => {
    roster.request(() => getStudents());
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const students = roster.data?.students ?? [];
  const fees = list.data?.fees ?? [];
  const outstanding = fees.reduce((sum, fee) => sum + fee.balance, 0);

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault();
    const result = await create.request(() => createSchoolFee({
      studentId,
      title: title.trim(),
      amount: Number(amount),
      academicYear: academicYear.trim(),
      term,
      dueDate: dueDate || undefined,
    }));
    if (!result) return;
    setTitle("");
    setAmount("");
    setDueDate("");
    await load();
  };

  const handlePayment = async (event: FormEvent) => {
    event.preventDefault();
    if (!payingFee) return;
    const result = await payment.request(() => recordFeePayment(payingFee, {
      amount: Number(paymentAmount),
      method,
      reference: reference.trim() || undefined,
    }));
    if (!result) return;
    setPayingFee(null);
    setPaymentAmount("");
    setReference("");
    await load();
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        eyebrow="School administration"
        title="Fees & payments"
        description="Set student fees, record offline payments, and track each family's outstanding balance."
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-white p-5">
          <p className="text-sm text-ink/60">Fees issued</p>
          <p className="mt-2 text-2xl font-800 text-indigo">{fees.length}</p>
        </div>
        <div className="rounded-xl border border-line bg-white p-5">
          <p className="text-sm text-ink/60">Outstanding balance</p>
          <p className="mt-2 text-2xl font-800 text-indigo">{money(outstanding)}</p>
        </div>
      </div>

      <form onSubmit={handleCreate} className="mt-6 grid gap-3 rounded-2xl border border-line bg-white p-5 md:grid-cols-2">
        <h2 className="font-display text-lg font-700 text-indigo md:col-span-2">Create a fee</h2>
        <select className={inputClass} value={studentId} onChange={(event) => setStudentId(event.target.value)} required>
          <option value="">Select student</option>
          {students.map((student) => <option key={student._id} value={student._id}>{student.fullName} · {student.className}</option>)}
        </select>
        <input className={inputClass} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Fee description, e.g. Term tuition" required />
        <input className={inputClass} type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="Amount (GHS)" required />
        <input className={inputClass} value={academicYear} onChange={(event) => setAcademicYear(event.target.value)} placeholder="Academic year" required />
        <select className={inputClass} value={term} onChange={(event) => setTerm(event.target.value)}>
          <option>Term 1</option><option>Term 2</option><option>Term 3</option>
        </select>
        <input className={inputClass} type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} aria-label="Due date (optional)" />
        {create.isError && <p role="alert" className="text-sm text-clay md:col-span-2">{create.errMessage}</p>}
        {create.isSuccess && <p role="status" className="text-sm text-sage md:col-span-2">Fee added to the student's parent portal.</p>}
        <button disabled={create.loading || !students.length} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-light disabled:opacity-60 md:col-span-2">
          <Plus size={16} /> {create.loading ? "Saving fee…" : "Add fee"}
        </button>
      </form>

      <section className="mt-8 rounded-2xl border border-line bg-white p-5">
        <h2 className="font-display text-xl font-700 text-indigo">Student fee ledger</h2>
        {list.loading && <p className="mt-4 text-sm text-ink/50">Loading fee records…</p>}
        {list.isError && <p role="alert" className="mt-4 text-sm text-clay">{list.errMessage}</p>}
        {!list.loading && !list.isError && !fees.length && <p className="mt-4 text-sm text-ink/50">No fees recorded yet.</p>}
        <div className="mt-4 divide-y divide-line">
          {fees.map((fee) => (
            <article key={fee._id} className="py-4 first:pt-0">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <p className="text-sm font-semibold text-ink">{fee.student.fullName} · {fee.title}</p>
                  <p className="mt-1 text-xs text-ink/55">{fee.student.className} · {fee.term ?? ""} {fee.academicYear}{fee.dueDate ? ` · Due ${new Date(fee.dueDate).toLocaleDateString()}` : ""}</p>
                  <p className="mt-2 text-sm text-ink/70">Paid {money(fee.paidAmount)} of {money(fee.amount)} · Balance <strong>{money(fee.balance)}</strong></p>
                </div>
                <span className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${fee.status === "paid" ? "bg-sage/10 text-sage" : "bg-gold/20 text-[#b85f12]"}`}>{fee.status}</span>
              </div>
              {fee.payments.length > 0 && (
                <ul className="mt-3 space-y-1 text-xs text-ink/55">
                  {fee.payments.map((entry, index) => (
                    <li key={`${fee._id}-${index}`}>{money(entry.amount)} · {entry.method.replace("_", " ")} · {new Date(entry.paidAt).toLocaleDateString()}{entry.reference ? ` · ${entry.reference}` : ""}</li>
                  ))}
                </ul>
              )}
              {fee.balance > 0 && (
                <div className="mt-3">
                  <button type="button" onClick={() => { setPayingFee(payingFee === fee._id ? null : fee._id); payment.reset(); }} className="inline-flex items-center gap-2 text-xs font-semibold text-indigo hover:text-indigo-light">
                    <Banknote size={14} /> {payingFee === fee._id ? "Cancel payment entry" : "Record payment"}
                  </button>
                  {payingFee === fee._id && (
                    <form onSubmit={handlePayment} className="mt-3 grid gap-2 sm:grid-cols-4">
                      <input className={inputClass} type="number" min="0.01" max={fee.balance} step="0.01" value={paymentAmount} onChange={(event) => setPaymentAmount(event.target.value)} placeholder="Amount (GHS)" required />
                      <select className={inputClass} value={method} onChange={(event) => setMethod(event.target.value as typeof method)}>
                        <option value="cash">Cash</option><option value="bank">Bank</option><option value="mobile_money">Mobile money</option>
                      </select>
                      <input className={inputClass} value={reference} onChange={(event) => setReference(event.target.value)} placeholder="Receipt/reference (optional)" />
                      <button disabled={payment.loading} className="min-h-11 rounded-xl bg-indigo px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">{payment.loading ? "Saving…" : "Save payment"}</button>
                      {payment.isError && <p role="alert" className="text-sm text-clay sm:col-span-4">{payment.errMessage}</p>}
                    </form>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
