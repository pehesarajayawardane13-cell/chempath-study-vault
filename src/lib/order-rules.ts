// Pure rules for orders. No server or browser APIs here, so both sides and the tests can use them.

export const DOWNLOAD_VALID_DAYS = 7;
export const MAX_DOWNLOADS = 5;
export const MAX_SLIP_BYTES = 5 * 1024 * 1024;
export const MAX_PRODUCT_BYTES = 50 * 1024 * 1024;

export const SLIP_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "application/pdf": "pdf",
};

export type OrderStatus = "PENDING" | "APPROVED" | "REJECTED";
export type DownloadState = "pending" | "rejected" | "expired" | "limit" | "ready";

export function isGmail(email: string): boolean {
  return /^[a-z0-9._%+-]+@gmail\.com$/i.test(email.trim());
}

/** Decides whether an order may open the file. Only an approved, unexpired order with downloads left may. */
export function downloadState(
  order: {
    status: OrderStatus;
    tokenExpiresAt: string | null;
    downloadCount: number;
    maxDownloads: number;
  },
  now: Date = new Date(),
): DownloadState {
  if (order.status === "PENDING") return "pending";
  if (order.status === "REJECTED") return "rejected";
  if (!order.tokenExpiresAt || new Date(order.tokenExpiresAt).getTime() <= now.getTime()) {
    return "expired";
  }
  if (order.downloadCount >= order.maxDownloads) return "limit";
  return "ready";
}

export function expiryFrom(now: Date = new Date()): Date {
  return new Date(now.getTime() + DOWNLOAD_VALID_DAYS * 24 * 60 * 60 * 1000);
}
