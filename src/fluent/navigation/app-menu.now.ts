import '@servicenow/sdk/global';
import { ApplicationMenu, Record } from '@servicenow/sdk/core';
import { admin, itil_user, manager } from '../roles/roles.now';

// Main Application Menu
export const appMenu = ApplicationMenu({
    $id: Now.ID['itsm_banking_menu'],
    title: 'Enterprise ITSM Banking',
    hint: 'Enterprise IT Service Management & Service Catalog for Banking',
    description: 'Comprehensive ITSM and Service Catalog application for banking institutions',
    roles: [admin, itil_user, manager],
    active: true,
});

// Module 1: Employee Management
Record({
    $id: Now.ID['mod_employee_mgmt'],
    table: 'sys_app_module',
    data: {
        title: 'Employee Management',
        application: appMenu,
        link_type: 'LIST',
        name: 'x_1980074_enterpri_employee',
        roles: ['x_1980074_enterpri.itil_user'],
        active: true,
        order: 100,
    },
});

// Module 2: Department Management
Record({
    $id: Now.ID['mod_dept_mgmt'],
    table: 'sys_app_module',
    data: {
        title: 'Department Management',
        application: appMenu,
        link_type: 'LIST',
        name: 'x_1980074_enterpri_dept',
        roles: ['x_1980074_enterpri.itil_user'],
        active: true,
        order: 200,
    },
});

// Module 3: Service Catalog (SEPARATOR)
Record({
    $id: Now.ID['mod_service_catalog_sep'],
    table: 'sys_app_module',
    data: {
        title: 'Service Catalog',
        application: appMenu,
        link_type: 'SEPARATOR',
        roles: ['x_1980074_enterpri.itil_user'],
        active: true,
        order: 300,
    },
});

// Module 4: Catalog Categories
Record({
    $id: Now.ID['mod_catalog_categories'],
    table: 'sys_app_module',
    data: {
        title: 'Catalog Categories',
        application: appMenu,
        link_type: 'LIST',
        name: 'x_1980074_enterpri_category',
        roles: ['x_1980074_enterpri.catalog_admin'],
        active: true,
        order: 400,
    },
});

// Module 5: Catalog Items
Record({
    $id: Now.ID['mod_catalog_items'],
    table: 'sys_app_module',
    data: {
        title: 'Catalog Items',
        application: appMenu,
        link_type: 'LIST',
        name: 'x_1980074_enterpri_cat_item',
        roles: ['x_1980074_enterpri.catalog_admin'],
        active: true,
        order: 500,
    },
});

// Module 6: Variable Sets (DIRECT placeholder)
Record({
    $id: Now.ID['mod_variable_sets'],
    table: 'sys_app_module',
    data: {
        title: 'Variable Sets',
        application: appMenu,
        link_type: 'DIRECT',
        query: 'item_option_new_set_list.do',
        roles: ['x_1980074_enterpri.catalog_admin'],
        active: true,
        order: 600,
    },
});

// Module 7: Record Producers (DIRECT placeholder)
Record({
    $id: Now.ID['mod_record_producers'],
    table: 'sys_app_module',
    data: {
        title: 'Record Producers',
        application: appMenu,
        link_type: 'DIRECT',
        query: 'sc_cat_item_producer_list.do',
        roles: ['x_1980074_enterpri.catalog_admin'],
        active: true,
        order: 700,
    },
});

// Module 8: Incident Management
Record({
    $id: Now.ID['mod_incident_mgmt'],
    table: 'sys_app_module',
    data: {
        title: 'Incident Management',
        application: appMenu,
        link_type: 'LIST',
        name: 'x_1980074_enterpri_incident',
        roles: ['x_1980074_enterpri.itil_user'],
        active: true,
        order: 800,
    },
});

// Module 9: Problem Management
Record({
    $id: Now.ID['mod_problem_mgmt'],
    table: 'sys_app_module',
    data: {
        title: 'Problem Management',
        application: appMenu,
        link_type: 'LIST',
        name: 'x_1980074_enterpri_problem',
        roles: ['x_1980074_enterpri.itil_user'],
        active: true,
        order: 900,
    },
});

// Module 10: Change Management
Record({
    $id: Now.ID['mod_change_mgmt'],
    table: 'sys_app_module',
    data: {
        title: 'Change Management',
        application: appMenu,
        link_type: 'LIST',
        name: 'x_1980074_enterpri_change',
        roles: ['x_1980074_enterpri.itil_user'],
        active: true,
        order: 1000,
    },
});

// Module 11: Knowledge Base
Record({
    $id: Now.ID['mod_knowledge_base'],
    table: 'sys_app_module',
    data: {
        title: 'Knowledge Base',
        application: appMenu,
        link_type: 'LIST',
        name: 'x_1980074_enterpri_kb',
        roles: ['x_1980074_enterpri.itil_user'],
        active: true,
        order: 1100,
    },
});

// Module 12: Approval Management
Record({
    $id: Now.ID['mod_approval_mgmt'],
    table: 'sys_app_module',
    data: {
        title: 'Approval Management',
        application: appMenu,
        link_type: 'LIST',
        name: 'x_1980074_enterpri_approval',
        roles: ['x_1980074_enterpri.approver'],
        active: true,
        order: 1200,
    },
});

// Module 13: SLA Management
Record({
    $id: Now.ID['mod_sla_mgmt'],
    table: 'sys_app_module',
    data: {
        title: 'SLA Management',
        application: appMenu,
        link_type: 'LIST',
        name: 'x_1980074_enterpri_sla',
        roles: ['x_1980074_enterpri.manager'],
        active: true,
        order: 1300,
    },
});

// Module 14: Assignment Groups
Record({
    $id: Now.ID['mod_assignment_groups'],
    table: 'sys_app_module',
    data: {
        title: 'Assignment Groups',
        application: appMenu,
        link_type: 'LIST',
        name: 'x_1980074_enterpri_asgn_grp',
        roles: ['x_1980074_enterpri.manager'],
        active: true,
        order: 1400,
    },
});

// Module 15: Notifications
Record({
    $id: Now.ID['mod_notifications'],
    table: 'sys_app_module',
    data: {
        title: 'Notifications',
        application: appMenu,
        link_type: 'LIST',
        name: 'x_1980074_enterpri_notif',
        roles: ['x_1980074_enterpri.admin'],
        active: true,
        order: 1500,
    },
});

// Module 16: Reports (SEPARATOR)
Record({
    $id: Now.ID['mod_reports_sep'],
    table: 'sys_app_module',
    data: {
        title: 'Reports',
        application: appMenu,
        link_type: 'SEPARATOR',
        roles: ['x_1980074_enterpri.manager'],
        active: true,
        order: 1600,
    },
});

// Module 17: Dashboard (DIRECT placeholder)
Record({
    $id: Now.ID['mod_dashboard'],
    table: 'sys_app_module',
    data: {
        title: 'Dashboard',
        application: appMenu,
        link_type: 'DIRECT',
        query: '$pa_dashboard.do',
        roles: ['x_1980074_enterpri.manager'],
        active: true,
        order: 1700,
    },
});

// Module 18: Administration (SEPARATOR)
Record({
    $id: Now.ID['mod_administration_sep'],
    table: 'sys_app_module',
    data: {
        title: 'Administration',
        application: appMenu,
        link_type: 'SEPARATOR',
        roles: ['x_1980074_enterpri.admin'],
        active: true,
        order: 1800,
    },
});
