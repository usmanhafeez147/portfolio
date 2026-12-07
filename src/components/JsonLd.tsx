/**
 * Renders one JSON-LD block. Google reads JSON-LD anywhere in the document,
 * so rendering it from a layout or page (which streams into <body>) is fine.
 * "<" is escaped so no string inside the data can close the script tag.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
