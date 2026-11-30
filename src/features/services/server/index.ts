import "server-only";

import {
  isSeoEligibleCaseStudy,
  sanitizeCaseStudyForPublic,
} from "@/features/work/model";
import { cachedRead, cachedReadBy } from "@/shared/cms/cached-read";
import { getPayloadClient } from "@/shared/cms/payload";
import { DEFAULT_LOCALE, type Locale } from "@/shared/site";

import type { Service } from "../model";
import { SERVICES_TAG } from "../model/tags";

/**
 * Drops case studies marked `excludeFromSeo` from a service's populated proof
 * list so SEO landing pages — and Client Components like ContactForm that
 * receive `Service` objects — never emit their names or URLs in HTML or RSC
 * payloads.
 */
function sanitizeServiceCaseStudies(service: Service): Service {
  if (!service.relatedCaseStudies) return service;
  return {
    ...service,
    relatedCaseStudies: service.relatedCaseStudies
      .filter(
        (item) => typeof item === "string" || isSeoEligibleCaseStudy(item),
      )
      .map((item) =>
        typeof item === "string" ? item : sanitizeCaseStudyForPublic(item),
      ),
  };
}

export const getServices = cachedRead(
  SERVICES_TAG,
  SERVICES_TAG,
  [],
  async (locale, draft) => {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: "services",
      sort: "order",
      limit: 100,
      depth: 1,
      locale,
      fallbackLocale: DEFAULT_LOCALE,
      draft,
      // Published only. The Local API runs with full access unless told
      // otherwise, so this is what makes the collection's draft filter apply.
      overrideAccess: draft,
    });
    return res.docs.map(sanitizeServiceCaseStudies);
  },
);

/** One service by URL slug. `null` when it doesn't exist or isn't published. */
export async function getServiceBySlug(
  slug: string,
  locale: Locale = DEFAULT_LOCALE,
  draft = false,
) {
  return cachedReadBy(
    ["service", slug, locale],
    SERVICES_TAG,
    null,
    async () => {
      const payload = await getPayloadClient();
      const res = await payload.find({
        collection: "services",
        where: { slug: { equals: slug } },
        limit: 1,
        depth: 2,
        locale,
        fallbackLocale: DEFAULT_LOCALE,
        draft,
        overrideAccess: draft,
      });
      const doc = res.docs[0];
      return doc ? sanitizeServiceCaseStudies(doc) : null;
    },
    draft,
  );
}
