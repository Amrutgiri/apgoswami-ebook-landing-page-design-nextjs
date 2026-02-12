"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Tenant = {
  _id: string;
  name: string;
  slug: string;
  domain?: string;
  logo?: string;
  primaryColor?: string;
  ebookTitle?: string;
  ebookPrice?: number;
  ebookAvailable?: boolean;
  paymentKey?: string;
  emailConfig?: Record<string, unknown>;
  planId?: string;
  isActive?: boolean;
  revenue?: number;
  billingStatus?: string;
  maxLeads?: number;
  featureLimits?: Record<string, number>;
};

type Plan = {
  _id: string;
  name: string;
  price: number;
  interval: "monthly" | "yearly";
  active?: boolean;
  planType?: string;
  maxLeads?: number;
  featureLimits?: Record<string, number>;
};

export default function SuperAdminDashboard() {
  const router = useRouter();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [form, setForm] = useState<Partial<Tenant>>({});

  useEffect(() => {
    setStatus("loading");
    Promise.all([fetch("/api/super-admin/tenants"), fetch("/api/super-admin/plans")])
      .then(async ([tenantsRes, plansRes]) => {
        if (tenantsRes.status === 401 || plansRes.status === 401) {
          router.replace("/super-admin/login");
          return null;
        }
        const tenantsPayload = await tenantsRes.json();
        const plansPayload = await plansRes.json();
        setTenants(tenantsPayload.data || []);
        setPlans(plansPayload.data || []);
        setStatus("idle");
      })
      .catch(() => setStatus("error"));
  }, [router]);

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/super-admin/tenants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        featureLimits: form.featureLimits || {},
      }),
    });

    if (response.status === 401) {
      router.replace("/super-admin/login");
      return;
    }

    if (!response.ok) return;
    const payload = await response.json();
    setTenants((prev) => [payload.data, ...prev]);
    setForm({});
  }

  async function toggleTenant(tenant: Tenant) {
    const response = await fetch(`/api/super-admin/tenants/${tenant._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !tenant.isActive }),
    });
    if (!response.ok) return;
    const payload = await response.json();
    setTenants((prev) =>
      prev.map((item) => (item._id === tenant._id ? payload.data : item))
    );
  }

  async function handleLogout() {
    await fetch("/api/super-admin/logout", { method: "POST" });
    router.replace("/super-admin/login");
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold sm:text-3xl">Super Admin</h1>
            <p className="text-xs text-white/60 sm:text-sm">
              Manage tenants, plans, and revenue.
            </p>
          </div>
          <div className="flex gap-3">
            <a
              href="/super-admin/plans"
              className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white/70 transition hover:border-white/40 hover:text-white"
            >
              Plans
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white/70 transition hover:border-white/40 hover:text-white"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-6 py-10 sm:px-10">
        {status === "error" ? (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-6 py-8 text-sm text-rose-100">
            Unable to load tenants.
          </div>
        ) : (
          <div className="space-y-8">
            <form
              onSubmit={handleCreate}
              className="rounded-3xl border border-white/10 bg-white/5 p-6"
            >
              <div className="mb-6">
                <h2 className="text-lg font-semibold">Create tenant</h2>
                <p className="text-sm text-white/60">All fields available.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { key: "name", label: "Name" },
                  { key: "slug", label: "Slug" },
                  { key: "domain", label: "Domain" },
                  { key: "logo", label: "Logo URL" },
                  { key: "primaryColor", label: "Primary color" },
                  { key: "ebookTitle", label: "Ebook title" },
                  { key: "ebookPrice", label: "Ebook price" },
                  { key: "ebookUrl", label: "Ebook URL" },
                  { key: "paymentKey", label: "Payment key" },
                  { key: "planId", label: "Plan ID" },
                  { key: "billingStatus", label: "Billing status" },
                  { key: "maxLeads", label: "Max leads" },
                ].map((field) => (
                  <div key={field.key}>
                    <label className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
                      {field.label}
                    </label>
                    <input
                      value={(form as any)[field.key] || ""}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          [field.key]: event.target.value,
                        }))
                      }
                      className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
                    />
                  </div>
                ))}
                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
                    Feature limits (JSON)
                  </label>
                  <textarea
                    rows={3}
                    value={JSON.stringify(form.featureLimits || {})}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        featureLimits: event.target.value
                          ? JSON.parse(event.target.value)
                          : {},
                      }))
                    }
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-3 pt-6">
                  <input
                    type="checkbox"
                    checked={form.ebookAvailable ?? true}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        ebookAvailable: event.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded border-white/30 bg-white/10"
                  />
                  <span className="text-sm text-white/70">Ebook available</span>
                </div>
              </div>
              <button
                type="submit"
                className="mt-6 w-full rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-slate-100"
              >
                Create tenant
              </button>
            </form>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Tenants</h2>
                <span className="text-xs text-white/60">
                  {tenants.length} total
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px] text-left text-sm">
                  <thead className="text-xs uppercase tracking-[0.2em] text-white/50">
                    <tr>
                      <th className="pb-4">Name</th>
                      <th className="pb-4">Domain</th>
                      <th className="pb-4">Plan</th>
                      <th className="pb-4">Max Leads</th>
                      <th className="pb-4">Billing</th>
                      <th className="pb-4">Revenue</th>
                      <th className="pb-4">Status</th>
                      <th className="pb-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="text-white/80">
                    {tenants.map((tenant) => (
                      <tr key={tenant._id} className="border-t border-white/10">
                        <td className="py-4 font-semibold text-white">
                          {tenant.name}
                        </td>
                        <td className="py-4">{tenant.domain || tenant.slug}</td>
                        <td className="py-4">
                          {plans.find((plan) => plan._id === tenant.planId)?.name || "—"}
                        </td>
                        <td className="py-4">{tenant.maxLeads ?? "—"}</td>
                        <td className="py-4">{tenant.billingStatus || "trial"}</td>
                        <td className="py-4">
                          ₹{(Number(tenant.revenue || 0) / 100).toFixed(2)}
                        </td>
                        <td className="py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              tenant.isActive
                                ? "bg-emerald-400/20 text-emerald-200"
                                : "bg-amber-400/20 text-amber-200"
                            }`}
                          >
                            {tenant.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="py-4">
                          <button
                            type="button"
                            onClick={() => toggleTenant(tenant)}
                            className="rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-white/70 transition hover:border-white/40 hover:text-white"
                          >
                            {tenant.isActive ? "Deactivate" : "Activate"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
