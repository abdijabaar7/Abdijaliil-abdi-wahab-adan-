import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/messages";
import { ScrollRevealGroup } from "@/components/animations/GsapMotion";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.testimonialsPage.title,
    description: dict.testimonialsPage.consentNote,
  };
}

export default async function TestimonialsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }
  const dict = getDictionary(locale);

  return (
    <section className="py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="self-start px-3 py-1 rounded-full bg-soft-mint dark:bg-dark-tertiary text-light-on-tertiary dark:text-dark-on-tertiary text-label-sm font-label">
              {dict.testimonialsPage.badge}
            </span>
            <h1 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface dark:text-dark-on-surface">
              {dict.testimonialsPage.title}
            </h1>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {dict.testimonialsPage.consentNote}
            </p>
          </div>

          <div className="p-5 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-4">
            <p className="font-headline text-display-md text-light-primary dark:text-dark-primary tabular-nums">
              {dict.stats.ratingValue}
            </p>
            <div>
              <p className="text-label-lg font-label text-light-on-surface dark:text-dark-on-surface">
                {dict.testimonialsPage.overallRatingLabel}
              </p>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {dict.testimonialsPage.overallRatingSub}
              </p>
            </div>
          </div>
        </div>

        <ScrollRevealGroup className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {dict.testimonialsPage.cards.map((card) => (
            <article
              key={card.badge}
              data-reveal-card
              className="p-6 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-4">
                <span className="self-start px-2.5 py-1 rounded-full bg-soft-mint dark:bg-dark-tertiary text-light-on-tertiary dark:text-dark-on-tertiary text-label-sm font-label">
                  {card.badge}
                </span>
                <p className="text-body-md text-light-on-surface dark:text-dark-on-surface">
                  {card.quote}
                </p>
              </div>
              <p className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                {card.author}
              </p>
            </article>
          ))}
        </ScrollRevealGroup>
      </div>
    </section>
  );
}
