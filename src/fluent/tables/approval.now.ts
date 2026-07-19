import '@servicenow/sdk/global';
import { Table, StringColumn, ChoiceColumn, ReferenceColumn, MultiLineTextColumn, DateTimeColumn, IntegerColumn } from '@servicenow/sdk/core';

export const x_1980074_enterpri_approval = Table({
    name: 'x_1980074_enterpri_approval',
    label: 'Approval',
    display: 'document_id',
    allowWebServiceAccess: true,
    extensible: true,
    schema: {
        request_type: ChoiceColumn({
            label: 'Request Type',
            choices: {
                incident: 'Incident',
                problem: 'Problem',
                change: 'Change',
                service_request: 'Service Request',
                general: 'General',
            },
        }),
        document_id: StringColumn({ label: 'Document ID', maxLength: 40 }),
        approver: ReferenceColumn({ label: 'Approver', referenceTable: 'sys_user' }),
        status: ChoiceColumn({
            label: 'Status',
            choices: {
                pending: 'Pending',
                approved: 'Approved',
                rejected: 'Rejected',
                cancelled: 'Cancelled',
            },
            default: 'pending',
        }),
        comments: MultiLineTextColumn({ label: 'Comments' }),
        approved_date: DateTimeColumn({ label: 'Approved Date' }),
        due_date: DateTimeColumn({ label: 'Due Date' }),
        level: IntegerColumn({ label: 'Level', default: 1 }),
    },
});
