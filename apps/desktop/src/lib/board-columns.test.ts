import { describe, expect, it } from 'vitest';

import {
    BOARD_COLUMNS_STORAGE_KEY,
    MAX_BOARD_COLUMN_TITLE_LENGTH,
    createOfficialBoardColumnsConfig,
    createRecommendedBoardColumnsConfig,
    getVisibleBoardColumns,
    moveBoardColumn,
    sanitizeBoardColumnsConfig,
} from './board-columns';

describe('board columns config', () => {
    it('exposes a stable local storage key', () => {
        expect(BOARD_COLUMNS_STORAGE_KEY).toBe('mindwtr:view:board:columns:v1');
    });

    it('recommends four visible columns with inbox hidden', () => {
        const config = createRecommendedBoardColumnsConfig();
        expect(config.preset).toBe('recommended');
        expect(getVisibleBoardColumns(config).map((column) => column.status)).toEqual([
            'someday',
            'next',
            'waiting',
            'done',
        ]);
        expect(config.columns.find((column) => column.status === 'inbox')?.visible).toBe(false);
    });

    it('keeps the official five-column layout intact', () => {
        const config = createOfficialBoardColumnsConfig();
        expect(config.preset).toBe('official');
        expect(getVisibleBoardColumns(config).map((column) => column.status)).toEqual([
            'inbox',
            'next',
            'waiting',
            'someday',
            'done',
        ]);
        expect(config.columns.every((column) => column.color === '' && column.title === '')).toBe(true);
    });

    it('falls back to the recommended layout for unusable values', () => {
        expect(sanitizeBoardColumnsConfig(null).preset).toBe('recommended');
        expect(sanitizeBoardColumnsConfig('nope').preset).toBe('recommended');
        expect(sanitizeBoardColumnsConfig({ columns: 'nope' }).preset).toBe('recommended');
    });

    it('drops unknown and duplicated statuses and appends the missing ones', () => {
        const config = sanitizeBoardColumnsConfig({
            preset: 'custom',
            columns: [
                { status: 'next', title: 'Queue', visible: true, color: '#123456' },
                { status: 'next', title: 'Duplicate', visible: true, color: '#000000' },
                { status: 'archived', title: 'Nope', visible: true, color: '#000000' },
            ],
        });
        const statuses = config.columns.map((column) => column.status);
        expect(statuses.filter((status) => status === 'next')).toHaveLength(1);
        expect(statuses).not.toContain('archived');
        expect(statuses).toEqual(['next', 'someday', 'waiting', 'done', 'inbox']);
        expect(config.columns[0]).toMatchObject({ title: 'Queue', color: '#123456' });
    });

    it('sanitizes titles, colors and visibility', () => {
        const config = sanitizeBoardColumnsConfig({
            preset: 'custom',
            columns: [
                { status: 'next', title: `  ${'x'.repeat(MAX_BOARD_COLUMN_TITLE_LENGTH + 20)}  `, visible: 'yes', color: 'red' },
            ],
        });
        const next = config.columns.find((column) => column.status === 'next');
        expect(next?.title).toHaveLength(MAX_BOARD_COLUMN_TITLE_LENGTH);
        expect(next?.color).toBe('');
        expect(next?.visible).toBe(true);
    });

    it('falls back when every column is hidden', () => {
        const config = sanitizeBoardColumnsConfig({
            preset: 'custom',
            columns: [
                { status: 'inbox', title: '', visible: false, color: '' },
                { status: 'next', title: '', visible: false, color: '' },
                { status: 'waiting', title: '', visible: false, color: '' },
                { status: 'someday', title: '', visible: false, color: '' },
                { status: 'done', title: '', visible: false, color: '' },
            ],
        });
        expect(config.preset).toBe('recommended');
        expect(getVisibleBoardColumns(config)).toHaveLength(4);
    });

    it('moves columns without mutating the source', () => {
        const columns = createRecommendedBoardColumnsConfig().columns;
        const moved = moveBoardColumn(columns, 0, 2);
        expect(moved.map((column) => column.status)).toEqual(['next', 'waiting', 'someday', 'done', 'inbox']);
        expect(columns.map((column) => column.status)).toEqual(['someday', 'next', 'waiting', 'done', 'inbox']);
        expect(moveBoardColumn(columns, 0, 0)).toEqual(columns);
        expect(moveBoardColumn(columns, -1, 2)).toEqual(columns);
        expect(moveBoardColumn(columns, 0, 99)).toEqual(columns);
    });
});
