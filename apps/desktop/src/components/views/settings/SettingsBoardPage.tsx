import { useMemo } from 'react';
import { tFallback, useTaskStore } from '@mindwtr/core';

import { useLanguage } from '../../../contexts/language-context';
import {
    MAX_BOARD_COLUMN_TITLE_LENGTH,
    moveBoardColumn,
    type BoardColumnConfig,
    type BoardColumnStatus,
} from '../../../lib/board-columns';
import { getBoardText, type BoardTextKey } from '../../../lib/board-columns-i18n';
import { useBoardColumnsStore } from '../../../store/board-columns-store';
import { Switch } from '../../ui/Switch';

const FALLBACK_COLOR = '#64748B';

const OFFICIAL_COLUMN_LABEL_KEYS: Record<BoardColumnStatus, { key: string; fallback: string }> = {
    inbox: { key: 'list.inbox', fallback: 'Inbox' },
    next: { key: 'list.next', fallback: 'Next' },
    waiting: { key: 'list.waiting', fallback: 'Waiting' },
    someday: { key: 'list.someday', fallback: 'Someday' },
    done: { key: 'list.done', fallback: 'Done' },
};

export function SettingsBoardPage() {
    const { t, language } = useLanguage();
    const config = useBoardColumnsStore((state) => state.config);
    const updateColumns = useBoardColumnsStore((state) => state.updateColumns);
    const restoreRecommended = useBoardColumnsStore((state) => state.restoreRecommended);
    const restoreOfficial = useBoardColumnsStore((state) => state.restoreOfficial);
    const tasks = useTaskStore((state) => state.tasks);

    const counts = useMemo(() => {
        const map = new Map<string, number>();
        for (const task of tasks) {
            if (task.deletedAt) continue;
            map.set(task.status, (map.get(task.status) ?? 0) + 1);
        }
        return map;
    }, [tasks]);

    const label = (key: BoardTextKey) => getBoardText(language, key);

    const defaultTitle = (column: BoardColumnConfig) => {
        const official = OFFICIAL_COLUMN_LABEL_KEYS[column.status];
        return config.preset === 'official'
            ? tFallback(t, official.key, official.fallback)
            : getBoardText(language, `column.${column.status}` as BoardTextKey);
    };

    const setColumn = (index: number, patch: Partial<BoardColumnConfig>) => {
        updateColumns((columns) => columns.map((column, position) => (
            position === index ? { ...column, ...patch } : column
        )));
    };

    const visibleColumns = config.columns.filter((column) => column.visible);

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-lg font-semibold">{label('settings.title')}</h2>
                <p className="mt-1 text-xs text-muted-foreground">{label('settings.desc')}</p>
            </div>

            <div className="space-y-2">
                {config.columns.map((column, index) => (
                    <div
                        key={column.status}
                        className="flex items-center gap-2 rounded-lg border border-border/40 p-2"
                    >
                        <div className="flex flex-col gap-1">
                            <button
                                type="button"
                                aria-label={label('settings.moveUp')}
                                disabled={index === 0}
                                onClick={() => updateColumns((columns) => moveBoardColumn(columns, index, index - 1))}
                                className="rounded border border-border/40 px-1 text-[11px] leading-4 disabled:opacity-40"
                            >
                                ↑
                            </button>
                            <button
                                type="button"
                                aria-label={label('settings.moveDown')}
                                disabled={index === config.columns.length - 1}
                                onClick={() => updateColumns((columns) => moveBoardColumn(columns, index, index + 1))}
                                className="rounded border border-border/40 px-1 text-[11px] leading-4 disabled:opacity-40"
                            >
                                ↓
                            </button>
                        </div>

                        <Switch
                            checked={column.visible}
                            onCheckedChange={(checked) => setColumn(index, { visible: checked })}
                            aria-label={label('settings.columnVisible')}
                        />

                        <input
                            type="text"
                            value={column.title}
                            maxLength={MAX_BOARD_COLUMN_TITLE_LENGTH}
                            placeholder={defaultTitle(column)}
                            aria-label={label('settings.columnTitle')}
                            onChange={(event) => setColumn(index, { title: event.target.value })}
                            className="h-8 flex-1 rounded-lg border border-border bg-card px-2 text-sm"
                        />

                        <input
                            type="color"
                            value={column.color || FALLBACK_COLOR}
                            aria-label={label('settings.columnColor')}
                            onChange={(event) => setColumn(index, { color: event.target.value })}
                            className="h-8 w-10 rounded border border-border bg-card p-0"
                        />

                        <button
                            type="button"
                            aria-label={label('settings.resetColor')}
                            onClick={() => setColumn(index, { color: '' })}
                            className="rounded border border-border/40 px-2 py-1 text-xs"
                        >
                            {label('settings.resetColorShort')}
                        </button>

                        <span className="w-8 text-right text-xs text-muted-foreground">
                            {counts.get(column.status) ?? 0}
                        </span>
                    </div>
                ))}
            </div>

            <div>
                <h3 className="text-sm font-medium">{label('settings.preview')}</h3>
                <div className="mt-2 flex gap-2">
                    {visibleColumns.map((column) => (
                        <div
                            key={column.status}
                            style={column.color ? { borderTopColor: column.color } : undefined}
                            className="flex-1 rounded-lg border border-border/40 border-t-[3px] p-2"
                        >
                            <div className="text-xs font-medium">
                                {column.title.trim() || defaultTitle(column)}
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                                {counts.get(column.status) ?? 0} {label('common.tasks')}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={restoreRecommended}
                    className="rounded-lg border border-border px-3 py-1.5 text-xs"
                >
                    {label('settings.restoreRecommended')}
                </button>
                <button
                    type="button"
                    onClick={restoreOfficial}
                    className="rounded-lg border border-border px-3 py-1.5 text-xs"
                >
                    {label('settings.restoreOfficial')}
                </button>
            </div>
        </div>
    );
}
