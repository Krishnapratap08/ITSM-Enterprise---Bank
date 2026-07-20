import { GlideRecord } from '@servicenow/glide';

declare const SLACalculator: any;
declare const NotificationHelper: any;

/**
 * Calculate SLA on Priority Change — after update on x_1980074_enterpri_incident (order 200).
 * Recalculates the SLA breach percentage whenever priority changes, and
 * warns the assigned user immediately if the new priority already puts the
 * incident over an 80% breach threshold.
 */
export function calculateSla(current: GlideRecord<'x_1980074_enterpri_incident'>, previous: GlideRecord<'x_1980074_enterpri_incident'>) {
    if (!current.priority.changes()) {
        return;
    }

    const slaCalculator = new SLACalculator();
    const breachPercentage = slaCalculator.getBreachPercentage(current.getUniqueValue());

    if (breachPercentage >= 80 && current.getValue('assigned_to')) {
        const notificationHelper = new NotificationHelper();
        notificationHelper.sendSLABreachWarning(current.getUniqueValue(), breachPercentage);
    }
}
