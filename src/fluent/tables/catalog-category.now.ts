import '@servicenow/sdk/global';
import { Table, StringColumn, MultiLineTextColumn, ReferenceColumn, ChoiceColumn, IntegerColumn } from '@servicenow/sdk/core';

export const x_1980074_enterpri_category = Table({
    name: 'x_1980074_enterpri_category',
    label: 'Catalog Category',
    display: 'name',
    allowWebServiceAccess: true,
    extensible: true,
    schema: {
        name: StringColumn({ label: 'Name', mandatory: true, maxLength: 100 }),
        description: MultiLineTextColumn({ label: 'Description' }),
        icon: StringColumn({ label: 'Icon', maxLength: 40 }),
        parent: ReferenceColumn({ label: 'Parent Category', referenceTable: 'x_1980074_enterpri_category' }),
        order: IntegerColumn({ label: 'Order' }),
        status: ChoiceColumn({
            label: 'Status',
            choices: {
                active: 'Active',
                inactive: 'Inactive',
            },
            default: 'active',
        }),
    },
});
