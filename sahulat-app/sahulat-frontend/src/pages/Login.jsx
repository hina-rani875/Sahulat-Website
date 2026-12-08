import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuth } from "../context/AuthContext.jsx";
import { errorMessage } from "../api/client.js";
import { homeFor } from "../utils/roles.js";
import Icon from "../components/Icon.jsx";
import HeroMock from "../components/HeroMock.jsx";
import { input, btn, errorText, label } from "../utils/ui.js";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);

  const onSubmit = async (values) => {
    setError("");
    try {
      const user = await login(values.email, values.password);
      navigate(homeFor(user.role), { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-primary p-12 text-onprimary lg:flex lg:flex-col lg:justify-between">
        <span className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-accent/90" aria-hidden="true" />
        <span className="absolute -bottom-24 -left-16 h-80 w-80 rounded-full border-[28px] border-accent/30" aria-hidden="true" />
        <Link to="/" className="relative font-display text-2xl font-semibold">Sahulat</Link>
        <div className="relative">
          <h2 className="max-w-md text-5xl font-bold leading-[1.05]">Your errands, <span className="italic text-accent dark:text-onprimary">handled.</span></h2>
          <ul className="mt-8 space-y-3 text-sm opacity-90">
            <li className="flex items-center gap-3"><Icon name="clock" className="h-5 w-5" /> Live status at every step</li>
            <li className="flex items-center gap-3"><Icon name="wallet" className="h-5 w-5" /> One-tap payment from your wallet</li>
            <li className="flex items-center gap-3"><Icon name="shieldCheck" className="h-5 w-5" /> Verified providers</li>
          </ul>
          <div className="mt-14 pb-6 pl-6"><HeroMock compact /></div>
        </div>
        <p className="relative text-sm opacity-60">Everyday services, made simple.</p>
      </aside>

      <div className="flex items-center justify-center p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="animate-rise w-full max-w-sm space-y-5">
          <Link to="/" className="font-display text-xl font-semibold lg:hidden">Sahulat</Link>
          <div>
            <h1 className="text-4xl">Welcome back</h1>
            <p className="mt-2 text-sm text-muted">Log in to manage your bookings.</p>
          </div>
          {error && <p className={errorText}>{error}</p>}
          <div>
            <label className={label}>Email</label>
            <input className={input} type="email" autoComplete="email" placeholder="you@example.com" {...register("email", { required: true })} />
          </div>
          <div>
            <label className={label}>Password</label>
            <div className="relative">
              <input className={`${input} pr-11`} type={show ? "text" : "password"} autoComplete="current-password" placeholder="Your password" {...register("password", { required: true })} />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-ink">
                <Icon name={show ? "eyeoff" : "eye"} className="h-4 w-4" />
              </button>
            </div>
          </div>
          <button className={`${btn} w-full py-3`} disabled={isSubmitting}>
            {isSubmitting ? "Logging in..." : "Log in"}
          </button>
          <p className="text-center text-sm text-muted">
            New here? <Link to="/register" className="font-semibold text-primary hover:underline">Create an account</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
