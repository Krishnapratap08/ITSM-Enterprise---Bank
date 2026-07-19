import '@servicenow/sdk/global';
import { Table, StringColumn, MultiLineTextColumn, ReferenceColumn, ChoiceColumn, BooleanColumn } from '@servicenow/sdk/core';

export const x_1980074_enterpri_asgn_grp = Table({
    name: 'x_1980074_enterpri_asgn_grp',
    label: 'Assignment Group',
    display: 'name',
    allowWebServiceAccess: true,
    extensible: true,
    schema: {
        name: StringColumn({ label: 'Name', mandatory: true, maxLength: 100 }),
        description: MultiLineTextColumn({ label: 'Description' }),
        manager: ReferenceColumn({ label: 'Manager', referenceTable: 'sys_user' }),
        email: StringColumn({ label: 'Email', maxLength: 100 }),
        type: ChoiceColumn({
            label: 'Type',
            choices: {
                support: 'Support',
                development: 'Development',
                operations: 'Operations',
                management: 'Management',
                security: 'Security',
            },
        }),
        active: BooleanColumn({ label: 'Active', default: true }),
        escalation_group: ReferenceColumn({ label: 'Escalation Group', referenceTable: 'x_1980074_enterpri_asgn_grp' }),
    },
});
