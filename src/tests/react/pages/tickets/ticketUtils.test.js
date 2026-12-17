const {test} = require('node:test');
const assert = require('node:assert/strict');

const {aiAttending, buildColumns, contractLabel, listRows, neighbourStatus, normalizeView, personName, stageLabel, timeAgo, viewStorageKey} = require('../../../../react/pages/tickets/ticketUtils');

const statuses = [
  {'@id': '/statuses/30', status: 'ganho', realStatus: 'closed'},
  {'@id': '/statuses/10', status: 'novo', realStatus: 'open'},
  {'@id': '/statuses/20', status: 'proposta', realStatus: 'pending'},
];
const tasks = [
  {id: 1, taskStatus: '/statuses/10'},
  {id: 2, taskStatus: {'@id': '/statuses/20'}},
  {id: 3, taskStatus: '/statuses/99'},
];
const triage = [
  {id: 7, type: 'ia', announce: '["5511999998888","conn:1"]'},
  {id: 8, type: 'ia', announce: '{"channel":"mcp"}'},
];

test('columns: triage first, open stages, closed last; tasks placed by status', () => {
  const columns = buildColumns(statuses, tasks, triage);
  assert.deepEqual(columns.map(c => c.title), ['Triagem IA', 'novo', 'proposta', 'ganho']);
  assert.deepEqual(columns[0].tasks.map(t => t.id), [7], 'internal /ai chats never show in triage');
  assert.deepEqual(columns[1].tasks.map(t => t.id), [1]);
  assert.deepEqual(columns[2].tasks.map(t => t.id), [2]);
});

test('neighbourStatus moves between stages only', () => {
  const columns = buildColumns(statuses, tasks, triage);
  assert.equal(neighbourStatus(columns, tasks[0], 1)['@id'], '/statuses/20');
  assert.equal(neighbourStatus(columns, tasks[0], -1), null);
  assert.equal(neighbourStatus(columns, triage[0], 1), null);
});

test('personName and timeAgo', () => {
  assert.equal(personName({name: 'Maria'}), 'Maria');
  assert.equal(personName('/people/1'), '');
  const now = new Date('2026-11-14T12:00:00Z').getTime();
  assert.equal(timeAgo('2026-11-14T11:30:00Z', now), '30 min');
  assert.equal(timeAgo('2026-11-14T02:00:00Z', now), '10 h');
  assert.equal(timeAgo('2026-11-10T12:00:00Z', now), '4 d');
});

test('listRows flattens the columns newest first, optionally one column', () => {
  const columns = [
    {key: 'triage', title: 'Triagem IA', color: null, tasks: [{id: 1, alterDate: '2026-11-14T10:00:00Z'}]},
    {key: '10', title: 'aberto', color: '#f00', tasks: [{id: 2, alterDate: '2026-11-14T12:00:00Z'}, {id: 3, alterDate: '2026-11-13T12:00:00Z'}]},
  ];
  assert.deepEqual(listRows(columns).map(r => r.task.id), [2, 1, 3]);
  assert.equal(listRows(columns)[0].column.title, 'aberto');
  assert.deepEqual(listRows(columns, '10').map(r => r.task.id), [2, 3]);
  assert.deepEqual(listRows(undefined), []);
});

test('normalizeView only accepts kanban or list', () => {
  assert.equal(normalizeView('list'), 'list');
  assert.equal(normalizeView('grid'), 'kanban');
  assert.equal(normalizeView(null, 'list'), 'list');
  assert.equal(viewStorageKey('support'), 'tickets-view:support');
});

test('contractLabel names proposals and contracts', () => {
  assert.equal(contractLabel({id: 12, contractModel: {context: 'proposal'}}), 'Proposta #12');
  assert.equal(contractLabel({'@id': '/contracts/13', contractModel: {context: 'contract'}}), 'Contrato #13');
  assert.equal(contractLabel({id: 14}), 'Contrato #14');
});

test('threads: public conversation and internal notes in separate tabs (app-community#1782)', () => {
  const {splitThreads, threadVisibility, THREADS} = require('../../../../react/pages/tickets/ticketUtils');
  const messages = [
    {id: 1, visibility: 'public'},
    {id: 2, visibility: 'private'},
    {id: 3},
    {id: 4, visibility: 'private'},
  ];
  const threads = splitThreads(messages);
  assert.deepEqual(threads.public.map(m => m.id), [1, 3]);
  assert.deepEqual(threads.internal.map(m => m.id), [2, 4]);
  assert.deepEqual(splitThreads(null), {public: [], internal: []});
  assert.equal(threadVisibility(THREADS.internal), 'private');
  assert.equal(threadVisibility(THREADS.public), 'public');
});

test('aiAttending: the AI badge only on open requests (app-community#1831)', () => {
  assert.equal(aiAttending({aiAgent: 'auto', taskStatus: {realStatus: 'open'}}), true);
  assert.equal(aiAttending({aiAgent: 'auto', taskStatus: {realStatus: 'closed'}}), false);
  assert.equal(aiAttending({aiAgent: 'auto', taskStatus: '/statuses/30'}, statuses), false, 'IRI resolved: ganho = closed');
  assert.equal(aiAttending({aiAgent: 'auto', taskStatus: '/statuses/20'}, statuses), true);
  assert.equal(aiAttending({aiAgent: 'auto', taskStatus: '/statuses/99'}, statuses), true, 'unknown status: still shown');
  assert.equal(aiAttending({aiAgent: null, taskStatus: {realStatus: 'open'}}), false);
});

test('stageLabel translates the default stages and keeps custom names', () => {
  assert.equal(stageLabel('open'), 'Aberto');
  assert.equal(stageLabel('Pending'), 'Pendente');
  assert.equal(stageLabel('Triagem IA'), 'Triagem IA');
  assert.equal(stageLabel('constructor'), 'constructor');
  assert.equal(stageLabel(null), '');
});
