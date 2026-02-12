"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type Lead = {
  _id: string;
  name: string;
  email: string;
  source: string;
  createdAt?: string;
  ebookSent?: boolean;
  ebookSentAt?: string;
  followUpStep?: number;
  lastEmailSentAt?: string;
  followUpCompleted?: boolean;
  locale?: string;
};

type ApiResponse = {
  data: Lead[];
  total: number;
  page: number;
  limit: number;
  stats?: {
    total: number;
    today: number;
    last7Days: number;
  };
};

function getNumber(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function AdminLeadsPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState({
    total: 0,
    today: 0,
    last7Days: 0,
  });
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [exportStatus, setExportStatus] = useState<
    "idle" | "loading" | "error"
  >("idle");
  const [searchEmail, setSearchEmail] = useState("");
  const [searchLocale, setSearchLocale] = useState("");

  const page = Math.max(getNumber(searchParams.get("page"), 1), 1);
  const limit = Math.min(
    Math.max(getNumber(searchParams.get("limit"), 10), 1),
    50
  );
  const emailParam = searchParams.get("email") || "";
  const localeParam = searchParams.get("locale") || "";

  const totalPages = useMemo(
    () => Math.max(Math.ceil(total / limit), 1),
    [total, limit]
  );

  useEffect(() => {
    setSearchEmail(emailParam);
    setSearchLocale(localeParam);
  }, [emailParam, localeParam]);

  useEffect(() => {
    let isMounted = true;
    setStatus("loading");

    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", String(limit));
    if (emailParam) params.set("email", emailParam);
    if (localeParam) params.set("locale", localeParam);

    fetch(`/api/admin/leads?${params.toString()}`)
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/admin/login");
          return null;
        }
        if (!res.ok) {
          throw new Error("Failed to fetch leads.");
        }
        return res.json();
      })
      .then((payload: ApiResponse | null) => {
        if (!payload || !isMounted) return;
        setLeads(payload.data || []);
        setTotal(payload.total || 0);
        setStats(
          payload.stats || {
            total: payload.total || 0,
            today: 0,
            last7Days: 0,
          }
        );
        setStatus("idle");
      })
      .catch(() => {
        if (!isMounted) return;
        setStatus("error");
      });

    return () => {
      isMounted = false;
    };
  }, [page, limit, emailParam, router]);

  async function handleExport() {
    setExportStatus("loading");
    try {
      const params = new URLSearchParams();
      if (emailParam) params.set("email", emailParam);
      const response = await fetch(
        `/api/admin/leads/export?${params.toString()}`
      );

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Export failed.");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "leads.csv";
      link.click();
      window.URL.revokeObjectURL(url);
      setExportStatus("idle");
    } catch (error) {
      setExportStatus("error");
    }
  }

  async function handleResend(id: string) {
    await fetch("/api/admin/follow-up/resend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "lead", id }),
    });
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", String(limit));
    if (emailParam) params.set("email", emailParam);
    fetch(`/api/admin/leads?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: ApiResponse | null) => {
        if (!payload) return;
        setLeads(payload.data || []);
        setTotal(payload.total || 0);
      });
  }
  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
  }

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    params.set("page", "1");
    params.set("limit", String(limit));
    if (searchEmail.trim()) {
      params.set("email", searchEmail.trim());
    }
    if (searchLocale.trim()) {
      params.set("locale", searchLocale.trim());
    }
    router.push(`/admin/leads?${params.toString()}`);
  }

  function handleClearSearch() {
    setSearchEmail("");
    setSearchLocale("");
    router.push(`/admin/leads?page=1&limit=${limit}`);
  }

  function buildPageUrl(nextPage: number) {
    const params = new URLSearchParams();
    params.set("page", String(nextPage));
    params.set("limit", String(limit));
    if (emailParam) params.set("email", emailParam);
    if (localeParam) params.set("locale", localeParam);
    return `/admin/leads?${params.toString()}`;
  }

  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold sm:text-3xl">Leads</h1>
            <p className="text-xs text-white/60 sm:text-sm">
              Total leads: {total.toLocaleString()}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="/admin/tenant"
              className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white/70 transition hover:border-white/40 hover:text-white"
            >
              Tenant
            </a>
            <a
              href="/admin/orders"
              className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white/70 transition hover:border-white/40 hover:text-white"
            >
              Orders
            </a>
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <input
                value={searchEmail}
                onChange={(event) => setSearchEmail(event.target.value)}
                placeholder="Search by email"
                className="w-full rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:border-white/40 focus:outline-none"
              />
              <select
                value={searchLocale}
                onChange={(event) => setSearchLocale(event.target.value)}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white focus:border-white/40 focus:outline-none"
              >
                <option value="">All</option>
                <option value="en">EN</option>
                <option value="gu">GU</option>
              </select>
              <button
                type="submit"
                className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:border-white/40"
              >
                Search
              </button>
            </form>
            {emailParam ? (
              <button
                type="button"
                onClick={handleClearSearch}
                className="text-xs font-semibold text-white/60 underline decoration-white/40 underline-offset-4 hover:text-white"
              >
                Clear
              </button>
            ) : null}
            <button
              type="button"
              onClick={handleExport}
              disabled={exportStatus === "loading"}
              className="inline-flex items-center justify-center rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:border-white/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {exportStatus === "loading" ? "Exporting..." : "Export CSV"}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white/70 transition hover:border-white/40 hover:text-white"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-6 py-10 sm:px-10">
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total leads", value: stats.total },
            { label: "Today", value: stats.today },
            { label: "Last 7 days", value: stats.last7Days },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-3xl border border-white/10 bg-white/5 p-5"
            >
              <p className="text-xs uppercase tracking-[0.2em] text-white/50">
                {card.label}
              </p>
              <p className="mt-3 text-3xl font-semibold">
                {card.value.toLocaleString()}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          {status === "loading" ? (
            <div className="space-y-4">
              <div className="h-4 w-full animate-pulse rounded-full bg-white/10" />
              <div className="h-4 w-full animate-pulse rounded-full bg-white/10" />
              <div className="h-4 w-full animate-pulse rounded-full bg-white/10" />
              <div className="h-4 w-full animate-pulse rounded-full bg-white/10" />
            </div>
          ) : status === "error" ? (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-6 py-8 text-sm text-rose-100">
              Unable to load leads. Please refresh and try again.
            </div>
          ) : leads.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 px-6 py-12 text-center text-sm text-white/60">
              No leads yet. Your captured leads will appear here.
            </div>
          ) : (
            <>
              <div className="space-y-4 md:hidden">
                {leads.map((lead) => (
                  <div
                    key={lead._id}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-white">{lead.name}</p>
                      <span className="text-xs text-white/50">
                        {lead.createdAt
                          ? new Date(lead.createdAt).toLocaleDateString()
                          : "--"}
                      </span>
                    </div>
                    <p className="mt-2 text-white/70">{lead.email}</p>
                    <p className="mt-1 text-xs text-white/50">
                      Source: {lead.source}
                    </p>
                    <p className="mt-1 text-xs text-white/50">
                      Language: {(lead.locale || "en").toUpperCase()}
                    </p>
                    <p className="mt-2 text-xs text-white/60">
                      Ebook: {lead.ebookSent ? "Sent" : "Pending"}
                    </p>
                    <p className="mt-1 text-xs text-white/50">
                      Follow-up: {lead.followUpCompleted ? "Complete" : "Active"}
                    </p>
                    <p className="mt-1 text-xs text-white/50">
                      Last email:{" "}
                      {lead.lastEmailSentAt
                        ? new Date(lead.lastEmailSentAt).toLocaleDateString()
                        : "—"}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleResend(lead._id)}
                      className="mt-3 rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-white/70 transition hover:border-white/40 hover:text-white"
                    >
                      Send next follow-up
                    </button>
                  </div>
                ))}
              </div>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="text-xs uppercase tracking-[0.2em] text-white/50">
                    <tr>
                      <th className="pb-4">Name</th>
                      <th className="pb-4">Email</th>
                      <th className="pb-4">Source</th>
                      <th className="pb-4">Language</th>
                      <th className="pb-4">Date</th>
                      <th className="pb-4">Ebook</th>
                      <th className="pb-4">Follow-up</th>
                      <th className="pb-4">Last Email</th>
                      <th className="pb-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="text-white/80">
                    {leads.map((lead) => (
                      <tr key={lead._id} className="border-t border-white/10">
                        <td className="py-4 font-semibold text-white">
                          {lead.name}
                        </td>
                        <td className="py-4">{lead.email}</td>
                        <td className="py-4">{lead.source}</td>
                        <td className="py-4 text-xs">
                          {(lead.locale || "en").toUpperCase()}
                        </td>
                        <td className="py-4 text-white/60">
                          {lead.createdAt
                            ? new Date(lead.createdAt).toLocaleDateString()
                            : "--"}
                        </td>
                        <td className="py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              lead.ebookSent
                                ? "bg-emerald-400/20 text-emerald-200"
                                : "bg-amber-400/20 text-amber-200"
                            }`}
                          >
                            {lead.ebookSent ? "Sent" : "Pending"}
                          </span>
                        </td>
                        <td className="py-4 text-xs">
                          {lead.followUpCompleted ? "Complete" : "Active"}
                        </td>
                        <td className="py-4 text-white/60">
                          {lead.lastEmailSentAt
                            ? new Date(lead.lastEmailSentAt).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="py-4">
                          <button
                            type="button"
                            onClick={() => handleResend(lead._id)}
                            className="rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-white/70 transition hover:border-white/40 hover:text-white"
                          >
                            Send next
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between text-sm">
          <span className="text-white/60">
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-3">
            <a
              href={buildPageUrl(page - 1)}
              className={`rounded-full border px-4 py-2 transition ${
                hasPrev
                  ? "border-white/20 text-white hover:border-white/40"
                  : "border-white/10 text-white/30 pointer-events-none"
              }`}
            >
              Previous
            </a>
            <a
              href={buildPageUrl(page + 1)}
              className={`rounded-full border px-4 py-2 transition ${
                hasNext
                  ? "border-white/20 text-white hover:border-white/40"
                  : "border-white/10 text-white/30 pointer-events-none"
              }`}
            >
              Next
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLeadsPage() {
  return (
    <Suspense>
      <AdminLeadsPageInner />
    </Suspense>
  );
}
