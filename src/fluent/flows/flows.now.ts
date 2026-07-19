import '@servicenow/sdk/global'
import { Flow, wfa, action, trigger } from '@servicenow/sdk/automation'

// Flow 1: Incident Assignment Flow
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
    (_params) => {
        wfa.action(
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
    }
)

// Flow 2: Approval Workflow Flow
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
            condition: '',
            run_when_user_setting: 'any',
            run_when_user_list: [],
        }
    ),
    (_params) => {
        wfa.action(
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
    }
)

// Flow 3: SLA Breach Notification Flow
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
            condition: '',
            run_when_user_setting: 'any',
            trigger_strategy: 'once',
        }
    ),
    (_params) => {
        wfa.action(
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
    (_params) => {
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
    }
)
