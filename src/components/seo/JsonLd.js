import { headers } from "next/headers";
import { escapeJsonLd } from "../../lib/sanitizeHtml";

export default function JsonLd({ data }) {
  const items = Array.isArray(data) ? data : [data];
  const nonce = headers().get("x-nonce") || undefined;
  return (
    <>
      {items.map((item, index) => (
        <script
          key={index}
          nonce={nonce}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: escapeJsonLd(item) }}
        />
      ))}
    </>
  );
}
