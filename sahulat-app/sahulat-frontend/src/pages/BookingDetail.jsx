import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errorMessage } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import usePolling from "../hooks/usePolling.js";
import Icon from "../components/Icon.jsx";
import ServiceBadge from "../components/ServiceBadge.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import Stepper from "../components/Stepper.jsx";
import Skeleton from "../components/Skeleton.jsx";
import Modal from "../components/Modal.jsx";
import { actionsFor } from "../utils/roles.js";
import { serviceFor, rs, fmtDateTime } from "../utils/services.js";
import { btn, btnOutline, btnGold, errorText } from "../utils/ui.js";

export default function BookingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [booking, setBooking] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  // Same key is reused on retry, so the backend never charges twice
  const payKey = useRef(null);

  const load = async () => {
    try {
      const { data } = await api.get(`/bookings/${id}`);
      setBooking(data);
      setError("");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  usePolling(load, 5000, [id]);

  useEffect(() => {
    if (booking?.paid) {
      api.get(`/bookings/${id}/receipt`).then((r) => setReceipt(r.data)).catch(() => {});
    }
  }, [booking?.paid, id]);

  const changeStatus = async (status) => {
    setBusy(true);
    setError("");
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      await load();
      toast(status === "Accepted" && user.role === "provider" ? "Job accepted" : `Marked as ${status}`);
    } catch (err) {
      setError(errorMessage(err));
      toast(errorMessage(err), "error");
    } finally {
      setBusy(false);
      setConfirmCancel(false);
    }
  };

  const pay = async () => {
    setBusy(true);
    setError("");
    payKey.current = payKey.current || crypto.randomUUID();
    try {
      await api.post(`/wallet/pay/${id}`, {}, { headers: { "Idempotency-Key": payKey.current } });
      payKey.current = null;
      await load();
      toast("Payment successful");
    } catch (err) {
      setError(errorMessage(err));
      toast(errorMessage(err), "error");
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(booking.trackingNumber);
      toast("Tracking number copied");
    } catch {
      toast("Could not copy", "error");
    }
  };

  const share = () => {
    const text = `Sahulat booking ${booking.trackingNumber} is ${booking.status}.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  if (!booking) {
    return <div className="space-y-4">{error ? <p className={errorText}>{error}</p> : <Skeleton className="h-64 w-full" />}</div>;
  }

  const service = serviceFor(booking.category);
  const actions = actionsFor(booking, user);
  const canPay = user.role === "customer" && !booking.paid && booking.status !== "Cancelled";

  return (
    <div className="space-y-6">
      <Link to="/bookings" className="no-print inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <Icon name="arrow" className="h-4 w-4 rotate-180" /> Back to bookings
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
        <div className="space-y-6">
          <section className="card overflow-hidden p-0">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line bg-sunk/60 p-6">
              <div className="flex items-center gap-4">
                <ServiceBadge category={booking.category} size="h-14 w-14" />
                <div>
                  <p className="text-sm text-muted">{service.label} · {booking.area}</p>
                  <h1 className="text-2xl sm:text-3xl">{booking.trackingNumber}</h1>
                </div>
              </div>
              <div className="flex flex-col items-end gap-3">
                <StatusBadge status={booking.status} />
                <div className="no-print flex gap-1.5">
                  <button onClick={copy} aria-label="Copy tracking number" title="Copy tracking number" className="grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-muted transition hover:border-primary hover:text-primary"><Icon name="copy" className="h-4 w-4" /></button>
                  <button onClick={share} aria-label="Share on WhatsApp" title="Share on WhatsApp" className="grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-muted transition hover:border-primary hover:text-primary"><Icon name="share" className="h-4 w-4" /></button>
                  <button onClick={() => window.print()} aria-label="Print" title="Print" className="grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-muted transition hover:border-primary hover:text-primary"><Icon name="printer" className="h-4 w-4" /></button>
                </div>
              </div>
            </div>

            <div className="p-6">
              <Stepper status={booking.status} />
              <dl className="mt-8 grid grid-cols-2 gap-5 rounded-2xl bg-bg p-5 text-sm ring-1 ring-line">
                <div>
                  <dt className="text-muted">Amount</dt>
                  <dd className="font-display text-2xl font-semibold">{rs(booking.amount)}</dd>
                </div>
                <div>
                  <dt className="text-muted">Payment</dt>
                  <dd className={`mt-1 inline-flex items-center gap-1.5 font-semibold ${booking.paid ? "text-good" : "text-amber-600 dark:text-amber-300"}`}>
                    <Icon name={booking.paid ? "check" : "clock"} className="h-4 w-4" /> {booking.paid ? "Paid" : "Pending"}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Scheduled</dt>
                  <dd className="font-medium">{booking.scheduledAt ? fmtDateTime(booking.scheduledAt) : "Not set"}</dd>
                </div>
                <div>
                  <dt className="text-muted">Address</dt>
                  <dd className="font-medium">{booking.address || "Not added"}</dd>
                </div>
              </dl>
            </div>
          </section>

          {actions.length > 0 && (
            <section className="card no-print flex flex-wrap items-center gap-3">
              <p className="mr-auto text-sm font-medium text-muted">Next step</p>
              {actions.map((s) => (
                <button
                  key={s}
                  disabled={busy}
                  onClick={() => (s === "Cancelled" ? setConfirmCancel(true) : changeStatus(s))}
                  className={s === "Cancelled" ? btnOutline : btn}
                >
                  {s === "Cancelled" ? "Cancel booking" : s === "Accepted" && user.role === "provider" ? "Accept job" : `Mark as ${s}`}
                </button>
              ))}
            </section>
          )}

          <section className="card">
            <h2 className="text-xl">History</h2>
            <ol className="mt-5 space-y-6 border-l-2 border-line pl-6">
              {booking.statusHistory.map((h, i) => (
                <li key={i} className="animate-rise relative" style={{ animationDelay: `${i * 70}ms` }}>
                  <span className="absolute -left-[31px] top-1 h-3.5 w-3.5 rounded-full bg-primary ring-4 ring-surface" />
                  <p className="font-semibold">{h.status}</p>
                  <p className="text-sm text-muted">
                    {new Date(h.at).toLocaleString()}
                    {h.note && ` · ${h.note}`}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-6">
          {error && <p className={`${errorText} no-print`}>{error}</p>}

          {canPay && (
            <section className="no-print animate-rise relative overflow-hidden rounded-2xl border border-accent/50 bg-accent/15 p-6">
              <span className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-accent/40" aria-hidden="true" />
              <h2 className="relative text-xl">Pay for this booking</h2>
              <p className="relative mt-1 text-sm text-muted">{rs(booking.amount)} will be deducted from your Sahulat wallet.</p>
              <button className={`${btnGold} relative mt-5 w-full py-3`} disabled={busy} onClick={pay}>
                <Icon name="wallet" className="h-4 w-4" /> Pay {rs(booking.amount)}
              </button>
              <Link to="/wallet" className="relative mt-3 block text-center text-sm font-semibold text-primary hover:underline">Add money to wallet</Link>
            </section>
          )}

          {receipt && (
            <section className="animate-rise relative rounded-2xl border-2 border-dashed border-line bg-surface p-6">
              <div className="flex items-center gap-2 text-good">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-good/15"><Icon name="receipt" className="h-4 w-4" /></span>
                <h2 className="text-xl text-ink">Receipt</h2>
              </div>
              <p className="mt-5 font-display text-4xl font-semibold">{rs(receipt.amount)}</p>
              <p className="mt-1 text-sm text-muted">{receipt.paidAt ? `Paid on ${new Date(receipt.paidAt).toLocaleString()}` : "Paid"}</p>
              <p className="mt-4 border-t border-dashed border-line pt-4 text-sm text-muted">{receipt.trackingNumber} · {receipt.category}</p>
              <button onClick={() => window.print()} className="btn-ghost btn-sm no-print mt-4"><Icon name="printer" className="h-3.5 w-3.5" /> Print receipt</button>
            </section>
          )}
        </div>
      </div>

      <Modal open={confirmCancel} onClose={() => setConfirmCancel(false)} title="Cancel this booking?">
        <p className="text-sm text-muted">{booking.trackingNumber} will be marked as cancelled. This cannot be undone.</p>
        <div className="mt-6 flex justify-end gap-3">
          <button className="btn-ghost" onClick={() => setConfirmCancel(false)}>Keep booking</button>
          <button className="btn !bg-red-600 !text-white" disabled={busy} onClick={() => changeStatus("Cancelled")}>Yes, cancel</button>
        </div>
      </Modal>
    </div>
  );
}
