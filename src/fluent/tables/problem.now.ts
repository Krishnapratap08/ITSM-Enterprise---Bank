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
        // Overrides the generic states inherited from `task` with a
        // problem-appropriate lifecycle (see the note in change.now.ts —
        // same fix, applied consistently across every task-extending
        // table in this app).
        state: ChoiceColumn({
            label: 'State',
            choices: {
                '1': 'New',
                '2': 'Assess',
                '3': 'Root Cause Analysis',
                '4': 'Fix in Progress',
                '6': 'Resolved',
                '7': 'Closed',
                '8': 'Canceled',
            },
            default: '1',
        }),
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
