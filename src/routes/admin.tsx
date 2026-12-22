import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, FileUp, ImageIcon, Loader2, LogOut, Mail, X } from "lucide-react";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { toast } from "sonner";

import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSession } from "@/hooks/use-session";
import { supabase } from "@/integrations/supabase/client";
import {
  checkAdmin,
  confirmProductUpload,
  getProductFile,
  getSlipUrl,
  listOrders,
  prepareProductUpload,
  setOrderStatus,
} from "@/lib/admin.functions";
import { translate, useI18n } from "@/lib/i18n";
import { MAX_PRODUCT_BYTES } from "@/lib/order-rules";
import type { OrderStatus } from "@/lib/order-rules";
import { cn } from "@/lib/utils";

const FILTERS = ["ALL", "PENDING", "APPROVED", "REJECTED"] as const;
type Filter = (typeof FILTERS)[number];

export const Route = createFileRoute("/admin")({
  validateSearch: (s: Record<string, unknown>): { status?: Filter } => {
    const value = s["status"];
    const match = FILTERS.find((f) => f === value);
    return match && match !== "ALL" ? { status: match } : {};
  },
  head: () => ({
    meta: [
      { title: "Admin — ChemPath A/L" },
      { name: "description", content: "Review and approve ChemPath A/L orders." },
      { property: "og:title", content: "Admin — ChemPath A/L" },
      { property: "og:description", content: "Review and approve ChemPath A/L orders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { t } = useI18n();
  const { session, loading } = useSession();
  const check = useServerFn(checkAdmin);

  // The server decides who is the admin; this only chooses what to show.
  const access = useQuery({
    queryKey: ["admin-access", session?.user.id],
    queryFn: () => check(),
    enabled: Boolean(session),
    staleTime: 60_000,
  });

  if (loading || (session && access.isPending)) {
    return (
      <p className="flex items-center justify-center gap-2 py-24 text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        {t("loading")}
      </p>
    );
  }

  if (!session) return <SignInCard />;

  if (!access.data?.isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-14 text-center">
        <div className="rounded-3xl border border-border bg-card p-8 shadow-card">
          <h1 className="text-2xl font-bold">{t("notAdminTitle")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t("notAdminBody")}</p>
          <Button variant="outline" className="mt-5" onClick={() => supabase.auth.signOut()}>
            <LogOut />
            {t("signOut")}
          </Button>
        </div>
      </div>
    );
  }

  return <Dashboard email={session.user.email ?? ""} />;
}

function SignInCard() {
  const { t } = useI18n();
  const [mode, setMode] = useState<"in" | "up" | "forgot">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (mode !== "forgot" && password.length < 8) return void toast.error(t("passwordShort"));
    setBusy(true);
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) toast.error(error.message);
      } else if (mode === "up") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/admin` },
        });
        if (error) toast.error(error.message);
        else if (!data.session) setNotice(t("checkEmail"));
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) toast.error(error.message);
        else setNotice(t("forgotSent"));
      }
    } finally {
      setBusy(false);
    }
  }

  const submitLabel = mode === "in" ? t("signIn") : mode === "up" ? t("signUp") : t("forgotSend");

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <form
        onSubmit={onSubmit}
        className="rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8"
      >
        <h1 className="text-2xl font-bold">{t("adminSignInTitle")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("adminSignInIntro")}</p>
        <div className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="admin-email">{t("email")}</Label>
            <Input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11"
            />
          </div>
          {mode !== "forgot" && (
            <div className="space-y-1.5">
              <Label htmlFor="admin-password">{t("password")}</Label>
              <Input
                id="admin-password"
                type="password"
                required
                autoComplete={mode === "in" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11"
              />
            </div>
          )}
        </div>
        {notice && (
          <p className="mt-4 rounded-xl border border-primary/40 bg-primary/10 p-3 text-sm">
            {notice}
          </p>
        )}
        <Button type="submit" disabled={busy} className="mt-6 h-11 w-full font-semibold">
          {busy && <Loader2 className="animate-spin" />}
          {submitLabel}
        </Button>
        <div className="mt-4 flex flex-col items-center gap-1 text-sm">
          {mode === "in" ? (
            <>
              <button type="button" className="cursor-pointer text-primary hover:underline" onClick={() => setMode("up")}>
                {t("noAccount")}
              </button>
              <button type="button" className="cursor-pointer text-muted-foreground hover:underline" onClick={() => setMode("forgot")}>
                {t("forgot")}
              </button>
            </>
          ) : (
            <button type="button" className="cursor-pointer text-primary hover:underline" onClick={() => setMode("in")}>
              {mode === "up" ? t("haveAccount") : t("backToSignIn")}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

type Order = Awaited<ReturnType<typeof listOrders>>[number];

function Dashboard({ email }: { email: string }) {
  const { t } = useI18n();
  const { status } = Route.useSearch();
  const navigate = Route.useNavigate();
  const filter: Filter = status ?? "ALL";
  const queryClient = useQueryClient();
  const fetchOrders = useServerFn(listOrders);
  const review = useServerFn(setOrderStatus);
  const [slipFor, setSlipFor] = useState<Order | null>(null);

  const orders = useQuery({ queryKey: ["admin-orders"], queryFn: () => fetchOrders() });

  const reviewMutation = useMutation({
    mutationFn: (input: { id: string; action: "approve" | "reject" }) => review({ data: input }),
    onSuccess: async (_result, input) => {
      await queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      toast.success(t(input.action === "approve" ? "approvedToast" : "rejectedToast"));
    },
    onError: () => toast.error(t("errGeneric")),
  });

  const all = orders.data ?? [];
  const count = (f: Filter) => (f === "ALL" ? all.length : all.filter((o) => o.status === f).length);
  const shown = filter === "ALL" ? all : all.filter((o) => o.status === filter);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-3xl font-extrabold tracking-tight">{t("adminTitle")}</h1>
          <p className="truncate text-sm text-muted-foreground">{email}</p>
        </div>
        <Button variant="outline" onClick={() => supabase.auth.signOut()}>
          <LogOut />
          {t("signOut")}
        </Button>
      </div>

      <ProductFileCard />

      <h2 className="mt-10 text-xl font-bold">{t("ordersTitle")}</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => navigate({ to: ".", search: f === "ALL" ? {} : { status: f } })}
            className={cn(
              "cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
              filter === f
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {f === "ALL" ? t("filterAll") : t(`status${f}`)} ({count(f)})
          </button>
        ))}
      </div>

      {orders.isPending ? (
        <p className="mt-8 text-muted-foreground">{t("loading")}</p>
      ) : orders.isError ? (
        <p className="mt-8 text-destructive">{t("errGeneric")}</p>
      ) : shown.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground">
          {t("noOrders")}
        </p>
      ) : (
        <ul className="mt-5 grid gap-4 lg:grid-cols-2">
          {shown.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              busy={reviewMutation.isPending && reviewMutation.variables?.id === order.id}
              onReview={(action) => reviewMutation.mutate({ id: order.id, action })}
              onViewSlip={() => setSlipFor(order)}
            />
          ))}
        </ul>
      )}

      <SlipDialog order={slipFor} onClose={() => setSlipFor(null)} />
    </div>
  );
}

function OrderCard({
  order,
  busy,
  onReview,
  onViewSlip,
}: {
  order: Order;
  busy: boolean;
  onReview: (action: "approve" | "reject") => void;
  onViewSlip: () => void;
}) {
  const { t, lang } = useI18n();
  const status: OrderStatus = order.status;
  const link =
    status === "APPROVED" && order.token
      ? `${window.location.origin}/download?token=${order.token}`
      : null;

  // Opens the admin's own mail app with a ready message in the customer's language.
  const mailto = link
    ? `mailto:${encodeURIComponent(order.email)}?subject=${encodeURIComponent(
        translate(order.language, "mailSubject"),
      )}&body=${encodeURIComponent(
        translate(order.language, "mailBody", {
          name: order.fullName,
          code: order.orderCode,
          link,
        }),
      )}`
    : null;

  const details = [
    { label: t("gmail"), value: order.email },
    { label: t("reference"), value: order.bankReference },
    {
      label: t("submitted"),
      value: new Date(order.createdAt).toLocaleString(lang === "si" ? "si-LK" : "en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    },
  ];

  return (
    <li className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-lg font-bold">{order.fullName}</p>
          <p className="font-mono text-sm tracking-widest text-primary">{order.orderCode}</p>
        </div>
        <StatusBadge status={status} />
      </div>

      <dl className="mt-4 space-y-1.5 text-sm">
        {details.map((d) => (
          <div key={d.label} className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-2">
            <dt className="text-muted-foreground">{d.label}</dt>
            <dd className="font-medium break-words">{d.value}</dd>
          </div>
        ))}
        {status === "APPROVED" && (
          <div className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-2">
            <dt className="text-muted-foreground">{t("portalDownloads")}</dt>
            <dd className="font-medium">
              {order.downloadCount} / {order.maxDownloads}
            </dd>
          </div>
        )}
      </dl>

      {link && mailto && (
        <div className="mt-4 rounded-xl border border-primary/40 bg-primary/10 p-3">
          <p className="text-xs font-semibold text-primary">{t("accessLink")}</p>
          <p className="mt-1 truncate font-mono text-xs text-muted-foreground">{link}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(link);
                  toast.success(t("linkCopied"));
                } catch {
                  toast.error(t("copyFailed"));
                }
              }}
            >
              <Copy />
              {t("copyLink")}
            </Button>
            <Button asChild size="sm">
              <a href={mailto}>
                <Mail />
                {t("emailLink")}
              </a>
            </Button>
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={onViewSlip}>
          <ImageIcon />
          {t("viewSlip")}
        </Button>
        {status !== "APPROVED" && (
          <Button
            size="sm"
            disabled={busy}
            className="bg-success text-primary-foreground hover:bg-success/90"
            onClick={() => onReview("approve")}
          >
            <Check />
            {t("approve")}
          </Button>
        )}
        {status !== "REJECTED" && (
          <Button size="sm" variant="destructive" disabled={busy} onClick={() => onReview("reject")}>
            <X />
            {t("reject")}
          </Button>
        )}
      </div>
    </li>
  );
}

function SlipDialog({ order, onClose }: { order: Order | null; onClose: () => void }) {
  const { t } = useI18n();
  const fetchSlip = useServerFn(getSlipUrl);
  const slip = useQuery({
    queryKey: ["slip", order?.slipPath],
    queryFn: () => fetchSlip({ data: { path: order?.slipPath ?? "" } }),
    enabled: Boolean(order),
    staleTime: 120_000,
  });

  return (
    <Dialog open={Boolean(order)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto border-border bg-card sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {t("slipTitle")} {order ? `· ${order.orderCode}` : ""}
          </DialogTitle>
        </DialogHeader>
        {slip.isPending ? (
          <p className="py-10 text-center text-muted-foreground">{t("loading")}</p>
        ) : slip.isError || !slip.data ? (
          <p className="py-10 text-center text-destructive">{t("errGeneric")}</p>
        ) : slip.data.isPdf ? (
          <iframe src={slip.data.url} title={t("slipTitle")} className="h-[70vh] w-full rounded-lg" />
        ) : (
          <img src={slip.data.url} alt={t("slipTitle")} className="w-full rounded-lg" />
        )}
      </DialogContent>
    </Dialog>
  );
}

function ProductFileCard() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const fetchFile = useServerFn(getProductFile);
  const prepare = useServerFn(prepareProductUpload);
  const confirm = useServerFn(confirmProductUpload);
  const inputRef = useRef<HTMLInputElement>(null);

  const file = useQuery({ queryKey: ["product-file"], queryFn: () => fetchFile() });

  const upload = useMutation({
    mutationFn: async (picked: File) => {
      const contentType = picked.type || "application/octet-stream";
      const slot = await prepare({ data: { fileName: picked.name, sizeBytes: picked.size } });
      const result = await supabase.storage
        .from("product-files")
        .uploadToSignedUrl(slot.path, slot.token, picked, { contentType });
      if (result.error) throw new Error(result.error.message);
      return confirm({
        data: { path: slot.path, fileName: picked.name, contentType, sizeBytes: picked.size },
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["product-file"] });
      toast.success(t("productFileSaved"));
    },
    onError: () => toast.error(t("errGeneric")),
  });

  return (
    <section className="mt-8 rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <div className="min-w-0">
          <h2 className="text-lg font-bold">{t("productFileTitle")}</h2>
          <p className="text-sm text-muted-foreground">{t("productFileIntro")}</p>
          {file.isPending ? null : file.data ? (
            <p className="mt-2 truncate text-sm font-medium text-primary">
              {file.data.fileName} · {(file.data.sizeBytes / 1024 / 1024).toFixed(1)} MB
            </p>
          ) : (
            <p className="mt-2 text-sm text-warning">{t("productFileNone")}</p>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          className="sr-only"
          aria-label={t("productFileUpload")}
          onChange={(e) => {
            const picked = e.target.files?.[0];
            e.target.value = "";
            if (!picked) return;
            if (picked.size > MAX_PRODUCT_BYTES) return void toast.error(t("productFileTooBig"));
            upload.mutate(picked);
          }}
        />
        <Button disabled={upload.isPending} onClick={() => inputRef.current?.click()}>
          {upload.isPending ? <Loader2 className="animate-spin" /> : <FileUp />}
          {upload.isPending
            ? t("productFileUploading")
            : file.data
              ? t("productFileReplace")
              : t("productFileUpload")}
        </Button>
      </div>
    </section>
  );
}
