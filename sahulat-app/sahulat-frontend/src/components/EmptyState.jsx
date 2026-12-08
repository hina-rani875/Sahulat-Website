import Icon from "./Icon.jsx";

export default function EmptyState({ icon = "sparkle", title, text, children }) {
  return (
    <div className="card animate-rise flex flex-col items-center border-dashed py-14 text-center shadow-none">
      <span className="animate-bob grid h-16 w-16 place-items-center rounded-2xl bg-tint text-primary">
        <Icon name={icon} className="h-7 w-7" />
      </span>
      <p className="mt-5 font-display text-2xl font-semibold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
