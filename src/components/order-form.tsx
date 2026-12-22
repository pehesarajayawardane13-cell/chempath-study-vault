import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Copy, FileText, Loader2, UploadCloud, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { toast } from "sonner";

import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import type { TKey } from "@/lib/i18n";
import { MAX_SLIP_BYTES, SLIP_TYPES, isGmail } from "@/lib/order-rules";
import { prepareSlipUpload, submitOrder } from "@/lib/orders.functions";

type Errors = Partial<Record<"name" | "email" | "reference" | "slip", TKey>>;

export function OrderForm() {
  const { t, lang } = useI18n();
  const prepare = useServerFn(prepareSlipUpload);
  const submit = useServerFn(submitOrder);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [reference, setReference] = useState("");
  const [slip, setSlip] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [orderCode, setOrderCode] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Image slips get a preview; the temporary address is released when the slip changes.
  useEffect(() => {
    if (!slip || !slip.type.startsWith("image/")) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(slip);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [slip]);

  const mutation = useMutation({
    mutationFn: async (file: File) => {
      const ext = SLIP_TYPES[file.type];
      if (ext !== "jpg" && ext !== "png" && ext !== "pdf") throw new Error("type");
      // 1. Ask the server for a one-time upload slot, 2. send the slip, 3. record the order.
      const slot = await prepare({ data: { ext } });
      const upload = await supabase.storage
        .from("payment-slips")
        .uploadToSignedUrl(slot.path, slot.token, file, { contentType: file.type });
      if (upload.error) throw new Error("upload");
      const result = await submit({
        data: {
          fullName: fullName.trim(),
          email: email.trim(),
          bankReference: reference.trim(),
          slipPath: slot.path,
          language: lang,
        },
      });
      if (!result.ok) throw new Error("slip");
      return result.orderCode;
    },
    onSuccess: (code) => setOrderCode(code),
    onError: () => toast.error(t("errGeneric")),
  });

  function pickSlip(file: File | undefined) {
    if (!file) return;
    if (!SLIP_TYPES[file.type]) {
      setErrors((e) => ({ ...e, slip: "errSlipType" }));
      return;
    }
    if (file.size > MAX_SLIP_BYTES) {
      setErrors((e) => ({ ...e, slip: "errSlipSize" }));
      return;
    }
    setErrors(({ slip: _drop, ...rest }) => rest);
    setSlip(file);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: Errors = {};
    if (fullName.trim().length < 2) next.name = "errName";
    if (!isGmail(email)) next.email = "errGmail";
    if (reference.trim().length < 2) next.reference = "errReference";
    if (!slip) next.slip = "errSlip";
    setErrors(next);
    if (Object.keys(next).length > 0 || !slip) return;
    mutation.mutate(slip);
  }

  function reset() {
    setOrderCode(null);
    setFullName("");
    setEmail("");
    setReference("");
    setSlip(null);
    setErrors({});
  }

  if (orderCode) {
    return (
      <div className="rounded-3xl border border-border bg-card p-6 text-center shadow-card sm:p-8">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-success/15">
          <CheckCircle2 className="size-9 text-success" />
        </div>
        <h2 className="mt-4 text-2xl font-bold">{t("doneTitle")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("doneBody")}</p>

        <div className="mt-6 rounded-2xl border border-primary/40 bg-primary/10 p-4">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {t("doneOrderId")}
          </p>
          <p data-testid="order-code" className="mt-1 font-mono text-2xl font-bold tracking-widest text-primary">
            {orderCode}
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(orderCode);
                toast.success(t("copied"));
              } catch {
                toast.error(t("copyFailed"));
              }
            }}
          >
            <Copy />
            {t("copy")}
          </Button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">{t("doneKeep")}</p>
        <div className="mt-4 flex items-center justify-center gap-2 text-sm">
          <span className="text-muted-foreground">{t("doneStatus")}:</span>
          <StatusBadge status="PENDING" />
        </div>

        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          <Button asChild className="h-11">
            <Link to="/download">{t("doneCheck")}</Link>
          </Button>
          <Button variant="outline" className="h-11" onClick={reset}>
            {t("doneAnother")}
          </Button>
        </div>
      </div>
    );
  }

  const fieldError = (key: keyof Errors) => {
    const message = errors[key];
    return message ? <p className="text-xs text-destructive">{t(message)}</p> : null;
  };

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8"
    >
      <h2 className="text-2xl font-bold">{t("formTitle")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{t("formIntro")}</p>

      <div className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="fullName">{t("fullName")}</Label>
          <Input
            id="fullName"
            value={fullName}
            maxLength={100}
            autoComplete="name"
            placeholder={t("fullNamePh")}
            onChange={(e) => setFullName(e.target.value)}
            className="h-11"
          />
          {fieldError("name")}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">{t("gmail")}</Label>
          <Input
            id="email"
            type="email"
            inputMode="email"
            value={email}
            maxLength={255}
            autoComplete="email"
            placeholder={t("gmailPh")}
            onChange={(e) => setEmail(e.target.value)}
            className="h-11"
          />
          {fieldError("email")}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="reference">{t("reference")}</Label>
          <Input
            id="reference"
            value={reference}
            maxLength={60}
            placeholder={t("referencePh")}
            onChange={(e) => setReference(e.target.value)}
            className="h-11"
          />
          {fieldError("reference")}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="slip">{t("slip")}</Label>
          <input
            ref={fileRef}
            id="slip"
            type="file"
            accept="image/jpeg,image/png,application/pdf"
            className="sr-only"
            onChange={(e) => {
              pickSlip(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          {slip ? (
            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-background/60 p-3">
              {preview ? (
                <img src={preview} alt="" className="size-16 rounded-lg object-cover" />
              ) : (
                <div className="flex size-16 items-center justify-center rounded-lg bg-secondary">
                  <FileText className="size-7 text-primary" />
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{slip.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(slip.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t("slipRemove")}
                onClick={() => setSlip(null)}
              >
                <X />
              </Button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-input bg-background/40 px-4 py-7 text-center transition-colors hover:border-primary hover:bg-primary/5"
            >
              <UploadCloud className="size-8 text-primary" />
              <span className="text-sm font-semibold">{t("slipChoose")}</span>
              <span className="text-xs text-muted-foreground">{t("slipHint")}</span>
            </button>
          )}
          {fieldError("slip")}
        </div>
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={mutation.isPending}
        className="mt-6 h-12 w-full bg-brand text-base font-semibold shadow-glow hover:opacity-90"
      >
        {mutation.isPending ? (
          <>
            <Loader2 className="animate-spin" />
            {t("submitting")}
          </>
        ) : (
          t("submit")
        )}
      </Button>
    </form>
  );
}
