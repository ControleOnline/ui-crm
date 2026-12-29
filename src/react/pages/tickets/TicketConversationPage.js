/*
 * @agents /ticket/:taskId with the commercial sections. The detail lives in ui-tasks (TicketConversationPage);
 * ui-crm only adds what belongs to relationship requests: the client's proposals and contracts to send and
 * his marketing events. Support has none (no access to proposals or contracts), app-community#1774.
 */
import React from 'react';
import TicketConversationPage from '@controleonline/ui-tasks/src/react/pages/tickets/TicketConversationPage';
import MarketingEventsSection from '../crm/components/MarketingEventsSection';
import ContractsSection from './ContractsSection';

const {idOf} = require('@controleonline/ui-tasks/src/react/pages/mcp/mcpChatUtils');

// Commercial requests: proposals / contracts to send and the client's marketing events.
// Support: nothing extra (no access to proposals or contracts).
const typeSections = task => {
  if (task?.type !== 'relationship' || !task?.client || typeof task.client !== 'object') return null;
  const clientId = idOf(task.client);
  if (!clientId) return null;
  return (
    <>
      <ContractsSection task={task} />
      <MarketingEventsSection peopleRef={`/people/${clientId}`} peopleName={task.client.name || task.client.alias || 'Cliente'} />
    </>
  );
};

export default function CrmTicketConversationPage() {
  return <TicketConversationPage sections={typeSections} />;
}
