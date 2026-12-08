// Post-build: write dist/<route>/index.html for every path route so crawlers get
// route-specific title, description, canonical, OG/Twitter image, JSON-LD, and <noscript>
// without running JS, and rebuild dist/sitemap.xml from the exact same route list.
import fs from "node:fs";
import path from "node:path";
import { TEAM, TEAM_CV, ALL_PRODUCTS, pick } from "../src/data/i18n.js";
import { ARTICLES } from "../src/data/articlesData.js";

const SITE = "https://www.synapforge.id.vn";
const LOGO_URL = `${SITE}/brand/synapforge-full-logo-light.png`;
const DEFAULT_OG_IMAGE = `${SITE}/brand/og-banner.jpg`;

const dist = path.resolve(import.meta.dirname, "../dist");
const base = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const today = new Date().toISOString().slice(0, 10);

const vi = (v) => (typeof v === "string" ? v : pick("vi", v.vi, v.en));
const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const clampDesc = (text, max = 160) => {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > 90 ? cut.slice(0, lastSpace) : cut) + "…";
};

const absImg = (src) => {
  if (!src) return DEFAULT_OG_IMAGE;
  return src.startsWith("http") ? src : `${SITE}${src}`;
};

const breadcrumbSchema = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, idx) => ({
    "@type": "ListItem",
    position: idx + 1,
    name: item.name,
    item: item.url,
  })),
});

const routes = [
  {
    path: "/san-pham",
    title: "Toàn Bộ Sản Phẩm & Giải Pháp Phần Mềm | SynapForge Studio",
    desc: "Danh mục sản phẩm tự phát triển và giải pháp chuyển đổi số của SynapForge: BrandHub AI MarTech, BienSoVip, The MC Hub và ThreadLearn.",
    ogType: "website",
    image: DEFAULT_OG_IMAGE,
    schema: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "@id": `${SITE}/san-pham#webpage`,
          url: `${SITE}/san-pham`,
          name: "Toàn Bộ Sản Phẩm & Giải Pháp Phần Mềm | SynapForge Studio",
          description:
            "Danh mục sản phẩm tự phát triển và giải pháp chuyển đổi số của SynapForge: BrandHub AI MarTech, BienSoVip, The MC Hub và ThreadLearn.",
          isPartOf: { "@id": `${SITE}/#website` },
        },
        breadcrumbSchema([
          { name: "Trang chủ", url: `${SITE}/` },
          { name: "Sản phẩm & Giải pháp", url: `${SITE}/san-pham` },
        ]),
      ],
    },
    noscriptHtml: `
      <div style="padding: 2rem; max-width: 800px; margin: 0 auto; font-family: sans-serif; line-height: 1.6; color: #1e293b;">
        <h1>Toàn Bộ Sản Phẩm &amp; Giải Pháp Phần Mềm — SynapForge</h1>
        <p>Khám phá các hệ thống sản xuất thực tế được thiết kế và vận hành bởi đội ngũ SynapForge Đà Nẵng.</p>
        <ul>
          ${ALL_PRODUCTS.map((p) => `<li><a href="${SITE}/san-pham/${p.id}"><strong>${esc(p.title)}</strong>: ${esc(vi(p.tag))}</a></li>`).join("\n          ")}
        </ul>
        <p><a href="${SITE}/">← Quay lại trang chủ SynapForge</a></p>
      </div>`,
  },
  ...ALL_PRODUCTS.map((p) => {
    const desc = clampDesc(vi(p.desc));
    const url = `${SITE}/san-pham/${p.id}`;
    return {
      path: `/san-pham/${p.id}`,
      title: `${p.title} — ${vi(p.tag)} | SynapForge`,
      desc,
      ogType: "website",
      image: absImg(p.img),
      schema: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "SoftwareApplication",
            "@id": `${url}#software`,
            name: p.title,
            url: p.url || url,
            sameAs: p.url ? [url] : undefined,
            image: absImg(p.img),
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web",
            description: vi(p.desc),
            author: { "@id": `${SITE}/#organization` },
          },
          breadcrumbSchema([
            { name: "Trang chủ", url: `${SITE}/` },
            { name: "Sản phẩm", url: `${SITE}/san-pham` },
            { name: p.title, url },
          ]),
        ],
      },
      noscriptHtml: `
      <div style="padding: 2rem; max-width: 800px; margin: 0 auto; font-family: sans-serif; line-height: 1.6; color: #1e293b;">
        <h1>${esc(p.title)} — ${esc(vi(p.tag))}</h1>
        <p>${esc(vi(p.desc))}</p>
        ${p.url ? `<p>Website chính thức: <a href="${esc(p.url)}">${esc(p.url)}</a></p>` : ""}
        <p><a href="${SITE}/san-pham">← Xem tất cả sản phẩm SynapForge</a></p>
      </div>`,
    };
  }),
  ...TEAM.filter((m) => TEAM_CV[m.id]).map((m) => {
    const cv = TEAM_CV[m.id];
    const aboutText = vi(cv.about);
    const url = `${SITE}/doi-ngu/${m.id}`;
    return {
      path: `/doi-ngu/${m.id}`,
      title: `${m.name} — ${cv.title} | SynapForge`,
      desc: clampDesc(aboutText),
      ogType: "profile",
      image: absImg(m.photo),
      schema: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "ProfilePage",
            "@id": `${url}#profilepage`,
            url,
            mainEntity: {
              "@type": "Person",
              name: m.name,
              jobTitle: m.role,
              description: aboutText,
              image: absImg(m.photo),
              url: cv.links?.portfolio || url,
              sameAs: [cv.links?.github, cv.links?.linkedin, cv.links?.portfolio].filter(Boolean),
              worksFor: { "@id": `${SITE}/#organization` },
            },
          },
          breadcrumbSchema([
            { name: "Trang chủ", url: `${SITE}/` },
            { name: "Đội ngũ", url: `${SITE}/#team` },
            { name: m.name, url },
          ]),
        ],
      },
      noscriptHtml: `
      <div style="padding: 2rem; max-width: 800px; margin: 0 auto; font-family: sans-serif; line-height: 1.6; color: #1e293b;">
        <h1>${esc(m.name)} — ${esc(cv.title)}</h1>
        <p>${esc(aboutText)}</p>
        <p><a href="${SITE}/#team">← Xem toàn bộ đội ngũ SynapForge</a></p>
      </div>`,
    };
  }),
  {
    path: "/bai-viet",
    title: "Kiến Thức & Case Studies Thực Chiến | SynapForge Studio",
    desc: "Góc nhìn kỹ thuật chuyên sâu về .NET 8 Clean Architecture, tự động hóa VietQR, giải pháp AI RAG và bài học phát triển MVP từ SynapForge.",
    ogType: "website",
    image: DEFAULT_OG_IMAGE,
    schema: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "@id": `${SITE}/bai-viet#webpage`,
          url: `${SITE}/bai-viet`,
          name: "Kiến Thức & Case Studies Thực Chiến | SynapForge Studio",
          description:
            "Tổng hợp 20 bài viết kỹ thuật chuyên sâu từ đội ngũ kỹ sư SynapForge Đà Nẵng về .NET 8, GraphRAG AI, VietQR và chuyển đổi số SME.",
          isPartOf: { "@id": `${SITE}/#website` },
        },
        breadcrumbSchema([
          { name: "Trang chủ", url: `${SITE}/` },
          { name: "Kiến thức & Case Studies", url: `${SITE}/bai-viet` },
        ]),
      ],
    },
    noscriptHtml: `
      <div style="padding: 2rem; max-width: 800px; margin: 0 auto; font-family: sans-serif; line-height: 1.6; color: #1e293b;">
        <h1>Kiến Thức Kỹ Thuật &amp; Case Studies Thực Chiến — SynapForge</h1>
        <ul>
          ${ARTICLES.map((a) => `<li><a href="${SITE}/bai-viet/${a.slug}">${esc(vi(a.title))}</a></li>`).join("\n          ")}
        </ul>
      </div>`,
  },
  ...ARTICLES.map((a) => {
    const title = vi(a.title);
    const excerpt = vi(a.excerpt);
    const url = `${SITE}/bai-viet/${a.slug}`;
    const imgUrl = absImg(a.coverImage);
    return {
      path: `/bai-viet/${a.slug}`,
      title: `${title} | SynapForge Insights`,
      desc: clampDesc(excerpt),
      lastmod: a.modifiedDate || a.publishedDate,
      ogType: "article",
      image: imgUrl,
      schema: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "TechArticle",
            headline: title,
            description: excerpt,
            image: imgUrl,
            datePublished: a.publishedDate,
            dateModified: a.modifiedDate || a.publishedDate,
            author: {
              "@type": "Person",
              name: a.author.name,
              jobTitle: a.author.role,
              url: a.author.profileUrl,
              sameAs: [a.author.github].filter(Boolean),
            },
            publisher: {
              "@type": "Organization",
              name: "SynapForge Venture Studio",
              logo: {
                "@type": "ImageObject",
                url: LOGO_URL,
                width: 1426,
                height: 288,
              },
            },
            mainEntityOfPage: {
              "@type": "WebPage",
              "@id": url,
            },
          },
          breadcrumbSchema([
            { name: "Trang chủ", url: `${SITE}/` },
            { name: "Kiến thức", url: `${SITE}/bai-viet` },
            { name: title, url },
          ]),
        ],
      },
      noscriptHtml: `
      <article style="padding: 2rem; max-width: 800px; margin: 0 auto; font-family: sans-serif; line-height: 1.6; color: #1e293b;">
        <h1>${esc(title)}</h1>
        <p>${esc(excerpt)}</p>
        <p>Tác giả: ${esc(a.author.name)} (${esc(a.author.role)})</p>
        <p><a href="${SITE}/bai-viet">← Xem toàn bộ bài viết kỹ thuật SynapForge</a></p>
      </article>`,
    };
  }),
];

const setMeta = (html, attr, key, value) =>
  html.replace(new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`), `$1${esc(value)}$2`);

for (const r of routes) {
  const url = `${SITE}${r.path}`;
  let html = base
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(r.title)}</title>`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`);

  html = setMeta(html, "name", "title", r.title);
  html = setMeta(html, "name", "description", r.desc);
  html = setMeta(html, "property", "og:type", r.ogType || "website");
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "property", "og:title", r.title);
  html = setMeta(html, "property", "og:description", r.desc);
  html = setMeta(html, "property", "og:image", r.image || DEFAULT_OG_IMAGE);
  html = setMeta(html, "property", "og:image:alt", r.title);
  html = setMeta(html, "name", "twitter:url", url);
  html = setMeta(html, "name", "twitter:title", r.title);
  html = setMeta(html, "name", "twitter:description", r.desc);
  html = setMeta(html, "name", "twitter:image", r.image || DEFAULT_OG_IMAGE);
  html = setMeta(html, "name", "twitter:image:alt", r.title);

  // Replace homepage JSON-LD with route-specific JSON-LD
  html = html.replace(
    /<script type="application\/ld\+json" id="route-jsonld">[\s\S]*?<\/script>/,
    `<script type="application/ld+json" id="route-jsonld">\n${JSON.stringify(r.schema, null, 2)}\n    </script>`,
  );

  // Replace homepage <noscript> with route-specific semantic content
  if (r.noscriptHtml) {
    html = html.replace(
      /<noscript id="route-noscript">[\s\S]*?<\/noscript>/,
      `<noscript id="route-noscript">${r.noscriptHtml}\n    </noscript>`,
    );
  }

  // /doi-ngu/x -> doi-ngu/x.html, served at /doi-ngu/x by Vercel cleanUrls.
  const file = path.join(dist, `${r.path}.html`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html, "utf8");
}

const urls = [{ path: "/", lastmod: today }, ...routes].map(
  (r) => `  <url>\n    <loc>${SITE}${r.path}</loc>\n    <lastmod>${r.lastmod || today}</lastmod>\n  </url>`,
);
fs.writeFileSync(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
  "utf8",
);
console.log(`[prerender-routes] ${routes.length} routes + sitemap.xml (${urls.length} URLs)`);
