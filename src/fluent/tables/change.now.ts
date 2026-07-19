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
