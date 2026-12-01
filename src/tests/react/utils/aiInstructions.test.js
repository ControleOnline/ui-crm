const {describe, it} = require('node:test');
const assert = require('node:assert/strict');

const {groupInstructions} = require('../../../react/utils/aiInstructions');

describe('groupInstructions', () => {
  it('keeps the order of groups and items from the API', () => {
    const groups = groupInstructions([
      {key: 'web', group: 'Chat interno (/ai)'},
      {key: 'customer', group: 'Atendimento ao cliente'},
      {key: 'goal.ia', group: 'Atendimento ao cliente'},
      {key: 'contact.unknown', group: 'Contato'},
    ]);

    assert.deepEqual(groups.map(g => g.group), ['Chat interno (/ai)', 'Atendimento ao cliente', 'Contato']);
    assert.deepEqual(groups[1].items.map(i => i.key), ['customer', 'goal.ia']);
  });

  it('tolerates an empty or invalid response', () => {
    assert.deepEqual(groupInstructions(undefined), []);
    assert.deepEqual(groupInstructions({}), []);
  });
});
