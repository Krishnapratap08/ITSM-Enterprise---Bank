import '@servicenow/sdk/global';
import { Table, StringColumn, ReferenceColumn, ChoiceColumn, DateColumn, EmailColumn } from '@servicenow/sdk/core';

export const x_1980074_enterpri_employee = Table({
    name: 'x_1980074_enterpri_employee',
    label: 'Employee',
    display: 'employee_id',
    allowWebServiceAccess: true,
    extensible: true,
    schema: {
        employee_id: StringColumn({ label: 'Employee ID', mandatory: true, maxLength: 20 }),
        first_name: StringColumn({ label: 'First Name', mandatory: true, maxLength: 80 }),
        last_name: StringColumn({ label: 'Last Name', mandatory: true, maxLength: 80 }),
        email: EmailColumn({ label: 'Email' }),
        phone: StringColumn({ label: 'Phone', maxLength: 40 }),
        department: ReferenceColumn({ label: 'Department', referenceTable: 'x_1980074_enterpri_dept' }),
        job_title: StringColumn({ label: 'Job Title', maxLength: 100 }),
        manager: ReferenceColumn({ label: 'Manager', referenceTable: 'sys_user' }),
        hire_date: DateColumn({ label: 'Hire Date' }),
        status: ChoiceColumn({
            label: 'Status',
            choices: {
                active: 'Active',
                inactive: 'Inactive',
                on_leave: 'On Leave',
                terminated: 'Terminated',
            },
            default: 'active',
        }),
        location: StringColumn({ label: 'Location', maxLength: 100 }),
    },
});
