import { GlideRecord } from '@servicenow/glide';

declare const ITSMUtils: any;

const IMPACT_URGENCY_TO_PRIORITY: { [impact: string]: { [urgency: string]: string } } = {
    '1': { '1': '1', '2': '2', '3': '3' },
    '2': { '1': '2', '2': '3', '3': '4' },
    '3': { '1': '3', '2': '4', '3': '5' },
};

const CATEGORY_TO_GROUP_TYPE: { [category: string]: string } = {
    security: 'security',
    network: 'support',
    hardware: 'support',
    software: 'support',
    database: 'operations',
    other: 'support',
};

/**
 * Set Incident Defaults — before insert on x_1980074_enterpri_incident (order 100).
 * Defaults impact/urgency/priority (standard 3x3 ITIL matrix), state, and
 * assignment_group (mapped from category -> Assignment Group type -> the
 * matching native sys_user_group, via ITSMUtils.resolveNativeGroupSysId).
 * Only fills fields the caller left empty — never overwrites supplied values.
 */
export function setIncidentDefaults(current: GlideRecord<'x_1980074_enterpri_incident'>, previous: GlideRecord<'x_1980074_enterpri_incident'>) {
    if (current.impact.nil()) {
        current.setValue('impact', '3');
    }
    if (current.urgency.nil()) {
        current.setValue('urgency', '3');
    }
    if (current.priority.nil()) {
        const impact = current.getValue('impact') || '3';
        const urgency = current.getValue('urgency') || '3';
        const priority = (IMPACT_URGENCY_TO_PRIORITY[impact] && IMPACT_URGENCY_TO_PRIORITY[impact][urgency]) || '3';
        current.setValue('priority', priority);
    }
    if (current.state.nil()) {
        current.setValue('state', '1');
    }

    if (current.assignment_group.nil() && !current.category.nil()) {
        const groupType = CATEGORY_TO_GROUP_TYPE[current.getValue('category')] || 'support';
        const bankingGroup = new (GlideRecord as any)('x_1980074_enterpri_asgn_grp');
        bankingGroup.addQuery('type', groupType);
        bankingGroup.addQuery('active', true);
        bankingGroup.setLimit(1);
        bankingGroup.query();
        if (bankingGroup.next()) {
            const itsmUtils = new ITSMUtils();
            const nativeGroupSysId = itsmUtils.resolveNativeGroupSysId(bankingGroup.getUniqueValue());
            if (nativeGroupSysId) {
                current.setValue('assignment_group', nativeGroupSysId);
            }
        }
    }
}
