import '@servicenow/sdk/global';
import { Table, StringColumn, MultiLineTextColumn, ChoiceColumn, DurationColumn, BooleanColumn } from '@servicenow/sdk/core';

export const x_1980074_enterpri_sla = Table({
    name: 'x_1980074_enterpri_sla',
    label: 'SLA Definition',
    display: 'name',
    allowWebServiceAccess: true,
    extensible: true,
    schema: {
        name: StringColumn({ label: 'Name', mandatory: true, maxLength: 100 }),
        description: MultiLineTextColumn({ label: 'Description' }),
        target_type: ChoiceColumn({
            label: 'Target Type',
            choices: {
                incident: 'Incident',
                problem: 'Problem',
                change: 'Change',
                service_request: 'Service Request',
            },
        }),
        priority: ChoiceColumn({
            label: 'Priority',
            choices: {
                '1': '1 - Critical',
                '2': '2 - High',
                '3': '3 - Medium',
                '4': '4 - Low',
            },
        }),
        response_time: DurationColumn({ label: 'Response Time' }),
        resolution_time: DurationColumn({ label: 'Resolution Time' }),
        escalation_time: DurationColumn({ label: 'Escalation Time' }),
        active: BooleanColumn({ label: 'Active', default: true }),
        breach_notification: BooleanColumn({ label: 'Breach Notification', default: true }),
    },
});
