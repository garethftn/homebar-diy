import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { AssetTemplate, type AssetKind } from "./AssetTemplate";
import styles from "./App.module.css";
import { CatalogPage, type DiyHistoryEntry } from "../core/CatalogPage";
import { demoIngredients, demoRecipes, type DemoStock } from "../core/catalog";
import { ShelfPage } from "../core/Shelf";
import { SessionPage } from "../core/SessionPage";
import {
  newParty,
  demoGuestId,
  transitionParty,
  type DemoError,
} from "../core/session";
import { configuredOwnerEntry } from "./owner-entry";

type Language = "en" | "zh";
type Localized = Readonly<Record<Language, string>>;

interface PageSpec {
  path: string;
  title: Localized;
  description: Localized;
  assets: readonly AssetKind[];
}

const languageKey = "homebar-diy.language";

const pages = {
  menu: {
    path: "/menu",
    title: { en: "Menu", zh: "酒单" },
    description: {
      en: "Published drinks and recipes will appear here once the bar is configured.",
      zh: "酒吧配置完成后，这里将显示已发布的饮品与配方。",
    },
    assets: ["cocktail"],
  },
  shelf: {
    path: "/shelf",
    title: { en: "Shelf", zh: "酒架" },
    description: {
      en: "Browse ingredients and stock when inventory is connected.",
      zh: "连接库存后，即可查看原料与库存状态。",
    },
    assets: ["bottle", "ingredient"],
  },
  taste: {
    path: "/taste",
    title: { en: "Taste", zh: "口味推荐" },
    description: {
      en: "Find drinks to suit your taste once recipes are published.",
      zh: "配方发布后，即可按口味寻找适合的饮品。",
    },
    assets: ["ingredient"],
  },
  mix: {
    path: "/mix",
    title: { en: "DIY", zh: "DIY" },
    description: {
      en: "Match ingredient combinations to recipes when the catalog is available.",
      zh: "原料库可用后，即可选择原料并匹配配方。",
    },
    assets: ["shaker"],
  },
  orders: {
    path: "/orders",
    title: { en: "Orders", zh: "点单" },
    description: {
      en: "View and place orders with a verified guest identity and valid gathering invitation after setup.",
      zh: "配置完成并验证访客身份与活动邀请后，即可查看和提交订单。",
    },
    assets: [],
  },
  notebook: {
    path: "/notebook",
    title: { en: "Notebook", zh: "笔记本" },
    description: {
      en: "Save and view your recipe ideas after identity and storage are configured.",
      zh: "身份与存储配置完成后，即可查看和保存自己的配方灵感。",
    },
    assets: [],
  },
  admin: {
    path: "/admin",
    title: { en: "Admin", zh: "管理" },
    description: {
      en: "Owner sign-in requires authentication and server-verified administrator access.",
      zh: "管理员登录需要身份认证及服务端管理员权限验证。",
    },
    assets: [],
  },
} as const satisfies Readonly<Record<string, PageSpec>>;

const quickTools = [
  { page: pages.shelf, asset: "bottle" },
  { page: pages.orders, asset: "ingredient" },
  { page: pages.mix, asset: "shaker" },
] as const;

const navigation = [
  { path: "/", title: { en: "Home", zh: "首页" } },
  pages.menu,
  pages.shelf,
  pages.mix,
  pages.orders,
] as const;

function preferredLanguage(): Language {
  if (typeof window === "undefined") return "en";
  try {
    const stored = window.localStorage.getItem(languageKey);
    if (stored === "en" || stored === "zh") return stored;
  } catch {
    // Browsing is still available without storage.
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

function Arrow() {
  return (
    <span className={styles.arrow} aria-hidden="true">
      →
    </span>
  );
}

function SetupNotice({ language }: { language: Language }) {
  return (
    <p className={styles.setupNotice} role="status">
      <span className={styles.statusMark} aria-hidden="true" />
      {language === "zh" ? "酒吧尚未配置" : "Bar not configured"}
    </p>
  );
}

function HomePage({ language }: { language: Language }) {
  const zh = language === "zh";
  return (
    <>
      <div className={styles.homeHeading}>
        <PageHeading>{zh ? "我的吧台" : "Your home bar"}</PageHeading>
        <SetupNotice language={language} />
      </div>
      <Link to={pages.menu.path} className={styles.menuFeature}>
        <span className={styles.featureText}>
          <span className={styles.featureTitle}>
            {pages.menu.title[language]}
          </span>
          <span className={styles.featureDescription}>
            {zh ? "浏览示例饮品与配方" : "Browse sample drinks and recipes"}
          </span>
          <span className={styles.featureAction}>
            <Arrow />
          </span>
        </span>
        <AssetTemplate kind="cocktail" className={styles.featureAsset} />
      </Link>
      <nav
        className={styles.quickTools}
        aria-label={zh ? "调酒工具" : "Bar tools"}
      >
        {quickTools.map(({ page, asset }) => (
          <Link className={styles.quickTool} to={page.path} key={page.path}>
            <AssetTemplate kind={asset} className={styles.quickAsset} />
            <span>{page.title[language]}</span>
          </Link>
        ))}
      </nav>
      <nav
        className={styles.utilityNav}
        aria-label={zh ? "其他功能" : "Other tools"}
      >
        {[pages.notebook, pages.admin].map((page) => (
          <Link className={styles.utilityLink} to={page.path} key={page.path}>
            {page.title[language]} <Arrow />
          </Link>
        ))}
      </nav>
    </>
  );
}

function ToolPage({ page, language }: { page: PageSpec; language: Language }) {
  return (
    <>
      <PageHeading>{page.title[language]}</PageHeading>
      <section
        className={styles.emptyState}
        aria-label={language === "zh" ? "当前状态" : "Current status"}
      >
        {page.assets.length > 0 && (
          <div className={styles.emptyArtwork}>
            {page.assets.map((kind) => (
              <AssetTemplate
                kind={kind}
                className={styles.emptyAsset}
                key={kind}
              />
            ))}
          </div>
        )}
        <SetupNotice language={language} />
        <p className={styles.emptyDescription}>{page.description[language]}</p>
      </section>
      <Link className={styles.returnLink} to="/">
        <span aria-hidden="true">←</span>{" "}
        {language === "zh" ? "返回吧台" : "Back to bar"}
      </Link>
    </>
  );
}

function NotFoundPage({ language }: { language: Language }) {
  return (
    <>
      <PageHeading>
        {language === "zh" ? "未找到页面" : "Page not found"}
      </PageHeading>
      <Link className={styles.returnLink} to="/">
        <span aria-hidden="true">←</span>{" "}
        {language === "zh" ? "返回吧台" : "Back to bar"}
      </Link>
    </>
  );
}

export function App({ initialLanguage }: { initialLanguage?: Language } = {}) {
  const [language, setLanguage] = useState<Language>(
    () => initialLanguage ?? preferredLanguage(),
  );
  const { pathname } = useLocation();
  // Deliberately isolated, fictional, in-memory only. Reload resets the demo.
  const [stock, setStock] = useState<DemoStock>(() =>
    Object.fromEntries(
      demoIngredients.map(({ id }) => [
        id,
        id === "tonic" ? "out" : id === "lemon" ? "low" : "full",
      ]),
    ),
  );
  const [party, setParty] = useState(newParty);
  const [diyHistory, setDiyHistory] = useState<readonly DiyHistoryEntry[]>([]);
  const ownerEntry = configuredOwnerEntry();
  const english = language === "en";
  function placeDemoOrder(recipeId: string): string | null {
    const result = transitionParty(
      party,
      { type: "order", actor: "guest", memberId: demoGuestId, recipeId },
      demoRecipes,
      stock,
    );
    if (result.ok) {
      setParty(result.party);
      return null;
    }
    const errors: Record<DemoError, [string, string]> = {
      state: [
        "请先在点单页创建或开启演示聚会。",
        "Start a demo gathering on the Orders page first.",
      ],
      membership: [
        "请先在点单页加入演示聚会。",
        "Join the demo gathering on the Orders page first.",
      ],
      quota: ["已达到演示杯数上限。", "Demo quota reached."],
      unavailable: ["原料不足，暂时无法下单。", "Ingredients unavailable."],
      permission: [
        "当前演示身份无权下单。",
        "Demo role cannot place this order.",
      ],
      recipe: ["未找到有效配方。", "Recipe not found."],
      name: ["参加者信息无效。", "Invalid participant."],
      order: ["未找到订单。", "Order not found."],
      reason: ["操作信息无效。", "Invalid operation."],
    };
    return errors[result.error][english ? 1 : 0];
  }

  useEffect(() => {
    document.documentElement.lang = english ? "en" : "zh-CN";
    try {
      window.localStorage.setItem(languageKey, language);
    } catch {
      // Do not block browsing if preferences cannot be persisted.
    }
  }, [english, language]);

  useEffect(() => {
    document.getElementById("page-heading")?.focus();
  }, [pathname]);

  return (
    <div className={styles.shell} lang={english ? "en" : "zh-CN"}>
      <div className={styles.frame}>
        <header className={styles.header}>
          <Link
            className={styles.brand}
            to="/"
            aria-label={english ? "Homebar DIY home" : "Homebar DIY 首页"}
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
        <main className={styles.main}>
          <p role="status" className={styles.demoNotice}>
            {english
              ? "Interactive demo · sample data only · no real orders or cloud writes"
              : "功能演示 · 虚拟数据 · 不产生真实订单或云端写入"}
          </p>
          <Routes>
            <Route path="/" element={<HomePage language={language} />} />
            {Object.values(pages).map((page) => (
              <Route
                path={`${page.path}/*`}
                key={page.path}
                element={
                  page.path === "/shelf" ? (
                    <ShelfPage
                      language={language}
                      ingredients={demoIngredients}
                      stock={stock}
                      {...(ownerEntry ? { ownerEntry } : {})}
                      onStockChange={(id, value) =>
                        setStock((previous) => ({ ...previous, [id]: value }))
                      }
                    />
                  ) : page.path === "/menu" ||
                    page.path === "/mix" ||
                    page.path === "/taste" ? (
                    <CatalogPage
                      language={language}
                      mode={
                        page.path === "/menu"
                          ? "menu"
                          : page.path === "/mix"
                            ? "mix"
                            : "taste"
                      }
                      stock={stock}
                      onOrder={placeDemoOrder}
                      allowMissingOrder={party.phase === "scheduled"}
                      history={diyHistory}
                      onHistoryChange={setDiyHistory}
                    />
                  ) : page.path === "/orders" ? (
                    <SessionPage
                      language={language}
                      recipes={demoRecipes}
                      stock={stock}
                      state={party}
                      onStateChange={setParty}
                    />
                  ) : (
                    <ToolPage page={page} language={language} />
                  )
                }
              />
            ))}
            <Route path="*" element={<NotFoundPage language={language} />} />
          </Routes>
        </main>
        <nav
          className={styles.bottomNav}
          aria-label={english ? "Main navigation" : "主导航"}
        >
          {navigation.map((page) => (
            <NavLink
              className={({ isActive }) =>
                `${styles.navLink}${isActive ? ` ${styles.navActive}` : ""}`
              }
              end={page.path === "/"}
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
