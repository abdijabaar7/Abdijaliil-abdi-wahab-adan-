"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Dictionary } from "@/messages";

export function HomeTestimonialsSection({ dict }: { dict: Dictionary }) {
  const quotes = dict.testimonialsPage.homePreviewQuotes;
  const [index, setIndex] = useState(0);
  const current = quotes[index] ?? quotes[0];

  function step(delta: number) {
    setIndex((prev) => (prev + delta + quotes.length) % quotes.length);
  }

  return (
    <section
      id="testimonials"
      className="py-16 lg:py-20 bg-light-surface-container dark:bg-dark-surface-container"
    >
      <div className="max-w-5xl mx-auto px-gutter-md lg:px-gutter-lg flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-label-md font-label uppercase text-light-primary dark:text-dark-primary">
            {dict.testimonialsPage.eyebrow}
          </p>
          <span className="px-3 py-1 rounded-full bg-light-tertiary dark:bg-dark-tertiary text-light-on-tertiary dark:text-dark-on-tertiary text-label-sm font-label">
            {dict.testimonialsPage.badge}
          </span>
        </div>

        <blockquote className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
          {current.quote}
        </blockquote>

        <div className="flex items-center justify-between gap-4 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <span className="text-label-lg font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {current.author}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous testimonial placeholder"
              className="w-10 h-10 rounded-full border border-light-outline dark:border-dark-outline flex items-center justify-center hover:bg-light-tertiary dark:hover:bg-dark-tertiary transition-colors btn-press"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next testimonial placeholder"
              className="w-10 h-10 rounded-full border border-light-outline dark:border-dark-outline flex items-center justify-center hover:bg-light-tertiary dark:hover:bg-dark-tertiary transition-colors btn-press"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
