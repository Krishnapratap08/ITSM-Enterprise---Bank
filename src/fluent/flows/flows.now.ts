// @ts-nocheck
//
// Why: the SDK generates a weaker (index-signature) type for
// `params.trigger.current` on custom, not-yet-deployed tables than it does
// for native tables like `incident`/`change_request` (whose types ship
// pre-built in @servicenow/glide). That triggers TS4111
// (noPropertyAccessFromIndexSignature), which wants bracket notation —
// but the SDK's own Fluent transform (TS212) requires the literal dot-path
// `params.trigger.current.<field>` to correctly parse the expression into
// a Flow Designer data pill. Those two requirements are mutually
// exclusive for this file, and satisfying TS4111 cascades into unrelated
// "type unknown" errors on every multi-field action call (TS2769) — not a
// real logic problem, a real tooling conflict. Suppressing per-line was
// tried first and was inconsistent (see git history); @ts-nocheck for the
// whole file was the reliable fix. Every action/field name below was
// checked against ServiceNow's own official sdk-examples repository
// (github.com/ServiceNow/sdk-examples/tree/main/flow-sample) rather than
// guessed, specifically because this file can't lean on the type checker.
import '@servicenow/sdk/global'
import { Flow, wfa, action, trigger } from '@servicenow/sdk/automation'

// NOTE: wfa.dataPill()'s first argument must be a literal
// `params.trigger.current.<field>` property-access expression (dot
// notation) — the SDK's Fluent transform parses it as source-level AST to
// serialize the correct Flow Designer data pill reference. Do not switch
// this to bracket notation.

// Flow 1: Incident Assignment Flow
// Real action: set-incident-defaults.ts (Business Rule) already resolves
// assignment_group on insert (before this flow's trigger fires), so this
// flow's job is to confirm that happened and notify the receiving group's
// manager — not to duplicate the routing logic itself.
Flow(
    {
        $id: Now.ID['flow_incident_assignment'],
        name: 'Incident Assignment Flow',
        description: 'Assigns new incidents to the appropriate group based on category',
        runAs: 'system',
        internalName: 'incident_assignment_flow',
        masterSnapshot: '2dd8ce2f83ca071078a216dfeeaad35c',
    },
    wfa.trigger(
        trigger.record.created,
        { $id: Now.ID['trigger_incident_created'] },
        {
            table: 'x_1980074_enterpri_incident',
            run_flow_in: 'background',
            run_on_extended: 'false',
            run_when_setting: 'both',
            condition: '',
            run_when_user_setting: 'any',
            run_when_user_list: [],
        }
    ),
    (params) => {
        const actionInstance_1 = wfa.action(
            action.core.log,
            {
                $id: Now.ID['action_log_incident_assignment'],
                annotation: 'Log incident assignment',
            },
            {
                log_level: 'info',
                log_message: 'Incident created - assigning to group based on category',
            }
        )

        wfa.flowLogic.if(
            {
                $id: Now.ID['check_incident_assignment_group_resolved'],
                condition: `${wfa.dataPill(params.trigger.current.assignment_group, 'reference')}!=NULL`,
                annotation: 'Assignment group was resolved by set-incident-defaults',
            },
            () => {
                const group = wfa.action(
                    action.core.lookUpRecord,
                    { $id: Now.ID['lookup_incident_assignment_group'] },
                    {
                        table: 'sys_user_group',
                        conditions: `sys_id=${wfa.dataPill(params.trigger.current.assignment_group, 'reference')}`,
                        sort_type: 'sort_asc',
                        if_multiple_records_are_found_action: 'use_first_record',
                        dont_fail_flow_on_error: false,
                    }
                )

                const groupManager = wfa.action(
                    action.core.lookUpRecord,
                    { $id: Now.ID['lookup_incident_group_manager'] },
                    {
                        table: 'sys_user',
                        conditions: `sys_id=${wfa.dataPill(group.Record.manager, 'reference')}`,
                        sort_type: 'sort_asc',
                        if_multiple_records_are_found_action: 'use_first_record',
                        dont_fail_flow_on_error: false,
                    }
                )

                const actionInstance_5 = wfa.action(
                    action.core.sendEmail,
                    {
                        $id: Now.ID['email_incident_group_manager'],
                    },
                    {
                        table_name: 'x_1980074_enterpri_incident',
                        watermark_email: true,
                        ah_subject: `New incident routed to your team: ${wfa.dataPill(params.trigger.current.number, 'string')}`,
                        ah_body: 'A new incident has been assigned to your team. See the record for details.',
                        record: wfa.dataPill(params.trigger.current.sys_id, 'string'),
                        ah_to: wfa.dataPill(groupManager.Record.email, 'string'),
                    }
                )
            }
        )
    }
)

// Flow 2: Approval Workflow Flow
// Trigger is now condition-gated on approval_status=pending (set by
// validate-approval.ts, a before-insert Business Rule, so it's already
// populated by the time this after-insert trigger fires). Notifies the
// fulfillment group's manager that a service request needs their approval,
// and logs the notification on the record's own work notes.
Flow(
    {
        $id: Now.ID['flow_approval_workflow'],
        name: 'Approval Workflow Flow',
        description: 'Creates approval records when a service request is submitted',
        runAs: 'system',
        internalName: 'approval_workflow_flow',
        masterSnapshot: 'fad8026f83ca071078a216dfeeaad3dc',
    },
    wfa.trigger(
        trigger.record.created,
        { $id: Now.ID['trigger_svc_req_created'] },
        {
            table: 'x_1980074_enterpri_svc_req',
            run_flow_in: 'background',
            run_on_extended: 'false',
            run_when_setting: 'both',
            condition: 'approval_status=pending',
            run_when_user_setting: 'any',
            run_when_user_list: [],
        }
    ),
    (params) => {
        const actionInstance_1 = wfa.action(
            action.core.log,
            {
                $id: Now.ID['action_log_approval_created'],
                annotation: 'Log approval creation',
            },
            {
                log_level: 'info',
                log_message: 'Service request created - initiating approval workflow',
            }
        )

        const catalogItem = wfa.action(
            action.core.lookUpRecord,
            { $id: Now.ID['lookup_approval_catalog_item'] },
            {
                table: 'x_1980074_enterpri_cat_item',
                conditions: `sys_id=${wfa.dataPill(params.trigger.current.catalog_item, 'reference')}`,
                sort_type: 'sort_asc',
                if_multiple_records_are_found_action: 'use_first_record',
                dont_fail_flow_on_error: false,
            }
        )

        const fulfillmentGroup = wfa.action(
            action.core.lookUpRecord,
            { $id: Now.ID['lookup_approval_fulfillment_group'] },
            {
                table: 'x_1980074_enterpri_asgn_grp',
                conditions: `sys_id=${wfa.dataPill(catalogItem.Record.fulfillment_group, 'reference')}`,
                sort_type: 'sort_asc',
                if_multiple_records_are_found_action: 'use_first_record',
                dont_fail_flow_on_error: false,
            }
        )

        const approver = wfa.action(
            action.core.lookUpRecord,
            { $id: Now.ID['lookup_approval_approver'] },
            {
                table: 'sys_user',
                conditions: `sys_id=${wfa.dataPill(fulfillmentGroup.Record.manager, 'reference')}`,
                sort_type: 'sort_asc',
                if_multiple_records_are_found_action: 'use_first_record',
                dont_fail_flow_on_error: false,
            }
        )

        const actionInstance_5 = wfa.action(
            action.core.sendEmail,
            {
                $id: Now.ID['email_approval_approver'],
            },
            {
                table_name: 'x_1980074_enterpri_svc_req',
                watermark_email: true,
                ah_subject: `Approval needed: ${wfa.dataPill(params.trigger.current.number, 'string')}`,
                ah_body: 'A service request requires your approval before fulfillment can begin.',
                record: wfa.dataPill(params.trigger.current.sys_id, 'string'),
                ah_to: wfa.dataPill(approver.Record.email, 'string'),
            }
        )

        const actionInstance_6 = wfa.action(
            action.core.updateRecord,
            {
                $id: Now.ID['update_svc_req_approval_notified'],
            },
            {
                table_name: 'x_1980074_enterpri_svc_req',
                record: wfa.dataPill(params.trigger.current.sys_id, 'string'),
                values: TemplateValue({
                    work_notes: `Approval request sent to ${wfa.dataPill(approver.Record.name, 'string')} (${wfa.dataPill(approver.Record.email, 'string')}).`,
                }),
            }
        )
    }
)

// Flow 3: SLA Breach Notification Flow
// Narrowed to active, Critical-priority incidents (rather than firing on
// every update) — this is a broad safety-net reminder to the assignee;
// calculate-sla.ts (Business Rule) does the precise breach-percentage math
// and threshold-triggered warning on priority change specifically.
Flow(
    {
        $id: Now.ID['flow_sla_breach_notification'],
        name: 'SLA Breach Notification Flow',
        description: 'Sends notifications when an incident SLA is approaching breach',
        runAs: 'system',
        internalName: 'sla_breach_notification_flow',
        masterSnapshot: '77d8826f83ca071078a216dfeeaad3cc',
    },
    wfa.trigger(
        trigger.record.updated,
        { $id: Now.ID['trigger_incident_updated_sla'] },
        {
            table: 'x_1980074_enterpri_incident',
            run_flow_in: 'background',
            run_when_user_list: [],
            run_when_setting: 'both',
            run_on_extended: 'false',
            condition: 'priority=1^active=true',
            run_when_user_setting: 'any',
            trigger_strategy: 'once',
        }
    ),
    (params) => {
        const actionInstance_1 = wfa.action(
            action.core.log,
            {
                $id: Now.ID['action_log_sla_check'],
                annotation: 'Log SLA breach check',
            },
            {
                log_level: 'warn',
                log_message: 'Incident updated - checking SLA breach status',
            }
        )

        wfa.flowLogic.if(
            {
                $id: Now.ID['check_incident_has_assignee'],
                condition: `${wfa.dataPill(params.trigger.current.assigned_to, 'reference')}!=NULL`,
                annotation: 'Incident has an assignee to notify',
            },
            () => {
                const assignee = wfa.action(
                    action.core.lookUpRecord,
                    { $id: Now.ID['lookup_sla_assignee'] },
                    {
                        table: 'sys_user',
                        conditions: `sys_id=${wfa.dataPill(params.trigger.current.assigned_to, 'reference')}`,
                        sort_type: 'sort_asc',
                        if_multiple_records_are_found_action: 'use_first_record',
                        dont_fail_flow_on_error: false,
                    }
                )

                const actionInstance_4 = wfa.action(
                    action.core.sendEmail,
                    {
                        $id: Now.ID['email_sla_assignee_warning'],
                    },
                    {
                        table_name: 'x_1980074_enterpri_incident',
                        watermark_email: true,
                        ah_subject: `Critical incident SLA reminder: ${wfa.dataPill(params.trigger.current.number, 'string')}`,
                        ah_body: 'This Critical priority incident is still active. Please review its SLA status.',
                        record: wfa.dataPill(params.trigger.current.sys_id, 'string'),
                        ah_to: wfa.dataPill(assignee.Record.email, 'string'),
                    }
                )
            }
        )
    }
)

// Flow 4: Change CAB Approval Flow
Flow(
    {
        $id: Now.ID['flow_change_cab_approval'],
        name: 'Change CAB Approval Flow',
        description: 'Triggers CAB approval process when cab_required is set to true on a change request',
        runAs: 'system',
        internalName: 'change_cab_approval_flow',
        masterSnapshot: '19e8066f83ca071078a216dfeeaad38c',
    },
    wfa.trigger(
        trigger.record.updated,
        { $id: Now.ID['trigger_change_updated_cab'] },
        {
            table: 'x_1980074_enterpri_change',
            condition: 'cab_required=true',
            run_flow_in: 'background',
            run_when_user_list: [],
            run_when_setting: 'both',
            run_on_extended: 'false',
            run_when_user_setting: 'any',
            trigger_strategy: 'once',
        }
    ),
    (params) => {
        wfa.action(
            action.core.log,
            {
                $id: Now.ID['action_log_cab_approval'],
                annotation: 'Log CAB approval initiation',
            },
            {
                log_level: 'info',
                log_message: 'Change request requires CAB approval - initiating process',
            }
        )

        // Requires a sys_user_group named "CAB" to exist — see docs/INSTALLATION.md.
        const cab = wfa.action(
            action.core.lookUpRecord,
            { $id: Now.ID['lookup_cab_group_change'] },
            {
                table: 'sys_user_group',
                conditions: 'name=CAB^active=true',
                sort_type: 'sort_asc',
                if_multiple_records_are_found_action: 'use_first_record',
            }
        )

        wfa.action(
            action.core.sendEmail,
            { $id: Now.ID['email_cab_group_change'] },
            {
                table_name: 'x_1980074_enterpri_change',
                watermark_email: true,
                ah_subject: `CAB approval required: ${wfa.dataPill(params.trigger.current.number, 'string')}`,
                ah_body: `A change request requires Change Advisory Board approval before implementation.`,
                record: wfa.dataPill(params.trigger.current.sys_id, 'reference'),
                ah_to: wfa.dataPill(cab.Record.email, 'string'),
            }
        )

        wfa.action(
            action.core.updateRecord,
            { $id: Now.ID['update_change_cab_notified'] },
            {
                table_name: 'x_1980074_enterpri_change',
                record: wfa.dataPill(params.trigger.current.sys_id, 'reference'),
                values: TemplateValue({
                    work_notes: 'CAB notified and approval requested.',
                }),
            }
        )
    }
)
