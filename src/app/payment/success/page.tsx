type PaymentSuccessProps = {
  searchParams?: { orderId?: string };
};

export default function PaymentSuccessPage({ searchParams }: PaymentSuccessProps) {
  const orderId = searchParams?.orderId;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-3xl items-center px-6 py-16 sm:px-10">
        <div className="w-full rounded-3xl border border-white/10 bg-white/5 p-10 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-white/50">
            Payment confirmed
          </p>
          <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">
            Your purchase is complete.
          </h1>
          <p className="mt-4 text-white/70">
            Your ebook has been sent to your email. If you don’t see it within a
            few minutes, check spam or contact support.
          </p>

          <div className="mt-6 rounded-2xl border border-white/10 bg-slate-900/70 px-6 py-4 text-left text-sm text-white/70">
            <p className="font-semibold text-white">Order ID</p>
            <p className="mt-2 break-all text-white/80">
              {orderId || "Unavailable"}
            </p>
          </div>

          <div className="mt-8 text-sm text-white/70">
            Need help? Email{" "}
            <a
              href="mailto:support@focusedreader.com"
              className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:text-white/90"
            >
              support@focusedreader.com
            </a>
            .
          </div>
        </div>
      </div>
    </div>
  );
}
