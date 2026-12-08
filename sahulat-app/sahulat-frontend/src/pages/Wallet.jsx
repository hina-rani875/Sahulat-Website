import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import api, { errorMessage } from "../api/client.js";
import Icon from "../components/Icon.jsx";
import CountUp from "../components/CountUp.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { rs } from "../utils/services.js";
import { btn, errorText, input, label } from "../utils/ui.js";

export default function Wallet() {
  const { user } = useAuth();
  const toast = useToast();
  const [balance, setBalance] = useState(null);
  const [error, setError] = useState("");
  const { register, handleSubmit, reset, setValue, watch, formState: { isSubmitting } } = useForm();
  const topupKey = useRef(null);
  const amount = Number(watch("amount") || 0);

  const load = () =>
    api.get("/wallet").then((r) => setBalance(r.data.balance)).catch((e) => setError(errorMessage(e)));

  useEffect(() => { load(); }, []);

  const onTopUp = async (v) => {
    setError("");
    topupKey.current = topupKey.current || crypto.randomUUID();
    try {
      const { data } = await api.post(
        "/wallet/topup",
        { amount: Number(v.amount) },
        { headers: { "Idempotency-Key": topupKey.current } }
      );
      topupKey.current = null;
      toast(data.replayed ? "This top-up was already processed" : "Money added to your wallet");
      reset();
      load();
    } catch (err) {
      setError(errorMessage(err));
      toast(errorMessage(err), "error");
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader kicker="Wallet" title="Your balance" text="Top up once and pay for any booking in a single tap." />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="animate-rise relative flex min-h-[260px] flex-col overflow-hidden rounded-3xl bg-primary p-7 text-onprimary shadow-lift">
          <span className="absolute -right-12 -top-12 h-52 w-52 rounded-full bg-accent/90" aria-hidden="true" />
          <span className="absolute -bottom-20 -left-10 h-48 w-48 rounded-full border-[22px] border-accent/30" aria-hidden="true" />
          <div className="relative flex items-center justify-between">
            <span className="font-display text-lg font-semibold">Sahulat Wallet</span>
            <Icon name="wallet" className="h-6 w-6" />
          </div>
          <p className="relative mt-auto text-sm opacity-70">Available balance</p>
          <p className="relative font-display text-5xl font-semibold">
            Rs <CountUp value={balance ?? 0} />
          </p>
          <div className="relative mt-6 flex items-end justify-between text-sm">
            <span className="font-medium">{user.name}</span>
            <span className="text-xs opacity-60">Simulated balance, not real money</span>
          </div>
        </section>

        <form onSubmit={handleSubmit(onTopUp)} className="card animate-rise space-y-5" style={{ animationDelay: "100ms" }}>
          <div>
            <h2 className="text-2xl">Add money</h2>
            <p className="mt-1 text-sm text-muted">You need a wallet balance to pay for bookings.</p>
          </div>
          {error && <p className={errorText}>{error}</p>}
          <div>
            <label className={label}>Amount (Rs)</label>
            <input className={input} type="number" min="1" placeholder="e.g. 5000" {...register("amount", { required: true, min: 1 })} />
            <div className="mt-3 flex flex-wrap gap-2">
              {[1000, 2000, 5000, 10000].map((v) => (
                <button type="button" key={v} className={`chip ${amount === v ? "chip-on" : ""}`} onClick={() => setValue("amount", v, { shouldValidate: true })}>
                  + {rs(v)}
                </button>
              ))}
            </div>
          </div>
          {amount > 0 && balance !== null && (
            <div className="animate-rise flex items-center justify-between rounded-xl bg-tint px-4 py-3 text-sm">
              <span className="text-muted">Balance after top-up</span>
              <span className="font-display text-lg font-semibold">{rs(balance + amount)}</span>
            </div>
          )}
          <button className={`${btn} w-full py-3`} disabled={isSubmitting}>
            {isSubmitting ? "Adding..." : "Top up"}
          </button>
        </form>
      </div>
    </div>
  );
}
