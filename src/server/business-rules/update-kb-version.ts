import { GlideRecord } from '@servicenow/glide';

/**
 * Update Knowledge Article Version — before update on x_1980074_enterpri_kb (order 100).
 * Increments `version` and records revision history when article `content`
 * changes.
 *
 * Performance: guard with `if (current.content.changes())` so version does
 *   not bump on unrelated field edits (e.g. status/category changes).
 * Note: decide the version scheme at implementation time (semantic X.Y vs.
 *   simple integer) and keep it consistent with how `version` is displayed
 *   on the Knowledge Base list/form.
 */
export function updateKbVersion(current: GlideRecord<'x_1980074_enterpri_kb'>, previous: GlideRecord<'x_1980074_enterpri_kb'>) {
    // TODO: Increment knowledge article version number and update revision history on content changes
}
