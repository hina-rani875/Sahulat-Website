import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import api, { errorMessage } from "../api/client.js";
import { useToast } from "../context/ToastContext.jsx";
import Icon from "../components/Icon.jsx";
import ServiceBadge from "../components/ServiceBadge.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { btn, card, errorText, label } from "../utils/ui.js";

const DOC_TYPES = ["CNIC", "Certificate", "License", "Other"];

const STATUS_UI = {
  pending: { text: "Under review", tone: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300", step: 1 },
  verified: { text: "Verified", tone: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300", step: 2 },
  rejected: { text: "Rejected", tone: "bg-red-100 text-red-700 dark:bg-red-400/15 dark:text-red-300", step: 1 },
};

const STEPS = ["Upload documents", "Admin review", "Verified badge"];

export default function ProviderApply() {
  const toast = useToast();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const fileRef = useRef(null);
  const { register, handleSubmit, reset, watch, formState: { isSubmitting } } = useForm({
    defaultValues: { docType: "CNIC" },
  });
  const docType = watch("docType");
  const files = watch("documents");
  const { ref: regRef, ...docsReg } = register("documents", { required: true });

  const load = () =>
    api.get("/providers/me").then((r) => setProfile(r.data)).catch((e) => setError(errorMessage(e)));

  useEffect(() => { load(); }, []);

  const onSubmit = async (v) => {
    setError("");
    const form = new FormData();
    form.append("docType", v.docType);
    Array.from(v.documents || []).forEach((file) => form.append("documents", file));
    try {
      await api.post("/providers/apply", form);
      toast("Documents submitted. An admin will review them.");
      reset({ docType: "CNIC" });
      load();
    } catch (err) {
      setError(errorMessage(err));
      toast(errorMessage(err), "error");
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    if (!e.dataTransfer.files?.length || !fileRef.current) return;
    fileRef.current.files = e.dataTransfer.files;
    fileRef.current.dispatchEvent(new Event("change", { bubbles: true }));
  };

  const status = profile ? STATUS_UI[profile.verificationStatus] : null;
  const chosen = Array.from(files || []);

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <PageHeader kicker="Provider" title="Verification" text="Verified providers get a badge that customers can see." />

      {profile && (
        <section className="card animate-rise space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ServiceBadge category={profile.category} size="h-12 w-12" />
              <div>
                <p className="text-xs text-muted">Your service</p>
                <p className="font-display text-xl font-semibold">{profile.category}</p>
              </div>
            </div>
            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${status.tone}`}>{status.text}</span>
          </div>

          <ol className="grid grid-cols-3 gap-2">
            {STEPS.map((s, i) => (
              <li key={s} className="text-center">
                <div className={`mx-auto grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${i <= status.step ? "bg-primary text-onprimary" : "border-2 border-line text-muted"}`}>
                  {i < status.step || (i === 2 && status.step === 2) ? "✓" : i + 1}
                </div>
                <p className={`mt-2 text-xs ${i <= status.step ? "font-semibold" : "text-muted"}`}>{s}</p>
              </li>
            ))}
          </ol>

          {profile.rejectionReason && (
            <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">Reason: {profile.rejectionReason}</p>
          )}
          <p className="text-sm text-muted">{profile.documents.length} document(s) uploaded</p>
        </section>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className={`${card} animate-rise space-y-6`} style={{ animationDelay: "100ms" }}>
        <h2 className="text-xl">Upload documents</h2>
        {error && <p className={errorText}>{error}</p>}

        <div>
          <p className={label}>Document type</p>
          <div className="flex flex-wrap gap-2">
            {DOC_TYPES.map((t) => (
              <label key={t} className={`chip ${docType === t ? "chip-on" : ""}`}>
                <input type="radio" value={t} className="sr-only" {...register("docType")} />
                {t}
              </label>
            ))}
          </div>
        </div>

        <label
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
          className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition duration-200 ${
            drag ? "border-primary bg-tint" : "border-line bg-bg hover:border-primary hover:bg-tint/50"
          }`}
        >
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary text-onprimary transition duration-300 group-hover:-translate-y-1">
            <Icon name="upload" className="h-7 w-7" />
          </span>
          <span className="mt-4 font-semibold">{chosen.length ? `${chosen.length} file(s) selected` : "Choose a file or drop it here"}</span>
          <span className="mt-1 text-xs text-muted">PDF, JPG or PNG, up to 4MB each</span>
          <input
            type="file"
            multiple
            accept=".pdf,.jpg,.jpeg,.png"
            className="sr-only"
            {...docsReg}
            ref={(el) => { regRef(el); fileRef.current = el; }}
          />
        </label>

        {chosen.length > 0 && (
          <ul className="space-y-2">
            {chosen.map((f) => (
              <li key={f.name} className="flex items-center gap-3 rounded-xl bg-sunk px-3 py-2 text-sm">
                <Icon name="file" className="h-4 w-4 text-primary" />
                <span className="flex-1 truncate">{f.name}</span>
                <span className="text-xs text-muted">{(f.size / 1024).toFixed(0)} KB</span>
              </li>
            ))}
          </ul>
        )}

        <button className={`${btn} w-full py-3`} disabled={isSubmitting}>
          {isSubmitting ? "Uploading..." : "Submit documents"}
        </button>
      </form>
    </div>
  );
}
