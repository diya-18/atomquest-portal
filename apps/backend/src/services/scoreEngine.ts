import type { UomType } from "@atomquest/shared";

export function calculateScore(uomType: UomType, target: number, actual: number) {
  if (target === 0) {
    return uomType === "ZERO" ? (actual === 0 ? 100 : 0) : null;
  }

  switch (uomType) {
    case "MIN":
      return clamp((actual / target) * 100);
    case "MAX":
      return actual === 0 ? null : clamp((target / actual) * 100);
    case "TIMELINE":
      return actual <= target ? 100 : clamp((target / actual) * 100);
    case "ZERO":
      return actual === 0 ? 100 : 0;
  }
}

function clamp(value: number) {
  return Math.max(0, Math.min(100, Number(value.toFixed(2))));
}
