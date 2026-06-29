import { LicenseTier } from "@/types";

export const LICENSE_MULTIPLIERS: Record<LicenseTier, number> = {
  personal: 1,
  commercial: 2,
  extended: 5,
};

export function normalizeLicenseTier(value: unknown): LicenseTier {
  if (value === "commercial" || value === "extended" || value === "personal") {
    return value;
  }

  return "personal";
}

export function getLicenseMultiplier(tier: LicenseTier) {
  return LICENSE_MULTIPLIERS[tier];
}

export function calculateLicensePrice(basePrice: number, tier: LicenseTier) {
  return basePrice * getLicenseMultiplier(tier);
}
