"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/messages";

interface PublicHeaderProps {
  locale: Locale;
  dict: Dictionary;
}

export function PublicHeader({ locale, dict }: PublicHeaderProps) {
  const pathname = usePathname() || `/${locale}`;
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { href: `/${locale}`, label: dict.nav.home, exact: true },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/expertise`, label: dict.nav.expertise },
    { href: `/${locale}/treatments`, label: dict.nav.anatomy },
    { href: `/${locale}/testimonials`, label: dict.nav.testimonials },
    { href: `/${locale}/contact`, label: dict.nav.contact },
  ];

  function switchLocale(nextLocale: Locale) {
    if (nextLocale === locale) return;
    const segments = pathname.split("/");
    if (segments[1] === "en" || segments[1] === "so") {
      segments[1] = nextLocale;
    } else {
      segments.splice(1, 0, nextLocale);
    }
    const targetPath = segments.join("/") || `/${nextLocale}`;
    const search = typeof window !== "undefined" ? window.location.search : "";
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    router.push(`${targetPath}${search}${hash}`);
    setMenuOpen(false);
  }

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href || pathname === `${href}/`;
    if (href === `/${locale}/treatments` && pathname.startsWith(`/${locale}/anatomy`)) {
      return true;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-40 bg-deep-teal text-soft-mint border-b border-dark-outline-variant">
      <div className="max-w-7xl mx-auto px-3 sm:px-gutter-md lg:px-gutter-lg h-16 lg:h-20 flex items-center justify-between gap-2 sm:gap-4">
        <Link
          href={`/${locale}`}
          className="flex items-center gap-2 lg:gap-3 min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-aqua-teal rounded-md"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 rounded-md bg-primary-teal text-light-on-primary flex items-center justify-center font-headline text-label-lg sm:text-title-md shrink-0">
            AA
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-label-lg sm:text-title-md text-soft-mint leading-tight truncate">
              {dict.meta.doctorShort}
            </span>
            <span className="hidden sm:block text-label-sm text-aqua-teal truncate">
              {dict.meta.specialtySubtitle}
            </span>
          </div>
        </Link>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
          {navItems.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-label-lg font-label transition-colors duration-150 ${
                  active
                    ? "text-aqua-teal"
                    : "text-light-aqua hover:text-aqua-teal"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 lg:gap-3 shrink-0">
          <div
            className="inline-flex p-0.5 rounded-full bg-dark-surface-container border border-dark-outline"
            role="group"
            aria-label={dict.nav.languageSwitcher}
          >
            <button
              type="button"
              onClick={() => switchLocale("en")}
              aria-pressed={locale === "en"}
              className={`px-2.5 lg:px-3 py-1 rounded-full text-label-sm lg:text-label-md font-label transition-colors duration-150 ${
                locale === "en"
                  ? "bg-primary-teal text-light-on-primary"
                  : "text-light-aqua hover:text-soft-mint"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => switchLocale("so")}
              aria-pressed={locale === "so"}
              className={`px-2.5 lg:px-3 py-1 rounded-full text-label-sm lg:text-label-md font-label transition-colors duration-150 ${
                locale === "so"
                  ? "bg-primary-teal text-light-on-primary"
                  : "text-light-aqua hover:text-soft-mint"
              }`}
            >
              SO
            </button>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dict.nav.toggleTheme}
            className="inline-flex items-center justify-center w-9 h-9 lg:w-10 lg:h-10 rounded-full border border-dark-outline bg-dark-surface-container text-soft-mint hover:border-aqua-teal transition-colors duration-150 btn-press"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 lg:w-5 lg:h-5" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 lg:w-5 lg:h-5" aria-hidden="true" />
            )}
          </button>

          <Link
            href={`/${locale}/booking`}
            className="hidden sm:inline-flex items-center justify-center gap-2 px-4 lg:px-5 py-2 lg:py-2.5 rounded bg-aqua-teal text-deep-teal text-label-lg font-label hover:bg-light-aqua transition-colors duration-150 btn-press"
          >
            {dict.nav.bookAppointment}
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? dict.nav.closeMenu : dict.nav.openMenu}
            className="lg:hidden w-9 h-9 rounded border border-dark-outline bg-dark-surface-container flex items-center justify-center text-soft-mint"
          >
            {menuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="lg:hidden px-gutter-md py-4 bg-dark-surface-container border-t border-dark-outline flex flex-col gap-3 text-label-lg"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className={
                isActive(item.href, item.exact)
                  ? "text-aqua-teal font-label"
                  : "text-light-aqua font-label"
              }
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={`/${locale}/booking`}
            onClick={() => setMenuOpen(false)}
            className="mt-1 py-2.5 px-4 rounded bg-aqua-teal text-deep-teal text-center font-label"
          >
            {dict.nav.bookAppointment}
          </Link>
        </nav>
      )}
    </header>
  );
}
