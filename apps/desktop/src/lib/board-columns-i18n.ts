/**
 * Desktop-local strings for the configurable board.
 *
 * Kept out of the shared core locale files on purpose: the board configuration
 * is a desktop-only feature, and adding keys to core would force full-parity
 * updates across every shared locale and touch mobile/native surfaces.
 */

export type BoardTextKey =
    | 'column.inbox'
    | 'column.next'
    | 'column.waiting'
    | 'column.someday'
    | 'column.done'
    | 'empty.inbox'
    | 'empty.next'
    | 'empty.waiting'
    | 'empty.someday'
    | 'empty.done'
    | 'common.tasks'
    | 'settings.title'
    | 'settings.desc'
    | 'settings.columnTitle'
    | 'settings.columnVisible'
    | 'settings.columnColor'
    | 'settings.resetColor'
    | 'settings.resetColorShort'
    | 'settings.moveUp'
    | 'settings.moveDown'
    | 'settings.preview'
    | 'settings.restoreRecommended'
    | 'settings.restoreOfficial';

const EN: Record<BoardTextKey, string> = {
    'column.inbox': 'Inbox',
    'column.next': 'Execution Queue',
    'column.waiting': 'Waiting / Blocked',
    'column.someday': 'Backlog',
    'column.done': 'Done',
    'empty.inbox': 'Inbox is clear. Capture something new.',
    'empty.next': 'Nothing queued yet.',
    'empty.waiting': 'Nothing waiting or blocked.',
    'empty.someday': 'No planned tasks yet.',
    'empty.done': 'No completed tasks yet.',
    'common.tasks': 'tasks',
    'settings.title': 'Board',
    'settings.desc': 'Customize board column titles, visibility, order and colors. Stored locally on this device.',
    'settings.columnTitle': 'Column title',
    'settings.columnVisible': 'Show column',
    'settings.columnColor': 'Column color',
    'settings.resetColor': 'Reset column color',
    'settings.resetColorShort': 'Reset',
    'settings.moveUp': 'Move column up',
    'settings.moveDown': 'Move column down',
    'settings.preview': 'Preview',
    'settings.restoreRecommended': 'Restore recommended four columns',
    'settings.restoreOfficial': 'Restore official five columns',
};

const ZH: Record<BoardTextKey, string> = {
    'column.inbox': '收集箱',
    'column.next': '执行队列',
    'column.waiting': '等待 / 阻塞',
    'column.someday': '任务池',
    'column.done': '已完成',
    'empty.inbox': '收集箱已清空。记录一条新想法吧。',
    'empty.next': '暂无待执行任务',
    'empty.waiting': '暂无等待或阻塞任务',
    'empty.someday': '暂无计划任务',
    'empty.done': '暂无已完成任务',
    'common.tasks': '任务',
    'settings.title': '看板',
    'settings.desc': '自定义看板列的标题、显示与隐藏、顺序和颜色。仅保存在本机。',
    'settings.columnTitle': '列标题',
    'settings.columnVisible': '显示该列',
    'settings.columnColor': '列颜色',
    'settings.resetColor': '重置列颜色',
    'settings.resetColorShort': '重置',
    'settings.moveUp': '上移一列',
    'settings.moveDown': '下移一列',
    'settings.preview': '实时预览',
    'settings.restoreRecommended': '恢复推荐四列',
    'settings.restoreOfficial': '恢复官方五列',
};

export const getBoardText = (language: string, key: BoardTextKey): string => {
    const dictionary = typeof language === 'string' && language.toLowerCase().startsWith('zh') ? ZH : EN;
    return dictionary[key] ?? EN[key];
};
