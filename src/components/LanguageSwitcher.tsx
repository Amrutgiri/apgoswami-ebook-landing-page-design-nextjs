"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const LOCALES = ["en", "gu"] as const;
type Locale = (typeof LOCALES)[number];

function getLocaleFromPath(pathname: string): Locale {
  const segment = pathname.split("/")[1];
  return LOCALES.includes(segment as Locale) ? (segment as Locale) : "en";
}

export default function LanguageSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const [activeLocale, setActiveLocale] = useState<Locale>("en");

  useEffect(() => {
    if (!pathname) return;
    setActiveLocale(getLocaleFromPath(pathname));
  }, [pathname]);

  function handleSwitch(locale: Locale) {
    if (!pathname) return;
    const segments = pathname.split("/");
    if (LOCALES.includes(segments[1] as Locale)) {
      segments[1] = locale;
    } else {
      segments.splice(1, 0, locale);
    }
    const nextPath = segments.join("/") || "/";

    document.cookie = `NEXT_LOCALE=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    window.localStorage.setItem("preferred_locale", locale);
    router.push(nextPath);
  }

  return (
    <div className="flex items-center gap-2">
      {LOCALES.map((locale) => (
        <button
          key={locale}
          type="button"
          onClick={() => handleSwitch(locale)}
          className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
            activeLocale === locale
              ? "bg-white text-slate-900"
              : "border border-white/20 text-white/70 hover:border-white/40 hover:text-white"
          }`}
        >
          {locale.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
