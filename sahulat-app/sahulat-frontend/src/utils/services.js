export const SERVICES = [
  {
    key: "Home Services", label: "Home services", icon: "wrench",
    chip: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300",
    bar: "bg-amber-500", hex: "#F59E0B",
    blurb: "AC, plumbing, electrical and cleaning",
    prices: [800, 1500, 2500, 4000],
  },
  {
    key: "Health", label: "Health", icon: "heart",
    chip: "bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300",
    bar: "bg-rose-500", hex: "#F43F5E",
    blurb: "Doctor and lab appointments",
    prices: [500, 1000, 2000, 3500],
  },
  {
    key: "Bills", label: "Bills", icon: "bolt",
    chip: "bg-sky-100 text-sky-800 dark:bg-sky-400/15 dark:text-sky-300",
    bar: "bg-sky-500", hex: "#0EA5E9",
    blurb: "Utility bills paid for you",
    prices: [500, 1000, 2500, 5000],
  },
  {
    key: "Tutoring", label: "Tutoring", icon: "book",
    chip: "bg-violet-100 text-violet-800 dark:bg-violet-400/15 dark:text-violet-300",
    bar: "bg-violet-500", hex: "#8B5CF6",
    blurb: "Home tutors for every class",
    prices: [1000, 1500, 2500, 4000],
  },
];

export const serviceFor = (key) =>
  SERVICES.find((s) => s.key === key) || {
    key, label: key, icon: "sparkle",
    chip: "bg-slate-100 text-slate-700 dark:bg-slate-400/15 dark:text-slate-300",
    bar: "bg-slate-500", hex: "#64748B", blurb: "", prices: [500, 1000, 1500, 2500],
  };

export const AREAS = ["DHA", "Clifton", "Gulshan-e-Iqbal", "North Nazimabad", "Bahria Town"];

export const STATUS_ORDER = ["Requested", "Accepted", "On the way", "In Progress", "Completed"];

export const initials = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("") || "S";

export const rs = (n) => `Rs ${Number(n || 0).toLocaleString()}`;

// yyyy-MM-ddTHH:mm in local time, the format datetime-local inputs expect
export const toLocalInput = (d) => {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export const fmtDateTime = (d) =>
  new Date(d).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export const dayGroup = (d) => {
  const day = new Date(d);
  const today = new Date();
  const y = new Date();
  y.setDate(today.getDate() - 1);
  if (day.toDateString() === today.toDateString()) return "Today";
  if (day.toDateString() === y.toDateString()) return "Yesterday";
  return "Earlier";
};

export const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};
