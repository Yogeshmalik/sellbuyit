// Single source of truth; only static configuration is imported, not the engine.
import { BSE_CHARGE_CATEGORIES } from "../../server/rules/marketRules.js";
const BSE_CATEGORIES = Object.entries(BSE_CHARGE_CATEGORIES).map(
  ([id, category]) => [id, category.label],
);
export { BSE_CATEGORIES };
