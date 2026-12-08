import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon.jsx";
import HeroMock from "../components/HeroMock.jsx";
import Stepper from "../components/Stepper.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import CountUp from "../components/CountUp.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { SERVICES, AREAS } from "../utils/services.js";

const STEPS = [
  { icon: "list", title: "Pick a service", text: "Choose from home services, health, bills or tutoring and set your area, time and budget." },
  { icon: "pin", title: "A verified pro accepts", text: "Requests reach verified providers in your service and area. You see the moment one accepts." },
  { icon: "wallet", title: "Track and pay", text: "Follow every stage live, then pay from your Sahulat wallet in one tap and get a receipt." },
];

const FAQ = [
  { q: "How are providers verified?", a: "Every provider uploads documents such as a CNIC or certificate. An admin reviews them before the provider can take jobs." },
  { q: "Is the wallet real money?", a: "No. The wallet in this version is a simulated balance, so you can try the whole booking and payment flow safely." },
  { q: "Can I cancel a booking?", a: "Yes. You can cancel any time before the job is in progress. Completed jobs cannot be cancelled." },
  { q: "Which areas do you cover?", a: `Right now: ${AREAS.join(", ")}.` },
];

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-surface">
      {FAQ.map((f, i) => (
        <div key={f.q}>
          <button
            onClick={() => setOpen(open === i ? -1 : i)}
            aria-expanded={open === i}
            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold"
          >
            {f.q}
            <Icon name="chevron" className={`h-5 w-5 shrink-0 text-muted transition duration-300 ${open === i ? "rotate-180" : ""}`} />
          </button>
          <div className={`grid transition-all duration-300 ${open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
            <p className="overflow-hidden px-5 text-sm text-muted">
              <span className="block pb-4">{f.a}</span>
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Landing() {
  const { theme, toggle } = useTheme();

  return (
    <div className="min-h-screen overflow-x-hidden">
      <header className="sticky top-0 z-30 border-b border-line/70 bg-bg/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary font-display text-lg font-bold text-accent dark:text-onprimary">S</span>
            <span className="font-display text-xl font-semibold">Sahulat</span>
          </Link>
          <nav className="hidden gap-7 text-sm font-medium text-muted md:flex">
            <a href="#services" className="hover:text-ink">Services</a>
            <a href="#how" className="hover:text-ink">How it works</a>
            <a href="#faq" className="hover:text-ink">FAQ</a>
          </nav>
          <div className="flex items-center gap-2">
            <button
              onClick={toggle}
              aria-label="Toggle theme"
              className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface hover:border-primary"
            >
              <Icon name={theme === "dark" ? "sun" : "moon"} className="h-[18px] w-[18px]" />
            </button>
            <Link to="/login" className="btn-ghost hidden sm:inline-flex">Log in</Link>
            <Link to="/register" className="btn">Get started</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-16 px-4 pb-20 pt-14 lg:grid-cols-[1.1fr_0.9fr] lg:pt-20">
        <div className="animate-rise">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-muted">
            <span className="h-2 w-2 rounded-full bg-good" /> Now booking across Karachi
          </span>
          <h1 className="mt-6 text-[2.75rem] font-bold leading-[1.02] sm:text-6xl lg:text-7xl">
            Life&apos;s errands,{" "}
            <span className="relative inline-block">
              <span className="relative z-10 italic">handled.</span>
              <span className="absolute inset-x-0 bottom-1 -z-0 h-3 rounded bg-accent/70 sm:h-4" aria-hidden="true" />
            </span>
          </h1>
          <p className="mt-6 max-w-lg text-lg text-muted">
            Book home services, health appointments, bill payments and tutors. Pay from your wallet and follow every step, live.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register" className="btn px-6 py-3 text-base">Book a service <Icon name="arrow" className="h-4 w-4" /></Link>
            <Link to="/register" className="btn-ghost px-6 py-3 text-base">Offer your services</Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
            {[
              { v: SERVICES.length, l: "Service types" },
              { v: AREAS.length, l: "Areas covered" },
              { v: 5, l: "Live tracking stages" },
            ].map((s) => (
              <div key={s.l}>
                <p className="font-display text-3xl font-semibold"><CountUp value={s.v} /></p>
                <p className="text-xs text-muted">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="animate-rise pb-8" style={{ animationDelay: "120ms" }}>
          <HeroMock />
        </div>
      </section>

      {/* Areas marquee strip */}
      <div className="border-y border-line bg-primary py-3 text-onprimary">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-1 px-4 text-sm font-medium">
          {AREAS.map((a) => (
            <span key={a} className="flex items-center gap-2"><Icon name="pin" className="h-3.5 w-3.5 text-accent dark:text-onprimary" />{a}</span>
          ))}
        </div>
      </div>

      {/* Services */}
      <section id="services" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24">
        <p className="kicker">Services</p>
        <h2 className="mt-2 max-w-xl text-4xl sm:text-5xl">Everything in one app</h2>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s, i) => (
            <Link key={s.key} to="/register" className="group card card-hover animate-rise flex flex-col" style={{ animationDelay: `${i * 80}ms` }}>
              <span className={`grid h-14 w-14 place-items-center rounded-2xl ${s.chip} transition duration-300 group-hover:rotate-6`}>
                <Icon name={s.icon} className="h-7 w-7" />
              </span>
              <p className="mt-6 font-display text-2xl font-semibold">{s.label}</p>
              <p className="mt-2 text-sm text-muted">{s.blurb}</p>
              <span className="mt-6 flex items-center gap-1 text-sm font-semibold text-primary transition-all group-hover:gap-2">
                Book now <Icon name="arrow" className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-20 border-y border-line bg-surface/60 py-24">
        <div className="mx-auto max-w-6xl px-4">
          <p className="kicker">How it works</p>
          <h2 className="mt-2 max-w-xl text-4xl sm:text-5xl">Three steps. No phone tag.</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.title} className="relative rounded-2xl border border-line bg-bg p-6">
                <span className="font-display text-6xl font-bold text-accent/70">{i + 1}</span>
                <p className="mt-4 flex items-center gap-2 font-display text-xl font-semibold">
                  <Icon name={s.icon} className="h-5 w-5 text-primary" /> {s.title}
                </p>
                <p className="mt-2 text-sm text-muted">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live tracker */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-24 lg:grid-cols-2">
        <div>
          <p className="kicker">Live tracking</p>
          <h2 className="mt-2 text-4xl sm:text-5xl">Always know where your booking stands</h2>
          <ul className="mt-8 space-y-4">
            {[
              ["shieldCheck", "Verified providers", "Documents checked by an admin before any job."],
              ["wallet", "Wallet payments", "Top up once, pay in a single tap. No cash handling."],
              ["receipt", "Instant receipts", "A printable receipt appears as soon as you pay."],
            ].map(([icon, t, d]) => (
              <li key={t} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-tint text-primary"><Icon name={icon} /></span>
                <div>
                  <p className="font-semibold">{t}</p>
                  <p className="text-sm text-muted">{d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-6 shadow-lift sm:p-8">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-xl font-semibold">Booking SH-2026-0001</p>
              <p className="text-sm text-muted">AC servicing · DHA</p>
            </div>
            <StatusBadge status="In Progress" />
          </div>
          <div className="mt-10"><Stepper status="In Progress" /></div>
        </div>
      </section>

      {/* Providers */}
      <section className="mx-auto max-w-6xl px-4 pb-24">
        <div className="relative overflow-hidden rounded-3xl bg-primary p-8 text-onprimary sm:p-14">
          <span className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-accent/90" aria-hidden="true" />
          <span className="absolute -bottom-16 right-24 h-40 w-40 rounded-full border-[18px] border-accent/40" aria-hidden="true" />
          <div className="relative max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] opacity-70">For providers</p>
            <h2 className="mt-2 text-4xl sm:text-5xl">Take jobs in your area. Get a verified badge.</h2>
            <p className="mt-4 opacity-80">Sign up as a provider, upload your documents and start receiving requests as soon as an admin verifies you.</p>
            <Link to="/register" className="btn-accent mt-8 px-7 py-3 text-base">Become a provider <Icon name="arrow" className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 pb-24">
        <p className="kicker">FAQ</p>
        <h2 className="mb-8 mt-2 text-4xl">Good questions</h2>
        <Faq />
      </section>

      <footer className="border-t border-line py-10 text-center text-sm text-muted">
        <p className="font-display text-lg font-semibold text-ink">Sahulat</p>
        <p className="mt-1">Everyday services, made simple.</p>
      </footer>
    </div>
  );
}
