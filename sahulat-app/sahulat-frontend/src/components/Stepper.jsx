import { STATUS_ORDER } from "../utils/services.js";

export default function Stepper({ status }) {
  if (status === "Cancelled") {
    return (
      <p className="animate-rise rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-400/30">
        This booking was cancelled.
      </p>
    );
  }

  const current = STATUS_ORDER.indexOf(status);

  return (
    <ol className="flex w-full items-start" aria-label="Booking progress">
      {STATUS_ORDER.map((step, i) => {
        const done = i <= current;
        const isCurrent = i === current;
        return (
          <li key={step} className="relative flex flex-1 flex-col items-center">
            {i > 0 && (
              <span className="absolute left-[-50%] top-[15px] h-0.5 w-full bg-line">
                <span className={`block h-full bg-primary transition-all duration-700 ${i <= current ? "w-full" : "w-0"}`} />
              </span>
            )}
            <span
              className={`relative z-10 grid h-8 w-8 place-items-center rounded-full text-xs font-bold transition-all duration-500 ${
                done ? "bg-primary text-onprimary" : "border-2 border-line bg-surface text-muted"
              } ${isCurrent ? "animate-ping-soft ring-4 ring-accent/40" : ""}`}
            >
              {done && i < current ? "✓" : i + 1}
            </span>
            <span className={`mt-2 px-0.5 text-center text-[11px] leading-tight sm:text-xs ${done ? "font-semibold text-ink" : "text-muted"}`}>
              {step}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
