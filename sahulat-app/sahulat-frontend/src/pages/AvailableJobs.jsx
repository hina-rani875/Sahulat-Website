import { useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../api/client.js";
import usePolling from "../hooks/usePolling.js";
import { useToast } from "../context/ToastContext.jsx";
import Icon from "../components/Icon.jsx";
import ServiceBadge from "../components/ServiceBadge.jsx";
import EmptyState from "../components/EmptyState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { serviceFor, rs, fmtDate } from "../utils/services.js";
import { btn, btnOutline, errorText } from "../utils/ui.js";

export default function AvailableJobs() {
  const toast = useToast();
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState("");
  const [sort, setSort] = useState("new");

  const load = async () => {
    try {
      const { data } = await api.get("/bookings/available");
      setJobs(data);
      setError("");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  usePolling(load, 10000, []);

  const accept = async (id) => {
    setError("");
    try {
      await api.patch(`/bookings/${id}/status`, { status: "Accepted" });
      toast("Job accepted. Find it in My jobs.");
      load();
    } catch (err) {
      setError(errorMessage(err));
      toast(errorMessage(err), "error");
    }
  };

  const sorted = [...jobs].sort((a, b) =>
    sort === "high" ? b.amount - a.amount : new Date(b.createdAt) - new Date(a.createdAt)
  );

  return (
    <div className="space-y-8">
      <PageHeader kicker="Provider" title="Open requests" text="New requests in your service and area. Accept one to get started.">
        <div className="flex gap-2">
          <button className={`chip ${sort === "new" ? "chip-on" : ""}`} onClick={() => setSort("new")}>Newest</button>
          <button className={`chip ${sort === "high" ? "chip-on" : ""}`} onClick={() => setSort("high")}>Highest pay</button>
        </div>
      </PageHeader>

      {error && <p className={errorText}>{error}</p>}

      {jobs.length === 0 && (
        <EmptyState icon="pin" title="No open requests" text="New bookings will appear here automatically." />
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {sorted.map((j, i) => (
          <article key={j._id} className="card card-hover animate-rise flex flex-col" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <ServiceBadge category={j.category} size="h-12 w-12" />
                <div>
                  <p className="font-display text-xl font-semibold">{serviceFor(j.category).label}</p>
                  <p className="flex items-center gap-1 text-sm text-muted"><Icon name="pin" className="h-3.5 w-3.5" /> {j.area}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[11px] uppercase tracking-wider text-muted">You earn</p>
                <p className="font-display text-2xl font-semibold text-good">{rs(j.amount)}</p>
              </div>
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs text-muted">
              <span className="rounded-md bg-sunk px-2 py-1 font-medium">{j.trackingNumber}</span>
              {j.createdAt && <span>Posted {fmtDate(j.createdAt)}</span>}
            </p>
            <div className="mt-5 flex gap-3">
              <button className={`${btn} flex-1`} onClick={() => accept(j._id)}>Accept job</button>
              <Link to={`/bookings/${j._id}`} className={btnOutline}>Details</Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
