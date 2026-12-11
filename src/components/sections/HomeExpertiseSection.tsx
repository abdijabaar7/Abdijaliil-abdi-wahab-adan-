"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary, SpecialtyKey } from "@/messages";

const SPECIALTY_KEYS: SpecialtyKey[] = ["ortho", "trauma", "fracture", "msk"];

export function HomeExpertiseSection({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}) {
  const [selected, setSelected] = useState<SpecialtyKey>("ortho");
  const activeItem = dict.homeExpertise.items[selected];

  return (
    <section id="expertise" className="py-16 lg:py-20 bg-soft-mint dark:bg-dark-surface">
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg flex flex-col gap-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-label-md font-label uppercase text-light-on-tertiary dark:text-dark-primary">
              {dict.homeExpertise.eyebrow}
            </p>
            <h2 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface dark:text-dark-on-surface mt-1">
              {dict.homeExpertise.title}
            </h2>
          </div>
          <Link
            href={`/${locale}/expertise`}
            className="inline-flex items-center gap-1.5 text-label-lg font-label text-light-on-tertiary dark:text-dark-primary hover:underline"
          >
            <span>{dict.common.viewAllSpecialties}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 flex flex-col gap-3">
            {SPECIALTY_KEYS.map((key) => {
              const item = dict.homeExpertise.items[key];
              const isActive = selected === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelected(key)}
                  aria-pressed={isActive}
                  className={`text-left p-5 rounded-md transition-colors duration-150 btn-press ${
                    isActive
                      ? "bg-primary-teal text-light-on-primary"
                      : "bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary-teal"
                  }`}
                >
                  <p
                    className={`font-headline text-title-lg ${
                      isActive
                        ? "text-light-on-primary"
                        : "text-light-on-surface dark:text-dark-on-surface"
                    }`}
                  >
                    {item.shortTitle}
                  </p>
                  <p
                    className={`text-body-sm mt-1 ${
                      isActive
                        ? "text-light-on-primary/95"
                        : "text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }`}
                  >
                    {item.shortDesc}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 rounded-xl overflow-hidden bg-deep-teal text-soft-mint border border-dark-outline flex flex-col justify-between">
            <div className="relative w-full aspect-video">
              <Image
                src="/images/biomechanics-placeholder.svg"
                alt={dict.expertisePage.imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 680px"
                className="object-cover"
              />
            </div>
            <div className="p-6 flex flex-col gap-3">
              <span className="text-label-sm font-label uppercase text-aqua-teal">
                {dict.homeExpertise.activePathwayLabel}
              </span>
              <h3 className="font-headline text-headline-md text-soft-mint">
                {activeItem.fullTitle}
              </h3>
              <p className="text-body-md text-light-aqua">{activeItem.fullDesc}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
