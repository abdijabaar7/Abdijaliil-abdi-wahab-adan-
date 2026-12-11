import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Activity,
  Bone,
  Dumbbell,
  Footprints,
  HeartPulse,
  ShieldPlus,
  Siren,
  UserCheck,
} from "lucide-react";
import { isValidLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/messages";
import { ScrollRevealGroup } from "@/components/animations/GsapMotion";

const ICON_MAP: Record<string, typeof Bone> = {
  orthopedics: Bone,
  emergency: Siren,
  accessibility_new: Activity,
  healing: ShieldPlus,
  rheumatology: HeartPulse,
  directions_walk: Footprints,
  personal_injury: UserCheck,
  fitness_center: Dumbbell,
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    title: dict.expertisePage.title,
    description: dict.expertisePage.subtitle,
  };
}

export default async function ExpertisePage({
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
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg flex flex-col gap-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 flex flex-col gap-3">
            <p className="text-label-md font-label uppercase text-light-on-surface-variant dark:text-dark-primary">
              {dict.expertisePage.eyebrow}
            </p>
            <h1 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface dark:text-dark-on-surface">
              {dict.expertisePage.title}
            </h1>
            <p className="text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {dict.expertisePage.subtitle}
            </p>
          </div>
          <div className="lg:col-span-6 relative aspect-video overflow-hidden rounded-xl border border-light-outline-variant dark:border-dark-outline-variant">
            <Image
              src="/images/biomechanics-placeholder.svg"
              alt={dict.expertisePage.imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 600px"
              className="object-cover"
            />
          </div>
        </div>

        <ScrollRevealGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {dict.expertisePage.cards.map((card) => {
            const IconComponent = ICON_MAP[card.icon] ?? Bone;
            return (
              <article
                key={card.id}
                data-reveal-card
                className="p-6 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col justify-between gap-4 hover:border-primary-teal transition-colors"
              >
                <div>
                  <IconComponent
                    className="w-6 h-6 text-light-primary dark:text-dark-primary"
                    aria-hidden="true"
                  />
                  <h2 className="font-headline text-title-lg mt-3 text-light-on-surface dark:text-dark-on-surface">
                    {card.title}
                  </h2>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1.5 text-balance">
                    {card.description}
                  </p>
                </div>
                <Link
                  href={`/${locale}/treatments?region=${card.regionFocus}`}
                  className="text-label-lg font-label text-light-primary dark:text-dark-primary hover:underline"
                >
                  {dict.common.learnMore}
                </Link>
              </article>
            );
          })}
        </ScrollRevealGroup>
      </div>
    </section>
  );
}
