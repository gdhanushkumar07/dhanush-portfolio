import { Portfolio } from "@/components/site/Portfolio";
import { publishedContent } from "@/lib/content";

export default function Home() {
  const { profile, social, meta } = publishedContent;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.fullName,
    alternateName: profile.name,
    jobTitle: profile.positioning.join(", "),
    description: profile.description,
    url: meta.siteUrl || undefined,
    email: `mailto:${social.email}`,
    alumniOf: publishedContent.education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.institution })),
    sameAs: [social.github, social.linkedin, social.leetcode].filter(Boolean),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {/* Unpublished projects stay in the JSON but never reach the browser. */}
      <Portfolio content={{ ...publishedContent, projects: publishedContent.projects.filter((p) => p.published) }} />
    </>
  );
}
