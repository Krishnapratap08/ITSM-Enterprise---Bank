import { GlideRecord } from '@servicenow/glide';

/**
 * Cascade Change State — after update on x_1980074_enterpri_change (order 100).
 * Propagates a change request's state to related approvals/tasks (e.g.
 * cancelling pending approvals when a change is withdrawn, or notifying
 * fulfillment when a change is implemented).
 *
 * Performance: only act `if (current.state.changes())`; when cascading to
 *   related x_1980074_enterpri_approval records, use a single bulk
 *   GlideRecord.updateMultiple() (see ApprovalEngine.cancelPendingApprovals)
 *   rather than a query-and-loop-update per related record.
 * Security: this rule runs as the record's updating user by default — if
 *   cascaded updates require elevated privileges the approval/task update
 *   would not otherwise have, route through a `runAs: 'system'` Script
 *   Include call instead of granting broader ACLs to end users.
 */
export function cascadeChangeState(current: GlideRecord<'x_1980074_enterpri_change'>, previous: GlideRecord<'x_1980074_enterpri_change'>) {
    // TODO: Cascade change request state updates to related tasks and approvals
}
