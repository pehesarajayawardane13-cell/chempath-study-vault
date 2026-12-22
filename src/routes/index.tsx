import { createFileRoute } from "@tanstack/react-router";
import { BadgeCheck, FileDown, Landmark } from "lucide-react";
import { useState } from "react";

import logoAsset from "@/assets/chempath-logo.jpg.asset.json";
import { BankDetailsDialog } from "@/components/bank-details-dialog";
import { OrderForm } from "@/components/order-form";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { PRODUCT, formatPrice } from "@/lib/product";

const TITLE = "ChemPath A/L — A/L Chemistry app with 2000+ conversions";
const DESCRIPTION =
  "ChemPath A/L helps you learn A/L Chemistry visually: 2000+ conversions, game-style practice and animations. Pay by bank transfer and download after approval.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StorePage,
});

function StorePage() {
  const { t, lang } = useI18n();
  const [bankOpen, setBankOpen] = useState(false);

  function goToForm() {
    setBankOpen(false);
    // Wait for the dialog to close before scrolling, so the page is free to move.
    window.setTimeout(() => {
      document.getElementById("order")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 150);
  }

  const steps = [t("step1"), t("step2"), t("step3")];

  return (
    <div className="bg-hero">
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 pt-10 pb-8 md:grid-cols-[minmax(0,1fr)_auto] md:pt-16">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <FileDown className="size-3.5" />
            {t("heroBadge")}
          </span>
          <h1 className="mt-4 text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            {t("heroTitle")}
          </h1>
          <p className="mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">
            {t("heroSubtitle")}
          </p>
          <ol className="mt-6 grid gap-3 sm:grid-cols-3">
            {steps.map((step, i) => (
              <li
                key={step}
                className="flex items-start gap-3 rounded-2xl border border-border bg-card/60 p-3 text-sm"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-primary-foreground">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
        <img
          src={logoAsset.url}
          alt="ChemPath A/L"
          width={320}
          height={320}
          fetchPriority="high"
          className="mx-auto size-56 rounded-[2rem] border border-border object-cover shadow-card md:size-80"
        />
      </section>

      <section className="mx-auto grid max-w-6xl items-start gap-6 px-4 pb-16 lg:grid-cols-2">
        <article className="rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-2xl font-bold text-balance">{PRODUCT.title[lang]}</h2>
            <span className="shrink-0 rounded-lg border border-primary/50 bg-primary/15 px-2.5 py-1 text-xs font-bold tracking-wider text-primary">
              {PRODUCT.format}
            </span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            {PRODUCT.description[lang]}
          </p>

          <ul className="mt-5 space-y-3">
            {PRODUCT.features.map((f) => (
              <li key={f.en.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                <span
                  aria-hidden
                  className="flex size-9 items-center justify-center rounded-xl bg-secondary text-lg"
                >
                  {f.emoji}
                </span>
                <div>
                  <p className="text-sm font-semibold">{f[lang].title}</p>
                  <p className="text-sm text-muted-foreground">{f[lang].text}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex items-end justify-between gap-4 rounded-2xl border border-border bg-background/60 p-4">
            <div>
              <p className="text-xs text-muted-foreground">{t("productPrice")}</p>
              <p className="text-3xl font-extrabold text-primary">{formatPrice(lang)}</p>
            </div>
            <p className="flex items-center gap-1.5 text-right text-xs text-muted-foreground">
              <BadgeCheck className="size-4 shrink-0 text-success" />
              {t("productInstant")}
            </p>
          </div>

          <Button
            size="lg"
            variant="outline"
            className="mt-6 h-12 w-full border-primary/60 text-base font-semibold text-primary hover:bg-primary/10 hover:text-primary"
            onClick={() => setBankOpen(true)}
          >
            <Landmark />
            {t("viewBank")}
          </Button>
        </article>

        <div id="order" className="scroll-mt-28">
          <OrderForm />
        </div>
      </section>

      <BankDetailsDialog open={bankOpen} onOpenChange={setBankOpen} onProceed={goToForm} />
    </div>
  );
}
