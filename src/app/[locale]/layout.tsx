import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMessages } from "@/lib/i18n";
import { siteConfig } from "@/config";
import { getTenantFromHeaders } from "@/lib/tenant";

const locales = ["en", "gu"];

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const resolvedParams = await params;
  const locale = locales.includes(resolvedParams.locale)
    ? resolvedParams.locale
    : "en";
  const tenant = await getTenantFromHeaders();
  const messages = getMessages(locale);
  const title = tenant && 'name' in tenant ? tenant.name : messages.meta?.title || siteConfig.name;
  const description = messages.meta?.description || siteConfig.description;
  const localeTag = locale === "gu" ? "gu_IN" : "en_US";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      locale: localeTag,
      type: "website",
      url: `${siteConfig.url}/${locale}`,
      siteName: tenant && 'name' in tenant ? tenant.name : siteConfig.name,
      images: [
        {
          url: siteConfig.ogImage,
          width: 1200,
          height: 630,
          alt: "The Focused Reader ebook cover",
        },
      ],
    },
    alternates: {
      canonical: `${siteConfig.url}/${locale}`,
      languages: {
        en: `${siteConfig.url}/en`,
        gu: `${siteConfig.url}/gu`,
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const resolvedParams = await params;
  if (!locales.includes(resolvedParams.locale)) {
    notFound();
  }

  return <>{children}</>;
}
