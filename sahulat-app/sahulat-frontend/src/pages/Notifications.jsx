import { useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../api/client.js";
import usePolling from "../hooks/usePolling.js";
import { useToast } from "../context/ToastContext.jsx";
import Icon from "../components/Icon.jsx";
import EmptyState from "../components/EmptyState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { dayGroup } from "../utils/services.js";
import { btnOutline, errorText } from "../utils/ui.js";

const GROUPS = ["Today", "Yesterday", "Earlier"];

export default function Notifications() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("all");

  const load = async () => {
    try {
      const { data } = await api.get("/notifications");
      setItems(data);
      setError("");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  usePolling(load, 10000, []);

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    load();
  };

  const markAll = async () => {
    await api.patch("/notifications/read-all");
    toast("All notifications marked as read");
    load();
  };

  const unreadCount = items.filter((n) => !n.read).length;
  const list = tab === "unread" ? items.filter((n) => !n.read) : items;

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <PageHeader kicker="Inbox" title="Notifications" text={`${unreadCount} unread`}>
        {unreadCount > 0 && <button className={btnOutline} onClick={markAll}><Icon name="check" className="h-4 w-4" /> Mark all as read</button>}
      </PageHeader>

      <div className="flex gap-2">
        <button className={`chip ${tab === "all" ? "chip-on" : ""}`} onClick={() => setTab("all")}>All ({items.length})</button>
        <button className={`chip ${tab === "unread" ? "chip-on" : ""}`} onClick={() => setTab("unread")}>Unread ({unreadCount})</button>
      </div>

      {error && <p className={errorText}>{error}</p>}

      {list.length === 0 && (
        <EmptyState icon="bell" title={tab === "unread" ? "You're all caught up" : "No notifications yet"} text="Updates about your bookings will show up here." />
      )}

      {GROUPS.map((g) => {
        const rows = list.filter((n) => dayGroup(n.createdAt) === g);
        if (!rows.length) return null;
        return (
          <section key={g} className="space-y-3">
            <p className="kicker">{g}</p>
            {rows.map((n, i) => (
              <div
                key={n._id}
                className={`card animate-rise flex gap-4 py-4 ${n.read ? "opacity-70" : "border-accent/60 bg-accent/10"}`}
                style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
              >
                <span className={`mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full ${n.read ? "bg-sunk text-muted" : "bg-accent text-[#2a1c06]"}`}>
                  <Icon name="bell" className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{n.message}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                    <span>{new Date(n.createdAt).toLocaleString()}</span>
                    {n.booking && <Link to={`/bookings/${n.booking}`} className="font-semibold text-primary hover:underline">View booking</Link>}
                    {!n.read && <button onClick={() => markRead(n._id)} className="font-semibold text-primary hover:underline">Mark as read</button>}
                  </div>
                </div>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}
