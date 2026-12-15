"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/messages";

export function AdminLoginForm({
  demoModeAvailable,
}: {
  demoModeAvailable: boolean;
}) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [locale, setLocale] = useState<Locale>("en");
  const dict = getDictionary(locale);
  const a = dict.admin;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function submitAuth(mode: "supabase" | "demo") {
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email:
            mode === "demo"
              ? email.trim() || "demo-admin@drabdijalil.local"
              : email.trim(),
          password: mode === "demo" ? password || "demo-local" : password,
          mode,
        }),
      });
      if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as { error?: string } | null;
        if (
          res.status >= 500 ||
          res.status === 429 ||
          payload?.error === "Authentication service is not configured"
        ) {
          setError(payload?.error || a.invalidCredentials);
        } else {
          setError(a.invalidCredentials);
        }
        return;
      }
      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError(a.invalidCredentials);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <header className="h-16 px-gutter-md lg:px-gutter-lg bg-deep-teal text-soft-mint border-b border-dark-outline-variant flex items-center justify-between">
        <Link
          href={`/${locale}`}
          className="inline-flex items-center gap-2 text-label-md font-label text-aqua-teal hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{a.publicWebsite}</span>
        </Link>
        <div className="flex items-center gap-2">
          <div className="inline-flex p-0.5 rounded-full bg-dark-surface-container border border-dark-outline">
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`px-2.5 py-1 rounded-full text-label-sm font-label ${
                locale === "en" ? "bg-primary-teal text-light-on-primary" : "text-light-aqua"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale("so")}
              className={`px-2.5 py-1 rounded-full text-label-sm font-label ${
                locale === "so" ? "bg-primary-teal text-light-on-primary" : "text-light-aqua"
              }`}
            >
              SO
            </button>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dict.nav.toggleTheme}
            className="w-9 h-9 rounded-full border border-dark-outline bg-dark-surface-container flex items-center justify-center"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-gutter-md py-12">
        <div className="w-full max-w-md p-6 sm:p-8 rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-ambient flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-primary-teal text-light-on-primary flex items-center justify-center font-headline text-title-md">
              AA
            </div>
            <div>
              <h1 className="font-headline text-title-lg">{a.loginTitle}</h1>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {a.portalSubtitle}
              </p>
            </div>
          </div>

          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {a.loginSubtitle}
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitAuth("supabase");
            }}
            className="flex flex-col gap-4"
          >
            <label className="flex flex-col gap-1.5">
              <span className="text-label-md font-label">{a.emailLabel}</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@drabdijalil.so"
                className="px-3.5 py-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-md"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-label-md font-label">{a.passwordLabel}</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="px-3.5 py-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-body-md"
              />
            </label>

            {error && (
              <p
                role="alert"
                className="text-body-sm text-light-error dark:text-dark-error font-medium"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded bg-primary-teal text-light-on-primary text-label-lg font-label hover:bg-secondary-teal disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 btn-press"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>{submitting ? a.signingInBtn : a.signInBtn}</span>
            </button>
          </form>

          {demoModeAvailable && (
            <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
              <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {a.demoBypassHint}
              </p>
              <button
                type="button"
                disabled={submitting}
                onClick={() => submitAuth("demo")}
                className="w-full py-2.5 rounded border border-primary-teal text-primary-teal dark:border-aqua-teal dark:text-aqua-teal text-label-md font-label hover:bg-soft-mint dark:hover:bg-dark-tertiary transition-colors btn-press"
              >
                {a.demoSignInBtn}
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
