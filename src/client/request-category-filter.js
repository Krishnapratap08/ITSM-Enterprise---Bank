/**
 * Service Request Category Filter — onChange on x_1980074_enterpri_svc_req, field: catalog_item.
 * Reacts to the selected catalog item locally (field values already present
 * on the form via the reference field's display fields) rather than making
 * a GlideAjax round trip.
 */
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading || !newValue) return;

    g_form.setMandatory('delivery_address', true);

    g_form.getReference('catalog_item', function(catalogItem) {
        if (catalogItem && catalogItem.delivery_time) {
            g_form.showFieldMsg('catalog_item', 'Estimated delivery: ' + catalogItem.delivery_time.getDisplayValue() + ' day(s).', 'info');
        }
    });
}
