import { describe, expect, it } from "vitest";
import {
  available,
  demoGuestId,
  newParty,
  summarizePreparation,
  transitionParty,
  usedQuota,
  type Command,
  type Party,
  type DemoStock,
} from "./session";
const recipes = [
  {
    id: "r1",
    name_zh: "演示饮品",
    name_en: "Demo drink",
    ingredients: ["juice", "soda"],
  },
];
const ready: DemoStock = { juice: "full", soda: "low" };
const empty: DemoStock = { juice: "full" };
function next(p: Party, c: Command, stock = ready) {
  const r = transitionParty(p, c, recipes, stock);
  if (!r.ok) throw Error(r.error);
  return r.party;
}
const scheduled = () =>
  next(next(newParty(), { type: "publish", actor: "owner" }), {
    type: "join",
    actor: "guest",
  });
const reserve: Command = {
  type: "order",
  actor: "guest",
  memberId: demoGuestId,
  recipeId: "r1",
};
describe("isolated gathering demonstration", () => {
  it("treats missing stock as unavailable, low as available; no quantity deductions", () => {
    expect(available(recipes[0]!, empty)).toBe(false);
    expect(available(recipes[0]!, ready)).toBe(true);
    const p = next(
      next(scheduled(), { type: "open", actor: "owner" }),
      reserve,
    );
    expect(p.orders[0]?.phase).toBe("pending");
    expect(ready).toEqual({ juice: "full", soda: "low" });
  });
  it("guest cannot publish, cannot order without membership", () => {
    expect(
      transitionParty(
        newParty(),
        { type: "publish", actor: "guest" },
        recipes,
        ready,
      ),
    ).toEqual({ ok: false, error: "permission" });
    const p = next(newParty(), { type: "publish", actor: "owner" });
    expect(transitionParty(p, reserve, recipes, ready)).toEqual({
      ok: false,
      error: "membership",
    });
  });
  it("opening automatically accepts every available preorder and keeps missing items for host preparation", () => {
    let p = next(scheduled(), reserve, empty);
    const first = p.orders[0]!;
    const expanded = [
      ...recipes,
      {
        id: "r2",
        name_zh: "演示饮品二",
        name_en: "Demo drink two",
        ingredients: ["juice"],
      },
    ];
    const second = transitionParty(
      p,
      { ...reserve, recipeId: "r2" },
      expanded,
      empty,
    );
    if (!second.ok) throw Error(second.error);
    p = next(second.party, { type: "open", actor: "owner" }, empty);
    expect(p.orders[0]).toMatchObject({
      id: first.id,
      phase: "reserved",
      recipe: first.recipe,
    });
    expect(p.orders[1]).toMatchObject({
      phase: "accepted",
      recipe: { id: "r2" },
    });
    expect(usedQuota(p, demoGuestId)).toBe(2);
    expect(transitionParty(p, reserve, recipes, empty)).toEqual({
      ok: false,
      error: "unavailable",
    });
    for (const stock of [empty, ready]) {
      expect(
        transitionParty(
          p,
          { type: "activate", actor: "guest", orderId: first.id },
          recipes,
          stock,
        ),
      ).toEqual({ ok: false, error: "permission" });
      expect(
        transitionParty(
          p,
          { type: "accept", actor: "guest", orderId: first.id },
          recipes,
          stock,
        ),
      ).toEqual({ ok: false, error: "permission" });
    }
    expect(
      transitionParty(
        p,
        { type: "accept", actor: "owner", orderId: first.id },
        recipes,
        empty,
      ),
    ).toEqual({ ok: false, error: "unavailable" });
    p = next(p, { type: "accept", actor: "owner", orderId: first.id }, ready);
    expect(p.orders[0]).toMatchObject({
      id: first.id,
      phase: "accepted",
      recipe: first.recipe,
    });
    expect(usedQuota(p, demoGuestId)).toBe(2);
    expect(empty).toEqual({ juice: "full" });
    expect(ready).toEqual({ juice: "full", soda: "low" });
  });
  it("five cup quota includes completed and manual orders, cancellation releases", () => {
    let p = scheduled();
    for (let i = 0; i < 5; i++) p = next(p, reserve);
    expect(transitionParty(p, reserve, recipes, ready)).toEqual({
      ok: false,
      error: "quota",
    });
    p = next(p, { type: "cancel", actor: "guest", orderId: p.orders[0]!.id });
    p = next(p, { type: "open", actor: "owner" });
    p = next(p, { ...reserve, actor: "owner" });
    expect(usedQuota(p, demoGuestId)).toBe(5);
    expect(
      transitionParty(p, { ...reserve, actor: "owner" }, recipes, ready),
    ).toEqual({ ok: false, error: "quota" });
    const id = p.orders.at(-1)!.id;
    p = next(p, { type: "accept", actor: "owner", orderId: id });
    p = next(p, { type: "complete", actor: "owner", orderId: id });
    expect(usedQuota(p, demoGuestId)).toBe(5);
  });
  it("closing atomically cancels reserves but pending may finish; archive blocks active queue", () => {
    let p = next(scheduled(), reserve, empty);
    p = next(p, { type: "open", actor: "owner" }, empty);
    p = next(p, reserve);
    p = next(p, { type: "close", actor: "owner" });
    expect(p.orders[0]).toMatchObject({ phase: "cancelled", reason: "closed" });
    expect(p.orders[1]?.phase).toBe("pending");
    expect(transitionParty(p, reserve, recipes, ready)).toEqual({
      ok: false,
      error: "state",
    });
    expect(
      transitionParty(p, { type: "archive", actor: "owner" }, recipes, ready),
    ).toEqual({ ok: false, error: "state" });
    p = next(p, { type: "accept", actor: "owner", orderId: p.orders[1]!.id });
    p = next(p, { type: "complete", actor: "owner", orderId: p.orders[1]!.id });
    expect(next(p, { type: "archive", actor: "owner" }).phase).toBe("archived");
  });
  it("temporary participant stays separate from guest and manual order begins pending", () => {
    let p = next(scheduled(), { type: "open", actor: "owner" });
    p = next(p, { type: "temporary", actor: "owner", name: "Fictional" });
    const id = p.members.at(-1)!.id;
    expect(
      transitionParty(p, { ...reserve, memberId: id }, recipes, ready),
    ).toEqual({ ok: false, error: "permission" });
    p = next(p, { ...reserve, actor: "owner", memberId: id });
    expect(p.orders[0]).toMatchObject({
      phase: "pending",
      source: "manual",
      memberId: id,
    });
    expect(usedQuota(p, demoGuestId)).toBe(0);
    expect(
      transitionParty(
        p,
        { type: "cancel", actor: "guest", orderId: p.orders[0]!.id },
        recipes,
        ready,
      ),
    ).toEqual({ ok: false, error: "permission" });
  });
  it("rejects guest accepting and completing, and refuses acceptance after stock changes", () => {
    let p = next(next(scheduled(), { type: "open", actor: "owner" }), reserve);
    const id = p.orders[0]!.id;
    expect(
      transitionParty(
        p,
        { type: "accept", actor: "guest", orderId: id },
        recipes,
        ready,
      ),
    ).toEqual({ ok: false, error: "permission" });
    expect(
      transitionParty(
        p,
        { type: "accept", actor: "owner", orderId: id },
        recipes,
        empty,
      ),
    ).toEqual({ ok: false, error: "unavailable" });
    p = next(p, { type: "accept", actor: "owner", orderId: id });
    expect(
      transitionParty(
        p,
        { type: "cancel", actor: "guest", orderId: id },
        recipes,
        ready,
      ),
    ).toEqual({ ok: false, error: "state" });
    expect(
      transitionParty(
        p,
        { type: "complete", actor: "guest", orderId: id },
        recipes,
        ready,
      ),
    ).toEqual({ ok: false, error: "permission" });
  });
  it("join idempotently and does not change order's snapshot on catalog edits", () => {
    let p = scheduled();
    expect(next(p, { type: "join", actor: "guest" })).toBe(p);
    p = next(p, reserve);
    expect(p.orders[0]?.recipe.ingredients).toEqual(["juice", "soda"]);
    expect(p.orders[0]?.recipe.ingredients).not.toBe(recipes[0]?.ingredients);
  });
  it("edits a scheduled reservation without consuming quota, then requires explicit accepted cancellation reason", () => {
    let p = next(scheduled(), reserve);
    const id = p.orders[0]!.id;
    const updated = [
      ...recipes,
      {
        id: "r2",
        name_zh: "演示饮品二",
        name_en: "Demo drink two",
        ingredients: ["juice"],
      },
    ];
    const edit = transitionParty(
      p,
      { type: "edit", actor: "guest", orderId: id, recipeId: "r2" },
      updated,
      ready,
    );
    if (!edit.ok) throw Error(edit.error);
    p = edit.party;
    expect(p.orders[0]).toMatchObject({
      id,
      recipe: { id: "r2" },
      phase: "reserved",
    });
    expect(usedQuota(p, demoGuestId)).toBe(1);
    p = next(p, { type: "open", actor: "owner" });
    expect(p.orders[0]).toMatchObject({
      id,
      phase: "accepted",
      recipe: { id: "r2" },
    });
    expect(
      transitionParty(
        p,
        { type: "activate", actor: "guest", orderId: id },
        recipes,
        ready,
      ),
    ).toEqual({ ok: false, error: "permission" });
    expect(
      transitionParty(
        p,
        { type: "cancel", actor: "owner", orderId: id },
        recipes,
        ready,
      ),
    ).toEqual({ ok: false, error: "reason" });
    expect(
      next(p, {
        type: "cancel",
        actor: "owner",
        orderId: id,
        reason: "demo-unable",
      }).orders[0],
    ).toMatchObject({ phase: "cancelled", reason: "demo-unable" });
  });
});

describe("simulated preorder preparation", () => {
  it("aggregates snapshot demand, keeps unknown quantities and does not invent shortage amounts", () => {
    const quantities = [30, 120];
    const currentRecipes = [
      { ...recipes[0]!, amounts: quantities },
      {
        id: "r2",
        name_zh: "演示果汁",
        name_en: "Demo juice",
        ingredients: ["juice", "garnish"],
        amounts: [80],
      },
    ];
    const withOrder = (party: Party, recipeId: string) => {
      const result = transitionParty(
        party,
        { ...reserve, recipeId },
        currentRecipes,
        empty,
      );
      if (!result.ok) throw Error(result.error);
      return result.party;
    };
    let p = withOrder(scheduled(), "r1");
    p = withOrder(p, "r1");
    p = withOrder(p, "r2");
    expect(p.orders[0]?.recipe.amounts).not.toBe(quantities);
    quantities[0] = 50;
    p = withOrder(p, "r1");
    const summary = summarizePreparation(p, empty);
    expect(summary.outstanding).toBe(4);
    expect(summary.drinks.map((d) => [d.recipe.id, d.cups])).toEqual([
      ["r1", 2],
      ["r2", 1],
      ["r1", 1],
    ]);
    expect(summary.ingredients).toEqual([
      { id: "juice", knownMl: 190, hasUnknown: false, grade: "full" },
      { id: "soda", knownMl: 360, hasUnknown: false, grade: "out" },
      { id: "garnish", knownMl: 0, hasUnknown: true, grade: "out" },
    ]);
    expect(summary.completed).toBe(0);
    expect(summarizePreparation(p, ready).ingredients[1]?.grade).toBe("low");
    expect(empty).toEqual({ juice: "full" });
  });

  it("keeps accepted preorder demand, removes cancelled/completed and excludes live/manual", () => {
    let p = next(scheduled(), reserve);
    p = next(p, reserve);
    p = next(p, reserve);
    p = next(p, { type: "cancel", actor: "guest", orderId: p.orders[2]!.id });
    p = next(p, { type: "open", actor: "owner" });
    expect(p.orders[0]?.preorder).toBe(true);
    expect(p.orders[0]?.phase).toBe("accepted");
    expect(summarizePreparation(p, ready).outstanding).toBe(2);
    p = next(p, { type: "complete", actor: "owner", orderId: p.orders[0]!.id });
    p = next(p, reserve);
    p = next(p, { ...reserve, actor: "owner" });
    expect(summarizePreparation(p, ready)).toMatchObject({
      outstanding: 1,
      completed: 1,
      ingredients: [
        { id: "juice", knownMl: 0, hasUnknown: true },
        { id: "soda", knownMl: 0, hasUnknown: true },
      ],
    });
  });
});
