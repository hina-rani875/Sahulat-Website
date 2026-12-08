const TONE = {
  Requested: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300",
  Accepted: "bg-sky-100 text-sky-800 dark:bg-sky-400/15 dark:text-sky-300",
  "On the way": "bg-indigo-100 text-indigo-800 dark:bg-indigo-400/15 dark:text-indigo-300",
  "In Progress": "bg-violet-100 text-violet-800 dark:bg-violet-400/15 dark:text-violet-300",
  Completed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300",
  Cancelled: "bg-red-100 text-red-700 dark:bg-red-400/15 dark:text-red-300",
};

export default function StatusBadge({ status }) {
  const active = status !== "Completed" && status !== "Cancelled";
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${TONE[status] || "bg-sunk text-muted"}`}>
      <span className={`h-1.5 w-1.5 rounded-full bg-current ${active ? "animate-pulse" : ""}`} />
      {status}
    </span>
  );
}
