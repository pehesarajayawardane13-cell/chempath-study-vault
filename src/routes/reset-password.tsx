import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password — ChemPath A/L" },
      { name: "description", content: "Set a new password for the ChemPath A/L admin account." },
      { property: "og:title", content: "Set a new password — ChemPath A/L" },
      { property: "og:description", content: "Set a new password for the ChemPath A/L admin account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { t } = useI18n();
  const [ready, setReady] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // The emailed link carries type=recovery; the session it opens allows a password change.
    const isRecovery = window.location.hash.includes("type=recovery");
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || (isRecovery && session)) setReady(true);
    });
    const timer = window.setTimeout(() => setReady((r) => r ?? false), 4000);
    return () => {
      data.subscription.unsubscribe();
      window.clearTimeout(timer);
    };
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 8) return void toast.error(t("passwordShort"));
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (error) return void toast.error(error.message);
    setDone(true);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8">
        <h1 className="text-2xl font-bold">{t("resetTitle")}</h1>
        {done ? (
          <>
            <p className="mt-3 text-sm text-muted-foreground">{t("resetDone")}</p>
            <Button asChild className="mt-5 w-full">
              <Link to="/admin">{t("signIn")}</Link>
            </Button>
          </>
        ) : ready === false ? (
          <>
            <p className="mt-3 text-sm text-destructive">{t("resetInvalid")}</p>
            <Button asChild variant="outline" className="mt-5 w-full">
              <Link to="/admin">{t("backToSignIn")}</Link>
            </Button>
          </>
        ) : ready === null ? (
          <p className="mt-3 text-sm text-muted-foreground">{t("loading")}</p>
        ) : (
          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="new-password">{t("resetNew")}</Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11"
              />
            </div>
            <Button type="submit" disabled={saving} className="h-11 w-full">
              {t("resetSave")}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
