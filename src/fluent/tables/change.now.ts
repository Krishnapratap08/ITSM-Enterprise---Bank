import '@servicenow/sdk/global';
import { Table, ChoiceColumn, MultiLineTextColumn, DateTimeColumn, BooleanColumn } from '@servicenow/sdk/core';

export const x_1980074_enterpri_change = Table({
    name: 'x_1980074_enterpri_change',
    label: 'Change Request',
    extends: 'task',
    allowWebServiceAccess: true,
    autoNumber: {
        prefix: 'CHG',
        numberOfDigits: 7,
        number: 1000,
    },
    schema: {
        // Overrides the generic states inherited from `task` with a
        // change-appropriate lifecycle (no other logic in this app
        // depends on a specific value here, but leaving it as generic
        // task states caused exactly the "Open" confusion found on
        // Incident — fixed here proactively, not just there).
        state: ChoiceColumn({
            label: 'State',
            choices: {
                '1': 'New',
                '2': 'Assess',
                '3': 'Authorize',
                '4': 'Scheduled',
                '5': 'Implement',
                '6': 'Review',
                '7': 'Closed',
                '8': 'Canceled',
            },
            default: '1',
        }),
        type: ChoiceColumn({
            label: 'Type',
            choices: {
                standard: 'Standard',
                normal: 'Normal',
                emergency: 'Emergency',
            },
        }),
        risk: ChoiceColumn({
            label: 'Risk',
            choices: {
                high: 'High',
                medium: 'Medium',
                low: 'Low',
            },
        }),
        impact_assessment: MultiLineTextColumn({ label: 'Impact Assessment' }),
        backout_plan: MultiLineTextColumn({ label: 'Backout Plan' }),
        planned_start: DateTimeColumn({ label: 'Planned Start' }),
        planned_end: DateTimeColumn({ label: 'Planned End' }),
        cab_required: BooleanColumn({ label: 'CAB Required' }),
        implementation_plan: MultiLineTextColumn({ label: 'Implementation Plan' }),
    },
});
