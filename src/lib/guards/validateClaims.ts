import { BANNED_CLAIM_EXPRESSIONS } from "./bannedWords";

export type ClaimWarning = {
  path: string;
  value: string;
  bannedExpression: string;
  message: string;
};

export function validateClaims(value: unknown): ClaimWarning[] {
  const warnings: ClaimWarning[] = [];
  visit(value, "$", warnings);
  return warnings;
}

function visit(value: unknown, path: string, warnings: ClaimWarning[]): void {
  if (typeof value === "string") {
    collectStringWarnings(value, path, warnings);
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => visit(item, `${path}[${index}]`, warnings));
    return;
  }

  if (isRecord(value)) {
    Object.entries(value).forEach(([key, item]) =>
      visit(item, `${path}.${key}`, warnings),
    );
  }
}

function collectStringWarnings(
  value: string,
  path: string,
  warnings: ClaimWarning[],
): void {
  for (const bannedExpression of BANNED_CLAIM_EXPRESSIONS) {
    if (value.includes(bannedExpression)) {
      warnings.push({
        path,
        value,
        bannedExpression,
        message: `Banned claim expression detected: ${bannedExpression}`,
      });
    }
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
