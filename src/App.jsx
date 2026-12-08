import React, { useState, useEffect } from "react";
import MockupBView from "./components/MockupBView";
import ProductsPage from "./components/ProductsPage";
import MemberPage from "./components/MemberPage";
import ProductDetail from "./components/ProductDetail";
import ArticlesPage from "./components/ArticlesPage";
import ArticleDetail from "./components/ArticleDetail";
import HeaderNav from "./components/HeaderNav";
import Footer from "./components/Footer";
import { t, pick, TEAM, TEAM_CV, ALL_PRODUCTS } from "./data/i18n";
import { ARTICLES } from "./data/articlesData";

const SITE = "https://www.synapforge.id.vn";
const DEFAULT_OG_IMAGE = `${SITE}/brand/og-banner.jpg`;

function absUrl(pathOrUrl) {
  if (!pathOrUrl) return DEFAULT_OG_IMAGE;
  return pathOrUrl.startsWith("http") ? pathOrUrl : `${SITE}${pathOrUrl}`;
}

function clampDesc(text, max = 160) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > 90 ? cut.slice(0, lastSpace) : cut) + "…";
}

// Old links used hash routes (/#/doi-ngu/x); move them to real paths.
function currentPath() {
  const { hash, pathname } = window.location;
  if (hash.startsWith("#/")) {
    window.history.replaceState(null, "", hash.slice(1));
    return hash.slice(1).split(/[?#]/)[0];
  }
  return pathname.replace(/\/+$/, "") || "/";
}

function detectLang() {
  try {
    const saved = localStorage.getItem("sf-lang");
    if (saved === "vi" || saved === "en") return saved;
  } catch {}
  return "vi";
}

function resolveRoute(path) {
  if (path === "/") return { kind: "home" };
  if (path === "/san-pham") return { kind: "products" };
  if (path === "/bai-viet") return { kind: "articles" };

  const articleMatch = path.match(/^\/bai-viet\/([\w-]+)$/);
  if (articleMatch) {
    const found = ARTICLES.find((item) => item.slug === articleMatch[1]);
    return found ? { kind: "article", item: found } : { kind: "not-found" };
  }

  const productMatch = path.match(/^\/san-pham\/([\w-]+)$/);
  if (productMatch) {
    const found = ALL_PRODUCTS.find((item) => item.id === productMatch[1]);
    return found ? { kind: "product", item: found } : { kind: "not-found" };
  }

  const memberMatch = path.match(/^\/doi-ngu\/([\w-]+)$/);
  if (memberMatch) {
    const member = TEAM.find((item) => item.id === memberMatch[1]);
    const cv = TEAM_CV[memberMatch[1]];
    return member && cv ? { kind: "member", item: member, cv } : { kind: "not-found" };
  }

  return { kind: "not-found" };
}

function NotFoundPage({ lang, setLang }) {
  return (
    <div className="font-space bg-white text-[#1D1510] min-h-screen flex flex-col antialiased selection:bg-[#FF5500] selection:text-white">
      <HeaderNav lang={lang} setLang={setLang} />
      <main className="flex-1 flex items-center justify-center px-6 py-24">
        <div className="max-w-xl w-full border-2 border-[#1D1510] bg-[#fbf8f2] p-8 sm:p-10 shadow-[5px_5px_0_#1D1510] rounded-[2px]">
          <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#b83700] mb-3">
            // HTTP 404 — ROUTE NOT FOUND
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1D1510] mb-4">
            {lang === "vi" ? "Trang bạn tìm không tồn tại" : "Page not found"}
          </h1>
          <p className="text-sm sm:text-base text-[#524336] leading-relaxed mb-7">
            {lang === "vi"
              ? "Đường dẫn có thể đã thay đổi hoặc chưa được phát hành. Vui lòng quay lại trang chủ hoặc xem danh mục sản phẩm chính thức của SynapForge."
              : "This URL may have moved or does not exist. Return to the homepage or browse SynapForge shipped products."}
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="/" className="btn-spec btn-solid">
              {t(lang, "nav_home")}
            </a>
            <a href="/san-pham" className="btn-spec btn-ghost">
              {t(lang, "nav_products")}
            </a>
          </div>
        </div>
      </main>
      <Footer lang={lang} />
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState(detectLang);
  const [path, setPath] = useState(currentPath);
  const route = resolveRoute(path);

  // Dynamic SEO: Persist lang + sync <html lang>, title, meta description, OG/Twitter tags & robots per route
  useEffect(() => {
    try {
      localStorage.setItem("sf-lang", lang);
    } catch {}
    document.documentElement.lang = lang;

    let pageTitle = t(lang, "meta_title");
    let pageDesc = t(lang, "meta_desc");
    let pageImg = DEFAULT_OG_IMAGE;
    let ogType = "website";
    let robotsContent = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

    if (route.kind === "member") {
      pageTitle = `${route.item.name} — ${route.cv.title} | SynapForge`;
      pageDesc = clampDesc(typeof route.cv.about === "string" ? route.cv.about : pick(lang, route.cv.about.vi, route.cv.about.en));
      pageImg = absUrl(route.item.photo);
      ogType = "profile";
    } else if (route.kind === "product") {
      pageTitle = `${route.item.title} — ${pick(lang, route.item.tag.vi, route.item.tag.en)} | SynapForge`;
      pageDesc = clampDesc(typeof route.item.desc === "string" ? route.item.desc : pick(lang, route.item.desc.vi, route.item.desc.en));
      pageImg = absUrl(route.item.img);
    } else if (route.kind === "article") {
      pageTitle = `${pick(lang, route.item.title.vi, route.item.title.en)} | SynapForge Insights`;
      pageDesc = clampDesc(pick(lang, route.item.excerpt.vi, route.item.excerpt.en));
      pageImg = absUrl(route.item.coverImage);
      ogType = "article";
    } else if (route.kind === "articles") {
      pageTitle = lang === "vi" ? "Kiến Thức & Case Studies Thực Chiến | SynapForge Studio" : "Engineering Insights & Real-World Case Studies | SynapForge";
      pageDesc = lang === "vi" ? "Góc nhìn kỹ thuật chuyên sâu về .NET 8 Clean Architecture, tự động hóa VietQR, giải pháp AI RAG và bài học phát triển MVP từ SynapForge." : "Deep-dive engineering insights on .NET 8 Clean Architecture, automated payments, AI RAG, and startup MVP development by SynapForge.";
    } else if (route.kind === "products") {
      pageTitle = lang === "vi" ? "Toàn Bộ Sản Phẩm & Giải Pháp Phần Mềm | SynapForge Studio" : "All Products & Software Ventures | SynapForge Studio";
      pageDesc = lang === "vi" ? "Danh mục các sản phẩm tự phát triển và giải pháp chuyển đổi số của SynapForge: BrandHub AI MarTech, BienSoVip, The MC Hub và ThreadLearn." : "Catalog of in-house ventures and digital transformation platforms built by SynapForge: BrandHub AI, BienSoVip, The MC Hub & ThreadLearn.";
    } else if (route.kind === "not-found") {
      pageTitle = lang === "vi" ? "404 Không Tìm Thấy Trang | SynapForge Studio" : "404 Page Not Found | SynapForge Studio";
      pageDesc = lang === "vi" ? "Đường dẫn không tồn tại trên hệ thống SynapForge Venture Studio." : "Requested page does not exist on SynapForge Venture Studio.";
      robotsContent = "noindex, nofollow";
    }

    document.title = pageTitle;
    const setMeta = (selector, attr, val) => document.querySelector(selector)?.setAttribute(attr, val);
    setMeta('meta[name="title"]', "content", pageTitle);
    setMeta('meta[name="description"]', "content", pageDesc);
    setMeta('meta[name="robots"]', "content", robotsContent);
    setMeta('meta[property="og:type"]', "content", ogType);
    setMeta('meta[property="og:title"]', "content", pageTitle);
    setMeta('meta[property="og:description"]', "content", pageDesc);
    setMeta('meta[property="og:image"]', "content", pageImg);
    setMeta('meta[name="twitter:title"]', "content", pageTitle);
    setMeta('meta[name="twitter:description"]', "content", pageDesc);
    setMeta('meta[name="twitter:image"]', "content", pageImg);

    const url = path === "/" ? `${SITE}/` : `${SITE}${path}`;
    setMeta('link[rel="canonical"]', "href", url);
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('meta[name="twitter:url"]', "content", url);
  }, [lang, path, route]);

  // Path routes: /san-pham, /doi-ngu/<id>, /bai-viet; plain #id = section anchor on the landing.
  useEffect(() => {
    const sync = () => setPath(currentPath());
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const href = a.getAttribute("href");
      if (!href) return;
      const onLanding = window.location.pathname === "/";
      let to;
      if (href.startsWith("/") && !href.startsWith("//") && !/\.[a-z0-9]+($|[?#])/i.test(href)) to = href;
      else if (href.startsWith("#") && href.length > 1 && !onLanding) to = "/" + href;
      if (!to) return;
      e.preventDefault();
      window.history.pushState(null, "", to);
      if (!to.includes("#")) window.scrollTo(0, 0);
      sync();
    };
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
      document.removeEventListener("click", onClick);
    };
  }, []);

  if (route.kind === "article")
    return <ArticleDetail slug={route.item.slug} lang={lang} setLang={setLang} />;
  if (route.kind === "articles")
    return <ArticlesPage lang={lang} setLang={setLang} />;
  if (route.kind === "member")
    return <MemberPage id={route.item.id} lang={lang} setLang={setLang} />;
  if (route.kind === "product")
    return <ProductDetail id={route.item.id} lang={lang} setLang={setLang} />;
  if (route.kind === "products")
    return <ProductsPage lang={lang} setLang={setLang} />;
  if (route.kind === "not-found")
    return <NotFoundPage lang={lang} setLang={setLang} />;
  return <MockupBView lang={lang} setLang={setLang} />;
}
