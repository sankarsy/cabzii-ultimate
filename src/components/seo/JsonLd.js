import { escapeJsonLd } from "../../lib/sanitizeHtml";

export default function JsonLd({ data }) {
  const items = Array.isArray(data) ? data : [data];
  return (
    <>
      {items.map((item, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: escapeJsonLd(item) }}
        />
      ))}
    </>
  );
}
