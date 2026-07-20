import { GlideRecord } from '@servicenow/glide';

/**
 * Validate Approval Required — before insert on x_1980074_enterpri_svc_req (order 100).
 * Derives approval_status from the ordered catalog item's approval_required
 * flag with a single direct lookup (dot-walking two tables deep isn't
 * supported by the typed GlideRecord generic, so this queries
 * x_1980074_enterpri_cat_item explicitly rather than chaining through the
 * reference).
 *
 * Deliberately does not create the actual approval chain here: this is a
 * `before insert` rule, so current's sys_id is not reliably committed yet
 * for a related x_1980074_enterpri_approval record to reference safely.
 * Approval creation belongs after the record exists — see the "Approval
 * Workflow Flow" trigger (flows.now.ts), which fires on svc_req creation
 * and is the intended place to call ApprovalEngine.createApproval() once
 * Flow Designer script-step wiring is added.
 */
export function validateApproval(current: GlideRecord<'x_1980074_enterpri_svc_req'>, previous: GlideRecord<'x_1980074_enterpri_svc_req'>) {
    if (current.catalog_item.nil()) {
        current.setValue('approval_status', 'not_required');
        return;
    }

    const catalogItem = new (GlideRecord as any)('x_1980074_enterpri_cat_item');
    let approvalRequired = false;
    if (catalogItem.get(current.catalog_item.toString())) {
        approvalRequired = catalogItem.getValue('approval_required') === 'true' || catalogItem.getValue('approval_required') === '1';
    }

    current.setValue('approval_status', approvalRequired ? 'pending' : 'not_required');
}
