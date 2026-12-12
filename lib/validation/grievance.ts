import { z } from "zod";

/** Shared between client (react-hook-form) and server actions. Error messages are i18n keys. */
export const URGENCY = ["normal", "high", "emergency"] as const;

export const step1Schema = z.object({
  categoryId: z.number({ error: "category" }).int().positive({ error: "category" }),
  title: z.string().trim().min(5, { error: "titleMin" }).max(120, { error: "titleMax" }),
  description: z
    .string()
    .trim()
    .min(10, { error: "descriptionMin" })
    .max(2000, { error: "descriptionMax" }),
  urgency: z.enum(URGENCY),
});

export const step2Schema = z.object({
  areaId: z.number({ error: "area" }).int().positive({ error: "area" }),
  street: z.string().trim().min(2, { error: "street" }).max(160, { error: "streetMax" }),
  landmark: z.string().trim().max(160, { error: "landmarkMax" }).optional().or(z.literal("")),
  lat: z.number().min(-90).max(90).nullable().optional(),
  lng: z.number().min(-180).max(180).nullable().optional(),
});

export const step3Schema = z.object({
  fullName: z.string().trim().min(2, { error: "name" }).max(120, { error: "nameMax" }),
  mobile: z
    .string()
    .trim()
    .regex(/^(\+?91[\s-]?)?[0-9]{10}$/, { error: "mobile" }),
  consent: z.literal(true, { error: "consent" }),
});

export const grievanceSchema = step1Schema.merge(step2Schema).merge(step3Schema);
export type GrievanceInput = z.infer<typeof grievanceSchema>;

export const submitPayloadSchema = grievanceSchema.extend({
  lang: z.enum(["ta", "en"]),
  turnstileToken: z.string().optional(),
});
export type SubmitPayload = z.infer<typeof submitPayloadSchema>;

export const trackSchema = z.object({
  ticketNo: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^KLT-\d{4}-\d{6}$/, { error: "ticket" }),
  mobile: z
    .string()
    .trim()
    .regex(/^(\+?91[\s-]?)?[0-9]{10}$/, { error: "mobile" }),
});

export const ratingSchema = z.object({
  grievanceId: z.uuid(),
  rating: z.number().int().min(1).max(5),
  feedback: z.string().trim().max(1000).optional(),
});

export const reopenSchema = z.object({
  grievanceId: z.uuid(),
  reason: z.string().trim().min(5, { error: "reason" }).max(300),
});
