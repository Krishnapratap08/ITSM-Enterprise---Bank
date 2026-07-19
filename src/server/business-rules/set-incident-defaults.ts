import { GlideRecord } from '@servicenow/glide';

/**
 * Set Incident Defaults — before insert on x_1980074_enterpri_incident (order 100).
 * Sets priority/state/assignment_group defaults for a newly created incident,
 * typically derived from `category` (see ITSMUtils for shared lookups).
 *
 * Performance: this runs on every incident insert — keep it to direct field
 *   reads on `current` (already in memory, no query needed) plus at most one
 *   GlideRecord lookup (e.g. category -> default assignment group). Do not
 *   query the incident table itself here (current is not yet inserted).
 * Security: only set defaults for empty fields; never overwrite a value the
 *   caller explicitly supplied — a Business Rule silently clobbering caller
 *   input is a common source of subtle bugs and audit-trail confusion.
 */
export function setIncidentDefaults(current: GlideRecord<'x_1980074_enterpri_incident'>, previous: GlideRecord<'x_1980074_enterpri_incident'>) {
    // TODO: Set default values for new incidents (priority, state, assignment group based on category)
}
