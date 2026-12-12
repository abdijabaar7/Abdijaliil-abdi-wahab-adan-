import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Box, Calendar, MapPin, Star, Stethoscope } from "lucide-react";
import { isValidLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/messages";
import { notFound } from "next/navigation";
import { HeroMotionWrapper, ParallaxImageFrame } from "@/components/animations/GsapMotion";
import { HomeExpertiseSection } from "@/components/sections/HomeExpertiseSection";
import { HomeTestimonialsSection } from "@/components/sections/HomeTestimonialsSection";
import { AnatomyExplorer } from "@/components/anatomy/AnatomyExplorer";

export default async function HomePage({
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
      {/* HERO SECTION — DEEP TEAL & PRIMARY TEAL EDITORIAL LUXURY */}
      <HeroMotionWrapper>
        <section
          id="hero"
          className="relative overflow-hidden bg-gradient-to-b lg:bg-gradient-to-br from-primary-teal to-deep-teal text-light-on-primary"
        >
          <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-10 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 flex flex-col gap-5 lg:gap-6 z-10">
              <div
                data-hero-stagger
                className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-deep-teal border border-aqua-teal text-aqua-teal"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="text-label-sm lg:text-label-md font-label">
                  {dict.hero.locationBadge}
                </span>
              </div>

              <h1
                data-hero-stagger
                className="font-display text-display-xl-mobile lg:text-display-xl text-light-on-primary text-balance"
              >
                {dict.hero.tagline}
              </h1>

              <p
                data-hero-stagger
                className="font-headline text-title-md lg:text-title-lg text-light-on-primary"
              >
                {dict.hero.doctorTitleLine}
              </p>

              <p
                data-hero-stagger
                className="text-body-md lg:text-body-lg text-light-on-primary max-w-prose text-pretty"
              >
                {dict.hero.intro}
              </p>

              <div data-hero-stagger className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 lg:gap-4 pt-1">
                <Link
                  href={`/${locale}/booking`}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 lg:py-4 rounded bg-light-on-primary text-deep-teal font-label text-label-lg hover:-translate-y-0.5 transition-transform duration-150 shadow-md btn-press"
                >
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                  <span>{dict.hero.ctaBook}</span>
                </Link>

                <a
                  href="#anatomy-3d"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 lg:py-4 rounded border border-aqua-teal bg-deep-teal text-light-on-primary font-label text-label-lg hover:bg-dark-surface-container transition-colors duration-150 btn-press"
                >
                  <Box className="w-4 h-4 text-aqua-teal" aria-hidden="true" />
                  <span>{dict.hero.ctaAnatomy}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 relative">
              <div
                data-hero-portrait
                className="relative rounded-xl overflow-hidden border-2 border-aqua-teal bg-deep-teal shadow-xl"
              >
                <div className="relative w-full aspect-[4/5] lg:aspect-[3/4] bg-gradient-to-b from-soft-mint/95 via-light-aqua/80 to-primary-teal/35">
                  <Image
                    src="/images/dr-abdijalil-portrait.png"
                    alt={`${dict.meta.doctorName} — ${dict.hero.portraitSubcaption}`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 460px"
                    className="object-cover object-top"
                  />
                </div>
                <div className="p-4 bg-deep-teal border-t border-dark-outline flex items-center justify-between gap-3">
                  <div>
                    <p className="font-headline text-title-md text-soft-mint">
                      {dict.hero.portraitCaption}
                    </p>
                    <p className="text-label-sm text-aqua-teal">
                      {dict.hero.portraitSubcaption}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-primary-teal text-light-on-primary text-label-sm font-label shrink-0">
                    {dict.hero.portraitBadge}
                  </span>
                </div>
              </div>

              <div className="float-slow hidden sm:flex items-center gap-3 px-4 py-3 rounded-md bg-deep-teal border border-aqua-teal shadow-lg absolute -left-6 top-10">
                <Stethoscope className="w-6 h-6 text-aqua-teal" aria-hidden="true" />
                <div>
                  <p className="font-headline text-title-md text-soft-mint tabular-nums">
                    {dict.hero.floatingPatientsValue}
                  </p>
                  <p className="text-label-sm text-light-aqua">
                    {dict.hero.floatingPatientsLabel}
                  </p>
                </div>
              </div>

              <div className="float-slow hidden sm:flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-light-on-primary text-deep-teal shadow-lg absolute -right-3 bottom-24">
                <Star className="w-4 h-4 text-warning fill-warning" aria-hidden="true" />
                <span className="font-headline text-label-lg tabular-nums">
                  {dict.hero.floatingRatingLabel}
                </span>
              </div>
            </div>
          </div>
        </section>
      </HeroMotionWrapper>

      {/* ANIMATED STATISTICS STRIP (DEEP TEAL) */}
      <section
        aria-label="Clinical profile statistics"
        className="bg-deep-teal text-soft-mint border-y border-dark-outline py-8 lg:py-12"
      >
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg grid grid-cols-3 md:grid-cols-3 gap-3 md:gap-0 md:divide-x divide-dark-outline text-center md:text-left">
          <div className="md:pr-8 flex flex-col gap-1">
            <p className="font-display text-headline-lg-mobile md:text-display-lg text-aqua-teal tabular-nums">
              {dict.stats.patientsValue}
            </p>
            <p className="font-headline text-label-md md:text-title-md text-soft-mint">
              {dict.stats.patientsLabel}
            </p>
            <p className="hidden md:block text-body-sm text-muted-teal">
              {dict.stats.patientsDesc}
            </p>
          </div>
          <div className="md:px-8 flex flex-col gap-1">
            <p className="font-display text-headline-lg-mobile md:text-display-lg text-soft-mint tabular-nums">
              {dict.stats.experienceValue}
            </p>
            <p className="font-headline text-label-md md:text-title-md text-soft-mint">
              {dict.stats.experienceLabel}
            </p>
            <p className="hidden md:block text-body-sm text-muted-teal">
              {dict.stats.experienceDesc}
            </p>
          </div>
          <div className="md:pl-8 flex flex-col gap-1">
            <p className="font-display text-headline-lg-mobile md:text-display-lg text-aqua-teal tabular-nums">
              {dict.stats.ratingValue}
            </p>
            <p className="font-headline text-label-md md:text-title-md text-soft-mint">
              {dict.stats.ratingLabel}
            </p>
            <p className="hidden md:block text-body-sm text-muted-teal">
              {dict.stats.ratingDesc}
            </p>
          </div>
        </div>
      </section>

      {/* ASYMMETRIC EDITORIAL ABOUT SECTION */}
      <section
        id="about"
        className="py-16 lg:py-20 bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <p className="text-label-md font-label uppercase text-light-primary dark:text-dark-primary">
              {dict.homeAbout.eyebrow}
            </p>
            <h2 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface dark:text-dark-on-surface text-balance">
              {dict.homeAbout.title}
            </h2>
            <p className="text-body-md lg:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose text-pretty">
              {dict.homeAbout.copy}
            </p>
            <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-t border-b border-light-outline-variant dark:border-dark-outline-variant">
              <div className="py-3.5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-label-md font-label text-light-on-surface dark:text-dark-on-surface">
                  {dict.homeAbout.educationLabel}
                </span>
                <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {dict.homeAbout.educationValue}
                </span>
              </div>
              <div className="py-3.5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-label-md font-label text-light-on-surface dark:text-dark-on-surface">
                  {dict.homeAbout.affiliationLabel}
                </span>
                <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {dict.homeAbout.affiliationValue}
                </span>
              </div>
              <div className="py-3.5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-label-md font-label text-light-on-surface dark:text-dark-on-surface">
                  {dict.homeAbout.languagesLabel}
                </span>
                <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {dict.homeAbout.languagesValue}
                </span>
              </div>
            </div>
            <Link
              href={`/${locale}/about`}
              className="inline-flex items-center gap-2 text-label-lg font-label text-light-primary dark:text-dark-primary hover:underline self-start"
            >
              <span>{dict.homeAbout.readFullBio}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="lg:col-span-6">
            <ParallaxImageFrame className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant shadow-md">
              <div data-parallax-img className="relative w-full aspect-[16/10]">
                <Image
                  src="/images/training-hip-knee-2.jpg"
                  alt={dict.homeAbout.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 600px"
                  className="object-cover"
                />
              </div>
            </ParallaxImageFrame>
          </div>
        </div>
      </section>

      {/* INTERACTIVE MEDICAL EXPERTISE SHOWCASE */}
      <HomeExpertiseSection locale={locale} dict={dict} />

      {/* INTERACTIVE 3D HUMAN SKELETON EXPERIENCE */}
      <AnatomyExplorer locale={locale} dict={dict} compact />

      {/* EDITORIAL TESTIMONIALS */}
      <HomeTestimonialsSection dict={dict} />

      {/* PRIMARY TEAL APPOINTMENT CTA BANNER */}
      <section className="py-12 lg:py-16 bg-primary-teal text-light-on-primary">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-8">
          <div className="flex flex-col gap-2 max-w-2xl">
            <h2 className="font-display text-headline-lg-mobile lg:text-display-md text-light-on-primary">
              {dict.homeCta.title}
            </h2>
            <p className="text-body-md lg:text-body-lg text-light-on-primary/95">
              {dict.homeCta.subtitle}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 lg:gap-4">
            <Link
              href={`/${locale}/booking`}
              className="px-7 py-3.5 lg:py-4 rounded bg-light-on-primary text-deep-teal font-label text-label-lg text-center hover:-translate-y-0.5 transition-transform duration-150 btn-press"
            >
              {dict.homeCta.bookBtn}
            </Link>
            <Link
              href={`/${locale}/contact`}
              className="px-7 py-3.5 lg:py-4 rounded border border-light-on-primary text-light-on-primary font-label text-label-lg text-center hover:bg-deep-teal transition-colors duration-150 btn-press"
            >
              {dict.homeCta.phoneBtn}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
