import Image from "next/image";
import LeadCaptureForm from "@/components/LeadCaptureForm";
import RazorpayBuyNow from "@/components/RazorpayBuyNow";
import { getMessages } from "@/lib/i18n";
import { getTenantFromHeaders } from "@/lib/tenant";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = getMessages(locale);
  const hero = messages.hero || {};
  const leadCapture = messages.leadCapture || {};
  const leadForm = messages.leadForm || {};
  const problemSolution = messages.problemSolution || {};
  const benefitsMeta = messages.benefits || {};
  const benefitItems = Array.isArray(benefitsMeta.items) ? benefitsMeta.items : [];
  const author = messages.author || {};
  const testimonialsMeta = messages.testimonials || {};
  const testimonialItems = Array.isArray(testimonialsMeta.items)
    ? testimonialsMeta.items
    : [];
  const pricing = messages.pricing || {};
  const faqMeta = messages.faq || {};
  const faqItems = Array.isArray(faqMeta.items) ? faqMeta.items : [];
  const finalCta = messages.finalCta || {};
  const ebookCard = messages.ebookCard || {};
  const stickyCta =
    messages.stickyCta || hero.ctaPrimary || "Get the ebook";
  const tenant = await getTenantFromHeaders();
  const brandName = tenant && 'name' in tenant ? tenant.name : hero.badge || "The Focused Reader";
  const brandLogo = tenant && 'logo' in tenant ? tenant.logo : undefined;
  const brandColor = tenant && 'primaryColor' in tenant ? tenant.primaryColor : undefined;
  const primaryButtonStyle =
    brandColor && brandColor !== "#ffffff"
      ? { backgroundColor: brandColor, color: "#ffffff" }
      : undefined;

  return (
    <div
      className="min-h-screen bg-slate-950 text-white"
      suppressHydrationWarning
    >
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-40 top-0 h-96 w-96 rounded-full bg-indigo-500/30 blur-[120px]" />
          <div className="absolute -right-32 top-32 h-[32rem] w-[32rem] rounded-full bg-rose-400/20 blur-[140px]" />
        </div>

        <main className="relative mx-auto flex w-full max-w-6xl flex-col gap-20 px-5 pb-32 pt-12 sm:px-8 sm:pb-24 sm:pt-16 lg:px-12">
          <section
            id="hero"
            aria-labelledby="hero-heading"
            className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center"
          >
            <div className="flex flex-col gap-5 animate-fade-up">
              <div className="flex w-fit items-center gap-3 rounded-full border border-white/15 bg-white/5 px-4 py-1 text-xs font-medium uppercase tracking-[0.2em] text-white/70">
                {brandLogo ? (
                  <Image
                    src={brandLogo}
                    alt={brandName}
                    width={20}
                    height={20}
                    className="h-5 w-5 rounded-full object-cover"
                  />
                ) : null}
                <span>{brandName}</span>
              </div>
              <h1
                id="hero-heading"
                className="text-3xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl"
              >
                {hero.headline ||
                  "Read smarter, remember more, and ship insights every week."}
              </h1>
              <p className="max-w-xl text-base text-white/70 sm:text-xl">
                {hero.subheadline ||
                  "A modern ebook that turns your reading habit into a personal knowledge engine. Designed for busy founders, creators, and lifelong learners."}
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <a
                  href="#lead-capture"
                  className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-slate-100"
                  style={primaryButtonStyle}
                >
                  {hero.ctaPrimary || "Get the Ebook"}
                </a>
                <a
                  href="#lead-capture"
                  className="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white/80 transition hover:-translate-y-0.5 hover:border-white/40"
                >
                  {hero.ctaSecondary || "Preview Chapter"}
                </a>
              </div>
              <div className="flex items-center gap-4 text-xs text-white/50">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  {hero.instantDownload || "Instant download"}
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-sky-400" />
                  {hero.lifetimeUpdates || "Lifetime updates"}
                </div>
              </div>
            </div>

            <div className="relative animate-fade-up">
              <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/10 via-white/5 to-transparent p-6 shadow-2xl">
                <div className="rounded-2xl bg-slate-900/70 p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-[0.2em] text-white/50">
                      {ebookCard.eyebrow || "Inside the ebook"}
                    </span>
                    <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/60">
                      {ebookCard.pages || "120 pages"}
                    </span>
                  </div>
                  <div className="mt-6 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                    <Image
                      src="/ebook-cover.svg"
                      alt={`${brandName} ebook cover`}
                      width={96}
                      height={128}
                      priority
                      className="h-24 w-20 rounded-xl object-cover"
                    />
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {ebookCard.title || brandName}
                      </p>
                      <p className="mt-2 text-xs text-white/60">
                        {ebookCard.subtitle ||
                          "A practical system for high-retention reading."}
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 space-y-4">
                    {(Array.isArray(ebookCard.chapters)
                      ? ebookCard.chapters
                      : [
                          "The 4-Phase Reading Ritual",
                          "Retention Maps & Memory Hooks",
                          "Speed + Depth Calibration",
                          "Note-to-Output Templates",
                        ]
                    ).map((item) => (
                      <div
                        key={item}
                        className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/80"
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-900">
                    {ebookCard.bonus || "Bonus: 9 printable templates included"}
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-6 -right-6 hidden rounded-3xl border border-white/10 bg-slate-900/70 px-6 py-4 text-xs uppercase tracking-[0.2em] text-white/60 shadow-lg lg:block">
                {ebookCard.badge || "Designed for busy minds"}
              </div>
            </div>
          </section>

          <section
            id="lead-capture"
            aria-labelledby="lead-capture-heading"
            className="grid gap-8 rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:p-12"
          >
            <div className="space-y-4">
              <span className="text-xs uppercase tracking-[0.2em] text-white/50">
                {leadCapture.eyebrow || "Lead capture"}
              </span>
              <h2
                id="lead-capture-heading"
                className="text-3xl font-semibold sm:text-4xl"
              >
                {leadCapture.title || "Want a preview before you commit?"}
              </h2>
              <p className="text-white/70">
                {leadCapture.body ||
                  "Get the first chapter and a behind-the-scenes look at the Focused Reader system. You will also receive early access to new templates and live workshops."}
              </p>
              <div className="grid gap-3 text-sm text-white/70">
                {(Array.isArray(leadCapture.bullets)
                  ? leadCapture.bullets
                  : [
                      "Immediate PDF download",
                      "Weekly focus prompts",
                      "Priority launch pricing",
                    ]
                ).map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <LeadCaptureForm copy={leadForm} />
          </section>

          <section
            id="problem-solution"
            aria-labelledby="problem-heading"
            className="grid gap-8 rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8 lg:grid-cols-2 lg:p-12"
          >
            <div className="space-y-4">
              <h2 id="problem-heading" className="text-3xl font-semibold">
                {problemSolution.problemTitle || "The problem"}
              </h2>
              <p className="text-white/70">
                {problemSolution.problemBody ||
                  "You read great books, but the knowledge fades fast. Notes pile up, ideas feel scattered, and momentum disappears after a few chapters."}
              </p>
            </div>
            <div className="space-y-4">
              <h2 className="text-3xl font-semibold">
                {problemSolution.solutionTitle || "The solution"}
              </h2>
              <p className="text-white/70">
                {problemSolution.solutionBody ||
                  "The Focused Reader gives you a proven system to absorb, retain, and transform every book into action. It blends neuroscience, habit design, and practical templates so you can keep your edge."}
              </p>
            </div>
          </section>

          <section
            id="benefits"
            aria-labelledby="benefits-heading"
            className="space-y-8"
          >
            <div className="flex flex-col gap-3 text-center">
              <span className="text-xs uppercase tracking-[0.2em] text-white/50">
                {benefitsMeta.eyebrow || "What you get"}
              </span>
              <h2
                id="benefits-heading"
                className="text-3xl font-semibold sm:text-4xl"
              >
                {benefitsMeta.title || "Ebook benefits"}
              </h2>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {benefitItems.map((benefit) => (
                <div
                  key={benefit.title}
                  className="group rounded-2xl border border-white/10 bg-slate-900/70 p-6 transition hover:-translate-y-1 hover:border-white/30"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-white">
                      <svg
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                        className="h-6 w-6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M4.5 19.5V4.75a.75.75 0 01.88-.74l11.5 2.06a.75.75 0 01.62.74V19.5m-13 0h13m-13 0v-3m13 3v-3M7.5 9.75h6m-6 3h6"
                        />
                      </svg>
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold">{benefit.title}</h3>
                      <p className="text-white/70">{benefit.copy}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section
            id="author"
            aria-labelledby="author-heading"
            className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center"
          >
            <div className="relative">
              <div className="aspect-[3/4] w-full max-w-sm rounded-3xl border border-white/10 bg-gradient-to-b from-white/20 via-white/10 to-transparent p-6">
                <div className="flex h-full flex-col justify-between rounded-2xl bg-slate-900/70 p-6">
                  <div>
                    <span className="text-xs uppercase tracking-[0.2em] text-white/50">
                      {author.eyebrow || "Author"}
                    </span>
                    <h3 className="mt-3 text-2xl font-semibold">
                      {author.name || "Jordan Hale"}
                    </h3>
                    <p className="mt-2 text-sm text-white/60">
                      {author.role ||
                        "Knowledge systems designer and former product lead."}
                    </p>
                  </div>
                  <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                    <Image
                      src="/author-placeholder.svg"
                      alt={author.name || "Portrait of the author"}
                      width={360}
                      height={480}
                      className="h-48 w-full object-cover"
                    />
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-6 left-10 rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3 text-xs text-white/70 shadow-lg">
                {author.highlight || "14+ years in product + education"}
              </div>
            </div>
            <div className="space-y-6">
              <h2
                id="author-heading"
                className="text-3xl font-semibold sm:text-4xl"
              >
                {author.title || "Built by someone who has lived the system."}
              </h2>
              <p className="text-white/70">
                {author.body ||
                  "Jordan has helped teams at fast-growing startups convert research into strategy. The methods in this ebook are the same frameworks used to create executive summaries, workshop playbooks, and learning programs."}
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                {(Array.isArray(author.stats)
                  ? author.stats
                  : [
                      "Led 80+ knowledge synthesis workshops",
                      "Speaker at 30+ product conferences",
                      "Designed learning systems for 12 teams",
                      "Built a 5,000-member reading community",
                    ]
                ).map((item) => (
                  <div
                    key={item}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/70"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section
            id="testimonials"
            aria-labelledby="testimonials-heading"
            className="space-y-8"
          >
            <div className="flex items-center justify-between">
              <h2 id="testimonials-heading" className="text-3xl font-semibold">
                {testimonialsMeta.title || "Testimonials"}
              </h2>
              <span className="text-xs uppercase tracking-[0.2em] text-white/50">
                {testimonialsMeta.eyebrow || "2,000+ readers"}
              </span>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {testimonialItems.map((testimonial) => (
                <div
                  key={testimonial.name}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-900/70 p-6"
                >
                  <p className="text-white/80">"{testimonial.quote}"</p>
                  <div className="mt-6 text-sm">
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="text-white/60">{testimonial.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section
            id="pricing"
            aria-labelledby="pricing-heading"
            className="grid gap-8 rounded-3xl border border-white/10 bg-gradient-to-br from-white/10 via-transparent to-rose-500/10 p-6 sm:p-8 lg:grid-cols-[1.1fr_0.9fr] lg:p-12"
          >
            <div className="space-y-5">
              <span className="text-xs uppercase tracking-[0.2em] text-white/50">
                {pricing.eyebrow || "Pricing & offer"}
              </span>
              <h2
                id="pricing-heading"
                className="text-3xl font-semibold sm:text-4xl"
              >
                {pricing.title ||
                  "Get the complete system for less than a coffee a week."}
              </h2>
              <p className="text-white/70">
                {pricing.body ||
                  "A single purchase includes the full ebook, implementation worksheets, and lifetime updates as the system evolves."}
              </p>
              <ul className="space-y-2 text-sm text-white/70">
                {(Array.isArray(pricing.items)
                  ? pricing.items
                  : [
                      "120-page ebook (PDF, ePub, Kindle)",
                      "9 printable templates",
                      "Weekly focus planner",
                      "Lifetime updates",
                    ]
                ).map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-8">
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/60">
                  {pricing.launchPrice || "Launch price"}
                </span>
                <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-200">
                  {pricing.discount || "30% off"}
                </span>
              </div>
              <div className="mt-4 flex items-end gap-3">
                <span className="text-4xl font-semibold">
                  {pricing.price || "$39"}
                </span>
                <span className="text-sm text-white/50 line-through">
                  {pricing.oldPrice || "$59"}
                </span>
              </div>
              <p className="mt-3 text-sm text-white/70">
                {pricing.refund ||
                  "Secure checkout. 7-day no-questions refund."}
              </p>
              <RazorpayBuyNow
                name="Customer"
                email="customer@example.com"
                className="mt-6 w-full rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                style={primaryButtonStyle}
                labels={{
                  idle: pricing.buyNow || "Buy now",
                }}
              />
              <p className="mt-4 text-xs text-white/50">
                {pricing.teamsNote ||
                  "Prefer teams? Email for multi-seat licensing."}
              </p>
            </div>
          </section>

          <section
            id="faq"
            aria-labelledby="faq-heading"
            className="space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 id="faq-heading" className="text-3xl font-semibold">
                {faqMeta.title || "FAQ"}
              </h2>
              <span className="text-xs uppercase tracking-[0.2em] text-white/50">
                {faqMeta.eyebrow || "Quick answers"}
              </span>
            </div>
            <div className="space-y-4">
              {faqItems.map((faq) => (
                <details
                  key={faq.question}
                  className="group rounded-2xl border border-white/10 bg-slate-900/70 px-6 py-4"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">
                    {faq.question}
                    <span className="text-white/40 transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm text-white/70">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section
            id="final-cta"
            aria-labelledby="final-cta-heading"
            className="rounded-3xl border border-white/10 bg-white px-6 py-10 text-slate-900 sm:px-8 lg:px-14"
          >
            <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div className="space-y-4">
                <h2
                  id="final-cta-heading"
                  className="text-3xl font-semibold sm:text-4xl"
                >
                  {finalCta.title ||
                    "Start your focused reading practice today."}
                </h2>
                <p className="text-slate-600">
                  {finalCta.body ||
                    "Join thousands of readers who turned their reading habit into a strategic advantage. Your next breakthrough starts here."}
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
                <a
                  href="#lead-capture"
                  className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-slate-800"
                >
                  {finalCta.primary || "Get instant access"}
                </a>
                <a
                  href="#testimonials"
                  className="rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:border-slate-300"
                >
                  {finalCta.secondary || "See testimonials"}
                </a>
              </div>
            </div>
          </section>
        </main>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-slate-950/95 px-5 py-3 backdrop-blur sm:hidden">
        <a
          href="#lead-capture"
          className="block w-full rounded-full bg-white px-6 py-3 text-center text-sm font-semibold text-slate-900 shadow-lg"
          style={primaryButtonStyle}
        >
          {stickyCta}
        </a>
      </div>
    </div>
  );
}

