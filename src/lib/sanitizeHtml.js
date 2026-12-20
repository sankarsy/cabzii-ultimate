import sanitizeHtml from "sanitize-html";

const RICH_TEXT = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img", "h1", "h2"]),
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    a: ["href", "name", "target", "rel"],
    img: ["src", "alt", "title", "width", "height"]
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" })
  }
};

export function sanitizeRichHtml(value) {
  return sanitizeHtml(String(value || ""), RICH_TEXT);
}

export function escapeJsonLd(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
