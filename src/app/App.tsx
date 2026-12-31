import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { AssetTemplate } from "./AssetTemplate";
import styles from "./App.module.css";

type Language = "en" | "zh";
type Localized = Readonly<Record<Language, string>>;
type AssetKind = "bottle" | "cocktail" | "shaker" | "ingredient";

interface PageSpec {
  path: string;
  title: Localized;
  hint: Localized;
  unavailable: Localized;
  assets: readonly AssetKind[];
  action?: Localized;
}

const languageKey = "homebar-diy.language";

const templateNames: Readonly<Record<AssetKind, Localized>> = {
  bottle: { en: "Generic bottle", zh: "通用酒瓶" },
  cocktail: { en: "Generic glass", zh: "通用酒杯" },
  shaker: { en: "Generic shaker", zh: "通用雪克杯" },
  ingredient: { en: "Generic ingredient", zh: "通用原料" },
};

const pages = {
  menu: {
    path: "/menu",
    title: { en: "Menu", zh: "酒单" },
    hint: { en: "Browse recipes and drink details", zh: "浏览酒单及配方详情" },
    unavailable: {
      en: "Published recipes will appear after your bar is configured. No recipes or availability have been loaded.",
      zh: "酒吧配置完成后将显示已发布的配方。目前尚未加载配方或可制作情况。",
    },
    assets: ["cocktail"],
  },
  shelf: {
    path: "/shelf",
    title: { en: "Shelf", zh: "酒架" },
    hint: { en: "Explore ingredients and supplies", zh: "查看原料与库存" },
    unavailable: {
      en: "Your bar's inventory is not connected. No stock levels or actual inventory are shown.",
      zh: "尚未连接酒吧库存，不显示任何实际库存或剩余量。",
    },
    assets: ["bottle", "ingredient"],
  },
  taste: {
    path: "/taste",
    title: { en: "Taste", zh: "口味" },
    hint: { en: "Find a drink that fits your taste", zh: "按口味寻找饮品" },
    unavailable: {
      en: "Recommendations and the taste quiz require a published recipe library. No recommendations have been calculated.",
      zh: "口味问答及推荐需要已发布的配方库，目前尚未计算推荐结果。",
    },
    assets: ["cocktail"],
    action: { en: "Start taste quiz", zh: "开始口味问答" },
  },
  mix: {
    path: "/mix",
    title: { en: "Mix Lab", zh: "DIY" },
    hint: { en: "Discover ingredient combinations", zh: "探索原料组合" },
    unavailable: {
      en: "Ingredient selection and recipe matching are not connected. Nothing is mixed, submitted or consumed.",
      zh: "尚未连接原料选择或配方匹配，不会调制、提交或消耗任何原料。",
    },
    assets: ["shaker", "ingredient"],
    action: { en: "Match ingredients", zh: "匹配配方" },
  },
  orders: {
    path: "/orders",
    title: { en: "Orders", zh: "点单" },
    hint: { en: "View your gathering orders", zh: "查看你的聚会订单" },
    unavailable: {
      en: "Ordering requires a configured backend, a verified guest identity and a valid gathering invitation. No order history or quota is available.",
      zh: "点单需要配置后端、验证访客身份及有效活动邀请。目前无可查询的订单历史或额度。",
    },
    assets: [],
    action: { en: "Place an order", zh: "提交订单" },
  },
  notebook: {
    path: "/notebook",
    title: { en: "Notebook", zh: "笔记本" },
    hint: { en: "Keep track of your recipe ideas", zh: "查看你的配方灵感" },
    unavailable: {
      en: "Recipe ideas and your own submissions will be available after identity and storage are configured. No submissions are shown.",
      zh: "身份及数据存储配置完成后可查看配方灵感和自己的投稿，目前不显示投稿记录。",
    },
    assets: [],
    action: { en: "Submit an idea", zh: "提交灵感" },
  },
  admin: {
    path: "/admin",
    title: { en: "Admin", zh: "管理" },
    hint: { en: "Manage your bar", zh: "管理你的酒吧" },
    unavailable: {
      en: "Admin access is not available until OAuth and the server-side owner allowlist are configured. No admin data or credentials are accepted in this preview.",
      zh: "管理功能须配置 OAuth 及服务端管理员白名单后开放。此预览不接收管理凭据，也不显示后台数据。",
    },
    assets: [],
    action: { en: "Admin sign-in", zh: "管理员登录" },
  },
} as const satisfies Readonly<Record<string, PageSpec>>;

const quickNavigation = [
  pages.menu,
  pages.shelf,
  pages.taste,
  pages.mix,
  pages.orders,
] as const;

function preferredLanguage(): Language {
  if (typeof window === "undefined") return "en";
  try {
    const stored = window.localStorage.getItem(languageKey);
    if (stored === "en" || stored === "zh") return stored;
  } catch {
    // The preview remains usable when storage is denied or unavailable.
  }
  return window.navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
}

function PageHeading({ children }: { children: string }) {
  return (
    <h1 className={styles.pageTitle} id="page-heading" tabIndex={-1}>
      {children}
    </h1>
  );
}

function HomePage({ language }: { language: Language }) {
  const cards = [
    { page: pages.shelf, asset: "bottle" },
    { page: pages.menu, asset: "cocktail" },
    { page: pages.taste, asset: "ingredient" },
    { page: pages.mix, asset: "shaker" },
  ] as const;

  return (
    <>
      <section className={styles.hero} aria-labelledby="page-heading">
        <p className={styles.eyebrow}>
          {language === "zh" ? "界面预览" : "Layout preview"}
        </p>
        <PageHeading>
          {language === "zh" ? "我的吧台" : "Your home bar"}
        </PageHeading>
        <p className={styles.lead}>
          {language === "zh"
            ? "先浏览功能入口，暂未接入实际数据。"
            : "Explore the routes before your bar is connected."}
        </p>
      </section>

      <nav
        className={styles.cardGrid}
        aria-label={language === "zh" ? "吧台功能" : "Bar tools"}
      >
        {cards.map(({ page, asset }) => (
          <Link className={styles.toolCard} to={page.path} key={page.path}>
            <span className={styles.assetStage}>
              <AssetTemplate kind={asset} className={styles.heroAsset} />
            </span>
            <span className={styles.toolTitle}>{page.title[language]}</span>
            <span className={styles.toolHint}>{page.hint[language]}</span>
          </Link>
        ))}
      </nav>
      <p className={styles.templateNote}>
        {language === "zh"
          ? "所示均为通用素材示意，并非你的实际库存或配方。"
          : "Generic artwork only — not actual inventory or recipes."}
      </p>

      <nav
        className={styles.secondaryNav}
        aria-label={language === "zh" ? "其他功能" : "Other tools"}
      >
        {[pages.orders, pages.notebook, pages.admin].map((page) => (
          <Link className={styles.secondaryLink} to={page.path} key={page.path}>
            <span>
              <strong>{page.title[language]}</strong>
              <span className={styles.secondaryHint}>
                {page.hint[language]}
              </span>
            </span>
            <span aria-hidden="true" className={styles.arrow}>
              ›
            </span>
          </Link>
        ))}
      </nav>
    </>
  );
}

function ToolPage({ page, language }: { page: PageSpec; language: Language }) {
  return (
    <>
      <section className={styles.toolHeading} aria-labelledby="page-heading">
        <Link className={styles.backLink} to="/">
          <span aria-hidden="true">‹ </span>
          {language === "zh" ? "返回吧台" : "Back to bar"}
        </Link>
        <PageHeading>{page.title[language]}</PageHeading>
        <p className={styles.lead}>{page.hint[language]}</p>
      </section>

      <section
        className={styles.emptyPanel}
        aria-labelledby="unavailable-title"
      >
        <span className={styles.statusMark} aria-hidden="true" />
        <h2 id="unavailable-title">
          {language === "zh" ? "尚未配置" : "Setup required"}
        </h2>
        <p>{page.unavailable[language]}</p>
        {page.action && (
          <div className={styles.disabledAction}>
            <button type="button" disabled aria-describedby="disabled-reason">
              {page.action[language]}
            </button>
            <small id="disabled-reason">
              {language === "zh"
                ? "配置完成后可用"
                : "Available after configuration"}
            </small>
          </div>
        )}
      </section>

      {page.assets.length > 0 && (
        <section
          className={styles.templates}
          aria-labelledby="template-section-title"
        >
          <h2 id="template-section-title">
            {language === "zh" ? "通用素材模板" : "Generic artwork templates"}
          </h2>
          <p className={styles.templateNote}>
            {language === "zh" ? "仅供样式参考" : "Visual examples only"}
          </p>
          <ul className={styles.templateGrid}>
            {page.assets.map((kind) => (
              <li className={styles.templateCard} key={kind}>
                <span className={styles.assetStage}>
                  <AssetTemplate kind={kind} className={styles.heroAsset} />
                </span>
                <span>{templateNames[kind][language]}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function NotFoundPage({ language }: { language: Language }) {
  return (
    <section className={styles.emptyPanel} aria-labelledby="page-heading">
      <PageHeading>
        {language === "zh" ? "未找到页面" : "Page not found"}
      </PageHeading>
      <p>
        {language === "zh"
          ? "此入口未在当前预览中开放。"
          : "This route is unavailable in the current preview."}
      </p>
      <Link to="/" className={styles.backLink}>
        {language === "zh" ? "返回吧台" : "Back to bar"}
      </Link>
    </section>
  );
}

export function App({ initialLanguage }: { initialLanguage?: Language } = {}) {
  const [language, setLanguage] = useState<Language>(
    () => initialLanguage ?? preferredLanguage(),
  );
  const { pathname } = useLocation();
  const english = language === "en";

  useEffect(() => {
    document.documentElement.lang = english ? "en" : "zh-CN";
    try {
      window.localStorage.setItem(languageKey, language);
    } catch {
      // Do not block browsing if preferences cannot be persisted.
    }
  }, [english, language]);

  useEffect(() => {
    // Route changes are announced through the heading, including back/forward.
    document.getElementById("page-heading")?.focus();
  }, [pathname]);

  return (
    <div className={styles.shell} lang={english ? "en" : "zh-CN"}>
      <div className={styles.frame}>
        <header className={styles.header}>
          <Link
            className={styles.brand}
            to="/"
            aria-label={english ? "Homebar DIY — home" : "Homebar DIY — 首页"}
          >
            Homebar DIY
          </Link>
          <button
            type="button"
            className={styles.languageButton}
            aria-label={english ? "Switch to Chinese" : "切换到英语"}
            onClick={() => setLanguage(english ? "zh" : "en")}
          >
            <span lang={english ? "zh-CN" : "en"}>
              {english ? "中文" : "EN"}
            </span>
          </button>
        </header>
        <div className={styles.banner} role="status">
          <span className={styles.statusMark} aria-hidden="true" />
          <span>{english ? "Setup required" : "尚未配置"}</span>
          <span className={styles.bannerDetail}>
            {english ? "Not connected" : "未连接后端"}
          </span>
        </div>
        <main className={styles.main}>
          <Routes>
            <Route path="/" element={<HomePage language={language} />} />
            {Object.values(pages).map((page) => (
              <Route
                path={`${page.path}/*`}
                key={page.path}
                element={<ToolPage page={page} language={language} />}
              />
            ))}
            <Route path="*" element={<NotFoundPage language={language} />} />
          </Routes>
        </main>
        <nav
          className={styles.bottomNav}
          aria-label={english ? "Quick navigation" : "快捷导航"}
        >
          {quickNavigation.map((page) => (
            <NavLink
              className={({ isActive }) =>
                `${styles.navLink}${isActive ? ` ${styles.navActive}` : ""}`
              }
              key={page.path}
              to={page.path}
            >
              {page.title[language]}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
