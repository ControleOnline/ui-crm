/*
 * @agents The requests screen, one for CRM opportunities (type relationship) and Support (type support),
 * in CRM, MANAGER and admin (app-community#1774): the same requests as a board (kanban, one column per
 * stage + "Triagem IA") or as a list, switched by a button and remembered per type.
 * Every request opens the same detail (TicketConversation). Differences come only from the type:
 * relationship creates/edits opportunities (OpportunityEditorHost); in the CRM app the salesman sees
 * only his own opportunities. Live via websocket events.
 */
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {ActivityIndicator, ScrollView, Text, TextInput, TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useStore} from '@store';
import {app_type} from '@appType';
import useToastMessage from '../../hooks/useToastMessage';
import OpportunityEditorHost from '../crm/OpportunityEditorHost';
import AssignAiModal from './AssignAiModal';
import useRealtimeReload from './useRealtimeReload';
import {assignAi, fetchStatuses, fetchTickets, fetchTriage, moveTicket} from './ticketApi';
import useTicketStyles from './tickets.styles';

const {idOf, conversationChannel} = require('../mcp/mcpChatUtils');
const {aiAttending, TICKET_TYPES, buildColumns, listRows, neighbourStatus, normalizeView, personName, stageLabel, timeAgo, viewStorageKey} = require('./ticketUtils');

const CHANNEL_LABELS = {whatsapp: 'WhatsApp', email: 'E-mail', web: 'Site'};

const readView = (type, fallback) => {
  try {
    return normalizeView(globalThis.localStorage?.getItem(viewStorageKey(type)), fallback);
  } catch {
    return fallback;
  }
};
const writeView = (type, view) => {
  try {
    globalThis.localStorage?.setItem(viewStorageKey(type), view);
  } catch {
    // Private window / blocked storage: the choice just is not remembered.
  }
};

const Badges = ({task, statuses}) => {
  const {styles} = useTicketStyles({responsive: true});
  const channel = conversationChannel(task);
  return (
    <View style={styles.badges}>
      {aiAttending(task, statuses) ? <View style={[styles.badge, styles.badgeAi]}><Text style={[styles.badgeText, styles.badgeAiText]}>IA atendendo</Text></View> : null}
      {CHANNEL_LABELS[channel] ? <View style={styles.badge}><Text style={styles.badgeText}>{CHANNEL_LABELS[channel]}</Text></View> : null}
    </View>
  );
};

const TicketCard = ({task, columns, onMove, onAssign, onOpen, onEdit}) => {
  const {styles, compact} = useTicketStyles({responsive: true});
  const previous = neighbourStatus(columns, task, -1);
  const next = neighbourStatus(columns, task, 1);
  return (
    <TouchableOpacity style={styles.card} onPress={() => onOpen(task)}>
      <Text style={styles.cardTitle} numberOfLines={compact ? 3 : 2}>{task.name || `#${idOf(task)}`}</Text>
      <Text style={styles.cardMeta} numberOfLines={compact ? 2 : 1}>
        {[personName(task.client), timeAgo(task.alterDate)].filter(Boolean).join(' · ')}
      </Text>
      <Badges task={task} statuses={(columns || []).map(c => c.status).filter(Boolean)} />
      <View style={styles.cardActions}>
        {previous ? <TouchableOpacity style={styles.iconBtn} accessibilityLabel="Voltar etapa" onPress={() => onMove(task, previous)}><Text style={styles.iconBtnText}>◀</Text></TouchableOpacity> : null}
        {next ? <TouchableOpacity style={styles.iconBtn} accessibilityLabel="Avançar etapa" onPress={() => onMove(task, next)}><Text style={styles.iconBtnText}>▶</Text></TouchableOpacity> : null}
        {!task.aiAgent ? <TouchableOpacity style={styles.iconBtn} onPress={() => onAssign(task)}><Text style={styles.iconBtnText}>Atribuir IA</Text></TouchableOpacity> : null}
        {onEdit && task.taskStatus ? <TouchableOpacity style={styles.iconBtn} onPress={() => onEdit(task)}><Text style={styles.iconBtnText}>Editar</Text></TouchableOpacity> : null}
      </View>
    </TouchableOpacity>
  );
};

const TicketRow = ({row, onOpen, onAssign, onEdit}) => {
  const {styles, compact} = useTicketStyles({responsive: true});
  const {task, column} = row;
  return (
    <TouchableOpacity style={styles.row} onPress={() => onOpen(task)}>
      <View style={styles.rowMain}>
        <Text style={styles.cardTitle} numberOfLines={compact ? 3 : 1}>{task.name || `#${idOf(task)}`}</Text>
        <Text style={styles.cardMeta} numberOfLines={compact ? 2 : 1}>
          {[personName(task.client), timeAgo(task.alterDate)].filter(Boolean).join(' · ')}
        </Text>
        <Badges task={task} statuses={column.status ? [column.status] : []} />
      </View>
      <View style={[styles.stagePill, column.color ? {borderColor: column.color} : null]}>
        <Text style={styles.stagePillText} numberOfLines={1}>{compact ? stageLabel(column.title) : column.title}</Text>
      </View>
      <View style={styles.rowActions}>
        {!task.aiAgent ? <TouchableOpacity style={styles.iconBtn} onPress={() => onAssign(task)}><Text style={styles.iconBtnText}>Atribuir IA</Text></TouchableOpacity> : null}
        {onEdit && task.taskStatus ? <TouchableOpacity style={styles.iconBtn} onPress={() => onEdit(task)}><Text style={styles.iconBtnText}>Editar</Text></TouchableOpacity> : null}
      </View>
    </TouchableOpacity>
  );
};

export default function TicketFunnelPage({type = 'relationship', initialView = 'kanban'}) {
  const navigation = useNavigation();
  const {styles, palette, compact} = useTicketStyles({responsive: true});
  const {showError, showSuccess} = useToastMessage();
  const peopleStore = useStore('people');
  const authStore = useStore('auth');
  const companyId = idOf(peopleStore?.getters?.currentCompany || peopleStore?.getters?.mainCompany);
  const meId = idOf(authStore?.getters?.user?.people);
  const meta = TICKET_TYPES[type] || TICKET_TYPES.relationship;
  const isOpportunity = type === 'relationship';
  // The salesman (CRM app) works only his own opportunities, as in the old Oportunidades list.
  const onlyMine = isOpportunity && String(app_type || '').toUpperCase() === 'CRM' && Boolean(meId);

  const [view, setView] = useState(() => readView(type, normalizeView(initialView)));
  const [statuses, setStatuses] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [triage, setTriage] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stage, setStage] = useState('');
  const [assigning, setAssigning] = useState(null);
  const editor = useRef(null);

  const load = useCallback(async () => {
    if (!companyId) return;
    try {
      const [s, t, tr] = await Promise.all([
        fetchStatuses(type),
        fetchTickets(type, companyId, onlyMine ? {taskFor: `/people/${meId}`} : {}),
        fetchTriage(companyId),
      ]);
      setStatuses(s);
      setTickets(t);
      setTriage(tr);
    } catch (e) {
      showError(e?.message || 'Falha ao carregar as solicitações');
    } finally {
      setLoading(false);
    }
  }, [companyId, type, onlyMine, meId, showError]);

  useEffect(() => {
    load();
  }, [load]);
  useRealtimeReload(load);

  const switchView = next => {
    setView(next);
    writeView(type, next);
  };

  const columns = useMemo(() => {
    const q = search.trim().toLowerCase();
    const match = t => !q || `${t.name || ''} ${personName(t.client)}`.toLowerCase().includes(q);
    return buildColumns(statuses, tickets.filter(match), triage.filter(match));
  }, [statuses, tickets, triage, search]);
  const rows = useMemo(() => listRows(columns, stage), [columns, stage]);

  const move = async (task, status) => {
    setTickets(prev => prev.map(t => (idOf(t) === idOf(task) ? {...t, taskStatus: status} : t)));
    try {
      await moveTicket(task, status);
    } catch (e) {
      showError(e?.message || 'Não foi possível mover');
      load();
    }
  };

  const confirmAssign = async instructions => {
    try {
      await assignAi(idOf(assigning), companyId, instructions);
      showSuccess('IA atribuída. Ela fará o primeiro contato com o cliente.');
      setAssigning(null);
      load();
    } catch (e) {
      showError(e?.message || 'Não foi possível atribuir a IA');
    }
  };

  // One detail for every type; it adapts to the request type.
  const open = task => navigation.navigate('TicketConversation', {taskId: idOf(task)});
  const edit = isOpportunity ? task => editor.current?.openEdit(task) : null;

  const viewButton = (value, label) => (
    <TouchableOpacity key={value} onPress={() => switchView(value)} style={[styles.viewBtn, view === value ? styles.viewBtnActive : null]}>
      <Text style={[styles.viewBtnText, view === value ? styles.viewBtnTextActive : null]}>{label}</Text>
    </TouchableOpacity>
  );

  const heading = (
    <View style={styles.headerText}>
      <Text style={styles.title}>{view === 'list' ? meta.listTitle : meta.title}</Text>
      <Text style={styles.subtitle}>{`${tickets.length} ${meta.counter} · ${triage.length} em triagem pela IA`}</Text>
    </View>
  );
  const viewToggle = (
    <View style={styles.viewToggle}>
      {viewButton('kanban', 'Kanban')}
      {viewButton('list', 'Lista')}
    </View>
  );
  const addButton = isOpportunity ? (
    <TouchableOpacity style={styles.primaryBtn} accessibilityLabel="Nova oportunidade" onPress={() => editor.current?.openAdd()}>
      <Text style={styles.primaryBtnText}>{compact ? '+ Nova' : 'Nova oportunidade'}</Text>
    </TouchableOpacity>
  ) : null;
  const searchInput = (
    <TextInput style={styles.search} value={search} onChangeText={setSearch} placeholder="Buscar cliente ou título" placeholderTextColor={palette.placeholder} />
  );
  // Phones show the default stages in Portuguese; wider screens keep the registered name.
  const titleOf = column => (compact ? stageLabel(column.title) : column.title);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        {compact ? (
          <>
            <View style={styles.headerRow}>
              {heading}
              {viewToggle}
            </View>
            <View style={styles.headerRow}>
              {searchInput}
              {addButton}
            </View>
          </>
        ) : (
          <>
            {heading}
            {viewToggle}
            {addButton}
            {searchInput}
          </>
        )}
      </View>
      {loading ? (
        <ActivityIndicator style={styles.spinner} />
      ) : view === 'list' ? (
        <View style={styles.listWrap}>
          <ScrollView horizontal style={styles.stageBar} contentContainerStyle={styles.stageBarContent} showsHorizontalScrollIndicator={false}>
            <TouchableOpacity onPress={() => setStage('')} style={[styles.viewBtn, !stage ? styles.viewBtnActive : null]}>
              <Text style={[styles.viewBtnText, !stage ? styles.viewBtnTextActive : null]}>Todos</Text>
            </TouchableOpacity>
            {columns.map(column => (
              <TouchableOpacity key={column.key} onPress={() => setStage(column.key)} style={[styles.viewBtn, stage === column.key ? styles.viewBtnActive : null]}>
                <Text style={[styles.viewBtnText, stage === column.key ? styles.viewBtnTextActive : null]}>{`${titleOf(column)} (${column.tasks.length})`}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
            {rows.length === 0 ? <Text style={styles.emptyText}>{meta.empty}</Text> : null}
            {rows.map(row => (
              <TicketRow key={String(idOf(row.task))} row={row} onOpen={open} onAssign={setAssigning} onEdit={edit} />
            ))}
          </ScrollView>
        </View>
      ) : (
        <ScrollView horizontal style={styles.board} contentContainerStyle={styles.boardContent}>
          {columns.map(column => (
            <View key={column.key} style={[styles.column, column.color ? {borderTopColor: column.color} : null]}>
              <View style={styles.columnHeader}>
                <Text style={styles.columnTitle}>{titleOf(column)}</Text>
                <Text style={styles.columnCount}>{column.tasks.length}</Text>
              </View>
              <ScrollView style={styles.columnBody}>
                {column.tasks.length === 0 ? <Text style={styles.emptyText}>{meta.empty}</Text> : null}
                {column.tasks.map(task => (
                  <TicketCard key={String(idOf(task))} task={task} columns={columns} onMove={move} onAssign={setAssigning} onOpen={open} onEdit={edit} />
                ))}
              </ScrollView>
            </View>
          ))}
        </ScrollView>
      )}
      <AssignAiModal visible={Boolean(assigning)} ticketName={assigning?.name} onCancel={() => setAssigning(null)} onConfirm={confirmAssign} />
      {isOpportunity ? <OpportunityEditorHost ref={editor} onChanged={load} /> : null}
    </View>
  );
}

export const CrmFunnelPage = () => <TicketFunnelPage type="relationship" />;
export const SupportFunnelPage = () => <TicketFunnelPage type="support" />;
/** The old Oportunidades list: the same screen, opened as a list. */
export const OpportunitiesPage = () => <TicketFunnelPage type="relationship" initialView="list" />;
