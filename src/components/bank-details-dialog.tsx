import { ArrowRight, Copy, Landmark } from "lucide-react";
import { toast } from "sonner";

import markAsset from "@/assets/chempath-mark.png.asset.json";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { BANK, formatPrice } from "@/lib/product";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called when the customer is ready to upload the slip. */
  onProceed: () => void;
}

export function BankDetailsDialog({ open, onOpenChange, onProceed }: Props) {
  const { t, lang } = useI18n();

  const rows = [
    { label: t("bankName"), value: BANK.bank },
    { label: t("bankBranch"), value: BANK.branch },
    { label: t("bankAccountName"), value: BANK.accountName },
    { label: t("bankAccountNumber"), value: BANK.accountNumber, strong: true },
    { label: t("bankAmount"), value: formatPrice(lang) },
  ];

  async function copy(text: string, message: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(message);
    } catch {
      toast.error(t("copyFailed"));
    }
  }

  const allDetails = rows.map((r) => `${r.label}: ${r.value}`).join("\n");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto border-border bg-card sm:max-w-md">
        <DialogHeader className="items-center text-center">
          <img
            src={markAsset.url}
            alt="ChemPath A/L"
            width={64}
            height={64}
            className="size-16 rounded-2xl border border-border object-cover"
          />
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Landmark className="size-5 text-primary" />
            {t("bankTitle")}
          </DialogTitle>
          <DialogDescription className="text-center">{t("bankIntro")}</DialogDescription>
        </DialogHeader>

        <dl className="divide-y divide-border rounded-xl border border-border bg-background/60">
          {rows.map((r) => (
            <div key={r.label} className="flex items-baseline justify-between gap-4 px-4 py-3">
              <dt className="shrink-0 text-xs text-muted-foreground sm:text-sm">{r.label}</dt>
              <dd
                className={
                  r.strong
                    ? "text-right font-mono text-base font-bold tracking-wide text-primary"
                    : "text-right text-sm font-semibold"
                }
              >
                {r.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="grid gap-2 sm:grid-cols-2">
          <Button variant="secondary" onClick={() => copy(BANK.accountNumber, t("copiedNumber"))}>
            <Copy />
            {t("copyNumber")}
          </Button>
          <Button variant="secondary" onClick={() => copy(allDetails, t("copiedAll"))}>
            <Copy />
            {t("copyAll")}
          </Button>
        </div>
        <Button
          size="lg"
          className="h-12 bg-brand font-semibold shadow-glow hover:opacity-90"
          onClick={onProceed}
        >
          {t("proceedUpload")}
          <ArrowRight />
        </Button>
      </DialogContent>
    </Dialog>
  );
}
