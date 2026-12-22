// Admin server functions. Each one requires a signed-in user AND checks the admin role
// on the server before doing anything, whatever the page shows.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { SupabaseClient } from "@supabase/supabase-js";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

import { MAX_PRODUCT_BYTES } from "./order-rules";
import {
  claimFirstAdmin,
  createProductUpload,
  reviewOrder,
  saveProductFile,
  slipUrl,
} from "./orders.server";

type AuthedClient = SupabaseClient<Database>;

async function isAdmin(supabase: AuthedClient, userId: string): Promise<boolean> {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  return !error && data === true;
}

async function requireAdmin(supabase: AuthedClient, userId: string): Promise<void> {
  if (!(await isAdmin(supabase, userId))) throw new Error("Forbidden");
}

/** True when the caller is the admin. The very first account to ask becomes the admin. */
export const checkAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    if (await isAdmin(context.supabase, context.userId)) return { isAdmin: true };
    return { isAdmin: await claimFirstAdmin(context.userId) };
  });

export const listOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("orders")
      .select(
        "id, order_code, full_name, email, bank_reference, slip_path, language, status, download_token, token_expires_at, download_count, max_downloads, created_at",
      )
      .order("created_at", { ascending: false })
      .order("id", { ascending: true })
      .limit(500);
    if (error) throw new Error("Could not load orders");
    return (data ?? []).map((o) => ({
      id: o.id,
      orderCode: o.order_code,
      fullName: o.full_name,
      email: o.email,
      bankReference: o.bank_reference,
      slipPath: o.slip_path,
      language: o.language === "en" ? ("en" as const) : ("si" as const),
      status: o.status,
      token: o.download_token,
      expiresAt: o.token_expires_at,
      downloadCount: o.download_count,
      maxDownloads: o.max_downloads,
      createdAt: o.created_at,
    }));
  });

export const getSlipUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ path: z.string().max(80) }).parse(d))
  .handler(async ({ data, context }) => {
    await requireAdmin(context.supabase, context.userId);
    return { url: await slipUrl(data.path), isPdf: data.path.endsWith(".pdf") };
  });

export const setOrderStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({ id: z.string().uuid(), action: z.enum(["approve", "reject"]) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context.supabase, context.userId);
    return reviewOrder(data.id, data.action);
  });

export const getProductFile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireAdmin(context.supabase, context.userId);
    const { data } = await context.supabase
      .from("product_files")
      .select("file_name, size_bytes, updated_at")
      .eq("id", 1)
      .maybeSingle();
    return data
      ? { fileName: data.file_name, sizeBytes: data.size_bytes, updatedAt: data.updated_at }
      : null;
  });

export const prepareProductUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        fileName: z.string().min(1).max(200),
        sizeBytes: z.number().int().positive().max(MAX_PRODUCT_BYTES),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context.supabase, context.userId);
    return createProductUpload(data.fileName);
  });

export const confirmProductUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        path: z.string().max(200),
        fileName: z.string().min(1).max(200),
        contentType: z.string().max(120),
        sizeBytes: z.number().int().positive().max(MAX_PRODUCT_BYTES),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await requireAdmin(context.supabase, context.userId);
    return saveProductFile(data);
  });
