import { getWorkspaceCache } from './workspace-cache';

/**
 * Desktop-local preference for the automatic startup update check.
 *
 * Stored in the workspace cache (localStorage) only: no database, no sync,
 * no shared core change. The manual "Check for updates" button is unaffected.
 */

export const UPDATE_CHECK_PREFERENCE_STORAGE_KEY = 'mindwtr:update-check:v1';

export type UpdateCheckPreference = {
    autoCheck: boolean;
};

export const DEFAULT_UPDATE_CHECK_PREFERENCE: UpdateCheckPreference = { autoCheck: true };

export function sanitizeUpdateCheckPreference(value: unknown): UpdateCheckPreference {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        return { ...DEFAULT_UPDATE_CHECK_PREFERENCE };
    }
    const raw = value as Record<string, unknown>;
    return {
        autoCheck: typeof raw.autoCheck === 'boolean'
            ? raw.autoCheck
            : DEFAULT_UPDATE_CHECK_PREFERENCE.autoCheck,
    };
}

export function readUpdateCheckPreference(
    storage: Storage | null = getWorkspaceCache(),
): UpdateCheckPreference {
    if (!storage) return { ...DEFAULT_UPDATE_CHECK_PREFERENCE };
    try {
        const raw = storage.getItem(UPDATE_CHECK_PREFERENCE_STORAGE_KEY);
        if (!raw) return { ...DEFAULT_UPDATE_CHECK_PREFERENCE };
        return sanitizeUpdateCheckPreference(JSON.parse(raw));
    } catch {
        return { ...DEFAULT_UPDATE_CHECK_PREFERENCE };
    }
}

export function writeUpdateCheckPreference(
    preference: UpdateCheckPreference,
    storage: Storage | null = getWorkspaceCache(),
): void {
    if (!storage) return;
    try {
        storage.setItem(
            UPDATE_CHECK_PREFERENCE_STORAGE_KEY,
            JSON.stringify(sanitizeUpdateCheckPreference(preference)),
        );
    } catch {
        // Storage quota or sandbox failure: keep the in-memory preference.
    }
}
