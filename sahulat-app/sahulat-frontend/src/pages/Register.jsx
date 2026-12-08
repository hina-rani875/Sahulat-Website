import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuth } from "../context/AuthContext.jsx";
import { errorMessage } from "../api/client.js";
import { homeFor } from "../utils/roles.js";
import Icon from "../components/Icon.jsx";
import ServiceBadge from "../components/ServiceBadge.jsx";
import { SERVICES, AREAS } from "../utils/services.js";
import { btn, errorText, input, label } from "../utils/ui.js";

const ROLES = [
  { value: "customer", title: "I need services", desc: "Book and track services", icon: "user" },
  { value: "provider", title: "I provide services", desc: "Take jobs and earn", icon: "briefcase" },
];

const strength = (pw = "") => {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
};
const STRENGTH_UI = [
  ["", "bg-line"], ["Weak", "bg-red-500"], ["Okay", "bg-amber-500"], ["Good", "bg-lime-500"], ["Strong", "bg-emerald-500"],
];

export default function Register() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, watch, formState: { isSubmitting } } = useForm({
    defaultValues: { role: "customer", area: "DHA", category: "Home Services" },
  });
  const role = watch("role");
  const area = watch("area");
  const password = watch("password");
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);
  const score = strength(password);

  const onSubmit = async (values) => {
    setError("");
    try {
      const user = await signUp(values);
      navigate(homeFor(user.role), { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-6">
      <form onSubmit={handleSubmit(onSubmit)} className="card animate-rise w-full max-w-lg space-y-6 p-6 shadow-lift sm:p-8">
        <div>
          <Link to="/" className="font-display text-lg font-semibold text-muted hover:text-ink">← Sahulat</Link>
          <h1 className="mt-3 text-4xl">Create your account</h1>
          <p className="mt-2 text-sm text-muted">Choose how you will use Sahulat.</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {ROLES.map((r) => (
            <label
              key={r.value}
              className={`cursor-pointer rounded-2xl border-2 p-4 transition duration-200 ${
                role === r.value ? "border-primary bg-tint" : "border-line bg-surface hover:border-muted"
              }`}
            >
              <input type="radio" value={r.value} className="sr-only" {...register("role")} />
              <span className={`grid h-10 w-10 place-items-center rounded-xl ${role === r.value ? "bg-primary text-onprimary" : "bg-sunk text-muted"}`}>
                <Icon name={r.icon} className="h-5 w-5" />
              </span>
              <p className="mt-3 text-sm font-semibold">{r.title}</p>
              <p className="mt-0.5 text-xs text-muted">{r.desc}</p>
            </label>
          ))}
        </div>

        {error && <p className={errorText}>{error}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={label}>Full name</label>
            <input className={input} placeholder="Your name" {...register("name", { required: true })} />
          </div>
          <div className="sm:col-span-2">
            <label className={label}>Email</label>
            <input className={input} type="email" placeholder="you@example.com" {...register("email", { required: true })} />
          </div>
          <div className="sm:col-span-2">
            <label className={label}>Password</label>
            <div className="relative">
              <input className={`${input} pr-11`} type={show ? "text" : "password"} placeholder="At least 8 characters" {...register("password", { required: true, minLength: 8 })} />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-ink">
                <Icon name={show ? "eyeoff" : "eye"} className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <div className="flex flex-1 gap-1">
                {[1, 2, 3, 4].map((n) => (
                  <span key={n} className={`h-1 flex-1 rounded-full transition-colors ${score >= n ? STRENGTH_UI[score][1] : "bg-line"}`} />
                ))}
              </div>
              <span className="w-12 text-right text-xs text-muted">{STRENGTH_UI[score][0]}</span>
            </div>
          </div>

          <div className="sm:col-span-2">
            <p className={label}>Area</p>
            <div className="flex flex-wrap gap-2">
              {AREAS.map((a) => (
                <label key={a} className={`chip ${area === a ? "chip-on" : ""}`}>
                  <input type="radio" value={a} className="sr-only" {...register("area")} />
                  {a}
                </label>
              ))}
            </div>
          </div>

          {role === "provider" && (
            <div className="animate-rise sm:col-span-2">
              <label className={label}>Service you offer</label>
              <select className={input} {...register("category", { required: true })}>
                {SERVICES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </div>
          )}
        </div>

        {role === "provider" && (
          <div className="animate-rise flex items-center gap-3 rounded-xl bg-tint p-3 text-sm text-muted">
            <ServiceBadge category={watch("category")} size="h-9 w-9" />
            An admin will verify your account before requests appear.
          </div>
        )}

        <button className={`${btn} w-full py-3`} disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
        <p className="text-center text-sm text-muted">
          Already have an account? <Link to="/login" className="font-semibold text-primary hover:underline">Log in</Link>
        </p>
      </form>
    </div>
  );
}
