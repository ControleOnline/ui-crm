/*
 * @agents Commercial side of the requests screen: the screen lives in ui-tasks (TicketFunnelPage) and
 * ui-crm only adds the opportunity form (app-community#1774).
 */
import React from 'react';
import TicketFunnelPage from '@controleonline/ui-tasks/src/react/pages/tickets/TicketFunnelPage';
import OpportunityEditorHost from '../crm/OpportunityEditorHost';

export {SupportFunnelPage} from '@controleonline/ui-tasks/src/react/pages/tickets/TicketFunnelPage';

export default function CrmTicketFunnelPage({type = 'relationship', initialView = 'kanban'}) {
  return <TicketFunnelPage type={type} initialView={initialView} Editor={type === 'relationship' ? OpportunityEditorHost : null} />;
}

export const CrmFunnelPage = () => <CrmTicketFunnelPage />;
/** The old Oportunidades list: the same screen, opened as a list. */
export const OpportunitiesPage = () => <CrmTicketFunnelPage initialView="list" />;
