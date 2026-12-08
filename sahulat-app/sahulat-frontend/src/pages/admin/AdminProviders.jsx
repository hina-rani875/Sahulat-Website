import { useEffect, useState } from "react";
import api, { errorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import ServiceBadge from "../../components/ServiceBadge.jsx";
import Icon from "../../components/Icon.jsx";
import Skeleton from "../../components/Skeleton.jsx";
import Modal from "../../components/Modal.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import { initials } from "../../utils/services.js";
import { btn, btnOutline, errorText, input, label } from "../../utils/ui.js";

const FILTERS = [
  { value: "pending", label: "Pending" },
  { value: "verified", label: "Verified" },
  { value: "rejected", label: "Rejected" },
  { value: "", label: "All" },
];

const TONE = {
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300",
  verified: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300",
  rejected: "bg-red-100 text-red-700 dark:bg-red-400/15 dark:text-red-300",
};

export default function AdminProviders() {
  const toast = useToast();
  const [status, setStatus] = useState("pending");
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState("Documents not clear");

  const load = async () => {
    try {
      const params = status ? { status } : {};
      const { data } = await api.get("/admin/providers", { params });
      setItems(data);
      setError("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoaded(true);
    }
  };

  useEffect(() => { setLoaded(false); load(); }, [status]);

  const act = async (id, action, why) => {
    try {
      await api.patch(`/admin/providers/${id}/verify`, { action, reason: why });
      toast(action === "verify" ? "Provider verified" : "Provider rejected");
      setRejecting(null);
      load();
    } catch (err) {
      setError(errorMessage(err));
      toast(errorMessage(err), "error");
    }
  };

  const q = search.trim().toLowerCase();
  const shown = items.filter((p) => !q || `${p.user?.name} ${p.user?.email} ${p.category}`.toLowerCase().includes(q));

  return (
    <div className="space-y-8">
      <PageHeader kicker="Admin" title="Providers" text="Review documents, then verify or reject." />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input className={`${input} pl-10`} placeholder="Search name, email or service" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button key={f.label} onClick={() => setStatus(f.value)} className={`chip ${status === f.value ? "chip-on" : ""}`}>{f.label}</button>
          ))}
        </div>
      </div>

      {error && <p className={errorText}>{error}</p>}

      {!loaded && (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-52" />
          <Skeleton className="h-52" />
        </div>
      )}

      {loaded && shown.length === 0 && <EmptyState icon="shield" title="No providers here" text="Nobody matches this filter right now." />}

      <div className="grid gap-4 md:grid-cols-2">
        {shown.map((p, i) => (
          <article key={p._id} className="card card-hover animate-rise space-y-4" style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}>
            <div className="flex items-center gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-tint text-sm font-bold text-primary">{initials(p.user?.name)}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-lg font-semibold">{p.user?.name}</p>
                <p className="truncate text-sm text-muted">{p.user?.email}</p>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${TONE[p.verificationStatus] || "bg-sunk text-muted"}`}>{p.verificationStatus}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-sm">
              <ServiceBadge category={p.category} size="h-8 w-8" />
              <span className="font-medium">{p.category}</span>
              <span className="flex items-center gap-1 text-muted"><Icon name="pin" className="h-3.5 w-3.5" /> {p.areas.join(", ")}</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {p.documents.map((d, idx) => (
                <a key={idx} href={d.url} target="_blank" rel="noreferrer" className="chip py-1 text-xs">
                  <Icon name="file" className="h-3.5 w-3.5" /> {d.docType} {idx + 1}
                </a>
              ))}
              {p.documents.length === 0 && <span className="text-sm text-muted">No documents</span>}
            </div>

            <div className="flex gap-2 border-t border-line pt-4">
              {p.verificationStatus === "pending" && (
                <>
                  <button className={btn} onClick={() => act(p._id, "verify")}>Verify</button>
                  <button className={btnOutline} onClick={() => { setReason("Documents not clear"); setRejecting(p); }}>Reject</button>
                </>
              )}
              {p.verificationStatus === "verified" && (
                <button className={btnOutline} onClick={() => { setReason("Verification removed"); setRejecting(p); }}>Remove verification</button>
              )}
              {p.verificationStatus === "rejected" && <button className={btn} onClick={() => act(p._id, "verify")}>Verify</button>}
            </div>
          </article>
        ))}
      </div>

      <Modal open={!!rejecting} onClose={() => setRejecting(null)} title="Reject provider">
        <p className="text-sm text-muted">{rejecting?.user?.name} will see this reason on their verification page.</p>
        <label className={`${label} mt-4`}>Reason for rejection</label>
        <textarea className={input} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
        <div className="mt-6 flex justify-end gap-3">
          <button className="btn-ghost" onClick={() => setRejecting(null)}>Cancel</button>
          <button className="btn !bg-red-600 !text-white" onClick={() => act(rejecting._id, "reject", reason)}>Reject</button>
        </div>
      </Modal>
    </div>
  );
}
