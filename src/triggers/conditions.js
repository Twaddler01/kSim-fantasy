import { getItemAmount } from "../systems/InventorySystem.js";

/**
 * Shared, side-effect-free trigger condition evaluator.
 *
 * Returns true when a condition is satisfied.
 * Does not change game state or execute effects.
 */
export function evaluateTrigger(game, trigger) {
    if (!game || !trigger) return false;

    switch (trigger.type) {
        case "inventoryAmount":
            if (!trigger.item) return false;

            return (
                getItemAmount(game, trigger.item) >= (trigger.amount ?? 0)
            );

        default:
            // Unknown conditions must not accidentally unlock content.
            return false;
    }
}
