/*
 * @agents Commercial requests only (app-community#1774): the client's proposals and contracts, to open or
 * to send to the client in this conversation. "Enviar" renders the document as a PDF
 * (POST /contracts/{id}/pdf-file) and posts it like any attachment, so it reaches the customer through
 * the request's channel. Support requests never show this section (no access to proposals/contracts).
 */
import React, {useCallback, useEffect, useState} from 'react';
import {ActivityIndicator, Text, TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {api} from '@controleonline/ui-common/src/api';
import useToastMessage from '@controleonline/ui-tasks/src/react/hooks/useToastMessage';
import {postInteraction} from '@controleonline/ui-tasks/src/react/components/conversation/requestApi';
import useTicketStyles from '@controleonline/ui-tasks/src/react/pages/tickets/tickets.styles';

const {idOf} = require('@controleonline/ui-tasks/src/react/pages/mcp/mcpChatUtils');
const {contractLabel, toItems} = require('@controleonline/ui-tasks/src/react/pages/tickets/ticketUtils');

export default function ContractsSection({task}) {
  const navigation = useNavigation();
  const {styles} = useTicketStyles();
  const {showError, showSuccess} = useToastMessage();
  const clientId = idOf(task?.client);
  const providerId = idOf(task?.provider);
  const taskId = idOf(task);
  const [items, setItems] = useState(null);
  const [sending, setSending] = useState(null);

  const load = useCallback(async () => {
    if (!clientId || !providerId) return setItems([]);
    try {
      const res = await api.fetch('/contracts', {
        params: {client: `/people/${clientId}`, provider: `/people/${providerId}`, 'order[id]': 'desc', itemsPerPage: 20},
      });
      setItems(toItems(res));
    } catch {
      setItems([]);
    }
  }, [clientId, providerId]);

  useEffect(() => {
    load();
  }, [load]);

  const send = async contract => {
    if (sending) return;
    setSending(idOf(contract));
    try {
      const file = await api.post(`/contracts/${idOf(contract)}/pdf-file`, {});
      if (!file?.file_id) throw new Error(file?.error || 'Não foi possível gerar o PDF');
      await postInteraction(taskId, {text: file.label || contractLabel(contract), fileId: file.file_id, visibility: 'public'});
      showSuccess(`${file.label || contractLabel(contract)} enviado ao cliente.`);
    } catch (e) {
      showError(e?.message || 'Não foi possível enviar ao cliente');
    } finally {
      setSending(null);
    }
  };

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Propostas e contratos</Text>
      {items === null ? <ActivityIndicator /> : null}
      {items?.length === 0 ? <Text style={styles.emptyText}>Nenhuma proposta ou contrato deste cliente.</Text> : null}
      {(items || []).map(contract => (
        <View key={String(idOf(contract))} style={styles.row}>
          <View style={styles.rowMain}>
            <Text style={styles.cardTitle} numberOfLines={1}>{contractLabel(contract)}</Text>
            <Text style={styles.cardMeta} numberOfLines={1}>{contract?.status?.status || ''}</Text>
          </View>
          <View style={styles.rowActions}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('ProposalDetails', {contractId: idOf(contract)})}>
              <Text style={styles.iconBtnText}>Abrir</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} disabled={Boolean(sending)} onPress={() => send(contract)}>
              <Text style={styles.iconBtnText}>{sending === idOf(contract) ? 'Enviando…' : 'Enviar ao cliente'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </View>
  );
}
