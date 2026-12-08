export type ExpirationPhase = 'none' | 'active' | 'expiring_soon' | 'grace' | 'suspended_pending_delete';

export interface ExpirationInfo {
    phase: ExpirationPhase;
    shortText: string;
    detailText: string;
    expiresAt: Date | null;
    suspendAt: Date | null;
    deleteAt: Date | null;
}

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const GRACE_HOURS = 12;
const DELETE_DAYS = 15;

export function formatRemainingMs(ms: number): string {
    const clamped = Math.max(0, ms);
    const totalMinutes = Math.floor(clamped / 60000);
    const days = Math.floor(totalMinutes / (60 * 24));
    const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
    const minutes = totalMinutes % 60;

    if (days > 0) {
        return `${days}d ${hours}h`;
    }
    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }
    return `${Math.max(1, minutes)}m`;
}

export function getServerExpirationInfo(
    input: {
        expiresAt?: Date | null;
        autoSuspendedAt?: Date | null;
        suspendAt?: Date | null;
        deleteAt?: Date | null;
        status?: string | null;
    },
    nowMs: number = Date.now()
): ExpirationInfo {
    if (!input.expiresAt) {
        return {
            phase: 'none',
            shortText: 'No expiration',
            detailText: 'Unlimited rental period',
            expiresAt: null,
            suspendAt: null,
            deleteAt: null,
        };
    }

    const expiresMs = input.expiresAt.getTime();
    const suspendMs = input.suspendAt ? input.suspendAt.getTime() : expiresMs + GRACE_HOURS * HOUR_MS;
    const deleteBaseMs = input.autoSuspendedAt ? input.autoSuspendedAt.getTime() : suspendMs;
    const deleteMs = input.deleteAt ? input.deleteAt.getTime() : deleteBaseMs + DELETE_DAYS * DAY_MS;

    const suspendAt = new Date(suspendMs);
    const deleteAt = new Date(deleteMs);

    if (nowMs >= suspendMs || input.status === 'suspended') {
        const untilDelete = deleteMs - nowMs;
        return {
            phase: 'suspended_pending_delete',
            shortText: untilDelete > 0 ? `Deletes in ${formatRemainingMs(untilDelete)}` : 'Pending deletion',
            detailText:
                untilDelete > 0
                    ? `Suspended due to expiration. Auto-deletes in ${formatRemainingMs(untilDelete)} if not renewed.`
                    : 'Scheduled for automatic deletion.',
            expiresAt: input.expiresAt,
            suspendAt,
            deleteAt,
        };
    }

    if (nowMs >= expiresMs) {
        const untilSuspend = suspendMs - nowMs;
        return {
            phase: 'grace',
            shortText: `Grace: ${formatRemainingMs(untilSuspend)} left`,
            detailText: `Rental expired. Auto-suspends in ${formatRemainingMs(untilSuspend)} (12h grace period), then deletes after 15 days if not renewed.`,
            expiresAt: input.expiresAt,
            suspendAt,
            deleteAt,
        };
    }

    const untilExpire = expiresMs - nowMs;
    const isSoon = untilExpire <= 3 * DAY_MS;
    return {
        phase: isSoon ? 'expiring_soon' : 'active',
        shortText: `Expires in ${formatRemainingMs(untilExpire)}`,
        detailText: `Renews/expires on ${input.expiresAt.toLocaleString()}`,
        expiresAt: input.expiresAt,
        suspendAt,
        deleteAt,
    };
}
