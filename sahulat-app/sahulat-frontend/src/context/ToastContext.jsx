import { createContext, useCallback, useContext, useState } from "react";
import Icon from "../components/Icon.jsx";

const ToastContext = createContext({ push: () => {} });

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);

  const push = useCallback((message, type = "success") => {
    const id = `${Date.now()}-${Math.random()}`;
    setItems((list) => [...list, { id, message, type }]);
    setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 3600);
  }, []);

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="no-print pointer-events-none fixed bottom-24 right-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 lg:bottom-6">
        {items.map((t) => (
          <div
            key={t.id}
            role="status"
            className="animate-slide-in pointer-events-auto flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm font-medium shadow-lift"
          >
            <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${t.type === "error" ? "bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-300" : "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-300"}`}>
              <Icon name={t.type === "error" ? "x" : "check"} className="h-4 w-4" />
            </span>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext).push;
