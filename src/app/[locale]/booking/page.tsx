import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/messages";
import { BookingForm } from "@/components/forms/BookingForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.bookingPage.title,
    description: dict.bookingPage.subtitle,
  };
}

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ service?: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }
  const { service } = await searchParams;
  const dict = getDictionary(locale);

  return (
    <section className="py-10 lg:py-12">
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg flex flex-col gap-8">
        <div className="max-w-2xl">
          <p className="text-label-md font-label uppercase text-light-on-surface-variant dark:text-dark-primary">
            {dict.bookingPage.eyebrow}
          </p>
          <h1 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface dark:text-dark-on-surface mt-1">
            {dict.bookingPage.title}
          </h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">
            {dict.bookingPage.subtitle}
          </p>
        </div>

        <BookingForm dict={dict} initialServiceId={service} />
      </div>
    </section>
  );
}
