import '@servicenow/sdk/global';
import { Role } from '@servicenow/sdk/core';

export const itil_user = Role({
    name: 'x_1980074_enterpri.itil_user',
    description: 'Standard ITIL user with access to incident, problem, and change management',
});

export const catalog_admin = Role({
    name: 'x_1980074_enterpri.catalog_admin',
    description: 'Service catalog administrator with full access to catalog tables',
});

export const approver = Role({
    name: 'x_1980074_enterpri.approver',
    description: 'Approval authority for requests and changes',
});

export const knowledge_admin = Role({
    name: 'x_1980074_enterpri.knowledge_admin',
    description: 'Knowledge base administrator with full access to knowledge articles',
});

export const readonly = Role({
    name: 'x_1980074_enterpri.readonly',
    description: 'Read-only access to application data',
});

export const manager = Role({
    name: 'x_1980074_enterpri.manager',
    description: 'Manager role with elevated permissions across all modules',
    containsRoles: [itil_user, catalog_admin, approver, knowledge_admin],
});

export const admin = Role({
    name: 'x_1980074_enterpri.admin',
    description: 'Full application administrator with unrestricted access',
    scopedAdmin: true,
    containsRoles: [manager],
});
