import { GlideRecord } from '@servicenow/glide';

/**
 * Update Knowledge Article Version — before update on x_1980074_enterpri_kb (order 100).
 * Increments `version` (simple integer scheme: "3" -> "4") whenever
 * `content` changes; initializes it to "1" if it was never set.
 */
export function updateKbVersion(current: GlideRecord<'x_1980074_enterpri_kb'>, previous: GlideRecord<'x_1980074_enterpri_kb'>) {
    if (!current.content.changes()) {
        return;
    }
    const currentVersion = parseInt(current.getValue('version'), 10);
    const nextVersion = isNaN(currentVersion) ? 1 : currentVersion + 1;
    current.setValue('version', String(nextVersion));
}
