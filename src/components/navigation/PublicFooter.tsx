import Link from "next/link";
import { MessageCircle } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/messages";

interface PublicFooterProps {
  locale: Locale;
  dict: Dictionary;
}

export function PublicFooter({ locale, dict }: PublicFooterProps) {
  return (
    <>
      <footer className="bg-deep-teal text-soft-mint pt-12 pb-24 border-t border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <p className="font-headline text-title-lg">{dict.meta.doctorName}</p>
            <p className="text-body-sm text-light-aqua mt-1">{dict.footer.subtitle}</p>
          </div>
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-x-6 gap-y-2 text-body-sm text-light-aqua items-start"
          >
            <Link href={`/${locale}/about`} className="hover:text-aqua-teal transition-colors">
              {dict.nav.about}
            </Link>
            <Link href={`/${locale}/expertise`} className="hover:text-aqua-teal transition-colors">
              {dict.nav.expertise}
            </Link>
            <Link href={`/${locale}/treatments`} className="hover:text-aqua-teal transition-colors">
              {dict.nav.anatomy}
            </Link>
            <Link href={`/${locale}/booking`} className="hover:text-aqua-teal transition-colors">
              {dict.nav.bookAppointment}
            </Link>
            <Link href="/admin/login" className="hover:text-aqua-teal transition-colors">
              {dict.nav.adminPortal}
            </Link>
          </nav>
          <div className="text-body-sm text-muted-teal flex flex-col gap-1">
            <p>
              {dict.footer.emailNotice} · {dict.footer.disclaimer}
            </p>
            <p className="text-label-sm">{dict.footer.placeholdersNote}</p>
          </div>
        </div>
      </footer>

      <a
        href="https://wa.me/252619515497"
        target="_blank"
        rel="noopener noreferrer"
        aria-label={dict.common.whatsapp}
        className="fixed bottom-4 right-4 lg:bottom-6 lg:right-6 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-success text-on-success shadow-lg hover:opacity-95 transition-opacity btn-press"
      >
        <MessageCircle className="w-5 h-5" aria-hidden="true" />
        <span className="text-label-md font-label">{dict.common.whatsapp}</span>
      </a>
    </>
  );
}
