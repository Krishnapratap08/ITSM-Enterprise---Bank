import '@servicenow/sdk/global';
import { Table, ReferenceColumn, IntegerColumn, StringColumn, ChoiceColumn } from '@servicenow/sdk/core';

export const x_1980074_enterpri_svc_req = Table({
    name: 'x_1980074_enterpri_svc_req',
    label: 'Service Request',
    extends: 'task',
    allowWebServiceAccess: true,
    autoNumber: {
        prefix: 'REQ',
        numberOfDigits: 7,
        number: 1000,
    },
    schema: {
        // Overrides the generic states inherited from `task` — CatalogFulfillment
        // (state='2' in progress, state='6'/'7' complete) assumes these values.
        state: ChoiceColumn({
            label: 'State',
            choices: {
                '1': 'New',
                '2': 'In Progress',
                '3': 'On Hold',
                '6': 'Resolved',
                '7': 'Closed',
                '8': 'Canceled',
            },
            default: '1',
        }),
        catalog_item: ReferenceColumn({ label: 'Catalog Item', referenceTable: 'x_1980074_enterpri_cat_item' }),
        requested_for: ReferenceColumn({ label: 'Requested For', referenceTable: 'sys_user' }),
        quantity: IntegerColumn({ label: 'Quantity', default: 1 }),
        delivery_address: StringColumn({ label: 'Delivery Address', maxLength: 200 }),
        approval_status: ChoiceColumn({
            label: 'Approval Status',
            choices: {
                pending: 'Pending',
                approved: 'Approved',
                rejected: 'Rejected',
                not_required: 'Not Required',
            },
        }),
    },
});
