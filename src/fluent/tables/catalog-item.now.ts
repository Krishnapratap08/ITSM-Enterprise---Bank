import '@servicenow/sdk/global';
import { Table, StringColumn, MultiLineTextColumn, ReferenceColumn, DecimalColumn, IntegerColumn, BooleanColumn } from '@servicenow/sdk/core';

export const x_1980074_enterpri_cat_item = Table({
    name: 'x_1980074_enterpri_cat_item',
    label: 'Catalog Item',
    display: 'name',
    allowWebServiceAccess: true,
    extensible: true,
    schema: {
        name: StringColumn({ label: 'Name', mandatory: true, maxLength: 100 }),
        short_description: StringColumn({ label: 'Short Description', maxLength: 200 }),
        description: MultiLineTextColumn({ label: 'Description' }),
        category: ReferenceColumn({ label: 'Category', referenceTable: 'x_1980074_enterpri_category' }),
        price: DecimalColumn({ label: 'Price' }),
        delivery_time: IntegerColumn({ label: 'Delivery Time (days)' }),
        approval_required: BooleanColumn({ label: 'Approval Required' }),
        active: BooleanColumn({ label: 'Active', default: true }),
        fulfillment_group: ReferenceColumn({ label: 'Fulfillment Group', referenceTable: 'x_1980074_enterpri_asgn_grp' }),
        order: IntegerColumn({ label: 'Order' }),
    },
});
