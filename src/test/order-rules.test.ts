import { describe, expect, it } from "vitest";

import { downloadState, expiryFrom, isGmail } from "@/lib/order-rules";

const now = new Date("2026-12-22T00:00:00Z");
const approved = {
  status: "APPROVED" as const,
  tokenExpiresAt: "2026-12-25T00:00:00Z",
  downloadCount: 0,
  maxDownloads: 5,
};

describe("download access", () => {
  it("blocks pending orders", () => {
    expect(downloadState({ ...approved, status: "PENDING" }, now)).toBe("pending");
  });
  it("blocks rejected orders", () => {
    expect(downloadState({ ...approved, status: "REJECTED" }, now)).toBe("rejected");
  });
  it("allows approved orders inside the limits", () => {
    expect(downloadState(approved, now)).toBe("ready");
  });
  it("blocks after 5 downloads", () => {
    expect(downloadState({ ...approved, downloadCount: 5 }, now)).toBe("limit");
  });
  it("blocks after the link expires", () => {
    expect(downloadState({ ...approved, tokenExpiresAt: "2026-12-21T23:59:59Z" }, now)).toBe(
      "expired",
    );
  });
  it("gives links 7 days", () => {
    expect(expiryFrom(now).toISOString()).toBe("2026-12-29T00:00:00.000Z");
  });
});

describe("gmail address", () => {
  it("accepts gmail only", () => {
    expect(isGmail("student@gmail.com")).toBe(true);
    expect(isGmail("student@yahoo.com")).toBe(false);
    expect(isGmail("not-an-email")).toBe(false);
  });
});
