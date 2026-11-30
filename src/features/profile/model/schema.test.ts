import { describe, expect, test } from "vitest";

import type { CaseStudy } from "@/features/work/model";
import { buildProfilePage } from "./schema";
import type { Profile } from "./types";

const profile: Profile = {
  id: "profile-1",
  name: "Abdalla Mostafa",
  headline: "Senior Software Engineer",
  about: "Senior Software Engineer.",
  updatedAt: "2026-07-26T00:00:00.000Z",
};

function makeCaseStudy(overrides: Partial<CaseStudy>): CaseStudy {
  return {
    id: "1",
    title: "Project",
    shortName: "Project",
    slug: "project",
    link: "https://example.com",
    excludeFromSeo: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("buildProfilePage", () => {
  test("omits case studies marked excludeFromSeo from JSON-LD about", () => {
    const node = buildProfilePage({
      profile,
      locale: "en",
      caseStudies: [
        makeCaseStudy({
          id: "1",
          shortName: "Confidential Client",
          link: "https://confidential.example",
          excludeFromSeo: true,
        }),
        makeCaseStudy({
          id: "2",
          shortName: "JobSolv",
          link: "https://jobsolv.com/",
          excludeFromSeo: false,
        }),
      ],
    });

    expect(node.about).toEqual([
      {
        "@type": "CreativeWork",
        name: "JobSolv",
        url: "https://jobsolv.com/",
      },
    ]);
  });
});
