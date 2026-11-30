import type { CaseStudy } from "./types";

/**
 * Whether a case study may appear in machine-readable SEO surfaces (JSON-LD
 * `ProfilePage.about`, `/llms.txt`, and commercial `/services/*` landing pages).
 */
export function isSeoEligibleCaseStudy(
  study: Pick<CaseStudy, "excludeFromSeo">,
): boolean {
  return !study.excludeFromSeo;
}

/**
 * Removes the live outbound URL before a case study crosses into a public page
 * or Client Component, so neither an `<a href>` backlink nor the raw URL in the
 * Next.js RSC payload can associate this site with the project in Search
 * Console.
 */
export function sanitizeCaseStudyForPublic(study: CaseStudy): CaseStudy {
  if (!study.excludeFromSeo) return study;
  return { ...study, link: null };
}
