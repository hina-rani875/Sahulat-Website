import Icon from "./Icon.jsx";
import StatusBadge from "./StatusBadge.jsx";

// Illustration built from UI pieces, no external images needed
export default function HeroMock({ compact = false }) {
  return (
    <div className={`relative mx-auto w-full ${compact ? "max-w-sm" : "max-w-md"}`}>
      <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-accent/25 blur-2xl" aria-hidden="true" />

      <div className="card relative rotate-1 p-5 shadow-lift">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
              <Icon name="wrench" />
            </span>
            <div>
              <p className="font-display text-lg font-semibold">SH-2026-0001</p>
              <p className="text-xs text-muted">AC servicing · DHA</p>
            </div>
          </div>
          <StatusBadge status="On the way" />
        </div>
        <div className="mt-5 flex items-center gap-1.5">
          {[1, 1, 1, 0, 0].map((on, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full ${on ? "bg-primary" : "bg-line"}`} />
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="font-display text-lg font-semibold">Rs 2,500</span>
          <span className="flex items-center gap-1 text-xs font-medium text-good">
            <Icon name="check" className="h-3.5 w-3.5" /> Paid from wallet
          </span>
        </div>
      </div>

      <div className="animate-bob card absolute -bottom-6 -left-4 flex items-center gap-3 p-3 shadow-lift sm:-left-10" style={{ animationDelay: "-2s" }}>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-onprimary">
          <Icon name="wallet" className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-muted">Wallet</p>
          <p className="font-display text-base font-semibold leading-none">Rs 5,000</p>
        </div>
      </div>

      <div className="animate-bob card absolute -right-3 -top-5 flex items-center gap-2 px-3 py-2 shadow-lift sm:-right-8" style={{ animationDelay: "-4s" }}>
        <Icon name="shieldCheck" className="h-4 w-4 text-good" />
        <span className="text-xs font-semibold">Verified provider</span>
      </div>
    </div>
  );
}
