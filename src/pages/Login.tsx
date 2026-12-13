import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, LockKeyhole, Mail, MessageCircle, School } from "lucide-react";
import { FormShell, FormField, SubmitButton } from "../components/Form";
import { useApiRequest } from "../hooks/useApiRequest";
import { loginRequest } from "../api/authApi";
import { useAuth } from "../context/useAuth";
import type { AuthResponse } from "../types/auth";

interface LoginValues {
  email: string;
  password: string;
}

export default function Login() {
  const [values, setValues] = useState<LoginValues>({ email: "", password: "" });
  const navigate = useNavigate();
  const { setSession } = useAuth();

  const { loading, isError, errMessage, request } = useApiRequest<AuthResponse>();

  const handleChange = (e: ChangeEvent<HTMLInputElement>) =>
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const result = await request(
      () => loginRequest(values.email, values.password),
      "Logged in"
    );

    if (result) {
      setSession(result.user, { accessToken: result.token });
      navigate("/dashboard", {
        state: {
          justLoggedIn: true,
          schoolName: result.user.school,
          schoolEmail: result.user.email,
        },
      });
    }
  };

  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-12 h-80 w-80 rounded-full bg-gold/20 blur-3xl" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-5 py-12 sm:px-6 md:grid-cols-2 md:gap-12 md:py-20">
        <div className="mx-auto max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/80 px-3 py-1.5 text-xs font-semibold text-indigo shadow-sm">
            <LockKeyhole size={14} className="text-sage" />
            A calmer way to stay connected
          </span>
          <h2 className="mt-5 font-display text-4xl font-800 leading-tight tracking-[-0.04em] text-indigo sm:text-5xl">
            Welcome back to your school community.
          </h2>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-ink/70">
            Sign in to keep school updates, student progress and family communication in one easy place.
          </p>

          <div className="mt-8 space-y-3">
            {[
              { icon: School, text: "Manage your school workspace" },
              { icon: CheckCircle2, text: "Share results and important updates" },
              { icon: MessageCircle, text: "Keep families informed" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-sm font-medium text-ink/75">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-indigo shadow-sm">
                  <Icon size={17} />
                </span>
                {text}
              </div>
            ))}
          </div>

          <Link to="/about" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-indigo hover:text-indigo-light">
            Learn about EduNotify <ArrowRight size={16} />
          </Link>
        </div>

        <FormShell
          title="Log in"
        subtitle="Use your account credentials. EduNotify opens the Admin, Teacher or Parent portal assigned to your account."
          onSubmit={handleSubmit}
          footer={
            <>
              New to EduNotify?{" "}
              <Link to="/signup" className="font-semibold text-indigo hover:text-indigo-light">
                Create a school account
              </Link>
            </>
          }
        >
          <FormField
            label="Email address"
            type="email"
            name="email"
            value={values.email}
            onChange={handleChange}
            placeholder="you@example.com"
            icon={Mail}
            autoComplete="email"
          />
          <FormField
            label="Password"
            type="password"
            name="password"
            value={values.password}
            onChange={handleChange}
            placeholder="Your password"
            icon={LockKeyhole}
            autoComplete="current-password"
          />

          <div className="text-right text-sm">
            <Link to="/forgot-password" className="font-semibold text-indigo hover:text-indigo-light">
              Forgot password?
            </Link>
          </div>

          {isError && (
            <p role="alert" className="rounded-xl border border-clay/20 bg-clay/10 px-3.5 py-3 text-sm text-clay">{errMessage}</p>
          )}

          <SubmitButton loading={loading}>Log in</SubmitButton>
        </FormShell>
      </div>
    </section>
  );
}