/** In-memory demonstration only. This is not a trusted ordering service. */
export type DemoStock = Readonly<Record<string, "full" | "low" | "out">>;
export type DemoRecipe = Readonly<{
  id: string;
  name_zh: string;
  name_en: string;
  ingredients: readonly string[];
  /** Optional per-ingredient liquid amounts in ml; unknown stays unknown. */
  amounts?: readonly number[];
}>;
export type PartyPhase = "draft" | "scheduled" | "open" | "closed" | "archived";
export type OrderPhase =
  "reserved" | "pending" | "accepted" | "completed" | "cancelled";
export type Member = Readonly<{ id: string; name: string; temporary: boolean }>;
export type Order = Readonly<{
  id: string;
  memberId: string;
  source: "guest" | "manual";
  preorder: boolean;
  recipe: DemoRecipe;
  phase: OrderPhase;
  reason?: "closed" | "cancelled" | "demo-unable";
}>;
export type Party = Readonly<{
  phase: PartyPhase;
  members: readonly Member[];
  orders: readonly Order[];
  nextId: number;
}>;
export const demoQuota = 5;
export const demoGuestId = "demo-guest";
export const newParty = (): Party => ({
  phase: "draft",
  members: [],
  orders: [],
  nextId: 1,
});
export type Command =
  | {
      type: "publish" | "open" | "close" | "archive" | "join";
      actor: "owner" | "guest";
    }
  | { type: "temporary"; actor: "owner" | "guest"; name: string }
  | {
      type: "order";
      actor: "owner" | "guest";
      memberId: string;
      recipeId: string;
    }
  | {
      type: "activate" | "accept" | "complete";
      actor: "owner" | "guest";
      orderId: string;
    }
  | {
      type: "edit";
      actor: "owner" | "guest";
      orderId: string;
      recipeId: string;
    }
  | {
      type: "cancel";
      actor: "owner" | "guest";
      orderId: string;
      reason?: "demo-unable";
    };
export type DemoError =
  | "state"
  | "permission"
  | "membership"
  | "quota"
  | "unavailable"
  | "recipe"
  | "name"
  | "order"
  | "reason";
export type Result =
  { ok: true; party: Party } | { ok: false; error: DemoError };
const deny = (error: DemoError): Result => ({ ok: false, error });
const changed = (party: Party): Result => ({ ok: true, party });
export const available = (recipe: DemoRecipe, stock: DemoStock) =>
  recipe.ingredients.length > 0 &&
  recipe.ingredients.every((id) => stock[id] === "full" || stock[id] === "low");
export const usedQuota = (party: Party, memberId: string) =>
  party.orders.filter((o) => o.memberId === memberId && o.phase !== "cancelled")
    .length;
const recipeSnapshot = (recipe: DemoRecipe): DemoRecipe => ({
  id: recipe.id,
  name_zh: recipe.name_zh,
  name_en: recipe.name_en,
  ingredients: [...recipe.ingredients],
  ...(recipe.amounts ? { amounts: [...recipe.amounts] } : {}),
});

export type PreparationIngredient = {
  id: string;
  knownMl: number;
  hasUnknown: boolean;
  grade: DemoStock[string];
};
export type PreparationDrink = {
  key: string;
  recipe: DemoRecipe;
  cups: number;
};

/**
 * Simulated preorder demand, not actual quantities on hand. Completed and
 * cancelled orders never increase outstanding demand; live/manual orders
 * belong to the separate production queue. Different immutable recipes with
 * the same drink id remain separate snapshot groups. The fictional catalog
 * has required liquid ingredient amounts in ml and no measured stock.
 */
export function summarizePreparation(party: Party, stock: DemoStock) {
  const drinks = new Map<string, PreparationDrink>();
  const ingredients = new Map<string, PreparationIngredient>();
  let outstanding = 0;
  let completed = 0;
  for (const order of party.orders) {
    if (!order.preorder) continue;
    if (order.phase === "completed") {
      completed++;
      continue;
    }
    if (order.phase !== "reserved" && order.phase !== "accepted") continue;
    outstanding++;
    const recipe = order.recipe;
    const key = JSON.stringify([
      recipe.id,
      recipe.name_zh,
      recipe.name_en,
      recipe.ingredients,
      recipe.amounts ?? null,
    ]);
    const drink = drinks.get(key) ?? { key, recipe, cups: 0 };
    drink.cups++;
    drinks.set(key, drink);
    recipe.ingredients.forEach((id, i) => {
      const ingredient = ingredients.get(id) ?? {
        id,
        knownMl: 0,
        hasUnknown: false,
        grade: stock[id] ?? "out",
      };
      const amount = recipe.amounts?.[i];
      if (typeof amount === "number" && Number.isFinite(amount) && amount > 0) {
        ingredient.knownMl += amount;
      } else {
        ingredient.hasUnknown = true;
      }
      ingredients.set(id, ingredient);
    });
  }
  return {
    outstanding,
    completed,
    drinks: [...drinks.values()],
    ingredients: [...ingredients.values()],
  };
}

const editable = (phase: PartyPhase) =>
  phase === "scheduled" || phase === "open";
const replaceOrder = (party: Party, changedOrder: Order): Result =>
  changed({
    ...party,
    orders: party.orders.map((o) =>
      o.id === changedOrder.id ? changedOrder : o,
    ),
  });
/**
 * Deterministic local transitions. The actor is a demonstration switch, not
 * authenticated identity. Hosted ordering requires independently authorized,
 * transactional server-side membership, quota, availability and revision checks.
 */
export function transitionParty(
  party: Party,
  command: Command,
  recipes: readonly DemoRecipe[],
  stock: DemoStock,
): Result {
  const owner = command.actor === "owner";
  switch (command.type) {
    case "publish":
    case "open":
    case "close":
    case "archive": {
      if (!owner) return deny("permission");
      if (command.type === "publish" && party.phase === "draft")
        return changed({ ...party, phase: "scheduled" });
      if (command.type === "open" && party.phase === "scheduled")
        return changed({
          ...party,
          phase: "open",
          orders: party.orders.map((o) =>
            o.phase === "reserved" &&
            available(o.recipe, stock) &&
            party.members.some((m) => m.id === o.memberId)
              ? { ...o, phase: "accepted" }
              : o,
          ),
        });
      if (command.type === "close" && party.phase === "open")
        return changed({
          ...party,
          phase: "closed",
          orders: party.orders.map((o) =>
            o.phase === "reserved"
              ? { ...o, phase: "cancelled", reason: "closed" }
              : o,
          ),
        });
      if (
        command.type === "archive" &&
        party.phase === "closed" &&
        !party.orders.some(
          (o) => o.phase === "pending" || o.phase === "accepted",
        )
      )
        return changed({ ...party, phase: "archived" });
      return deny("state");
    }
    case "join":
      if (owner) return deny("permission");
      if (!editable(party.phase)) return deny("state");
      if (party.members.some((m) => m.id === demoGuestId))
        return changed(party);
      return changed({
        ...party,
        members: [
          ...party.members,
          { id: demoGuestId, name: "Demo guest", temporary: false },
        ],
      });
    case "temporary": {
      if (!owner) return deny("permission");
      if (party.phase !== "open") return deny("state");
      const name = command.name.trim();
      if (!name || name.length > 32) return deny("name");
      return changed({
        ...party,
        nextId: party.nextId + 1,
        members: [
          ...party.members,
          { id: `member-${party.nextId}`, name, temporary: true },
        ],
      });
    }
    case "order": {
      if (!editable(party.phase) || (owner && party.phase !== "open"))
        return deny("state");
      if (!owner && command.memberId !== demoGuestId) return deny("permission");
      if (!party.members.some((m) => m.id === command.memberId))
        return deny("membership");
      if (usedQuota(party, command.memberId) >= demoQuota) return deny("quota");
      const recipe = recipes.find((r) => r.id === command.recipeId);
      if (!recipe || recipe.ingredients.length === 0) return deny("recipe");
      if (party.phase === "open" && !available(recipe, stock))
        return deny("unavailable");
      const order: Order = {
        id: `order-${party.nextId}`,
        memberId: command.memberId,
        source: owner ? "manual" : "guest",
        preorder: party.phase === "scheduled",
        recipe: recipeSnapshot(recipe),
        phase: party.phase === "scheduled" ? "reserved" : "pending",
      };
      return changed({
        ...party,
        nextId: party.nextId + 1,
        orders: [...party.orders, order],
      });
    }
    default: {
      const order = party.orders.find((o) => o.id === command.orderId);
      if (!order) return deny("order");
      if (!owner && order.memberId !== demoGuestId) return deny("permission");
      switch (command.type) {
        case "edit": {
          if (owner) return deny("permission");
          if (party.phase !== "scheduled" || order.phase !== "reserved")
            return deny("state");
          const recipe = recipes.find((r) => r.id === command.recipeId);
          if (!recipe || recipe.ingredients.length === 0) return deny("recipe");
          return replaceOrder(party, {
            ...order,
            recipe: recipeSnapshot(recipe),
          });
        }
        case "activate":
          // Retained as an explicitly rejected legacy command. Preorders enter
          // accepted at opening when craftable, otherwise only host accepts.
          return deny("permission");
        case "accept":
          if (!owner) return deny("permission");
          if (
            (order.phase !== "pending" ||
              !["open", "closed"].includes(party.phase)) &&
            (order.phase !== "reserved" || party.phase !== "open")
          )
            return deny("state");
          if (!party.members.some((m) => m.id === order.memberId))
            return deny("membership");
          if (!available(order.recipe, stock)) return deny("unavailable");
          return replaceOrder(party, { ...order, phase: "accepted" });
        case "complete":
          if (!owner) return deny("permission");
          if (
            !["open", "closed"].includes(party.phase) ||
            order.phase !== "accepted"
          )
            return deny("state");
          return replaceOrder(party, { ...order, phase: "completed" });
        case "cancel":
          if (
            (!owner && !["reserved", "pending"].includes(order.phase)) ||
            (owner &&
              !["reserved", "pending", "accepted"].includes(order.phase))
          )
            return deny("state");
          if (order.phase === "accepted" && command.reason !== "demo-unable")
            return deny("reason");
          return replaceOrder(party, {
            ...order,
            phase: "cancelled",
            reason: command.reason ?? "cancelled",
          });
      }
    }
  }
}
