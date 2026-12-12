import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isValidLocale, LOCALES } from "@/lib/i18n/config";
import { getDictionary } from "@/messages";
import { PublicHeader } from "@/components/navigation/PublicHeader";
import { PublicFooter } from "@/components/navigation/PublicFooter";
import { ScrollProgress } from "@/components/navigation/ScrollProgress";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.meta.defaultTitle,
    description: dict.meta.defaultDescription,
    alternates: {
      canonical: `/${locale}`,
      languages: {
        en: "/en",
        so: "/so",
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
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }
  const dict = getDictionary(locale);

  return (
    <div lang={locale} className="min-h-screen flex flex-col overflow-x-clip">
      <ScrollProgress />
      <PublicHeader locale={locale} dict={dict} />
      <main className="flex-1 overflow-x-clip">{children}</main>
      <PublicFooter locale={locale} dict={dict} />
    </div>
  );
}
