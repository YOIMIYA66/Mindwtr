import { createWithEqualityFn } from 'zustand/traditional';

import {
    BOARD_COLUMNS_STORAGE_KEY,
    createOfficialBoardColumnsConfig,
    createRecommendedBoardColumnsConfig,
    sanitizeBoardColumnsConfig,
    type BoardColumnConfig,
    type BoardColumnsConfig,
} from '../lib/board-columns';
import { getWorkspaceCache } from '../lib/workspace-cache';

const readPersistedConfig = (): BoardColumnsConfig => {
    const storage = getWorkspaceCache();
    if (!storage) return createRecommendedBoardColumnsConfig();
    try {
        const raw = storage.getItem(BOARD_COLUMNS_STORAGE_KEY);
        if (!raw) return createRecommendedBoardColumnsConfig();
        return sanitizeBoardColumnsConfig(JSON.parse(raw));
    } catch {
        return createRecommendedBoardColumnsConfig();
    }
};

const writePersistedConfig = (config: BoardColumnsConfig) => {
    const storage = getWorkspaceCache();
    if (!storage) return;
    try {
        storage.setItem(BOARD_COLUMNS_STORAGE_KEY, JSON.stringify(config));
    } catch {
        // Storage quota or sandbox failure: keep the in-memory configuration.
    }
};

export type BoardColumnsState = {
    config: BoardColumnsConfig;
    setConfig: (next: BoardColumnsConfig) => void;
    updateColumns: (updater: (columns: BoardColumnConfig[]) => BoardColumnConfig[]) => void;
    restoreRecommended: () => void;
    restoreOfficial: () => void;
};

const commit = (set: (partial: Partial<BoardColumnsState>) => void, next: BoardColumnsConfig) => {
    const sanitized = sanitizeBoardColumnsConfig(next);
    writePersistedConfig(sanitized);
    set({ config: sanitized });
};

export const useBoardColumnsStore = createWithEqualityFn<BoardColumnsState>()((set, get) => ({
    config: readPersistedConfig(),
    setConfig: (next) => commit(set, next),
    updateColumns: (updater) => {
        const current = get().config;
        commit(set, { preset: 'custom', columns: updater(current.columns) });
    },
    restoreRecommended: () => commit(set, createRecommendedBoardColumnsConfig()),
    restoreOfficial: () => commit(set, createOfficialBoardColumnsConfig()),
}));
