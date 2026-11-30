// debug/DebugPanel.js

import { el, append } from "../src/ui/components/Element.js";
import { Button } from "../src/ui/components/Button.js";
import { getItemsByType } from "../src/data/items.js";
import { addItem, getItemAmount } from "../src/systems/InventorySystem.js";
import { getResultMessage } from "../src/notifications/resultMessages.js";
import {
    getDerivedStats,
    gainXp,
    getXpToNext,
    getPlayerXp
} from "../src/systems/character.js";

const GRANT_AMOUNTS = [1, 10, 100, 1000];

export default class DebugPanel {
    constructor({
        getGame,
        save,
        refreshUI,
        showToast,
        showAnnouncement,
        logEvent,
        processProgression,
        resetGame
    }) {
        this.getGame = getGame;
        this.save = save;
        this.refreshUI = refreshUI;
        this.showToast = showToast;
        this.showAnnouncement = showAnnouncement;
        this.logEvent = logEvent;
        this.processProgression = processProgression;
        this.resetGame = resetGame;

        this.actions = [];
        this.element = null;
        this.valueDisplays = new Map();

        this.addActions();
    }

    get game() {
        return this.getGame();
    }

    addActions() {
        this.actions = [
            {
                category: "Game",
                label: "RESET GAME",
                run: () => this.resetGame()
            },
            {
                category: "Game",
                label: "Queue 3 Announcements",
                run: () => {
                    for (let i = 1; i <= 3; i++) {
                        this.showAnnouncement({
                            title: `Announcement ${i}`,
                            message: `Queued test message ${i}.`
                        });
                    }

                    this.showToast("3 announcements queued.");
                }
            },
            {
                category: "Game",
                label: "Test Announcement",
                run: () => {
                    this.showAnnouncement({
                        title: "DEBUG ANNOUNCEMENT",
                        message: "Testing the announcement system."
                    });
                }
            },
            {
                category: "Character",
                label: "Show Character",
                run: () => {
                    const game = this.getGame();
                    const player = game.player;
                    const equipment = game.equipment;
                    const stats = getDerivedStats(player, equipment);

                    console.table([
                        {
                            hp: `${player.hp ?? 0} / ${stats.maxHealth}`,
                            xp: `${getPlayerXp(player)} / ${getXpToNext(player)}`,
                            strength: stats.strength,
                            agility: stats.agility,
                            vitality: stats.vitality,
                            attack: stats.attack,
                            defense: stats.defense,
                            crit: `${(stats.crit * 100).toFixed(1)}%`
                        }
                    ]);

                    console.log(
                        "Equipped:",
                        Object.fromEntries(
                            Object.entries(equipment).map(([slot, item]) => [
                                slot,
                                item?.id ?? null
                            ])
                        )
                    );

                    this.showToast("Character stats logged.");
                }
            },
            {
                category: "Character",
                label: "Add 50 XP",
                run: () => {
                    const result = gainXp(this.getGame(), 50);

                    const levelUps = result.levelUps.length
                        ? ` · LEVEL ${result.levelUps.join(", ")}`
                        : "";

                    this.showToast(`+${result.gained} XP${levelUps}`);

                    this.save?.();
                    this.refreshUI?.({ database: true });
                }
            },
            {
                category: "Character",
                label: "Process Progression",
                run: () => {
                    this.processProgression();
                    this.refreshUI({ database: true });
                    this.showToast("Progression processed.");
                }
            },
            {
                category: "Journal & Notifications",
                label: "Test Log Entry",
                run: () => {
                    this.logEvent(this.getGame(), "DEBUG: Test log entry A.", {
                        category: "activity",
                        tab: "log"
                    });

                    this.save?.();
                    this.showToast("Added log entry.");
                    this.refreshUI({ database: true });
                }
            }
        ];
    }

    createActionButton(action) {
        return Button(action.label, action.run, {
            variant: action.variant ?? "secondary-button"
        });
    }

    createActionSection(title, actions, description = "") {
        const section = el("section", {
            className: "debug-section"
        });

        append(
            section,
            el("h3", {
                className: "debug-section-title",
                text: title
            })
        );

        if (description) {
            append(
                section,
                el("p", {
                    className: "debug-section-description",
                    text: description
                })
            );
        }

        const actionList = el("div", {
            className: "debug-action-list"
        });

        for (const action of actions) {
            append(actionList, this.createActionButton(action));
        }

        append(section, actionList);

        return section;
    }

    createItemRow(item) {
        const value = el("strong", {
            className: "debug-item-value",
            text: "0"
        });

        this.valueDisplays.set(item.id, value);

        const actions = el("div", {
            className: "debug-item-actions"
        });

        for (const amount of GRANT_AMOUNTS) {
            append(
                actions,
                Button(
                    `+${amount}`,
                    () => {
                        this.grantItem(item.id, amount);
                    },
                    {
                        variant: "secondary-button"
                    }
                )
            );
        }

        return el(
            "div",
            {
                className: "debug-item-row"
            },
            [
                el(
                    "div",
                    {
                        className: "debug-item-info"
                    },
                    [
                        el("span", {
                            className: "debug-item-icon",
                            text: item.icon ?? "◈"
                        }),
                        el("span", {
                            className: "debug-item-name",
                            text: item.name
                        }),
                        value
                    ]
                ),
                actions
            ]
        );
    }

    createItemSection(title, items) {
        const section = el("section", {
            className: "debug-section"
        });

        append(
            section,
            el("h3", {
                className: "debug-section-title",
                text: title
            })
        );

        const list = el("div", {
            className: "debug-item-list"
        });

        for (const item of items) {
            append(list, this.createItemRow(item));
        }

        append(section, list);

        return section;
    }

    createUtilitySection() {
        return this.createActionSection(
            "Development Utilities",
            [
                {
                    label: "Grant All Materials ×100",
                    run: () => this.grantAllMaterials(100)
                },
                {
                    label: "Grant All Resources ×1000",
                    run: () => this.grantAllResources(1000)
                },
                {
                    label: "Refresh UI",
                    run: () => this.refreshUI?.({ database: true })
                }
            ],
            "Convenience actions for testing progression and crafting."
        );
    }

    render() {
        this.valueDisplays.clear();

        this.element = el("div", {
            className: "debug-panel"
        });

        const categories = ["Game", "Character", "Journal & Notifications"];

        for (const category of categories) {
            const actions = this.actions.filter(
                action => action.category === category
            );

            if (actions.length) {
                append(
                    this.element,
                    this.createActionSection(category, actions)
                );
            }
        }

        append(this.element, [
            this.createUtilitySection(),
            this.createItemSection(
                "Primary Resources",
                getItemsByType("resource")
            ),
            this.createItemSection("Materials", getItemsByType("material"))
        ]);

        this.update();

        return this.element;
    }

    getElement() {
        if (!this.element) {
            this.render();
        }

        this.update();

        return this.element;
    }

    grantItem(itemId, amount = 1) {
        const result = addItem(this.game, itemId, amount);

        if (!result.ok) {
            this.showToast?.(getResultMessage(result.reason, "Grant failed."));
            return;
        }

        this.finishGrant(`${amount} ${itemId}`);
    }

    grantMany(items, label) {
        for (const item of items) {
            const itemId = typeof item === "string" ? item : item.id;
            const result = addItem(this.game, itemId, 1);

            if (!result.ok) {
                this.showToast?.(
                    getResultMessage(result.reason, "Grant failed.")
                );
                return;
            }
        }

        this.finishGrant(label);
    }

    grantAllMaterials(amount = 100) {
        this.grantAll(getItemsByType("material"), amount, "All materials");
    }

    grantAllResources(amount = 1000) {
        this.grantAll(getItemsByType("resource"), amount, "All resources");
    }

    grantAll(items, amount, label) {
        for (const item of items) {
            const result = addItem(this.game, item.id, amount);

            if (!result.ok) {
                this.showToast?.(
                    getResultMessage(result.reason, "Grant failed.")
                );
                return;
            }
        }

        this.finishGrant(label);
    }

    grantItemWithoutRefresh(itemId, amount) {
        addItem(this.game, itemId, amount);
    }

    finishGrant(label) {
        this.processProgression?.();

        this.save?.();
        this.update();
        this.refreshUI?.({ database: true });
        this.showToast?.(`${label} granted.`);
    }

    update() {
        if (!this.element) return this;

        for (const [itemId, display] of this.valueDisplays) {
            display.textContent = getItemAmount(this.game, itemId);
        }

        return this;
    }
}
