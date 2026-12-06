import { describe, expect, it } from 'vitest';

import {
    DEFAULT_UPDATE_CHECK_PREFERENCE,
    UPDATE_CHECK_PREFERENCE_STORAGE_KEY,
    readUpdateCheckPreference,
    sanitizeUpdateCheckPreference,
    writeUpdateCheckPreference,
} from './update-check-preference';

const createStorage = (initial: Record<string, string> = {}): Storage => {
    const map = new Map(Object.entries(initial));
    return {
        get length() {
            return map.size;
        },
        clear: () => map.clear(),
        getItem: (key: string) => (map.has(key) ? map.get(key) as string : null),
        key: (index: number) => Array.from(map.keys())[index] ?? null,
        removeItem: (key: string) => {
            map.delete(key);
        },
        setItem: (key: string, value: string) => {
            map.set(key, value);
        },
    } as Storage;
};

describe('update check preference', () => {
    it('defaults to automatic checks enabled', () => {
        expect(DEFAULT_UPDATE_CHECK_PREFERENCE).toEqual({ autoCheck: true });
        expect(readUpdateCheckPreference(createStorage())).toEqual({ autoCheck: true });
        expect(readUpdateCheckPreference(null)).toEqual({ autoCheck: true });
    });

    it('reads a stored preference', () => {
        const storage = createStorage({ [UPDATE_CHECK_PREFERENCE_STORAGE_KEY]: JSON.stringify({ autoCheck: false }) });
        expect(readUpdateCheckPreference(storage)).toEqual({ autoCheck: false });
    });

    it('falls back to the default for unusable values', () => {
        expect(sanitizeUpdateCheckPreference(null)).toEqual({ autoCheck: true });
        expect(sanitizeUpdateCheckPreference('nope')).toEqual({ autoCheck: true });
        expect(sanitizeUpdateCheckPreference({ autoCheck: 'yes' })).toEqual({ autoCheck: true });
        expect(readUpdateCheckPreference(createStorage({ [UPDATE_CHECK_PREFERENCE_STORAGE_KEY]: '{oops' }))).toEqual({ autoCheck: true });
    });

    it('round-trips a written preference', () => {
        const storage = createStorage();
        writeUpdateCheckPreference({ autoCheck: false }, storage);
        expect(readUpdateCheckPreference(storage)).toEqual({ autoCheck: false });
        writeUpdateCheckPreference({ autoCheck: true }, storage);
        expect(readUpdateCheckPreference(storage)).toEqual({ autoCheck: true });
    });

    it('sanitizes before writing', () => {
        const storage = createStorage();
        writeUpdateCheckPreference({ autoCheck: 'no' } as unknown as { autoCheck: boolean }, storage);
        expect(readUpdateCheckPreference(storage)).toEqual({ autoCheck: true });
    });
});
