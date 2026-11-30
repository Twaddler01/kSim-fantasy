// src/systems/EnemyBehaviorSystem.js
//
// Handles enemy awareness, pursuit, and returning home.
// Does not depend on UI or battle presentation.

const STATES = {
    IDLE: "idle",
    CHASING: "chasing",
    RETURNING: "returning"
};

export default class EnemyBehaviorSystem {
    constructor({ entities, player }) {
        this.entities = entities;
        this.player = player;
    }

    update(dt) {
        for (const enemy of this.entities) {
            if (!this.canBehave(enemy)) continue;

            this.updateEnemy(enemy, dt);
        }
    }

    canBehave(enemy) {
        return (
            enemy.active &&
            enemy.type === "enemy" &&
            !enemy.inCombat &&
            !enemy.lootContainer?.items?.length &&
            Number.isFinite(enemy.homeX) &&
            Number.isFinite(enemy.homeY)
        );
    }

    updateEnemy(enemy, dt) {
        const homeDistance = this.distance(
            enemy.x,
            enemy.y,
            enemy.homeX,
            enemy.homeY
        );

        const playerDistance = this.distance(
            enemy.x,
            enemy.y,
            this.player.x,
            this.player.y
        );

        enemy.behaviorState ??= STATES.IDLE;

        switch (enemy.behaviorState) {
            case STATES.IDLE:
                if (playerDistance <= enemy.detectionRange) {
                    enemy.behaviorState = STATES.CHASING;
                }
                break;

            case STATES.CHASING:
                // The leash is measured from the enemy's home,
                // not from the player's current position.
                if (homeDistance > enemy.pursuitRange) {
                    enemy.behaviorState = STATES.RETURNING;
                    break;
                }

                if (playerDistance > enemy.attackRange) {
                    this.moveToward(enemy, this.player.x, this.player.y, dt);
                }
                break;

            case STATES.RETURNING:
                this.moveToward(enemy, enemy.homeX, enemy.homeY, dt);

                if (
                    this.distance(enemy.x, enemy.y, enemy.homeX, enemy.homeY) <=
                    2
                ) {
                    enemy.x = enemy.homeX;
                    enemy.y = enemy.homeY;
                    enemy.behaviorState = STATES.IDLE;
                }
                break;
        }
    }

    moveToward(entity, targetX, targetY, dt) {
        const dx = targetX - entity.x;
        const dy = targetY - entity.y;
        const distance = Math.hypot(dx, dy);

        if (distance <= 0) return;

        const speed = entity.moveSpeed ?? 90;
        const step = Math.min(distance, speed * dt);

        entity.x += (dx / distance) * step;
        entity.y += (dy / distance) * step;
    }

    distance(x1, y1, x2, y2) {
        return Math.hypot(x2 - x1, y2 - y1);
    }
}
