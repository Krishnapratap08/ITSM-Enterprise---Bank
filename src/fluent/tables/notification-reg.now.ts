import '@servicenow/sdk/global';
import { Table, StringColumn, ChoiceColumn, BooleanColumn } from '@servicenow/sdk/core';

export const x_1980074_enterpri_notif = Table({
    name: 'x_1980074_enterpri_notif',
    label: 'Notification Registry',
    display: 'name',
    allowWebServiceAccess: true,
    extensible: true,
    schema: {
        name: StringColumn({ label: 'Name', mandatory: true, maxLength: 100 }),
        event_type: ChoiceColumn({
            label: 'Event Type',
            choices: {
                incident_created: 'Incident Created',
                incident_updated: 'Incident Updated',
                change_approved: 'Change Approved',
                sla_breach: 'SLA Breach',
                approval_required: 'Approval Required',
                request_fulfilled: 'Request Fulfilled',
            },
        }),
        template: StringColumn({ label: 'Template', maxLength: 100 }),
        channel: ChoiceColumn({
            label: 'Channel',
            choices: {
                email: 'Email',
                sms: 'SMS',
                push: 'Push',
                all: 'All',
            },
            default: 'email',
        }),
        active: BooleanColumn({ label: 'Active', default: true }),
        recipients: StringColumn({ label: 'Recipients', maxLength: 200 }),
    },
});
