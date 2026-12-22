// Server-only helpers for orders and files. Never import this from a component.
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";

import { MAX_DOWNLOADS, downloadState, expiryFrom } from "./order-rules";
import type { DownloadState, OrderStatus } from "./order-rules";

type OrderRow = Database["public"]["Tables"]["orders"]["Row"];

const SLIPS = "payment-slips";
const PRODUCT = "product-files";
const SLIP_PATH = /^slips\/[0-9a-f-]{36}\.(jpg|png|pdf)$/;
const PRODUCT_PATH = /^product\/[0-9a-f-]{36}\/[A-Za-z0-9._-]{1,120}$/;

function randomHex(bytes: number): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return Array.from(buf, (b) => b.toString(16).padStart(2, "0")).join("");
}

function randomOrderCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const buf = new Uint8Array(8);
  crypto.getRandomValues(buf);
  return "CP-" + Array.from(buf, (b) => alphabet[b % alphabet.length]).join("");
}

async function objectExists(bucket: string, path: string): Promise<boolean> {
  const slash = path.lastIndexOf("/");
  const folder = path.slice(0, slash);
  const name = path.slice(slash + 1);
  const { data, error } = await supabaseAdmin.storage.from(bucket).list(folder, { search: name });
  if (error) throw new Error("Storage check failed");
  return (data ?? []).some((o) => o.name === name);
}

// ---------- Customer side ----------

export async function createSlipUpload(ext: string) {
  const path = `slips/${crypto.randomUUID()}.${ext}`;
  const { data, error } = await supabaseAdmin.storage.from(SLIPS).createSignedUploadUrl(path);
  if (error || !data) throw new Error("Could not prepare the slip upload");
  return { path, token: data.token };
}

export async function createOrder(input: {
  fullName: string;
  email: string;
  bankReference: string;
  slipPath: string;
  language: "en" | "si";
}): Promise<{ ok: true; orderCode: string } | { ok: false; error: "slip" }> {
  if (!SLIP_PATH.test(input.slipPath) || !(await objectExists(SLIPS, input.slipPath))) {
    return { ok: false, error: "slip" };
  }
  const { data: used } = await supabaseAdmin
    .from("orders")
    .select("id")
    .eq("slip_path", input.slipPath)
    .limit(1);
  if (used && used.length > 0) return { ok: false, error: "slip" };

  const orderCode = randomOrderCode();
  const { error } = await supabaseAdmin.from("orders").insert({
    order_code: orderCode,
    full_name: input.fullName,
    email: input.email.toLowerCase(),
    bank_reference: input.bankReference,
    slip_path: input.slipPath,
    language: input.language,
    status: "PENDING",
    max_downloads: MAX_DOWNLOADS,
  });
  if (error) {
    console.error("createOrder failed", error.message);
    throw new Error("Could not save the order");
  }
  return { ok: true, orderCode };
}

export type PortalView =
  | { found: false }
  | {
      found: true;
      orderCode: string;
      fullName: string;
      status: OrderStatus;
      state: DownloadState;
      expiresAt: string | null;
      downloadCount: number;
      maxDownloads: number;
      /** Present only for approved orders. */
      token: string | null;
      fileName: string | null;
    };

async function productFile() {
  const { data } = await supabaseAdmin.from("product_files").select("*").eq("id", 1).maybeSingle();
  return data;
}

async function toPortalView(row: OrderRow | null): Promise<PortalView> {
  if (!row) return { found: false };
  const state = downloadState({
    status: row.status,
    tokenExpiresAt: row.token_expires_at,
    downloadCount: row.download_count,
    maxDownloads: row.max_downloads,
  });
  const approved = row.status === "APPROVED";
  const file = approved ? await productFile() : null;
  return {
    found: true,
    orderCode: row.order_code,
    fullName: row.full_name,
    status: row.status,
    state,
    expiresAt: approved ? row.token_expires_at : null,
    downloadCount: row.download_count,
    maxDownloads: row.max_downloads,
    token: approved ? row.download_token : null,
    fileName: file?.file_name ?? null,
  };
}

export async function portalByToken(token: string): Promise<PortalView> {
  const { data } = await supabaseAdmin
    .from("orders")
    .select("*")
    .eq("download_token", token)
    .maybeSingle();
  return toPortalView(data);
}

export async function portalByEmail(email: string, orderCode: string): Promise<PortalView> {
  const { data } = await supabaseAdmin
    .from("orders")
    .select("*")
    .eq("order_code", orderCode.toUpperCase())
    .eq("email", email.toLowerCase())
    .maybeSingle();
  return toPortalView(data);
}

export type OpenResult =
  | { ok: false; reason: "denied" | "nofile" }
  | {
      ok: true;
      viewUrl: string;
      downloadUrl: string;
      fileName: string;
      isPdf: boolean;
      downloadCount: number;
      maxDownloads: number;
    };

/** Uses one download and returns short-lived links to the file. Only approved orders pass. */
export async function openFile(token: string): Promise<OpenResult> {
  const file = await productFile();
  if (!file) return { ok: false, reason: "nofile" };

  const { data, error } = await supabaseAdmin.rpc("consume_download", { _token: token });
  if (error) throw new Error("Could not open the file");
  const row = data?.[0];
  if (!row) return { ok: false, reason: "denied" };

  const bucket = supabaseAdmin.storage.from(PRODUCT);
  const [view, download] = await Promise.all([
    bucket.createSignedUrl(file.file_path, 600),
    bucket.createSignedUrl(file.file_path, 600, { download: file.file_name }),
  ]);
  if (!view.data || !download.data) throw new Error("Could not open the file");
  return {
    ok: true,
    viewUrl: view.data.signedUrl,
    downloadUrl: download.data.signedUrl,
    fileName: file.file_name,
    isPdf: file.content_type === "application/pdf",
    downloadCount: row.download_count,
    maxDownloads: row.max_downloads,
  };
}

// ---------- Admin side (callers must have checked the admin role first) ----------

export async function claimFirstAdmin(userId: string): Promise<boolean> {
  const { data, error } = await supabaseAdmin.rpc("claim_first_admin", { _user_id: userId });
  if (error) throw new Error("Could not check admin access");
  return data === true;
}

export async function slipUrl(path: string): Promise<string> {
  if (!SLIP_PATH.test(path)) throw new Error("Invalid slip");
  const { data, error } = await supabaseAdmin.storage.from(SLIPS).createSignedUrl(path, 300);
  if (error || !data) throw new Error("Could not open the slip");
  return data.signedUrl;
}

export async function reviewOrder(id: string, action: "approve" | "reject") {
  const patch =
    action === "approve"
      ? {
          status: "APPROVED" as const,
          download_token: randomHex(32),
          token_expires_at: expiryFrom().toISOString(),
          download_count: 0,
          max_downloads: MAX_DOWNLOADS,
          reviewed_at: new Date().toISOString(),
        }
      : {
          status: "REJECTED" as const,
          download_token: null,
          token_expires_at: null,
          reviewed_at: new Date().toISOString(),
        };
  // Approving an already approved order would replace a link the customer may already hold.
  const query = supabaseAdmin.from("orders").update(patch).eq("id", id);
  const { data, error } = await (action === "approve" ? query.neq("status", "APPROVED") : query)
    .select("id")
    .maybeSingle();
  if (error) throw new Error("Could not update the order");
  return { ok: data !== null };
}

export async function createProductUpload(fileName: string) {
  const safe = fileName.replace(/[^A-Za-z0-9._-]+/g, "_").slice(-100) || "file";
  const path = `product/${crypto.randomUUID()}/${safe}`;
  const { data, error } = await supabaseAdmin.storage.from(PRODUCT).createSignedUploadUrl(path);
  if (error || !data) throw new Error("Could not prepare the upload");
  return { path, token: data.token };
}

export async function saveProductFile(input: {
  path: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
}) {
  if (!PRODUCT_PATH.test(input.path) || !(await objectExists(PRODUCT, input.path))) {
    throw new Error("The uploaded file was not found");
  }
  const previous = await productFile();
  const { error } = await supabaseAdmin.from("product_files").upsert({
    id: 1,
    file_path: input.path,
    file_name: input.fileName,
    content_type: input.contentType,
    size_bytes: input.sizeBytes,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error("Could not save the product file");
  if (previous && previous.file_path !== input.path) {
    await supabaseAdmin.storage.from(PRODUCT).remove([previous.file_path]);
  }
  return { ok: true };
}
