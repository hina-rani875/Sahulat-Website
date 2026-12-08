export default function PageHeader({ kicker, title, text, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {kicker && <p className="kicker">{kicker}</p>}
        <h1 className="mt-1 text-3xl sm:text-4xl">{title}</h1>
        {text && <p className="mt-2 max-w-xl text-sm text-muted sm:text-base">{text}</p>}
      </div>
      {children && <div className="no-print flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
