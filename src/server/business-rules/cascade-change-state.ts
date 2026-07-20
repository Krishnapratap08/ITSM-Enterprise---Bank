import { GlideRecord } from '@servicenow/glide';

declare const ApprovalEngine: any;

/**
 * Cascade Change State — after update on x_1980074_enterpri_change (order 100).
 * When a change moves to a terminal state (Closed=7, Cancelled=8), cancels
 * any approvals still pending against it — a withdrawn/completed change
 * shouldn't leave open approval requests behind.
 */
export function cascadeChangeState(current: GlideRecord<'x_1980074_enterpri_change'>, previous: GlideRecord<'x_1980074_enterpri_change'>) {
    if (!current.state.changes()) {
        return;
    }
    const state = current.getValue('state');
    if (state === '7' || state === '8') {
        const approvalEngine = new ApprovalEngine();
        approvalEngine.cancelPendingApprovals(current.getUniqueValue());
    }
}
