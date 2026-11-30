import { describe, expect, test } from "vitest";

import { isSeoEligibleCaseStudy, sanitizeCaseStudyForPublic } from "./seo";
import type { CaseStudy } from "./types";

function makeCaseStudy(overrides: Partial<CaseStudy> = {}): CaseStudy {
  return {
    id: "study-1",
    title: "Example (Platform)",
    shortName: "Example",
    slug: "example",
    link: "https://example.com",
    excludeFromSeo: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("isSeoEligibleCaseStudy", () => {
  test("allows studies when excludeFromSeo is false, null, or undefined", () => {
    expect(isSeoEligibleCaseStudy({ excludeFromSeo: false })).toBe(true);
    expect(isSeoEligibleCaseStudy({ excludeFromSeo: null })).toBe(true);
    expect(isSeoEligibleCaseStudy({})).toBe(true);
  });

  test("excludes studies when excludeFromSeo is true", () => {
    expect(isSeoEligibleCaseStudy({ excludeFromSeo: true })).toBe(false);
  });
});

describe("sanitizeCaseStudyForPublic", () => {
  test("keeps link intact for SEO-eligible studies", () => {
    const study = makeCaseStudy({
      link: "https://public.example",
      excludeFromSeo: false,
    });
    expect(sanitizeCaseStudyForPublic(study)).toBe(study);
  });

  test("strips link while preserving portfolio copy for excluded studies", () => {
    const study = makeCaseStudy({
      shortName: "Confidential Client",
      link: "https://confidential.example",
      excludeFromSeo: true,
    });
    const sanitized = sanitizeCaseStudyForPublic(study);
    expect(sanitized.link).toBeNull();
    expect(sanitized.shortName).toBe("Confidential Client");
    expect(sanitized.excludeFromSeo).toBe(true);
  });
});
