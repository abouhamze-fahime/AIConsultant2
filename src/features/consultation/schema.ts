import { z } from "zod";
import { teamSizes } from "./team-sizes";

const singleLine = z.string().refine((value) => (
  !/[\u0000-\u001f\u007f-\u009f\uD800-\uDFFF]/u.test(value)
));

function lengthBetween(minimum: number, maximum: number) {
  return z.string().refine((value) => {
    const length = Array.from(value).length;
    return length >= minimum && length <= maximum;
  });
}

function isWebsite(value: string) {
  if (!/^https?:\/\/[^/]/i.test(value) || /[\s\\]/u.test(value)) return false;

  try {
    const url = new URL(value);
    const authority = value.slice(value.indexOf("://") + 3).split(/[/?#]/, 1)[0];
    return Boolean(url.hostname) && !authority.includes("@");
  } catch {
    return false;
  }
}

export const consultationSchema = z.strictObject({
  name: singleLine.transform((value) => value.trim()).pipe(lengthBetween(1, 120)),
  email: singleLine
    .transform((value) => value.trim())
    .pipe(lengthBetween(3, 254))
    .pipe(z.email())
    .transform((value) => {
      const domainStart = value.lastIndexOf("@") + 1;
      return value.slice(0, domainStart) + value.slice(domainStart).toLowerCase();
    }),
  businessName: singleLine.transform((value) => value.trim()).pipe(lengthBetween(1, 160)),
  teamSize: z.enum(teamSizes.map(({ value }) => value)),
  mainChallenge: z.string()
    .refine((value) => !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\uD800-\uDFFF]/u.test(value))
    .transform((value) => value.replace(/\r\n?/g, "\n").trim())
    .pipe(lengthBetween(10, 3000)),
  website: singleLine.nullish()
    .transform((value) => value?.trim() || null)
    .pipe(lengthBetween(1, 2048).refine(isWebsite).nullable()),
});

export const chatSchema = consultationSchema.extend({
  source: z.literal("chat"), consent: z.literal(true), language: z.string().max(48),
  tools: singleLine.pipe(z.string().max(300)).default(""),
  goal: singleLine.pipe(z.string().max(300)).default(""),
  budget: singleLine.pipe(z.string().max(300)).default(""),
  timeline: singleLine.pipe(z.string().max(300)).default(""),
});

export type ConsultationInput = z.input<typeof consultationSchema>;
export type NormalizedConsultation = z.output<typeof consultationSchema> | z.output<typeof chatSchema>;

export const fieldMessages = {
  name: "Enter your name using 120 characters or fewer.",
  email: "Enter a valid email address using 254 characters or fewer.",
  businessName: "Enter your business name using 160 characters or fewer.",
  teamSize: "Select your team size.",
  mainChallenge: "Describe your main challenge using 10 to 3,000 characters.",
  website: "Enter a valid website starting with https:// or http://, or leave this field blank.",
} satisfies Record<keyof NormalizedConsultation, string>;
