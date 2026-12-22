import { Link } from "@tanstack/react-router";

import markAsset from "@/assets/chempath-mark.png.asset.json";
import { useI18n } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** සිංහල | English switch. The choice is remembered on this device. */
export function LanguageToggle() {
  const { lang, setLang, t } = useI18n();
  const options: { value: Lang; label: string }[] = [
    { value: "si", label: "සිංහල" },
    { value: "en", label: "English" },
  ];
  return (
    <div
      role="group"
      aria-label={t("langLabel")}
      className="inline-flex shrink-0 rounded-full border border-border bg-secondary/60 p-1"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={lang === o.value}
          onClick={() => setLang(o.value)}
          className={cn(
            "cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors sm:text-sm",
            lang === o.value
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SiteHeader() {
  const { t } = useI18n();
  const navClass =
    "rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          <img
            src={markAsset.url}
            alt=""
            width={40}
            height={40}
            className="size-10 shrink-0 rounded-xl border border-border object-cover"
          />
          <span className="truncate text-base font-extrabold tracking-tight sm:text-lg">
            Chem<span className="text-primary">Path</span> A/L
          </span>
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          <nav className="hidden items-center sm:flex">
            <Link to="/" className={navClass} activeProps={{ className: "text-foreground" }} activeOptions={{ exact: true }}>
              {t("navStore")}
            </Link>
            <Link to="/download" className={navClass} activeProps={{ className: "text-foreground" }}>
              {t("navDownload")}
            </Link>
          </nav>
          <LanguageToggle />
        </div>
      </div>
      <nav className="flex items-center justify-center gap-2 border-t border-border/50 py-1.5 sm:hidden">
        <Link to="/" className={navClass} activeProps={{ className: "text-foreground" }} activeOptions={{ exact: true }}>
          {t("navStore")}
        </Link>
        <Link to="/download" className={navClass} activeProps={{ className: "text-foreground" }}>
          {t("navDownload")}
        </Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-border/70 py-6">
      <div className="mx-auto flex max-w-6xl flex-col px-4 items-center justify-between gap-2 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
        <p>{t("footer")}</p>
        <Link to="/admin" className="hover:text-foreground">
          {t("navAdmin")}
        </Link>
      </div>
    </footer>
  );
}
