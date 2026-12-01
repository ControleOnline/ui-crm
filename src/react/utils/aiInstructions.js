/*
 * @agents Helpers of General settings → Instruções da IA (app-community#1771). Plain JS (tested with node --test).
 */

/** Items of GET /mcp/chat/instructions grouped in their order: [{group, items}]. */
const groupInstructions = items => {
  const groups = [];
  (Array.isArray(items) ? items : []).forEach(item => {
    let group = groups.find(g => g.group === item.group);
    if (!group) {
      group = {group: item.group, items: []};
      groups.push(group);
    }
    group.items.push(item);
  });
  return groups;
};

module.exports = {groupInstructions};
