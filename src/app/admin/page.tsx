"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const STORAGE_KEY = "admin_api_key";

export default function AdminLoginPage() {
  const router = useRouter();
  const [adminKey, setAdminKey] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const storedKey = window.localStorage.getItem(STORAGE_KEY);
    if (storedKey) {
      router.replace("/admin/leads");
    }
  }, [router]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!adminKey.trim()) {
      setError("Please enter the admin key.");
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, adminKey.trim());
    router.push("/admin/leads");
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-3xl items-center px-6 py-16 sm:px-10">
        <div className="w-full rounded-3xl border border-white/10 bg-white/5 p-10 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-white/50">
            Admin access
          </p>
          <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">
            Enter your admin key
          </h1>
          <p className="mt-4 text-white/70">
            This dashboard is protected. Provide the admin key to continue.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <input
              value={adminKey}
              onChange={(event) => setAdminKey(event.target.value)}
              type="password"
              placeholder="Admin key"
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-white/40 focus:outline-none"
            />
            {error ? (
              <p className="text-sm text-rose-200">{error}</p>
            ) : null}
            <button
              type="submit"
              className="w-full rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-slate-100"
            >
              Continue
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
