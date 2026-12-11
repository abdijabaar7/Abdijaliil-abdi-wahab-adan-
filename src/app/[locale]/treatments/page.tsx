import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n/config";
import { getDictionary, type AnatomyRegionKey } from "@/messages";
import { AnatomyExplorer } from "@/components/anatomy/AnatomyExplorer";
import { ANATOMY_REGIONS_ORDER } from "@/components/anatomy/anatomy-data";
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
    title: dict.anatomy.title,
    description: dict.anatomy.subtitle,
  };
}

export default async function TreatmentsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ region?: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }
  const { region } = await searchParams;
  const initialRegion: AnatomyRegionKey = ANATOMY_REGIONS_ORDER.includes(
    region as AnatomyRegionKey,
  )
    ? (region as AnatomyRegionKey)
    : "Knee";
  const dict = getDictionary(locale);

  return (
    <>
      <AnatomyExplorer locale={locale} dict={dict} initialRegion={initialRegion} />

      {/* Fracture & Musculoskeletal Education Cards */}
      <section className="py-12 lg:py-16 bg-light-surface dark:bg-dark-surface">
        <ScrollRevealGroup className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg grid grid-cols-1 md:grid-cols-3 gap-6">
          {dict.anatomy.educationCards.map((card) => (
            <article
              key={card.title}
              data-reveal-card
              className="p-6 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
            >
              <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                {card.title}
              </h2>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">
                {card.description}
              </p>
            </article>
          ))}
        </ScrollRevealGroup>
      </section>
    </>
  );
}
