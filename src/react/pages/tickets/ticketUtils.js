/*
 * @agents Pure helpers for CRM / Support funnels and ticket screens.
 * Covered by src/tests/react/pages/tickets/ticketUtils.test.js.
 */
const {idOf, isCustomerConversation} = require('../mcp/mcpChatUtils');

const TRIAGE_COLUMN = 'triage';

const TICKET_TYPES = {
  relationship: {title: 'Funil comercial', listTitle: 'Oportunidades', counter: 'oportunidades', label: 'Comercial', empty: 'Nenhuma oportunidade.'},
  support: {title: 'Suporte', listTitle: 'Chamados de suporte', counter: 'chamados', label: 'Suporte', empty: 'Nenhum chamado.'},
};

const statusOrder = status => {
  const real = String(status?.realStatus || '').toLowerCase();
  const rank = {open: 0, pending: 1, closed: 2, canceled: 3};
  return [rank[real] ?? 1, idOf(status) || 0];
};

/**
 * Columns: "Triagem IA" (customer conversations still unclassified) + one per status of the context,
 * open stages first and closed/canceled last.
 */
const buildColumns = (statuses, tasks, triage = []) => {
  const sorted = [...(statuses || [])].sort((a, b) => {
    const [ra, ia] = statusOrder(a);
    const [rb, ib] = statusOrder(b);
    return ra - rb || ia - ib;
  });
  const columns = [
    {key: TRIAGE_COLUMN, title: 'Triagem IA', color: null, status: null, tasks: (triage || []).filter(isCustomerConversation)},
  ];
  sorted.forEach(status => {
    columns.push({
      key: String(idOf(status)),
      title: status.status || status.name || `#${idOf(status)}`,
      // Status color comes from the database; without one the column uses the theme primary.
      color: status.color || null,
      status,
      tasks: [],
    });
  });
  const byStatus = new Map(columns.map(c => [c.key, c]));
  (tasks || []).forEach(task => {
    const column = byStatus.get(String(idOf(task.taskStatus)));
    if (column && column.key !== TRIAGE_COLUMN) column.tasks.push(task);
  });
  return columns;
};

/** Neighbour status column for the arrow buttons (never into/out of triage). */
const neighbourStatus = (columns, task, step) => {
  const stages = columns.filter(c => c.status);
  const index = stages.findIndex(c => c.key === String(idOf(task?.taskStatus)));
  if (index < 0) return null;
  return stages[index + step]?.status || null;
};

/** Default stages are registered in English; custom stage names are kept (app-community#2048). */
const STAGE_LABELS = {open: 'Aberto', pending: 'Pendente', closed: 'Fechado', canceled: 'Cancelado', cancelled: 'Cancelado'};
const stageLabel = title => {
  const key = String(title ?? '').trim().toLowerCase();
  return Object.hasOwn(STAGE_LABELS, key) ? STAGE_LABELS[key] : String(title ?? '');
};

const personName = people => {
  if (!people) return '';
  if (typeof people === 'string') return '';
  return people.name || people.alias || '';
};

const timeAgo = (value, now = Date.now()) => {
  const t = new Date(value || 0).getTime();
  if (!t) return '';
  const minutes = Math.max(0, Math.round((now - t) / 60000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours} h`;
  return `${Math.round(hours / 24)} d`;
};

/** The same requests are shown as a board (kanban) or a list (app-community#1774). */
const VIEWS = ['kanban', 'list'];
const normalizeView = (value, fallback = 'kanban') => (VIEWS.includes(value) ? value : fallback);
const viewStorageKey = type => `tickets-view:${type}`;

/**
 * List view: the requests of every column (or of one, `columnKey`) in a single list, most recently
 * changed first, each with its column (stage) for the status pill.
 */
const listRows = (columns, columnKey = '') => {
  const rows = [];
  (columns || []).forEach(column => {
    if (columnKey && column.key !== columnKey) return;
    column.tasks.forEach(task => rows.push({task, column: {key: column.key, title: column.title, color: column.color}}));
  });
  return rows.sort((a, b) => new Date(b.task.alterDate || 0).getTime() - new Date(a.task.alterDate || 0).getTime());
};

const toItems = res => {
  const items = res?.member || res?.['hydra:member'] || res || [];
  return Array.isArray(items) ? items : [];
};

/** "Proposta #12" / "Contrato #13" from the contract model's context. */
const contractLabel = contract => {
  const context = contract?.contractModel?.context;
  return `${context === 'proposal' ? 'Proposta' : 'Contrato'} #${idOf(contract) || ''}`.trim();
};

/**
 * Tabs of a request (app-community#1782): "Conversa" = what the customer sees (public), "Interno" =
 * the team's parallel conversation (private notes, AI handoffs). Order is kept.
 */
const THREADS = {public: 'public', internal: 'internal'};
const splitThreads = messages => {
  const out = {public: [], internal: []};
  (Array.isArray(messages) ? messages : []).forEach(m => {
    out[m?.visibility === 'private' ? 'internal' : 'public'].push(m);
  });
  return out;
};
const threadVisibility = thread => (thread === THREADS.internal ? 'private' : 'public');

const iriOf = value => (value && typeof value === 'object' ? value['@id'] || (value.id ? `/statuses/${value.id}` : '') : String(value || ''));
/**
 * "IA atendendo" only while the request is open: a closed/canceled request keeps aiAgent (the AI resumes if the
 * customer reopens it), but nobody is attending it now (app-community#1831). The status may come embedded or as an
 * IRI resolved against the known statuses.
 */
const aiAttending = (task, statuses = []) => {
  if (!task?.aiAgent) return false;
  const status = task.taskStatus;
  const real = status && typeof status === 'object' && status.realStatus
    ? status.realStatus
    : (statuses || []).find(s => s && iriOf(s) === iriOf(status))?.realStatus;
  return !['closed', 'canceled'].includes(real);
};

module.exports = {
  aiAttending,
  THREADS,
  splitThreads,
  threadVisibility,
  VIEWS,
  contractLabel,
  toItems,
  listRows,
  normalizeView,
  viewStorageKey,
  TRIAGE_COLUMN,
  TICKET_TYPES,
  buildColumns,
  neighbourStatus,
  personName,
  stageLabel,
  timeAgo,
};
