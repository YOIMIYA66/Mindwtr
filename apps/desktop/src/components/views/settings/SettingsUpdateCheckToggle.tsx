import { useState } from 'react';

import { useLanguage } from '../../../contexts/language-context';
import { getUpdateCheckText } from '../../../lib/update-check-i18n';
import {
    readUpdateCheckPreference,
    writeUpdateCheckPreference,
    type UpdateCheckPreference,
} from '../../../lib/update-check-preference';
import { Switch } from '../../ui/Switch';

export function SettingsUpdateCheckToggle() {
    const { language } = useLanguage();
    const [preference, setPreference] = useState<UpdateCheckPreference>(() => readUpdateCheckPreference());

    const handleChange = (checked: boolean) => {
        const next: UpdateCheckPreference = { autoCheck: checked };
        writeUpdateCheckPreference(next);
        setPreference(next);
    };

    return (
        <div className="flex justify-between items-center gap-4">
            <div className="min-w-0">
                <div className="text-sm font-medium">{getUpdateCheckText(language, 'title')}</div>
                <div className="mt-1 text-xs text-muted-foreground">{getUpdateCheckText(language, 'desc')}</div>
            </div>
            <Switch
                checked={preference.autoCheck}
                onCheckedChange={handleChange}
                aria-label={getUpdateCheckText(language, 'aria')}
            />
        </div>
    );
}
