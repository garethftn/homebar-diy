import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { IntakeForm } from "./IntakeForm";
import { templates } from "./intake-templates";
import { validIntake, type Intake } from "./intake-model";
const sample: Intake = {
  p_id: "00000000-0000-4000-8000-000000000001",
  p_slug: "orange-juice",
  p_type_zh: "橙汁",
  p_type_en: "Orange juice",
  p_category: "juice",
  p_base_unit: "ml",
  p_name_zh: "示例商品",
  p_name_en: "Sample item",
  p_brand: null,
  p_quantity: 1,
  p_unit: "bottle",
  p_package_ml: null,
  p_status: "full",
};
describe("intake model and markup", () => {
  it("generic template slugs are unique and valid for RPC", () => {
    expect(new Set(templates.map((t) => t.slug)).size).toBe(templates.length);
    for (const t of templates)
      expect(
        validIntake({
          ...sample,
          p_slug: t.slug,
          p_type_zh: t.zh,
          p_type_en: t.en,
          p_category: t.category,
          p_base_unit: t.unit,
        }),
      ).toBe(true);
  });
  it("accepts unknown package capacity, validates decimals and package units", () => {
    expect(validIntake(sample)).toBe(true);
    expect(validIntake({ ...sample, p_unit: "g", p_quantity: 12.125 })).toBe(
      true,
    );
    expect(validIntake({ ...sample, p_unit: "g", p_quantity: 12.1234 })).toBe(
      false,
    );
    expect(validIntake({ ...sample, p_unit: "ml", p_package_ml: 500 })).toBe(
      false,
    );
    expect(validIntake({ ...sample, p_package_ml: 0 })).toBe(false);
  });
  it.each([true, false])(
    "renders searchable form with disabled initial submit (zh=%s)",
    (zh) => {
      const markup = renderToStaticMarkup(
        <IntakeForm
          zh={zh}
          busy={false}
          save={async () => false}
          cancel={() => {}}
        />,
      );
      expect(markup).toContain(zh ? "搜索常用模板" : "Search common templates");
      expect(markup).toContain(
        zh ? "自定义原料类型" : "Custom ingredient type",
      );
      expect(markup).toMatch(/type="submit" disabled=""/);
    },
  );
});
