import '@servicenow/sdk/global';
import { Table, ChoiceColumn, MultiLineTextColumn, BooleanColumn, StringColumn } from '@servicenow/sdk/core';

export const x_1980074_enterpri_problem = Table({
    name: 'x_1980074_enterpri_problem',
    label: 'Problem',
    extends: 'task',
    allowWebServiceAccess: true,
    autoNumber: {
        prefix: 'PRB',
        numberOfDigits: 7,
        number: 1000,
    },
    schema: {
        category: ChoiceColumn({
            label: 'Category',
            choices: {
                hardware: 'Hardware',
                software: 'Software',
                network: 'Network',
                database: 'Database',
                security: 'Security',
                other: 'Other',
            },
        }),
        root_cause: MultiLineTextColumn({ label: 'Root Cause' }),
        workaround: MultiLineTextColumn({ label: 'Workaround' }),
        known_error: BooleanColumn({ label: 'Known Error' }),
        related_incidents: StringColumn({ label: 'Related Incidents', maxLength: 200 }),
    },
});
