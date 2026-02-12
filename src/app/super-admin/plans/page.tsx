"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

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

export default function PlansPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [form, setForm] = useState<Partial<Plan>>({
    interval: "monthly",
    planType: "starter",
    active: true,
    maxLeads: 1000,
  });

  useEffect(() => {
    fetch("/api/super-admin/plans")
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/super-admin/login");
          return null;
        }
        if (!res.ok) throw new Error("Failed to load plans.");
        return res.json();
      })
      .then((payload) => {
        if (!payload) return;
        setPlans(payload.data || []);
      });
  }, [router]);

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/super-admin/plans", {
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
    setPlans((prev) => [payload.data, ...prev]);
    setForm({ interval: "monthly", planType: "starter", active: true, maxLeads: 1000 });
  }

  async function togglePlan(plan: Plan) {
    const response = await fetch(`/api/super-admin/plans/${plan._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !plan.active }),
    });
    if (!response.ok) return;
    const payload = await response.json();
    setPlans((prev) =>
      prev.map((item) => (item._id === plan._id ? payload.data : item))
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold sm:text-3xl">Plans</h1>
            <p className="text-xs text-white/60 sm:text-sm">
              Manage subscription plans.
            </p>
          </div>
          <a
            href="/super-admin"
            className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white/70 transition hover:border-white/40 hover:text-white"
          >
            Back to dashboard
          </a>
        </div>
      </div>

      <div className="mx-auto w-full max-w-5xl px-6 py-10 sm:px-10">
        <form
          onSubmit={handleCreate}
          className="rounded-3xl border border-white/10 bg-white/5 p-6"
        >
          <div className="mb-6">
            <h2 className="text-lg font-semibold">Create plan</h2>
            <p className="text-sm text-white/60">Add a new plan.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
                Name
              </label>
              <input
                value={form.name || ""}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, name: event.target.value }))
                }
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
                Price
              </label>
              <input
                type="number"
                value={form.price ?? ""}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    price: Number(event.target.value),
                  }))
                }
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
                Interval
              </label>
              <select
                value={form.interval}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    interval: event.target.value as "monthly" | "yearly",
                  }))
                }
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
              >
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
                Plan type
              </label>
              <select
                value={form.planType}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    planType: event.target.value,
                  }))
                }
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
              >
                <option value="starter">Starter</option>
                <option value="growth">Growth</option>
                <option value="enterprise">Enterprise</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
                Max leads
              </label>
              <input
                type="number"
                value={form.maxLeads ?? ""}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    maxLeads: Number(event.target.value),
                  }))
                }
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-3">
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
          </div>
          <button
            type="submit"
            className="mt-6 w-full rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-slate-100"
          >
            Create plan
          </button>
        </form>

        <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Plans</h2>
            <span className="text-xs text-white/60">{plans.length} total</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="text-xs uppercase tracking-[0.2em] text-white/50">
                <tr>
                  <th className="pb-4">Name</th>
                  <th className="pb-4">Price</th>
                  <th className="pb-4">Interval</th>
                  <th className="pb-4">Type</th>
                  <th className="pb-4">Max leads</th>
                  <th className="pb-4">Status</th>
                  <th className="pb-4">Action</th>
                </tr>
              </thead>
              <tbody className="text-white/80">
                {plans.map((plan) => (
                  <tr key={plan._id} className="border-t border-white/10">
                    <td className="py-4 font-semibold text-white">
                      {plan.name}
                    </td>
                    <td className="py-4">₹{plan.price}</td>
                    <td className="py-4">{plan.interval}</td>
                    <td className="py-4">{plan.planType}</td>
                    <td className="py-4">{plan.maxLeads ?? "—"}</td>
                    <td className="py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          plan.active
                            ? "bg-emerald-400/20 text-emerald-200"
                            : "bg-amber-400/20 text-amber-200"
                        }`}
                      >
                        {plan.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-4">
                      <button
                        type="button"
                        onClick={() => togglePlan(plan)}
                        className="rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-white/70 transition hover:border-white/40 hover:text-white"
                      >
                        {plan.active ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
