import type { ChangeEvent, FormEvent, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/**
 * Small, composable form primitives shared across Login, Signup and Contact.
 * Kept dependency free (no form library) since the current scope is UI only,
 * swap the onSubmit handlers for real API calls once the backend is ready.
 */

interface FormShellProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  footer?: ReactNode;
  wide?: boolean;
}

export function FormShell({ title, subtitle, children, onSubmit, footer, wide = false }: FormShellProps) {
  return (
    <div className={`mx-auto w-full ${wide ? "max-w-3xl" : "max-w-md"} rounded-2xl border border-white/80 bg-white p-6 shadow-[0_18px_50px_rgba(31,70,99,0.09)] sm:p-8`}>
      <div className="mb-6 h-1 w-12 rounded-full bg-gold" />
      <h1 className="font-display text-2xl font-700 tracking-[-0.02em] text-indigo sm:text-3xl">{title}</h1>
      {subtitle && <p className="mt-2 text-sm text-ink/60">{subtitle}</p>}
      <form onSubmit={onSubmit} className="mt-7 flex flex-col gap-5">
        {children}
      </form>
      {footer && <div className="mt-6 text-center text-sm text-ink/65">{footer}</div>}
    </div>
  );
}

interface FormFieldProps {
  label: string;
  type?: string;
  name: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  icon?: LucideIcon;
  autoComplete?: string;
}

export function FormField({
  label,
  type = "text",
  name,
  value,
  onChange,
  placeholder,
  required = true,
  error,
  icon: Icon,
  autoComplete,
}: FormFieldProps) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold text-ink/80">{label}</span>
      <span className="relative flex items-center">
        {Icon && (
          <Icon size={16} className="pointer-events-none absolute left-3.5 text-ink/40" />
        )}
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          className={`min-h-12 w-full rounded-xl border bg-main/70 px-3.5 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink/40 focus:border-indigo focus:bg-white focus:ring-4 focus:ring-indigo/10 ${
            Icon ? "pl-10" : ""
          } ${error ? "border-clay" : "border-line"}`}
        />
      </span>
      {error && <span id={`${name}-error`} className="text-xs text-clay">{error}</span>}
    </label>
  );
}

interface FormTextareaProps {
  label: string;
  name: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  required?: boolean;
}

export function FormTextarea({ label, name, value, onChange, placeholder, required = true }: FormTextareaProps) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-ink/80">{label}</span>
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        rows={5}
        className="min-h-32 w-full resize-y rounded-xl border border-line bg-main/70 px-3.5 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink/40 focus:border-indigo focus:bg-white focus:ring-4 focus:ring-indigo/10"
      />
    </label>
  );
}

interface SubmitButtonProps {
  children: ReactNode;
  loading?: boolean;
}

export function SubmitButton({ children, loading }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={loading}
      aria-busy={loading}
      className="mt-1 inline-flex min-h-12 items-center justify-center rounded-xl bg-indigo px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(35,77,107,0.18)] transition-colors hover:bg-indigo-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-60"
    >
      {loading ? "Please wait…" : children}
    </button>
  );
}