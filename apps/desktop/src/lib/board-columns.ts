/**
 * Desktop-only board column configuration.
 *
 * This module is intentionally desktop-local: it never touches the task
 * database, the sync protocol, the TaskStatus enum, or the shared core board
 * model used by mobile and the native host contract.
 */

export const BOARD_COLUMN_STATUSES = ['inbox', 'next', 'waiting', 'someday', 'done'] as const;

export type BoardColumnStatus = (typeof BOARD_COLUMN_STATUSES)[number];

export type BoardColumnConfig = {
    status: BoardColumnStatus;
    /** Custom display title. Empty string means "use the preset default label". */
    title: string;
    visible: boolean;
    /** Custom accent color as `#rrggbb`. Empty string means "use the theme status color". */
    color: string;
};

export type BoardColumnsPreset = 'recommended' | 'official' | 'custom';

export type BoardColumnsConfig = {
    preset: BoardColumnsPreset;
    columns: BoardColumnConfig[];
};

export const BOARD_COLUMNS_STORAGE_KEY = 'mindwtr:view:board:columns:v1';
export const MAX_BOARD_COLUMN_TITLE_LENGTH = 40;

const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

const isBoardColumnStatus = (value: unknown): value is BoardColumnStatus =>
    typeof value === 'string' && (BOARD_COLUMN_STATUSES as readonly string[]).includes(value);

const cloneColumns = (columns: readonly BoardColumnConfig[]): BoardColumnConfig[] =>
    columns.map((column) => ({ ...column }));

/** Recommended four-column layout: backlog / execution queue / blocked / done, inbox hidden. */
export const RECOMMENDED_BOARD_COLUMNS: readonly BoardColumnConfig[] = [
    { status: 'someday', title: '', visible: true, color: '#8B5CF6' },
    { status: 'next', title: '', visible: true, color: '#3B82F6' },
    { status: 'waiting', title: '', visible: true, color: '#F97316' },
    { status: 'done', title: '', visible: true, color: '#22C55E' },
    { status: 'inbox', title: '', visible: false, color: '' },
];

/** Official upstream five-column layout, unchanged. */
export const OFFICIAL_BOARD_COLUMNS: readonly BoardColumnConfig[] = [
    { status: 'inbox', title: '', visible: true, color: '' },
    { status: 'next', title: '', visible: true, color: '' },
    { status: 'waiting', title: '', visible: true, color: '' },
    { status: 'someday', title: '', visible: true, color: '' },
    { status: 'done', title: '', visible: true, color: '' },
];

export const createRecommendedBoardColumnsConfig = (): BoardColumnsConfig => ({
    preset: 'recommended',
    columns: cloneColumns(RECOMMENDED_BOARD_COLUMNS),
});

export const createOfficialBoardColumnsConfig = (): BoardColumnsConfig => ({
    preset: 'official',
    columns: cloneColumns(OFFICIAL_BOARD_COLUMNS),
});

const presetColumns = (preset: BoardColumnsPreset): readonly BoardColumnConfig[] =>
    preset === 'official' ? OFFICIAL_BOARD_COLUMNS : RECOMMENDED_BOARD_COLUMNS;

const sanitizeColumn = (value: unknown): BoardColumnConfig | null => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const raw = value as Record<string, unknown>;
    if (!isBoardColumnStatus(raw.status)) return null;
    const title = typeof raw.title === 'string'
        ? raw.title.trim().slice(0, MAX_BOARD_COLUMN_TITLE_LENGTH)
        : '';
    const color = typeof raw.color === 'string' && HEX_COLOR_PATTERN.test(raw.color.trim())
        ? raw.color.trim()
        : '';
    const visible = typeof raw.visible === 'boolean' ? raw.visible : true;
    return { status: raw.status, title, visible, color };
};

const isPreset = (value: unknown): value is BoardColumnsPreset =>
    value === 'recommended' || value === 'official' || value === 'custom';

/**
 * Accepts any persisted value and always returns a usable configuration.
 * Invalid, duplicated or unknown columns are dropped, missing statuses are
 * appended from the matching preset, and a configuration without any visible
 * column falls back to the recommended default.
 */
export function sanitizeBoardColumnsConfig(value: unknown): BoardColumnsConfig {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
        return createRecommendedBoardColumnsConfig();
    }
    const raw = value as Record<string, unknown>;
    if (!Array.isArray(raw.columns)) {
        return createRecommendedBoardColumnsConfig();
    }
    const preset: BoardColumnsPreset = isPreset(raw.preset) ? raw.preset : 'custom';
    const fallbackColumns = presetColumns(preset === 'custom' ? 'recommended' : preset);
    const provided = raw.columns;

    const columns: BoardColumnConfig[] = [];
    const seen = new Set<BoardColumnStatus>();
    for (const entry of provided) {
        const column = sanitizeColumn(entry);
        if (!column || seen.has(column.status)) continue;
        seen.add(column.status);
        columns.push(column);
    }
    for (const fallback of fallbackColumns) {
        if (seen.has(fallback.status)) continue;
        columns.push({ ...fallback });
    }

    if (!columns.some((column) => column.visible)) {
        return createRecommendedBoardColumnsConfig();
    }
    return { preset, columns };
}

export const getVisibleBoardColumns = (config: BoardColumnsConfig): BoardColumnConfig[] =>
    config.columns.filter((column) => column.visible);

export function moveBoardColumn(
    columns: readonly BoardColumnConfig[],
    from: number,
    to: number,
): BoardColumnConfig[] {
    if (from === to || from < 0 || to < 0 || from >= columns.length || to >= columns.length) {
        return cloneColumns(columns);
    }
    const next = cloneColumns(columns);
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    return next;
}
