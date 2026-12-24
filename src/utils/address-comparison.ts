// Address comparison and similarity utilities for deduplication and matching

import { DIRECTIONAL_MAP, normalizeStateProvinceName, US_STREET_TYPES } from "../constants";
import type {
  AddressComparisonOptions,
  AddressComparisonResult,
  AddressDifference,
  AddressMatchType,
  AddressSimilarityResult,
  ParsedAddress,
} from "../types";

import { compareParts, hasUnreadCareOf, nameKey, streetLines } from "./address-identity";
import { editDistance } from "./edit-distance";

// Default comparison options
const DEFAULT_COMPARISON_OPTIONS: Required<AddressComparisonOptions> = {
  ignoreCase: true,
  ignorePunctuation: true,
  normalizeStreetTypes: true,
  normalizeDirections: true,
  normalizeStates: true,
  fuzzyMatching: true,
  strictPostalCode: false,
  requireExactMatch: false,
};

// Not null, and not a text that nobody parsed: that has no parts, so it would agree with any other on all of them.
const isParsed = (address: ParsedAddress): boolean => typeof address === "object" && address !== null;

/**
 * Compares two parsed addresses field by field, allowing for abbreviations (Street and St), state names and codes,
 * letter case, accents, ways of writing a unit (`Apt 4`, `#4`, `Unit 4`) and small typos.
 *
 * Two addresses are not the same place when the house number (with its letter or fraction), the unit, the PO box, the
 * site or the rural route differs, or only one of them has it, or when the directions, street types, cities or states
 * differ. A street's or a city's name may hold a typing mistake, judged on the name alone: one edit in a name of five
 * letters or more, two in one of nine or more, none in a shorter, numbered, Japanese or Korean name. Two different postal
 * codes or ZIP+4s make two places. A postal code, a street type or a direction only one address has is listed but does
 * not by itself make two places.
 * Every difference is listed, and a pair with a difference is never `exact`.
 *
 * @param address1 - The first address, as `parseLocation` returns it.
 * @param address2 - The second address.
 * @param options - How to compare: which parts to ignore and how close a fuzzy match must be (see
 * `AddressComparisonOptions`).
 * @returns Whether they are the same place, how strong the match is (`exact` to `none`; `moderate` at best for two
 * places), the similarity score from 0 to 1, which can be high for two places, and every difference found.
 * @example
 * ```ts
 * import { compareAddresses, parseLocation } from "@johnmorrisdotca/address-plus";
 *
 * const parsedAddress1=parseLocation("123 Main Street, Anytown, NY 12345");
 * if (!parsedAddress1) throw new Error("The example address did not parse.");
 * const parsedAddress2=parseLocation("123 Main St, Anytown, New York 12345");
 * if (!parsedAddress2) throw new Error("The example address did not parse.");
 * console.log(compareAddresses(parsedAddress1, parsedAddress2).matchType);
 * // → "exact"
 * ```
 */
function compareAddresses(
  address1: ParsedAddress,
  address2: ParsedAddress,
  options: AddressComparisonOptions = {},
): AddressComparisonResult {
  if (!isParsed(address1) || !isParsed(address2)) {
    return {
      isSame: false,
      matchType: "none",
      similarity: {
        score: 0,
        isMatch: false,
        confidence: 0,
        details: { streetScore: 0, cityScore: 0, stateScore: 0, postalScore: 0, overallScore: 0 },
        differences: [],
      },
      normalizedAddress1: address1 || ({} as ParsedAddress),
      normalizedAddress2: address2 || ({} as ParsedAddress),
    };
  }

  const opts = { ...DEFAULT_COMPARISON_OPTIONS, ...options };

  // Normalize both addresses for comparison
  const normalized1 = normalizeAddressForComparison(address1, opts);
  const normalized2 = normalizeAddressForComparison(address2, opts);

  // Calculate similarity
  const similarity = getAddressSimilarity(normalized1, normalized2, opts);

  // Two places are never a strong match, and a pair with any difference is never exact
  const { differences, differentPlace } = compareParts(normalized1, normalized2, opts);
  let matchType = determineMatchType(similarity);
  const unknown = hasUnreadCareOf(address1) || hasUnreadCareOf(address2);
  if ((differentPlace || unknown) && (matchType === "exact" || matchType === "strong")) matchType = "moderate";
  else if (differences.length > 0 && matchType === "exact") matchType = "strong";

  // Determine if addresses are the same
  const isSame = opts.requireExactMatch ? matchType === "exact" : matchType === "exact" || matchType === "strong";

  return {
    isSame,
    matchType,
    similarity,
    normalizedAddress1: normalized1,
    normalizedAddress2: normalized2,
  };
}

/**
 * Whether two parsed addresses are the same place, by the same rules as `compareAddresses`.
 *
 * @param address1 - The first address, as `parseLocation` returns it.
 * @param address2 - The second address.
 * @param options - How to compare (see `AddressComparisonOptions`).
 * @returns `true` when they match, `false` otherwise.
 * @example
 * ```ts
 * import { isSameAddress, parseLocation } from "@johnmorrisdotca/address-plus";
 *
 * const parsedAddress1=parseLocation("東京都千代田区丸の内1丁目2番3号");
 * if (!parsedAddress1) throw new Error("The example address did not parse.");
 * const parsedAddress2=parseLocation("東京都千代田区丸の内１－２－３");
 * if (!parsedAddress2) throw new Error("The example address did not parse.");
 * console.log(isSameAddress(parsedAddress1, parsedAddress2));
 * // → true
 * ```
 */
function isSameAddress(
  address1: ParsedAddress,
  address2: ParsedAddress,
  options: AddressComparisonOptions = {},
): boolean {
  const result = compareAddresses(address1, address2, options);
  return result.isSame;
}

/**
 * The similarity of two parsed addresses, part by part, without a verdict: the score and each part's score, and the
 * differences.
 *
 * @param address1 - The first address, as `parseLocation` returns it.
 * @param address2 - The second address.
 * @param options - How to compare (see `AddressComparisonOptions`).
 * @returns The overall score from 0 to 1, the street, city, state and postal scores, and each difference with its
 * kind.
 * @example
 * ```ts
 * import { getAddressSimilarity, parseLocation } from "@johnmorrisdotca/address-plus";
 *
 * const parsedAddress1=parseLocation("123 Main Street, Anytown, NY 12345");
 * if (!parsedAddress1) throw new Error("The example address did not parse.");
 * const parsedAddress2=parseLocation("125 Main Street, Anytown, NY 12345");
 * if (!parsedAddress2) throw new Error("The example address did not parse.");
 * console.log(getAddressSimilarity(parsedAddress1, parsedAddress2).differences);
 * // → [{"field":"number","value1":"123","value2":"125","type":"typo","confidence":0.6}]
 * ```
 */
function getAddressSimilarity(
  address1: ParsedAddress,
  address2: ParsedAddress,
  options: AddressComparisonOptions = {},
): AddressSimilarityResult {
  if (!isParsed(address1) || !isParsed(address2)) {
    return {
      score: 0,
      isMatch: false,
      confidence: 0,
      details: { streetScore: 0, cityScore: 0, stateScore: 0, postalScore: 0, overallScore: 0 },
      differences: [],
    };
  }

  const opts = { ...DEFAULT_COMPARISON_OPTIONS, ...options };

  const normalized1 = normalizeAddressForComparison(address1, opts);
  const normalized2 = normalizeAddressForComparison(address2, opts);

  // Calculate individual field scores
  const streetScore = calculateFieldSimilarity(...streetLines(normalized1, normalized2, opts), opts);

  const cityScore = calculateFieldSimilarity(
    nameKey(normalized1.city || "", opts),
    nameKey(normalized2.city || "", opts),
    opts,
  );

  const stateScore = calculateFieldSimilarity(normalized1.state || "", normalized2.state || "", opts);

  const postalScore = calculatePostalSimilarity(normalized1.zip || "", normalized2.zip || "", opts);

  // Calculate weighted overall score
  const overallScore = calculateOverallScore({
    streetScore,
    cityScore,
    stateScore,
    postalScore,
  });

  // Generate differences
  const { differences: parts, differentPlace } = compareParts(normalized1, normalized2, opts);
  const differences = parts.map((part) => describeDifference(normalized1, normalized2, part));

  // Determine if it's a match
  const isMatch = overallScore >= 0.8 && !differentPlace;

  // Calculate confidence based on completeness and agreement
  const confidence = calculateConfidence(
    {
      streetScore,
      cityScore,
      stateScore,
      postalScore,
      overallScore,
    },
    normalized1,
    normalized2,
  );

  return {
    score: overallScore,
    isMatch,
    confidence,
    details: {
      streetScore,
      cityScore,
      stateScore,
      postalScore,
      overallScore,
    },
    differences,
    suggestions: generateSuggestions(differences),
  };
}

// Helper functions

function normalizeAddressForComparison(
  address: ParsedAddress,
  options: Required<AddressComparisonOptions>,
): ParsedAddress {
  const normalized: ParsedAddress = { ...address };

  // Normalize case
  if (options.ignoreCase) {
    if (normalized.street) normalized.street = normalized.street.toLowerCase();
    if (normalized.type) normalized.type = normalized.type.toLowerCase();
    if (normalized.city) normalized.city = normalized.city.toLowerCase();
    if (normalized.state) normalized.state = normalized.state.toLowerCase();
    if (normalized.prefix) normalized.prefix = normalized.prefix.toLowerCase();
    if (normalized.suffix) normalized.suffix = normalized.suffix.toLowerCase();
  }

  // Remove punctuation
  if (options.ignorePunctuation) {
    const removePunctuation = (str: string): string =>
      str
        .replace(/(?<=\p{L})-(?=\p{L})/gu, " ")
        .replace(/[^\p{L}\p{M}\p{N}\s]/gu, "")
        .trim();
    if (normalized.street) normalized.street = removePunctuation(normalized.street);
    if (normalized.city) normalized.city = removePunctuation(normalized.city);
  }

  // Normalize street types
  if (options.normalizeStreetTypes && normalized.type) {
    const normalizedType = US_STREET_TYPES[normalized.type.toLowerCase()];
    if (normalizedType) normalized.type = normalizedType;
  }

  // Normalize directions
  if (options.normalizeDirections) {
    if (normalized.prefix) {
      const normalizedPrefix = DIRECTIONAL_MAP[normalized.prefix.toLowerCase()];
      if (normalizedPrefix) normalized.prefix = normalizedPrefix;
    }
    if (normalized.suffix) {
      const normalizedSuffix = DIRECTIONAL_MAP[normalized.suffix.toLowerCase()];
      if (normalizedSuffix) normalized.suffix = normalizedSuffix;
    }
  }

  // Normalize states (simple implementation)
  if (options.normalizeStates && normalized.state) {
    // Convert full state names to abbreviations for comparison
    const normalizedState = normalized.state.toLowerCase().replace(/\./g, "").trim();
    const mappedState = normalizeStateProvinceName(normalizedState);
    if (mappedState) {
      normalized.state = mappedState;
    } else {
      // If already an abbreviation, normalize to lowercase
      normalized.state = normalizedState;
    }
  }

  return normalized;
}

function calculateFieldSimilarity(field1: string, field2: string, options: Required<AddressComparisonOptions>): number {
  if (!field1 && !field2) return 1.0;
  if (!field1 || !field2) return 0.0;

  let norm1 = field1.trim();
  let norm2 = field2.trim();

  // Apply case normalization only if option is enabled
  if (options.ignoreCase) {
    norm1 = norm1.toLowerCase();
    norm2 = norm2.toLowerCase();
  }

  if (norm1 === norm2) return 1.0;

  if (options.fuzzyMatching) {
    return calculateStringSimilarity(norm1, norm2);
  }

  return 0.0;
}

function calculateStringSimilarity(str1: string, str2: string): number {
  const distance = editDistance(str1, str2);
  const maxLength = Math.max(str1.length, str2.length);

  if (maxLength === 0) return 1.0;

  return 1 - distance / maxLength;
}

function calculatePostalSimilarity(
  postal1: string,
  postal2: string,
  options: Required<AddressComparisonOptions>,
): number {
  if (!postal1 && !postal2) return 1.0;
  if (!postal1 || !postal2) return 0.0;

  // Extract just the main postal code (before any dash)
  const main1 = postal1.split("-")[0];
  const main2 = postal2.split("-")[0];

  if (main1 === main2) {
    return options.strictPostalCode && postal1 !== postal2 ? 0.9 : 1.0;
  }

  if (options.fuzzyMatching) {
    return calculateStringSimilarity(main1, main2);
  }

  return 0.0;
}

function calculateOverallScore(scores: {
  streetScore: number;
  cityScore: number;
  stateScore: number;
  postalScore: number;
}): number {
  // Weighted scoring - street address is most important
  const weights = {
    street: 0.4,
    city: 0.25,
    state: 0.15,
    postal: 0.2,
  };

  return (
    scores.streetScore * weights.street +
    scores.cityScore * weights.city +
    scores.stateScore * weights.state +
    scores.postalScore * weights.postal
  );
}

function calculateConfidence(
  scores: {
    streetScore: number;
    cityScore: number;
    stateScore: number;
    postalScore: number;
    overallScore: number;
  },
  address1: ParsedAddress,
  address2: ParsedAddress,
): number {
  // Base confidence on overall score
  let confidence = scores.overallScore;

  // Reduce confidence if addresses are incomplete
  const completeness1 = calculateAddressCompleteness(address1);
  const completeness2 = calculateAddressCompleteness(address2);
  const avgCompleteness = (completeness1 + completeness2) / 2;

  confidence *= avgCompleteness;

  // Boost confidence for exact matches on important fields
  if (scores.postalScore === 1.0) confidence += 0.1;
  if (scores.streetScore === 1.0) confidence += 0.1;

  return Math.min(1.0, confidence);
}

function calculateAddressCompleteness(address: ParsedAddress): number {
  const fields = ["number", "street", "city", "state", "zip"];
  const presentFields = fields.filter((field) => address[field as keyof ParsedAddress]).length;

  return presentFields / fields.length;
}

function describeDifference(
  address1: ParsedAddress,
  address2: ParsedAddress,
  { field, key1, key2 }: { field: keyof ParsedAddress; key1: string; key2: string },
): AddressDifference {
  // A part found under another name (a route in rr, a type still in the street) is given in its compared form
  // An intersection's streets may have been put in the other's order, so their values are the compared ones
  const given = !/^(?:street|type)[12]$/.test(field);
  const value1 = (given ? (address1[field] as string | undefined) : undefined) ?? (key1 || undefined);
  const value2 = (given ? (address2[field] as string | undefined) : undefined) ?? (key2 || undefined);
  let type: AddressDifference["type"] = "different";
  let confidence = 1.0;

  if (!key1 || !key2) {
    type = "missing";
  } else if (calculateStringSimilarity(key1, key2) > 0.8) {
    type = "similar";
    confidence = 0.8;
  } else if (calculateStringSimilarity(key1, key2) > 0.6) {
    type = "typo";
    confidence = 0.6;
  }

  return { field, value1, value2, type, confidence };
}

function generateSuggestions(differences: AddressDifference[]): string[] {
  const suggestions: string[] = [];

  for (const diff of differences) {
    switch (diff.type) {
      case "missing":
        if (!diff.value1) {
          suggestions.push(`Consider adding ${diff.field}: ${diff.value2}`);
        } else {
          suggestions.push(`Consider adding ${diff.field}: ${diff.value1}`);
        }
        break;
      case "typo":
        suggestions.push(`Possible typo in ${diff.field}: "${diff.value1}" vs "${diff.value2}"`);
        break;
      case "similar":
        suggestions.push(`Similar ${diff.field} values may indicate same address`);
        break;
    }
  }

  return suggestions;
}

function determineMatchType(similarity: AddressSimilarityResult): AddressMatchType {
  const score = similarity.score;

  if (score >= 0.98) return "exact";
  if (score >= 0.85) return "strong";
  if (score >= 0.6) return "moderate";
  if (score >= 0.3) return "weak";
  return "none";
}

export { compareAddresses, getAddressSimilarity, isSameAddress };
