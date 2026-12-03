const STATES = {
    IDLE: "idle",
    CHASING: "chasing",
    RETURNING: "returning",
    EVADING: "evading"
};

export default class EnemyBehaviorSystem {
    constructor({ entities, player, onEnemyReset = null }) {
        this.entities = entities;
        this.player = player;
        this.onEnemyReset = onEnemyReset;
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

        // Engaged enemies evade when they exceed their leash.
        // Check leash distance before processing the current state.
        if (
            enemy.behaviorState !== STATES.EVADING &&
            enemy.behaviorState !== STATES.RETURNING &&
            homeDistance > enemy.pursuitRange
        ) {
            if (enemy.inCombat) {
                enemy.behaviorState = STATES.EVADING;
                enemy.evaded = true;
            } else {
                enemy.behaviorState = STATES.RETURNING;
            }
        }

        switch (enemy.behaviorState) {
            case STATES.IDLE:
                if (playerDistance <= enemy.detectionRange) {
                    enemy.behaviorState = STATES.CHASING;
                }
                break;

            case STATES.CHASING:
                if (playerDistance > enemy.attackRange) {
                    this.moveToward(enemy, this.player.x, this.player.y, dt);
                }
                break;

            case STATES.RETURNING:
            case STATES.EVADING:
                this.moveToward(enemy, enemy.homeX, enemy.homeY, dt);

                if (homeDistance <= 2) {
                    this.resetEnemy(enemy);
                }
                break;
        }
    }

    resetEnemy(enemy) {
        enemy.x = enemy.homeX;
        enemy.y = enemy.homeY;

        enemy.hp = enemy.maxHp ?? enemy.hp;
        enemy.inCombat = false;
        enemy.evaded = false;
        enemy.behaviorState = STATES.IDLE;

        this.onEnemyReset?.(enemy);
    }

    moveToward(entity, targetX, targetY, dt) {
        const dx = targetX - entity.x;
        const dy = targetY - entity.y;
        const distance = Math.hypot(dx, dy);

        if (distance <= 0) return;

        const speed = entity.moveSpeed ?? 90;
        const movement = Math.min(speed * dt, distance);

        entity.x += (dx / distance) * movement;
        entity.y += (dy / distance) * movement;
    }

    distance(x1, y1, x2, y2) {
        return Math.hypot(x2 - x1, y2 - y1);
    }
}
