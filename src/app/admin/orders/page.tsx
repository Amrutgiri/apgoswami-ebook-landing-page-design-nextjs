"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type Order = {
  _id: string;
  name: string;
  email: string;
  amount: number;
  status: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  createdAt?: string;
  followUpStep?: number;
  lastEmailSentAt?: string;
  followUpCompleted?: boolean;
  invoiceNumber?: string;
};

type ApiResponse = {
  data: Order[];
  total: number;
  page: number;
  limit: number;
};

function getNumber(value: string | null, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function AdminOrdersPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [exportStatus, setExportStatus] = useState<
    "idle" | "loading" | "error"
  >("idle");

  const page = Math.max(getNumber(searchParams.get("page"), 1), 1);
  const limit = Math.min(
    Math.max(getNumber(searchParams.get("limit"), 10), 1),
    50
  );

  const totalPages = useMemo(
    () => Math.max(Math.ceil(total / limit), 1),
    [total, limit]
  );

  useEffect(() => {
    let isMounted = true;
    setStatus("loading");

    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", String(limit));

    fetch(`/api/admin/orders?${params.toString()}`)
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/admin/login");
          return null;
        }
        if (!res.ok) {
          throw new Error("Failed to fetch orders.");
        }
        return res.json();
      })
      .then((payload: ApiResponse | null) => {
        if (!payload || !isMounted) return;
        setOrders(payload.data || []);
        setTotal(payload.total || 0);
        setStatus("idle");
      })
      .catch(() => {
        if (!isMounted) return;
        setStatus("error");
      });

    return () => {
      isMounted = false;
    };
  }, [page, limit, router]);

  async function handleExport() {
    setExportStatus("loading");
    try {
      const response = await fetch("/api/admin/orders/export");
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
      link.download = "orders.csv";
      link.click();
      window.URL.revokeObjectURL(url);
      setExportStatus("idle");
    } catch (error) {
      setExportStatus("error");
    }
  }

  async function handleInvoiceDownload(id: string) {
    const response = await fetch(`/api/admin/orders/invoice?orderId=${id}`);
    if (response.status === 401) {
      router.replace("/admin/login");
      return;
    }
    if (!response.ok) {
      return;
    }
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "invoice.pdf";
    link.click();
    window.URL.revokeObjectURL(url);
  }

  async function handleResend(id: string) {
    await fetch("/api/admin/follow-up/resend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "order", id }),
    });
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", String(limit));
    fetch(`/api/admin/orders?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: ApiResponse | null) => {
        if (!payload) return;
        setOrders(payload.data || []);
        setTotal(payload.total || 0);
      });
  }
  function buildPageUrl(nextPage: number) {
    const params = new URLSearchParams();
    params.set("page", String(nextPage));
    params.set("limit", String(limit));
    return `/admin/orders?${params.toString()}`;
  }

  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold sm:text-3xl">Orders</h1>
            <p className="text-xs text-white/60 sm:text-sm">
              Total orders: {total.toLocaleString()}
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
              href="/admin/leads"
              className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white/70 transition hover:border-white/40 hover:text-white"
            >
              Leads
            </a>
            <button
              type="button"
              onClick={handleExport}
              disabled={exportStatus === "loading"}
              className="inline-flex items-center justify-center rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:border-white/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {exportStatus === "loading" ? "Exporting..." : "Export CSV"}
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-6 py-10 sm:px-10">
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
              Unable to load orders. Please refresh and try again.
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 px-6 py-12 text-center text-sm text-white/60">
              No paid orders yet.
            </div>
          ) : (
            <>
              <div className="space-y-4 md:hidden">
                {orders.map((order) => (
                  <div
                    key={order._id}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-white">{order.name}</p>
                      <span className="text-xs text-white/50">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString()
                          : "--"}
                      </span>
                    </div>
                    <p className="mt-2 text-white/70">{order.email}</p>
                    <p className="mt-1 text-xs text-white/50">
                      Amount: ₹{order.amount}
                    </p>
                    <p className="mt-1 text-xs text-white/50">
                      Status: {order.status}
                    </p>
                    <p className="mt-1 text-xs text-white/50">
                      Invoice: {order.invoiceNumber || "—"}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleInvoiceDownload(order._id)}
                      className="mt-3 rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-white/70 transition hover:border-white/40 hover:text-white"
                    >
                      Download invoice
                    </button>
                    <p className="mt-1 text-xs text-white/50">
                      Follow-up: {order.followUpCompleted ? "Complete" : "Active"}
                    </p>
                    <p className="mt-1 text-xs text-white/50">
                      Last email:{" "}
                      {order.lastEmailSentAt
                        ? new Date(order.lastEmailSentAt).toLocaleDateString()
                        : "—"}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleResend(order._id)}
                      className="mt-3 rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-white/70 transition hover:border-white/40 hover:text-white"
                    >
                      Send next follow-up
                    </button>
                  </div>
                ))}
              </div>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[840px] text-left text-sm">
                  <thead className="text-xs uppercase tracking-[0.2em] text-white/50">
                    <tr>
                      <th className="pb-4">Name</th>
                      <th className="pb-4">Email</th>
                      <th className="pb-4">Amount</th>
                      <th className="pb-4">Status</th>
                      <th className="pb-4">Invoice</th>
                      <th className="pb-4">Date</th>
                      <th className="pb-4">Follow-up</th>
                      <th className="pb-4">Last Email</th>
                      <th className="pb-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="text-white/80">
                    {orders.map((order) => (
                      <tr key={order._id} className="border-t border-white/10">
                        <td className="py-4 font-semibold text-white">
                          {order.name}
                        </td>
                        <td className="py-4">{order.email}</td>
                        <td className="py-4">₹{order.amount}</td>
                        <td className="py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              order.status === "PAID"
                                ? "bg-emerald-400/20 text-emerald-200"
                                : "bg-amber-400/20 text-amber-200"
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="py-4 text-white/70">
                          {order.invoiceNumber || "—"}
                        </td>
                        <td className="py-4 text-white/60">
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString()
                            : "--"}
                        </td>
                        <td className="py-4 text-xs">
                          {order.followUpCompleted ? "Complete" : "Active"}
                        </td>
                        <td className="py-4 text-white/60">
                          {order.lastEmailSentAt
                            ? new Date(order.lastEmailSentAt).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="py-4">
                          <button
                            type="button"
                            onClick={() => handleResend(order._id)}
                            className="rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-white/70 transition hover:border-white/40 hover:text-white"
                          >
                            Send next
                          </button>
                          <button
                            type="button"
                            onClick={() => handleInvoiceDownload(order._id)}
                            className="ml-2 rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-white/70 transition hover:border-white/40 hover:text-white"
                          >
                            Invoice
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

export default function AdminOrdersPage() {
  return (
    <Suspense>
      <AdminOrdersPageInner />
    </Suspense>
  );
}
