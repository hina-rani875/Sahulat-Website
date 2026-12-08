import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import api, { errorMessage } from "../api/client.js";
import { useToast } from "../context/ToastContext.jsx";
import Icon from "../components/Icon.jsx";
import ServiceBadge from "../components/ServiceBadge.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { SERVICES, AREAS, serviceFor, rs, toLocalInput, fmtDateTime } from "../utils/services.js";
import { btn, errorText, input, label } from "../utils/ui.js";

const quickTimes = () => {
  const at = (days, h) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(h, 0, 0, 0);
    return d;
  };
  const sat = new Date();
  sat.setDate(sat.getDate() + ((6 - sat.getDay() + 7) % 7 || 7));
  sat.setHours(11, 0, 0, 0);
  return [
    ["Tomorrow, 10 AM", at(1, 10)],
    ["Tomorrow, 6 PM", at(1, 18)],
    ["This Saturday, 11 AM", sat],
  ];
};

export default function CreateBooking() {
  const navigate = useNavigate();
  const toast = useToast();
  const { register, handleSubmit, setValue, watch, formState: { isSubmitting } } = useForm({
    defaultValues: { category: "Home Services", area: "DHA" },
  });
  const [error, setError] = useState("");
  const v = watch();
  const service = serviceFor(v.category);

  const onSubmit = async (f) => {
    setError("");
    try {
      const { data } = await api.post("/bookings", {
        category: f.category,
        area: f.area,
        address: f.address,
        scheduledAt: f.scheduledAt ? new Date(f.scheduledAt).toISOString() : undefined,
        amount: Number(f.amount),
      });
      toast("Booking created");
      navigate(`/bookings/${data._id}`);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader kicker="New booking" title="Book a service" text="Choose a service, then add the details." />

      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="space-y-6">
          <section className="card">
            <p className="kicker">1 · Service</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {SERVICES.map((s) => (
                <label
                  key={s.key}
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-3.5 transition duration-200 ${
                    v.category === s.key ? "border-primary bg-tint" : "border-line hover:border-muted"
                  }`}
                >
                  <input type="radio" value={s.key} className="sr-only" {...register("category", { required: true })} />
                  <ServiceBadge category={s.key} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{s.label}</span>
                    <span className="block truncate text-xs text-muted">{s.blurb}</span>
                  </span>
                  {v.category === s.key && <Icon name="check" className="h-5 w-5 shrink-0 text-primary" />}
                </label>
              ))}
            </div>
          </section>

          <section className="card space-y-5">
            <p className="kicker">2 · Where and when</p>
            {error && <p className={errorText}>{error}</p>}
            <div>
              <p className={label}>Area</p>
              <div className="flex flex-wrap gap-2">
                {AREAS.map((a) => (
                  <label key={a} className={`chip ${v.area === a ? "chip-on" : ""}`}>
                    <input type="radio" value={a} className="sr-only" {...register("area", { required: true })} />
                    {a}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className={label}>Address</label>
              <input className={input} placeholder="House, street, block" {...register("address")} />
            </div>
            <div>
              <label className={label}>Date and time</label>
              <input className={input} type="datetime-local" {...register("scheduledAt")} />
              <div className="mt-3 flex flex-wrap gap-2">
                {quickTimes().map(([text, d]) => (
                  <button type="button" key={text} className="chip" onClick={() => setValue("scheduledAt", toLocalInput(d))}>
                    <Icon name="calendar" className="h-3.5 w-3.5" /> {text}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="card">
            <p className="kicker">3 · Budget</p>
            <div className="mt-4">
              <label className={label}>Amount (Rs)</label>
              <input className={input} type="number" min="0" placeholder="e.g. 1500" {...register("amount", { required: true, min: 0 })} />
              <div className="mt-3 flex flex-wrap gap-2">
                {service.prices.map((p) => (
                  <button type="button" key={p} className={`chip ${Number(v.amount) === p ? "chip-on" : ""}`} onClick={() => setValue("amount", p, { shouldValidate: true })}>
                    {rs(p)}
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Live summary */}
        <aside className="card space-y-4 lg:sticky lg:top-8">
          <p className="kicker">Summary</p>
          <div className="flex items-center gap-3">
            <ServiceBadge category={v.category} />
            <div>
              <p className="font-display text-lg font-semibold">{service.label}</p>
              <p className="flex items-center gap-1 text-sm text-muted"><Icon name="pin" className="h-3 w-3" /> {v.area}</p>
            </div>
          </div>
          <dl className="space-y-2.5 border-t border-line pt-4 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-muted">When</dt><dd className="text-right font-medium">{v.scheduledAt ? fmtDateTime(v.scheduledAt) : "Not set"}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">Address</dt><dd className="max-w-[60%] truncate text-right font-medium">{v.address || "Not added"}</dd></div>
          </dl>
          <div className="flex items-end justify-between border-t border-line pt-4">
            <span className="text-sm text-muted">Total</span>
            <span className="font-display text-3xl font-semibold">{rs(v.amount)}</span>
          </div>
          <button className={`${btn} w-full py-3`} disabled={isSubmitting}>
            {isSubmitting ? "Booking..." : "Confirm booking"}
          </button>
          <p className="flex gap-2 text-xs text-muted"><Icon name="info" className="h-4 w-4 shrink-0" /> You pay from your wallet after the booking is created.</p>
        </aside>
      </form>
    </div>
  );
}
