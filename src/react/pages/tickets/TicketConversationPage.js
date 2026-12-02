/*
 * @agents /ticket/:taskId — the one detail of a request, for every type (app-community#1774), opened from
 * the requests screen, a push notification or the old CrmConversation route. The shared analyst workspace
 * (TicketWorkspace) plus the sections of the request type: relationship (CRM) shows the client's marketing
 * events; support has none (no access to proposals or contracts).
 */
import React from 'react';
import {useRoute} from '@react-navigation/native';
import MarketingEventsSection from '../crm/components/MarketingEventsSection';
import TicketWorkspace from './TicketWorkspace';

const {idOf} = require('../mcp/mcpChatUtils');

const typeSections = task => {
  if (task?.type !== 'relationship' || !task?.client || typeof task.client !== 'object') return null;
  const clientId = idOf(task.client);
  if (!clientId) return null;
  return <MarketingEventsSection peopleRef={`/people/${clientId}`} peopleName={task.client.name || task.client.alias || 'Cliente'} />;
};

export default function TicketConversationPage() {
  const route = useRoute();
  // Old links (CrmConversation) pass the whole opportunity.
  const taskId = Number(route?.params?.taskId || 0) || idOf(route?.params?.opportunity) || 0;
  return <TicketWorkspace taskId={taskId} extra={typeSections} />;
}
