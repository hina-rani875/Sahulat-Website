import { useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import usePolling from "../hooks/usePolling.js";
import Icon from "../components/Icon.jsx";
import ServiceBadge from "../components/ServiceBadge.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import Skeleton from "../components/Skeleton.jsx";
import EmptyState from "../components/EmptyState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import CountUp from "../components/CountUp.jsx";
import { BOOKING_STATUSES } from "../utils/roles.js";
import { STATUS_ORDER, serviceFor, rs, fmtDate, greeting } from "../utils/services.js";
import { errorText, input } from "../utils/ui.js";

const progressOf = (status) =>
  status === "Cancelled" ? 0 : ((STATUS_ORDER.indexOf(status) + 1) / STATUS_ORDER.length) * 100;

const isActive = (b) => b.status !== "Completed" && b.status !== "Cancelled";

const TABS = [
  ["all", "All", () => true],
  ["active", "Active", isActive],
  ["done", "Completed", (b) => b.status === "Completed"],
  ["cancelled", "Cancelled", (b) => b.status === "Cancelled"],
];

const SORTS = [
  ["new", "Newest first"],
  ["old", "Oldest first"],
  ["high", "Highest amount"],
];

export default function Bookings() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [sort, setSort] = useState("new");
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  const load = async () => {
    try {
      const params = user.role === "admin" && status ? { status } : {};
      const { data } = await api.get("/bookings", { params });
      setItems(data);
      setError("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoaded(true);
    }
  };

  usePolling(load, 10000, [status]);

  const q = search.trim().toLowerCase();
  const tabFn = TABS.find((t) => t[0] === tab)[2];
  const shown = items
    .filter(tabFn)
    .filter((b) => !q || [b.trackingNumber, b.area, serviceFor(b.category).label].some((x) => String(x).toLowerCase().includes(q)))
    .sort((a, b) =>
      sort === "high" ? b.amount - a.amount : sort === "old" ? new Date(a.createdAt) - new Date(b.createdAt) : new Date(b.createdAt) - new Date(a.createdAt)
    );

  const title = user.role === "provider" ? "My jobs" : user.role === "admin" ? "All bookings" : "My bookings";
  const paidTotal = items.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const stats = [
    { label: "Active", value: items.filter(isActive).length, icon: "clock" },
    { label: "Completed", value: items.filter((b) => b.status === "Completed").length, icon: "check" },
    { label: user.role === "provider" ? "Earned (paid)" : user.role === "admin" ? "Paid volume" : "Total paid", value: paidTotal, icon: "wallet", money: true },
  ];

  return (
    <div className="space-y-8">
      <PageHeader kicker={`${greeting()}, ${user.name.split(" ")[0]}`} title={title} text="Live status for every booking appears here.">
        {user.role === "customer" && (
          <Link to="/bookings/new" className="btn"><Icon name="plus" className="h-4 w-4" /> New booking</Link>
        )}
        {user.role === "provider" && (
          <Link to="/jobs" className="btn"><Icon name="pin" className="h-4 w-4" /> Find jobs</Link>
        )}
      </PageHeader>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {stats.map((s, i) => (
          <div key={s.label} className="card animate-rise p-4 sm:p-5" style={{ animationDelay: `${i * 70}ms` }}>
            <div className="flex items-center justify-between text-muted">
              <p className="text-xs font-medium sm:text-sm">{s.label}</p>
              <Icon name={s.icon} className="hidden h-4 w-4 sm:block" />
            </div>
            <p className="mt-2 whitespace-nowrap font-display text-xl font-semibold sm:text-3xl">
              {s.money ? <>Rs <CountUp value={s.value} /></> : <CountUp value={s.value} />}
            </p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
            <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input className={`${input} pl-10`} placeholder="Search tracking no., service or area" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className={`${input} w-auto`} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort bookings">
            {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          {user.role === "admin" && (
            <select className={`${input} w-auto`} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
              <option value="">All statuses</option>
              {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {TABS.map(([key, text, fn]) => (
            <button key={key} onClick={() => setTab(key)} className={`chip ${tab === key ? "chip-on" : ""}`}>
              {text}
              <span className={`rounded-full px-1.5 text-xs ${tab === key ? "bg-onprimary/20" : "bg-sunk text-muted"}`}>{items.filter(fn).length}</span>
            </button>
          ))}
        </div>
      </div>

      {error && <p className={errorText}>{error}</p>}

      {!loaded && (
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="card space-y-4">
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-2 w-full" />
            </div>
          ))}
        </div>
      )}

      {loaded && shown.length === 0 && (
        <EmptyState icon="list" title={items.length ? "Nothing matches" : "No bookings yet"} text={items.length ? "Try a different search or tab." : "Create your first booking and track its status here."}>
          {user.role === "customer" && !items.length && <Link to="/bookings/new" className="btn">Book a service</Link>}
        </EmptyState>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {shown.map((b, i) => (
          <Link key={b._id} to={`/bookings/${b._id}`} className="group card card-hover animate-rise" style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}>
            <div className="flex items-start gap-4">
              <ServiceBadge category={b.category} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-display text-lg font-semibold">{b.trackingNumber}</p>
                  <StatusBadge status={b.status} />
                </div>
                <p className="mt-0.5 flex items-center gap-1 text-sm text-muted">
                  {serviceFor(b.category).label} · <Icon name="pin" className="h-3 w-3" /> {b.area}
                </p>
              </div>
            </div>
            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-sunk">
              <div className={`h-full rounded-full transition-all duration-700 ${b.status === "Cancelled" ? "bg-red-400" : "bg-primary"}`} style={{ width: `${b.status === "Cancelled" ? 100 : progressOf(b.status)}%` }} />
            </div>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="font-display text-lg font-semibold">{rs(b.amount)}</span>
              <span className="flex items-center gap-3 text-xs text-muted">
                {b.paid && <span className="flex items-center gap-1 font-medium text-good"><Icon name="check" className="h-3 w-3" /> Paid</span>}
                {fmtDate(b.createdAt)}
                <Icon name="arrow" className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
