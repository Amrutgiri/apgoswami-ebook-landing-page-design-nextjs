export const metadata = {
  title: "Thank You",
  description:
    "Thank you for joining the Focused Reader list. Your ebook delivery is on the way.",
};

export default function ThankYouPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center px-6 py-16 sm:px-10">
        <div className="w-full rounded-3xl border border-white/10 bg-white/5 p-10 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-white/50">
            Thank you
          </p>
          <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">
            Your request was received.
          </h1>
          <p className="mt-4 text-white/70">
            We are delivering your ebook access now. Please check your inbox
            within the next few minutes. If you do not see it, check your spam
            folder or reach out to us directly.
          </p>
          <div className="mt-6 rounded-2xl border border-white/10 bg-slate-900/70 px-6 py-4 text-left text-sm text-white/70">
            <p className="font-semibold text-white">Need support?</p>
            <p className="mt-2">
              Email{" "}
              <a
                href="mailto:support@focusedreader.com"
                className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:text-white/90"
              >
                support@focusedreader.com
              </a>{" "}
              and we will help within 24 hours.
            </p>
          </div>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="/"
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-slate-100"
            >
              Return to homepage
            </a>
          </div>
          <p className="mt-4 text-xs text-white/50">
            We respect your inbox and only send high-value updates.
          </p>
        </div>
      </div>
    </div>
  );
}
