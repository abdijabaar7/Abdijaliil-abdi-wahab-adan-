import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { isValidLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/messages";
import { ContactForm } from "@/components/forms/ContactForm";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.contactPage.title,
    description: dict.contactPage.subtitle,
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }
  const dict = getDictionary(locale);
  const c = dict.contactPage;

  return (
    <section className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div>
            <p className="text-label-md font-label uppercase text-light-on-surface-variant dark:text-dark-primary">
              {c.eyebrow}
            </p>
            <h1 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface dark:text-dark-on-surface mt-1">
              {c.title}
            </h1>
            <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">
              {c.subtitle}
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <a
              href="tel:+252619515497"
              className="p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary-teal transition-colors flex items-center gap-3"
            >
              <Phone className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
              <div>
                <p className="text-label-md font-label">{c.phoneLabel}</p>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {c.phoneValue}
                </p>
              </div>
            </a>

            <a
              href="https://wa.me/252619515497"
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary-teal transition-colors flex items-center gap-3"
            >
              <MessageCircle className="w-5 h-5 text-success shrink-0" aria-hidden="true" />
              <div>
                <p className="text-label-md font-label">{c.whatsappLabel}</p>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {c.whatsappValue}
                </p>
              </div>
            </a>

            <a
              href="mailto:drabdijaliil@gmail.com"
              className="p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary-teal transition-colors flex items-center gap-3"
            >
              <Mail className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
              <div>
                <p className="text-label-md font-label">Email</p>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  drabdijaliil@gmail.com
                </p>
              </div>
            </a>

            <div className="p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-3">
              <MapPin className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
              <div>
                <p className="text-label-md font-label">{c.addressLabel}</p>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {c.addressValue}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-3">
              <Clock className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0" aria-hidden="true" />
              <div>
                <p className="text-label-md font-label">{c.hoursLabel}</p>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {c.hoursValue}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-6">
          <ContactForm dict={dict} />

          <div className="p-8 rounded-lg bg-soft-mint dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col items-center justify-center text-center gap-2 min-h-[160px]">
            <MapPin className="w-7 h-7 text-light-primary dark:text-dark-primary" aria-hidden="true" />
            <p className="font-headline text-title-md">{c.mapTitle}</p>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
              {c.mapDescription}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
