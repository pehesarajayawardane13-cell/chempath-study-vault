// Public server functions: anyone can call these, so each one validates its input
// and returns only what that caller is allowed to see.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { isGmail } from "./order-rules";
import { createOrder, createSlipUpload, openFile, portalByEmail, portalByToken } from "./orders.server";

const gmail = z
  .string()
  .trim()
  .max(255)
  .refine((v) => isGmail(v), "gmail");

export const prepareSlipUpload = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ ext: z.enum(["jpg", "png", "pdf"]) }).parse(d))
  .handler(async ({ data }) => createSlipUpload(data.ext));

export const submitOrder = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        fullName: z.string().trim().min(2).max(100),
        email: gmail,
        bankReference: z.string().trim().min(2).max(60),
        slipPath: z.string().max(80),
        language: z.enum(["en", "si"]),
      })
      .parse(d),
  )
  .handler(async ({ data }) => createOrder(data));

export const lookupByToken = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ token: z.string().regex(/^[0-9a-f]{64}$/) }).parse(d))
  .handler(async ({ data }) => portalByToken(data.token));

export const lookupByEmail = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        email: gmail,
        orderCode: z
          .string()
          .trim()
          .regex(/^[Cc][Pp]-[A-Za-z0-9]{8}$/),
      })
      .parse(d),
  )
  .handler(async ({ data }) => portalByEmail(data.email, data.orderCode));

export const openOrderFile = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ token: z.string().regex(/^[0-9a-f]{64}$/) }).parse(d))
  .handler(async ({ data }) => openFile(data.token));
