import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../../api/client.js";
import Icon from "../../components/Icon.jsx";
import CountUp from "../../components/CountUp.jsx";
import Skeleton from "../../components/Skeleton.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import { btnOutline, errorText } from "../../utils/ui.js";
import { rs } from "../../utils/services.js";

const STATUS_HEX = {
  Requested: "#F59E0B", Accepted: "#0EA5E9", "On the way": "#6366F1",
  "In Progress": "#8B5CF6", Completed: "#10B981", Cancelled: "#EF4444",
};

function Donut({ rows, total }) {
  const R = 52;
  const C = 2 * Math.PI * R;
  let offset = 0;
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <svg viewBox="0 0 140 140" className="h-40 w-40 shrink-0 -rotate-90" role="img" aria-label="Bookings by status">
        <circle cx="70" cy="70" r={R} fill="none" strokeWidth="18" className="stroke-sunk" />
        {rows.map((r) => {
          const len = total ? (r.count / total) * C : 0;
          const el = (
            <circle
              key={String(r._id)}
              cx="70" cy="70" r={R} fill="none" strokeWidth="18"
              stroke={STATUS_HEX[r._id] || "#94A3B8"}
              strokeDasharray={`${len} ${C - len}`}
              strokeDashoffset={-offset}
            />
          );
          offset += len;
          return el;
        })}
        <text x="70" y="70" transform="rotate(90 70 70)" textAnchor="middle" dominantBaseline="central" className="fill-ink font-display text-[26px] font-semibold">{total}</text>
      </svg>
      <ul className="w-full space-y-2 text-sm">
        {rows.length === 0 && <li className="text-muted">No data yet.</li>}
        {rows.map((r) => (
          <li key={String(r._id)} className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ background: STATUS_HEX[r._id] || "#94A3B8" }} />
            <span className="flex-1">{r._id || "Unknown"}</span>
            <span className="font-semibold">{r.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Bars grow from 0 to their value after mount
function Bars({ rows, total, color }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 80);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="space-y-4">
      {rows.length === 0 && <p className="text-sm text-muted">No data yet.</p>}
      {rows.map((r) => {
        const pct = total ? Math.round((r.count / total) * 100) : 0;
        return (
          <div key={String(r._id)}>
            <div className="mb-1.5 flex justify-between text-sm">
              <span className="font-medium">{r._id || "Unknown"}</span>
              <span className="text-muted">{r.count} · {pct}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-sunk">
              <div className={`h-full rounded-full transition-all duration-1000 ease-out ${color}`} style={{ width: ready ? `${pct}%` : "0%" }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/admin/dashboard")
      .then((r) => setData(r.data))
      .catch((e) => setError(errorMessage(e)));
  }, []);

  if (error) return <p className={errorText}>{error}</p>;
  if (!data) {
    return (
      <div className="grid gap-4 md:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-32" />)}
      </div>
    );
  }

  const total = data.bookingsByStatus.reduce((sum, r) => sum + r.count, 0);
  const avg = data.revenue.count ? Math.round(data.revenue.total / data.revenue.count) : 0;

  return (
    <div className="space-y-8">
      <PageHeader kicker="Admin" title="Overview" text="The marketplace at a glance.">
        <Link to="/admin/providers" className={btnOutline}><Icon name="shield" className="h-4 w-4" /> Review providers</Link>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <section className="animate-rise relative overflow-hidden rounded-2xl bg-primary p-5 text-onprimary sm:col-span-2 lg:col-span-1">
          <span className="absolute -right-7 -top-7 h-20 w-20 rounded-full bg-accent/80" aria-hidden="true" />
          <p className="relative text-sm opacity-75">Revenue (simulated)</p>
          <p className="relative mt-3 font-display text-3xl font-semibold">Rs <CountUp value={data.revenue.total} /></p>
          <p className="relative mt-1 text-xs opacity-75">{data.revenue.count} paid bookings</p>
        </section>
        {[
          ["Total bookings", total, "list", false],
          ["Avg. paid booking", avg, "trend", true],
          ["Active categories", data.bookingsByCategory.length, "sparkle", false],
        ].map(([t, val, icon, money], i) => (
          <section key={t} className="card animate-rise" style={{ animationDelay: `${(i + 1) * 70}ms` }}>
            <div className="flex items-center justify-between text-muted">
              <p className="text-sm">{t}</p>
              <Icon name={icon} className="h-4 w-4" />
            </div>
            <p className="mt-3 font-display text-3xl font-semibold">{money ? "Rs " : ""}<CountUp value={val} /></p>
          </section>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card animate-rise">
          <h2 className="mb-5 text-lg">By status</h2>
          <Donut rows={data.bookingsByStatus} total={total} />
        </section>
        <section className="card animate-rise">
          <h2 className="mb-5 text-lg">By category</h2>
          <Bars rows={data.bookingsByCategory} total={total} color="bg-accent" />
        </section>
        <section className="card animate-rise lg:col-span-2">
          <h2 className="mb-5 text-lg">By area</h2>
          <Bars rows={data.bookingsByArea} total={total} color="bg-primary" />
        </section>
      </div>
      <p className="text-center text-xs text-muted">{rs(data.revenue.total)} total simulated revenue</p>
    </div>
  );
}
