import '@servicenow/sdk/global';
import { Table, StringColumn, HtmlColumn, ChoiceColumn, ReferenceColumn, IntegerColumn } from '@servicenow/sdk/core';

export const x_1980074_enterpri_kb = Table({
    name: 'x_1980074_enterpri_kb',
    label: 'Knowledge Article',
    display: 'title',
    allowWebServiceAccess: true,
    extensible: true,
    schema: {
        title: StringColumn({ label: 'Title', mandatory: true, maxLength: 200 }),
        content: HtmlColumn({ label: 'Content' }),
        category: ChoiceColumn({
            label: 'Category',
            choices: {
                how_to: 'How To',
                troubleshooting: 'Troubleshooting',
                faq: 'FAQ',
                policy: 'Policy',
                procedure: 'Procedure',
            },
        }),
        author: ReferenceColumn({ label: 'Author', referenceTable: 'sys_user' }),
        status: ChoiceColumn({
            label: 'Status',
            choices: {
                draft: 'Draft',
                review: 'Review',
                published: 'Published',
                retired: 'Retired',
            },
            default: 'draft',
        }),
        version: StringColumn({ label: 'Version', maxLength: 20 }),
        keywords: StringColumn({ label: 'Keywords', maxLength: 200 }),
        views: IntegerColumn({ label: 'Views', default: 0 }),
        helpful_count: IntegerColumn({ label: 'Helpful Count', default: 0 }),
    },
});
