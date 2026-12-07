import { profile } from "@/data/profile";

/** Stable @id values, so every page points at the same entities. */
export const ids = {
  person: `${profile.siteUrl}/#person`,
  website: `${profile.siteUrl}/#website`,
  profilePage: `${profile.siteUrl}/#profilepage`,
  teamcube: "https://teamcube.io/#organization",
};

export const personRef = { "@id": ids.person };

type ServicePageInput = {
  path: string;
  name: string;
  title: string;
  description: string;
  serviceType: string;
  offers: string[];
  faq?: { q: string; a: string }[];
};

/**
 * WebPage + Service + BreadcrumbList (+ FAQPage) graph for a landing page.
 * The Service always points back to the one Person entity defined in the
 * root layout, so the landing pages strengthen the same entity.
 */
export function servicePageGraph({
  path,
  name,
  title,
  description,
  serviceType,
  offers,
  faq,
}: ServicePageInput) {
  const url = `${profile.siteUrl}${path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: title,
        description,
        inLanguage: "en",
        isPartOf: { "@id": ids.website },
        about: { "@id": `${url}#service` },
        author: personRef,
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name,
        serviceType,
        description,
        url,
        provider: personRef,
        areaServed: [
          { "@type": "City", name: "Faisalabad" },
          { "@type": "Country", name: "Pakistan" },
          "Worldwide (remote)",
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name,
          itemListElement: offers.map((o) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: o },
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: profile.name,
            item: `${profile.siteUrl}/`,
          },
          { "@type": "ListItem", position: 2, name, item: url },
        ],
      },
      ...(faq?.length
        ? [
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              mainEntity: faq.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
              })),
            },
          ]
        : []),
    ],
  };
}
