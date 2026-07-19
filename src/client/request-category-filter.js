/**
 * Service Request Category Filter — onChange on x_1980074_enterpri_svc_req, field: catalog_item.
 * Filters/adjusts dependent fields based on the selected catalog item's category.
 *
 * Performance: if filtering requires server data (e.g. category-specific
 *   delivery options), use a reference qualifier on the dependent field
 *   instead of a GlideAjax round-trip where possible — reference qualifiers
 *   are evaluated without an extra client/server call.
 */
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading) return;
    /* TODO: Filter available catalog items based on selected category */
}
