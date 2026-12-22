import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Clock, Download, FileCheck2, Loader2, Lock, ShieldX } from "lucide-react";
import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { toast } from "sonner";

import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";
import type { TKey } from "@/lib/i18n";
import { isGmail } from "@/lib/order-rules";
import type { DownloadState } from "@/lib/order-rules";
import { lookupByEmail, lookupByToken, openOrderFile } from "@/lib/orders.functions";

const TITLE = "Your download — ChemPath A/L";
const DESCRIPTION =
  "Check your ChemPath A/L order with your Gmail and Order ID, and download your file once the payment is approved.";

export const Route = createFileRoute("/download")({
  validateSearch: (s: Record<string, unknown>): { token?: string } => {
    const token = s["token"];
    return typeof token === "string" && /^[0-9a-f]{64}$/.test(token) ? { token } : {};
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DownloadPage,
});

type Portal = Awaited<ReturnType<typeof lookupByToken>>;
type FoundPortal = Extract<Portal, { found: true }>;
type Opened = Extract<Awaited<ReturnType<typeof openOrderFile>>, { ok: true }>;

function Shell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="bg-hero">
      <div className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t("portalTitle")}</h1>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}

function DownloadPage() {
  const { t } = useI18n();
  const { token } = Route.useSearch();
  const byToken = useServerFn(lookupByToken);
  const byEmail = useServerFn(lookupByEmail);

  const [email, setEmail] = useState("");
  const [orderCode, setOrderCode] = useState("");
  const [formError, setFormError] = useState<TKey | null>(null);
  const [manual, setManual] = useState<FoundPortal | null>(null);

  // Opened through the private link: look the order up by its link code.
  const linked = useQuery({
    queryKey: ["portal", token],
    queryFn: () => byToken({ data: { token: token ?? "" } }),
    enabled: Boolean(token),
  });

  const lookup = useMutation({
    mutationFn: (input: { email: string; orderCode: string }) => byEmail({ data: input }),
    onSuccess: (result) => {
      if (result.found) {
        setManual(result);
        setFormError(null);
      } else {
        setManual(null);
        setFormError("portalNotFound");
      }
    },
    onError: () => setFormError("errGeneric"),
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isGmail(email)) return setFormError("errGmail");
    if (!/^cp-[a-z0-9]{8}$/i.test(orderCode.trim())) return setFormError("portalNotFound");
    setFormError(null);
    lookup.mutate({ email: email.trim(), orderCode: orderCode.trim() });
  }

  if (token && linked.isPending) {
    return (
      <Shell>
        <p className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          {t("loading")}
        </p>
      </Shell>
    );
  }

  const order = manual ?? (linked.data?.found ? linked.data : null);
  if (order) {
    return (
      <Shell>
        <OrderPanel key={order.orderCode} order={order} />
        <Button asChild variant="link" className="mt-4 px-0" onClick={() => setManual(null)}>
          <Link to="/download">{t("portalOther")}</Link>
        </Button>
      </Shell>
    );
  }

  const badLink = Boolean(token) && !linked.isPending;

  return (
    <Shell>
      <form
        onSubmit={onSubmit}
        noValidate
        className="rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8"
      >
        {badLink && (
          <p className="mb-4 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            {t("portalBadLink")}
          </p>
        )}
        <p className="text-sm text-muted-foreground">{t("portalIntro")}</p>
        <div className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="portal-email">{t("gmail")}</Label>
            <Input
              id="portal-email"
              type="email"
              inputMode="email"
              value={email}
              maxLength={255}
              placeholder={t("gmailPh")}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="portal-code">{t("orderId")}</Label>
            <Input
              id="portal-code"
              value={orderCode}
              maxLength={11}
              placeholder={t("orderIdPh")}
              onChange={(e) => setOrderCode(e.target.value.toUpperCase())}
              className="h-11 font-mono tracking-widest"
            />
          </div>
        </div>
        {formError && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {t(formError)}
          </p>
        )}
        <Button
          type="submit"
          size="lg"
          disabled={lookup.isPending}
          className="mt-6 h-12 w-full bg-brand text-base font-semibold shadow-glow hover:opacity-90"
        >
          {lookup.isPending ? (
            <>
              <Loader2 className="animate-spin" />
              {t("portalChecking")}
            </>
          ) : (
            t("portalCheck")
          )}
        </Button>
      </form>
    </Shell>
  );
}

const blocked: Record<
  Exclude<DownloadState, "ready">,
  { title: TKey; body: TKey; icon: typeof Clock; tone: string }
> = {
  pending: { title: "portalPendingTitle", body: "portalPendingBody", icon: Clock, tone: "text-warning" },
  rejected: { title: "portalRejectedTitle", body: "portalRejectedBody", icon: ShieldX, tone: "text-destructive" },
  expired: { title: "portalExpiredTitle", body: "portalExpiredBody", icon: Lock, tone: "text-muted-foreground" },
  limit: { title: "portalLimitTitle", body: "portalLimitBody", icon: Lock, tone: "text-muted-foreground" },
};

function OrderPanel({ order }: { order: FoundPortal }) {
  const { t, lang } = useI18n();
  const open = useServerFn(openOrderFile);
  const [opened, setOpened] = useState<Opened | null>(null);
  const [used, setUsed] = useState(order.downloadCount);

  const openMutation = useMutation({
    mutationFn: (token: string) => open({ data: { token } }),
    onSuccess: (result) => {
      if (result.ok) {
        setOpened(result);
        setUsed(result.downloadCount);
      } else {
        toast.error(t(result.reason === "nofile" ? "portalNoFile" : "portalLimitBody"));
      }
    },
    onError: () => toast.error(t("errGeneric")),
  });

  const state: DownloadState =
    order.state === "ready" && used >= order.maxDownloads && !opened ? "limit" : order.state;

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{t("orderId")}</p>
        <p className="font-mono text-lg font-bold tracking-widest">{order.orderCode}</p>
        <p className="truncate text-xs text-muted-foreground">
          {t("portalHello")}: {order.fullName}
        </p>
      </div>
      <StatusBadge status={order.status} />
    </div>
  );

  if (state !== "ready" || !order.token) {
    const info = blocked[state === "ready" ? "pending" : state];
    const Icon = info.icon;
    return (
      <div className="rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8">
        {header}
        <div className="mt-6 flex flex-col items-center text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-secondary">
            <Icon className={`size-8 ${info.tone}`} />
          </div>
          <h2 className="mt-4 text-xl font-bold">{t(info.title)}</h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">{t(info.body)}</p>
        </div>
      </div>
    );
  }

  const token = order.token;
  const expires = order.expiresAt
    ? new Date(order.expiresAt).toLocaleString(lang === "si" ? "si-LK" : "en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";

  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8">
      {header}
      <div className="mt-6 flex items-start gap-4">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-success/15">
          <FileCheck2 className="size-7 text-success" />
        </div>
        <div className="min-w-0">
          <h2 className="text-xl font-bold">{t("portalReadyTitle")}</h2>
          <p className="text-sm text-muted-foreground">{t("portalReadyBody")}</p>
          {order.fileName && <p className="mt-1 truncate text-sm font-medium">{order.fileName}</p>}
        </div>
      </div>

      <dl className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-background/60 p-3">
          <dt className="text-xs text-muted-foreground">{t("portalExpires")}</dt>
          <dd className="text-sm font-semibold">{expires}</dd>
        </div>
        <div className="rounded-xl border border-border bg-background/60 p-3">
          <dt className="text-xs text-muted-foreground">{t("portalDownloads")}</dt>
          <dd data-testid="downloads-used" className="text-sm font-semibold">
            {used} / {order.maxDownloads}
          </dd>
        </div>
      </dl>

      {opened ? (
        <div className="mt-6 space-y-4">
          <Button asChild size="lg" className="h-12 w-full bg-brand text-base font-semibold shadow-glow hover:opacity-90">
            <a href={opened.downloadUrl} download={opened.fileName}>
              <Download />
              {t("portalDownload")}
            </a>
          </Button>
          {opened.isPdf && (
            <div>
              <p className="mb-2 text-sm font-semibold">{t("portalPreview")}</p>
              <iframe
                src={opened.viewUrl}
                title={opened.fileName}
                className="h-[70vh] w-full rounded-xl border border-border bg-background"
              />
            </div>
          )}
        </div>
      ) : !order.fileName ? (
        <p className="mt-6 rounded-xl border border-warning/40 bg-warning/10 p-3 text-sm text-warning">
          {t("portalNoFile")}
        </p>
      ) : (
        <div className="mt-6">
          <Button
            size="lg"
            disabled={openMutation.isPending}
            className="h-12 w-full bg-brand text-base font-semibold shadow-glow hover:opacity-90"
            onClick={() => openMutation.mutate(token)}
          >
            {openMutation.isPending ? (
              <>
                <Loader2 className="animate-spin" />
                {t("portalOpening")}
              </>
            ) : (
              <>
                <Download />
                {t("portalOpen")}
              </>
            )}
          </Button>
          <p className="mt-2 text-center text-xs text-muted-foreground">{t("portalOpenNote")}</p>
        </div>
      )}
    </div>
  );
}
