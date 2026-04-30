import { useEffect } from "react";

interface SEOProps {
  title: string;
  description?: string;
  image?: string;
  type?: string;
}

const DEFAULT_DESC = "Cosmetic Center — discover 6,000+ products from the most-loved indie & luxury beauty brands. Personalized for your skin.";
const DEFAULT_IMG = "/favicon.png";

function setMeta(name: string, content: string, attr: "name" | "property" = "name") {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function SEO({ title, description = DEFAULT_DESC, image = DEFAULT_IMG, type = "website" }: SEOProps) {
  useEffect(() => {
    const fullTitle = title.includes("Cosmetic Center") ? title : `${title} | Cosmetic Center`;
    document.title = fullTitle;

    setMeta("description", description);
    setMeta("og:title", fullTitle, "property");
    setMeta("og:description", description, "property");
    setMeta("og:image", image, "property");
    setMeta("og:type", type, "property");
    setMeta("og:url", window.location.href, "property");
    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:title", fullTitle);
    setMeta("twitter:description", description);
    setMeta("twitter:image", image);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = window.location.href;
  }, [title, description, image, type]);

  return null;
}
