import Image from "next/image";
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
    title: `${dict.aboutPage.title} — ${dict.nav.about}`,
    description: dict.aboutPage.bio,
  };
}

export default async function AboutPage({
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
    <>
      <section className="bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border-2 border-primary-teal bg-deep-teal">
              <div className="relative w-full aspect-[3/4] bg-gradient-to-b from-soft-mint/95 via-light-aqua/80 to-primary-teal/35">
                <Image
                  src="/images/dr-abdijalil-portrait.png"
                  alt={`${dict.aboutPage.title} — ${dict.aboutPage.portraitCaption}`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 460px"
                  className="object-cover object-top"
                />
              </div>
              <div className="p-4 bg-deep-teal text-aqua-teal text-label-md font-label">
                {dict.aboutPage.portraitCaption}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-5">
            <p className="text-label-md font-label uppercase text-light-primary dark:text-dark-primary">
              {dict.aboutPage.eyebrow}
            </p>
            <h1 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface dark:text-dark-on-surface">
              {dict.aboutPage.title}
            </h1>
            <p className="font-headline text-title-md lg:text-title-lg text-light-primary dark:text-dark-primary">
              {dict.aboutPage.subtitle}
            </p>
            <p className="text-body-md lg:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
              {dict.aboutPage.bio}
            </p>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <div>
                <p className="font-headline text-headline-md text-light-primary dark:text-dark-primary tabular-nums">
                  {dict.stats.patientsValue}
                </p>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {dict.stats.patientsLabel}
                </p>
              </div>
              <div>
                <p className="font-headline text-headline-md text-light-primary dark:text-dark-primary tabular-nums">
                  {dict.stats.experienceValue}
                </p>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {dict.stats.experienceLabel}
                </p>
              </div>
              <div>
                <p className="font-headline text-headline-md text-light-primary dark:text-dark-primary tabular-nums">
                  {dict.stats.ratingValue}
                </p>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {dict.stats.ratingLabel}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-soft-mint dark:bg-dark-surface">
        <ScrollRevealGroup className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              {dict.aboutPage.journeyTitle}
            </h2>
            <div className="flex flex-col gap-4 border-l-2 border-primary-teal pl-6">
              {dict.aboutPage.credentials.map((cred) => (
                <div
                  key={cred.category}
                  data-reveal-card
                  className="p-5 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
                >
                  <span className="text-label-md font-label text-light-primary dark:text-dark-primary">
                    {cred.category}
                  </span>
                  <h3 className="font-headline text-title-lg mt-1 text-light-on-surface dark:text-dark-on-surface">
                    {cred.title}
                  </h3>
                  <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                    {cred.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-5">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              {dict.aboutPage.valuesTitle}
            </h2>
            <div
              data-reveal-card
              className="p-5 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3"
            >
              <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                {dict.aboutPage.valuesSubtitle}
              </h3>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {dict.aboutPage.valuesDesc}
              </p>
              <ul className="flex flex-col gap-2 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant list-disc pl-5">
                {dict.aboutPage.valuesPoints.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </div>

            <div
              data-reveal-card
              className="relative w-full aspect-video rounded-md overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant"
            >
              <Image
                src="/images/training-hip-knee-1.jpg"
                alt={dict.aboutPage.clinicImageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 480px"
                className="object-cover"
              />
            </div>
          </div>
        </ScrollRevealGroup>
      </section>

      <section className="py-12 lg:py-16 bg-light-surface-container dark:bg-dark-surface-container border-t border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg flex flex-col gap-6">
          <div className="max-w-3xl flex flex-col gap-2">
            <h2 className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              {dict.aboutPage.workshopTitle}
            </h2>
            <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {dict.aboutPage.workshopDescription}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              "/images/training-hip-knee-1.jpg",
              "/images/training-hip-knee-2.jpg",
              "/images/training-hip-knee-3.jpg",
            ].map((src, idx) => (
              <div
                key={src}
                className="relative aspect-[4/3] rounded-md overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-deep-teal"
              >
                <Image
                  src={src}
                  alt={`${dict.aboutPage.workshopAltPrefix} (${idx + 1})`}
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
