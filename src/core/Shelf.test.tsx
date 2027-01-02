import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ShelfPage, ShelfView, StockGradeButtons } from "./Shelf";
import { AdminStock } from "../admin-test/AdminStock";
import type {
  createAdminWorkspace,
  Identity,
} from "../admin-test/admin-workspace";

const ingredients = [
  {
    id: "juice",
    name_zh: "样例果汁",
    name_en: "Sample juice",
    category: "juice",
  },
];
const stock = { juice: "low" } as const;

describe("shared shelf display", () => {
  it.each(["zh", "en"] as const)(
    "shows bilingual public/demo projection only (%s)",
    (language) => {
      const html = renderToStaticMarkup(
        <ShelfPage
          language={language}
          ingredients={ingredients}
          stock={stock}
        />,
      );
      expect(html).toContain(language === "zh" ? "样例果汁" : "Sample juice");
      expect(html).toContain(language === "zh" ? "少量" : "Low");
      expect(html).not.toContain('aria-haspopup="dialog"');
      expect(html).not.toContain('role="group"');
      expect(html).not.toMatch(/<strong>\d+<\/strong>/);
      expect(html).not.toContain("Owner</a>");
      expect(html).not.toContain("Refresh");
    },
  );
  it("only offers demo-edit toggle when an explicit callback exists; default view read-only", () => {
    const html = renderToStaticMarkup(
      <ShelfPage
        language="en"
        ingredients={ingredients}
        stock={stock}
        onStockChange={vi.fn()}
      />,
    );
    expect(html).toContain("Change demo stock");
    expect(html).not.toContain('role="group"');
    expect(html).toContain('aria-pressed="false"');
  });
  it("unknown inventory is unavailable, no private fields leaked from ingredient records", () => {
    const html = renderToStaticMarkup(
      <ShelfPage
        language="en"
        ingredients={[
          {
            ...ingredients[0]!,
            brand: "PRIVATE",
            recorded_quantity: 123,
          } as (typeof ingredients)[number],
        ]}
        stock={{}}
      />,
    );
    expect(html).toContain('data-status="out"');
    expect(html).not.toContain("PRIVATE");
    expect(html).not.toContain("123");
  });
  it("shows empty projection rather than fabricated stock", () => {
    const html = renderToStaticMarkup(<ShelfView language="en" rows={[]} />);
    expect(html).toContain("No stock records or matches.");
  });
  it("shared grade buttons are blocked while a write is pending", () => {
    const html = renderToStaticMarkup(
      <StockGradeButtons
        language="en"
        name="Juice"
        status="low"
        busy
        change={vi.fn()}
      />,
    );
    expect(html.match(/disabled=""/g)).toHaveLength(3);
  });
});

describe("administrator shelf access", () => {
  const row = {
    id: "sample",
    name_zh: "测试库存",
    name_en: "Test stock",
    brand: "private brand",
    category: "juice",
    stock_status: "full" as const,
    revision: 1,
    updated_at: "2027-01-02",
    recorded_quantity: 2,
    recorded_unit: "bottle",
  };
  function adminMarkup(
    login: ReturnType<Identity["getState"]>,
    phase: ReturnType<
      ReturnType<typeof createAdminWorkspace>["getState"]
    >["phase"],
  ) {
    const identity = {
      getState: () => login,
      subscribe: () => () => {},
      login: async () => {},
      logout: async () => {},
    };
    const workspace = {
      getState: () => ({
        phase,
        rows: [row],
        more: false,
        message: "" as const,
      }),
      subscribe: () => () => {},
    } as unknown as ReturnType<typeof createAdminWorkspace>;
    return renderToStaticMarkup(
      <AdminStock controller={{ identity, workspace }} />,
    );
  }
  it.each([
    ["ready", "ready"],
    ["verified", "denied"],
    ["verified", "error"],
  ] as const)(
    "hides private rows and intake action unless identity and role both confirmed (%s/%s)",
    (login, phase) => {
      const html = adminMarkup(login, phase);
      expect(html).not.toContain("private brand");
      expect(html).not.toContain('aria-haspopup="dialog"');
    },
  );
  it("confirmed admin sees shared stock and right-top add action", () => {
    const html = adminMarkup("verified", "ready");
    expect(html).toContain("private brand");
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).toContain('aria-label="新增商品"');
    expect(html).toContain('role="group"');
  });
});
