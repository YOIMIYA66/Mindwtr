/**
 * Desktop-local strings for the automatic update check toggle.
 *
 * Kept out of the shared core locale files on purpose (desktop-only feature,
 * and core locales require full key parity across every language).
 */

export type UpdateCheckTextKey = 'title' | 'desc' | 'aria';

const EN: Record<UpdateCheckTextKey, string> = {
    title: 'Automatic update checks',
    desc: 'Check the official releases for a newer version once a day on startup. Turning this off stops the automatic check and the reminder; the manual Check for updates button still works.',
    aria: 'Automatic update checks',
};

const ZH: Record<UpdateCheckTextKey, string> = {
    title: '自动检查更新',
    desc: '每天启动时检查一次官方是否有新版本。关闭后不再自动检查、也不再弹提醒；手动「检查更新」按钮仍然可用。',
    aria: '自动检查更新',
};

export const getUpdateCheckText = (language: string, key: UpdateCheckTextKey): string => {
    const dictionary = typeof language === 'string' && language.toLowerCase().startsWith('zh') ? ZH : EN;
    return dictionary[key] ?? EN[key];
};
