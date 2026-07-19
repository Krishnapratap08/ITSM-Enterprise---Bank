import '@servicenow/sdk/global';
import { Table, ReferenceColumn, ChoiceColumn, StringColumn, DateTimeColumn, MultiLineTextColumn } from '@servicenow/sdk/core';

export const x_1980074_enterpri_incident = Table({
    name: 'x_1980074_enterpri_incident',
    label: 'Incident',
    extends: 'task',
    allowWebServiceAccess: true,
    autoNumber: {
        prefix: 'INC',
        numberOfDigits: 7,
        number: 1000,
    },
    schema: {
        caller: ReferenceColumn({ label: 'Caller', referenceTable: 'sys_user' }),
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
        subcategory: StringColumn({ label: 'Subcategory', maxLength: 100 }),
        impact: ChoiceColumn({
            label: 'Impact',
            choices: {
                '1': 'High',
                '2': 'Medium',
                '3': 'Low',
            },
        }),
        urgency: ChoiceColumn({
            label: 'Urgency',
            choices: {
                '1': 'High',
                '2': 'Medium',
                '3': 'Low',
            },
        }),
        resolution_code: ChoiceColumn({
            label: 'Resolution Code',
            choices: {
                solved: 'Solved',
                workaround: 'Workaround',
                duplicate: 'Duplicate',
                not_reproducible: 'Not Reproducible',
                closed_by_caller: 'Closed by Caller',
            },
        }),
        resolved_by: ReferenceColumn({ label: 'Resolved By', referenceTable: 'sys_user' }),
        resolved_at: DateTimeColumn({ label: 'Resolved At' }),
        resolution_notes: MultiLineTextColumn({ label: 'Resolution Notes' }),
    },
});
