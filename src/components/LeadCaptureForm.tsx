"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const emailPattern = /^\S+@\S+\.\S+$/;

const initialState = {
  name: "",
  email: "",
  source: "ebook-landing",
  company: "",
};

type LeadCaptureFormCopy = {
  eyebrow: string;
  title: string;
  body: string;
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  companyLabel: string;
  companyPlaceholder: string;
  submitIdle: string;
  submitLoading: string;
  success: string;
  errorGeneric: string;
  errorUnknown: string;
  errorName: string;
  errorEmail: string;
  errorSource: string;
  errorSpam: string;
  noSpam: string;
};

const defaultCopy: LeadCaptureFormCopy = {
  eyebrow: "Get the first chapter free",
  title: "Join the Focused Reader list",
  body: "Download a free chapter and get the templates when they ship.",
  nameLabel: "Name",
  namePlaceholder: "Jordan Rivers",
  emailLabel: "Email",
  emailPlaceholder: "you@email.com",
  companyLabel: "Company",
  companyPlaceholder: "Your company",
  submitIdle: "Send me the chapter",
  submitLoading: "Submitting...",
  success: "Success! Redirecting you now.",
  errorGeneric: "We couldn't submit your request. Please try again.",
  errorUnknown: "Something went wrong. Try again.",
  errorName: "Please enter your full name.",
  errorEmail: "Please enter a valid email address.",
  errorSource: "Source is required.",
  errorSpam: "Spam detected.",
  noSpam: "No spam. Unsubscribe anytime.",
};

export default function LeadCaptureForm({
  copy,
}: {
  copy?: Partial<LeadCaptureFormCopy>;
}) {
  const router = useRouter();
  const [formData, setFormData] = useState(initialState);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [locale, setLocale] = useState("en");
  const text = { ...defaultCopy, ...(copy || {}) };

  const canSubmit = useMemo(() => status !== "loading", [status]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const segment = window.location.pathname.split("/")[1];
    setLocale(segment === "gu" ? "gu" : "en");
  }, []);

  function validate(values: any) {
    const nextErrors: any = {};

    if (!values.name || values.name.trim().length < 2) {
      nextErrors.name = text.errorName;
    }

    if (!values.email || !emailPattern.test(values.email.trim())) {
      nextErrors.email = text.errorEmail;
    }

    if (!values.source || !values.source.trim()) {
      nextErrors.source = text.errorSource;
    }

    if (values.company && values.company.trim()) {
      nextErrors.company = text.errorSpam;
    }

    return nextErrors;
  }

  function trackConversion(payload: any) {
    if (typeof window === "undefined") return;

    const trackingWindow = window as typeof window & {
      gtag?: (...args: any[]) => void;
      dataLayer?: Array<Record<string, unknown>>;
    };

    if (typeof trackingWindow.gtag === "function") {
      trackingWindow.gtag("event", "lead_capture", {
        event_category: "engagement",
        event_label: payload?.source || "ebook-landing",
      });
      return;
    }

    if (Array.isArray(trackingWindow.dataLayer)) {
      trackingWindow.dataLayer.push({
        event: "lead_capture",
        source: payload?.source || "ebook-landing",
      });
    }
  }

  async function handleSubmit(event: any) {
    event.preventDefault();
    setMessage("");

    const nextErrors = validate(formData);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setStatus("error");
      return;
    }

    setStatus("loading");

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          source: formData.source.trim(),
          company: formData.company.trim(),
          locale,
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        setErrors(payload?.fields || {});
        setMessage(payload?.error || text.errorUnknown);
        setStatus("error");
        return;
      }

      trackConversion(formData);
      setStatus("success");
      setMessage(text.success);
      setErrors({});
      setFormData(initialState);
      router.push("/thank-you");
    } catch (error) {
      setStatus("error");
      setMessage(text.errorGeneric);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-white/10 bg-slate-900/80 p-8 shadow-2xl"
    >
      <div className="space-y-3">
        <span className="text-xs uppercase tracking-[0.2em] text-white/50">
          {text.eyebrow}
        </span>
        <h3 className="text-2xl font-semibold text-white">
          {text.title}
        </h3>
        <p className="text-sm text-white/70">
          {text.body}
        </p>
      </div>

      <div className="mt-6 space-y-4">
        <div>
          <label className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
            {text.nameLabel}
          </label>
          <input
            value={formData.name}
            onChange={(event) =>
              setFormData((prev) => ({ ...prev, name: event.target.value }))
            }
            className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-white/40 focus:outline-none"
            placeholder={text.namePlaceholder}
          />
          {errors.name ? (
            <p className="mt-2 text-xs text-rose-200">{errors.name}</p>
          ) : null}
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
            {text.emailLabel}
          </label>
          <input
            value={formData.email}
            onChange={(event) =>
              setFormData((prev) => ({ ...prev, email: event.target.value }))
            }
            className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-white/40 focus:outline-none"
            placeholder={text.emailPlaceholder}
            type="email"
          />
          {errors.email ? (
            <p className="mt-2 text-xs text-rose-200">{errors.email}</p>
          ) : null}
        </div>

        <input type="hidden" name="source" value={formData.source} />
        <div className="hidden">
          <label className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
            {text.companyLabel}
          </label>
          <input
            value={formData.company}
            onChange={(event) =>
              setFormData((prev) => ({ ...prev, company: event.target.value }))
            }
            className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-white/40 focus:outline-none"
            placeholder={text.companyPlaceholder}
            autoComplete="off"
            tabIndex={-1}
          />
        </div>
      </div>

      {message ? (
        <div
          className={`mt-4 rounded-2xl px-4 py-3 text-xs ${
            status === "success"
              ? "bg-emerald-400/20 text-emerald-100"
              : "bg-rose-500/20 text-rose-100"
          }`}
        >
          {message}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={!canSubmit}
        className="mt-6 w-full rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "loading" ? text.submitLoading : text.submitIdle}
      </button>

      <p className="mt-3 text-xs text-white/50">
        {text.noSpam}
      </p>
    </form>
  );
}
