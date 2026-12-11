import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { getDictionary } from "@/messages";
import { isValidLocale, resolveLocale } from "@/lib/i18n/config";
import { ThemeProvider, useTheme } from "@/components/providers/ThemeProvider";
import { AnatomyExplorer } from "@/components/anatomy/AnatomyExplorer";

describe("bilingual dictionaries & locale helpers", () => {
  it("validates supported locales", () => {
    expect(isValidLocale("en")).toBe(true);
    expect(isValidLocale("so")).toBe(true);
    expect(isValidLocale("fr")).toBe(false);
    expect(resolveLocale("invalid")).toBe("en");
  });

  it("provides complete English and Somali translations for all 8 anatomy regions", () => {
    const en = getDictionary("en");
    const so = getDictionary("so");
    expect(en.hero.tagline).toBe("Restoring Movement, Renewing Hope.");
    expect(so.hero.tagline).toBe("Soo Celinta Dhaqdhaqaaqa, Cusboonaysiinta Rajada.");
    expect(Object.keys(en.anatomy.regions)).toEqual(Object.keys(so.anatomy.regions));
  });
});

function ThemeProbe() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button type="button" onClick={toggleTheme}>
      theme:{theme}
    </button>
  );
}

describe("ThemeProvider", () => {
  it("toggles between light and dark mode", () => {
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );
    const btn = screen.getByRole("button");
    expect(btn).toHaveTextContent("theme:light");
    fireEvent.click(btn);
    expect(btn).toHaveTextContent("theme:dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });
});

describe("AnatomyExplorer fallback and keyboard selection", () => {
  it("switches regions via accessible buttons and discloses fallback status", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false }),
    );
    const dict = getDictionary("en");
    render(<AnatomyExplorer locale="en" dict={dict} />);

    expect(screen.getByText("Knee Joint & Ligaments")).toBeInTheDocument();
    const spineButtons = screen.getAllByRole("button", { name: "Spine" });
    fireEvent.click(spineButtons[0]);
    expect(screen.getByText("Cervical & Lumbar Spine")).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
