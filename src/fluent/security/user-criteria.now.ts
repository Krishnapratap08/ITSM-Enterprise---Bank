import '@servicenow/sdk/global';
import { Record } from '@servicenow/sdk/core';

export const ucItilUsers = Record({
    $id: Now.ID['uc_itil_users'],
    table: 'user_criteria',
    data: {
        name: 'ITIL Users',
        active: true,
        role: ['x_1980074_enterpri.itil_user'],
    },
});

export const ucCatalogAdmins = Record({
    $id: Now.ID['uc_catalog_admins'],
    table: 'user_criteria',
    data: {
        name: 'Catalog Administrators',
        active: true,
        role: ['x_1980074_enterpri.catalog_admin'],
    },
});

export const ucApprovers = Record({
    $id: Now.ID['uc_approvers'],
    table: 'user_criteria',
    data: {
        name: 'Approvers',
        active: true,
        role: ['x_1980074_enterpri.approver'],
    },
});

export const ucKnowledgeAdmins = Record({
    $id: Now.ID['uc_knowledge_admins'],
    table: 'user_criteria',
    data: {
        name: 'Knowledge Administrators',
        active: true,
        role: ['x_1980074_enterpri.knowledge_admin'],
    },
});

export const ucManagers = Record({
    $id: Now.ID['uc_managers'],
    table: 'user_criteria',
    data: {
        name: 'Managers',
        active: true,
        role: ['x_1980074_enterpri.manager'],
    },
});

export const ucReadonly = Record({
    $id: Now.ID['uc_readonly'],
    table: 'user_criteria',
    data: {
        name: 'Read-Only Users',
        active: true,
        role: ['x_1980074_enterpri.readonly'],
    },
});

export const ucAdmins = Record({
    $id: Now.ID['uc_admins'],
    table: 'user_criteria',
    data: {
        name: 'Application Administrators',
        active: true,
        role: ['x_1980074_enterpri.admin'],
    },
});
