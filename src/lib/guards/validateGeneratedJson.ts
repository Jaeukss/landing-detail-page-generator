import type { z } from "zod";

export type GeneratedJsonValidationResult<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: string;
    };

export function validateGeneratedJson<T>(
  schema: z.ZodSchema<T>,
  value: unknown,
): T {
  return schema.parse(value);
}

export function safeValidateGeneratedJson<T>(
  schema: z.ZodSchema<T>,
  value: unknown,
): GeneratedJsonValidationResult<T> {
  const parsed = schema.safeParse(value);

  if (parsed.success) {
    return {
      success: true,
      data: parsed.data,
    };
  }

  return {
    success: false,
    error: parsed.error.message,
  };
}
