import type { UomType } from "@atomquest/shared";

export function calculateScore(uomType: UomType, target: number, actual: number | null) {
  if (actual === null) return null;
  if (target === 0) return uomType === "ZERO" ? (actual === 0 ? 100 : 0) : null;

  if (uomType === "MIN") return clamp((actual / target) * 100);
  if (uomType === "MAX") return actual === 0 ? null : clamp((target / actual) * 100);
  if (uomType === "TIMELINE") return actual <= target ? 100 : clamp((target / actual) * 100);
  return actual === 0 ? 100 : 0;
}

function clamp(value: number) {
  return Math.max(0, Math.min(100, Number(value.toFixed(1))));
}
