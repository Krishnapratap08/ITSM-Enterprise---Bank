import '@servicenow/sdk/global';
import { Table, StringColumn, MultiLineTextColumn, ReferenceColumn, ChoiceColumn } from '@servicenow/sdk/core';

export const x_1980074_enterpri_dept = Table({
    name: 'x_1980074_enterpri_dept',
    label: 'Department',
    display: 'name',
    allowWebServiceAccess: true,
    extensible: true,
    schema: {
        name: StringColumn({ label: 'Name', mandatory: true, maxLength: 100 }),
        code: StringColumn({ label: 'Code', mandatory: true, maxLength: 20 }),
        description: MultiLineTextColumn({ label: 'Description' }),
        head: ReferenceColumn({ label: 'Department Head', referenceTable: 'sys_user' }),
        parent_dept: ReferenceColumn({ label: 'Parent Department', referenceTable: 'x_1980074_enterpri_dept' }),
        cost_center: StringColumn({ label: 'Cost Center', maxLength: 40 }),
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
