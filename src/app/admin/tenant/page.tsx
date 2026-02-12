"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type TenantData = {
  name?: string;
  slug?: string;
  domain?: string;
  logo?: string;
  primaryColor?: string;
  ebookTitle?: string;
  ebookPrice?: number;
  ebookAvailable?: boolean;
  ebookUrl?: string;
  ebookFilePath?: string;
};

export default function TenantAdminPage() {
  const router = useRouter();
  const [tenant, setTenant] = useState<TenantData>({});
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [saveStatus, setSaveStatus] = useState<"idle" | "loading" | "error">(
    "idle"
  );
  const [uploadStatus, setUploadStatus] = useState<
    "idle" | "loading" | "error"
  >("idle");

  useEffect(() => {
    setStatus("loading");
    fetch("/api/admin/tenant")
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/admin/login");
          return null;
        }
        if (!res.ok) throw new Error("Failed to load tenant.");
        return res.json();
      })
      .then((payload) => {
        if (!payload) return;
        setTenant(payload.data || {});
        setStatus("idle");
      })
      .catch(() => {
        setStatus("error");
      });
  }, [router]);

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveStatus("loading");

    try {
      const response = await fetch("/api/admin/tenant", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ebookTitle: tenant.ebookTitle,
          ebookPrice: tenant.ebookPrice,
          ebookAvailable: tenant.ebookAvailable,
          ebookUrl: tenant.ebookUrl,
        }),
      });

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) throw new Error("Save failed.");

      const payload = await response.json();
      setTenant(payload.data || tenant);
      setSaveStatus("idle");
    } catch (error) {
      setSaveStatus("error");
    }
  }

  async function handleUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fileInput = form.querySelector("input[type='file']") as HTMLInputElement;
    if (!fileInput?.files?.length) return;

    setUploadStatus("loading");

    try {
      const formData = new FormData();
      formData.append("file", fileInput.files[0]);

      const response = await fetch("/api/admin/tenant/upload", {
        method: "POST",
        body: formData,
      });

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) throw new Error("Upload failed.");

      const payload = await response.json();
      setTenant(payload.data || tenant);
      fileInput.value = "";
      setUploadStatus("idle");
    } catch (error) {
      setUploadStatus("error");
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold sm:text-3xl">Tenant</h1>
            <p className="text-xs text-white/60 sm:text-sm">
              Manage ebook settings and branding.
            </p>
          </div>
          <div className="flex gap-3">
            <a
              href="/admin/leads"
              className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white/70 transition hover:border-white/40 hover:text-white"
            >
              Leads
            </a>
            <a
              href="/admin/orders"
              className="rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white/70 transition hover:border-white/40 hover:text-white"
            >
              Orders
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-4xl px-6 py-10 sm:px-10">
        {status === "loading" ? (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="h-5 w-40 animate-pulse rounded-full bg-white/10" />
          </div>
        ) : status === "error" ? (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-6 py-8 text-sm text-rose-100">
            Unable to load tenant settings.
          </div>
        ) : (
          <div className="space-y-8">
            <form
              onSubmit={handleSave}
              className="rounded-3xl border border-white/10 bg-white/5 p-6"
            >
              <div className="mb-6">
                <h2 className="text-lg font-semibold">Ebook Details</h2>
                <p className="text-sm text-white/60">
                  Update the ebook title, price, availability, and URL.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
                    Title
                  </label>
                  <input
                    value={tenant.ebookTitle || ""}
                    onChange={(event) =>
                      setTenant((prev) => ({
                        ...prev,
                        ebookTitle: event.target.value,
                      }))
                    }
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
                      Price
                    </label>
                    <input
                      type="number"
                      value={tenant.ebookPrice ?? ""}
                      onChange={(event) =>
                        setTenant((prev) => ({
                          ...prev,
                          ebookPrice: Number(event.target.value),
                        }))
                      }
                      className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-3 pt-6">
                    <input
                      type="checkbox"
                      checked={tenant.ebookAvailable ?? true}
                      onChange={(event) =>
                        setTenant((prev) => ({
                          ...prev,
                          ebookAvailable: event.target.checked,
                        }))
                      }
                      className="h-4 w-4 rounded border-white/30 bg-white/10"
                    />
                    <span className="text-sm text-white/70">
                      Ebook available
                    </span>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
                    Ebook URL
                  </label>
                  <input
                    value={tenant.ebookUrl || ""}
                    onChange={(event) =>
                      setTenant((prev) => ({
                        ...prev,
                        ebookUrl: event.target.value,
                      }))
                    }
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-white/40 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saveStatus === "loading"}
                className="mt-6 w-full rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saveStatus === "loading" ? "Saving..." : "Save changes"}
              </button>
            </form>

            <form
              onSubmit={handleUpload}
              className="rounded-3xl border border-white/10 bg-white/5 p-6"
            >
              <div className="mb-6">
                <h2 className="text-lg font-semibold">Upload Ebook</h2>
                <p className="text-sm text-white/60">
                  Upload a new ebook file. The URL will update automatically.
                </p>
              </div>
              <input
                type="file"
                accept="application/pdf"
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white"
              />
              <button
                type="submit"
                disabled={uploadStatus === "loading"}
                className="mt-4 w-full rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:border-white/40 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {uploadStatus === "loading" ? "Uploading..." : "Upload PDF"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
