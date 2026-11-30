'use strict';

const returnCases = [
  {id: 'RET-501', item: 'Desk lamp', reason: 'Changed mind', stage: 'Intake', events: ['Demo return registered']},
  {id: 'RET-502', item: 'Ceramic planter', reason: 'Damaged in transit', stage: 'Arrived', events: ['Demo return registered', 'Arrival recorded']},
  {id: 'RET-503', item: 'Storage basket', reason: 'Wrong item', stage: 'Inspected', grade: 'Sellable', outcome: 'Restock', events: ['Demo return registered', 'Arrival recorded', 'Inspection recorded as sellable']},
];
const reasons = ['Changed mind', 'Damaged in transit', 'Wrong item'];
const stages = ['Intake', 'Arrived', 'Inspected', 'Closed'];
const grades = ['Sellable', 'Needs review', 'Unsellable'];
const outcomes = {Sellable: 'Restock', 'Needs review': 'Manual review', Unsellable: 'Quarantine'};
let returnSelection = returnCases[0].id;
let nextReturnNumber = 504;

function updateReturn(entry, stage, event) {
  entry.stage = stage;
  entry.events.push(event);
  Demo.notice(event);
  renderReturns();
}

function renderReturns() {
  Demo.metrics(stages.map((stage) => [stage, returnCases.filter((item) => item.stage === stage).length]));
  const itemInput = Demo.element('input');
  itemInput.placeholder = 'Example item';
  itemInput.maxLength = 60;
  const reasonInput = Demo.select(reasons, reasons[0]);
  Demo.toolbar(Demo.field('Item', itemInput), Demo.field('Reason', reasonInput),
    Demo.button('Register return', () => {
      const item = itemInput.value.trim();
      if (!item) {
        Demo.notice('Enter an item name.');
        itemInput.focus();
        return;
      }
      const entry = {id: `RET-${nextReturnNumber++}`, item, reason: reasonInput.value, stage: 'Intake', events: ['Demo return registered']};
      returnCases.push(entry);
      returnSelection = entry.id;
      Demo.notice(`${entry.id} registered.`);
      renderReturns();
    }));
  Demo.table({
    caption: 'Returns queue',
    headers: ['Return', 'Item', 'Reason', 'Stage'],
    rows: returnCases.map((entry) => ({id: entry.id, values: [entry.id, entry.item, entry.reason, Demo.badge(entry.stage)]})),
    active: returnSelection,
    onSelect: (id) => { returnSelection = id; Demo.notice(''); renderReturns(); },
  });

  const entry = returnCases.find((row) => row.id === returnSelection);
  const detail = [Demo.element('p', `${entry.id} · ${entry.reason}`, 'muted')];
  if (entry.stage === 'Intake') {
    detail.push(Demo.actions(Demo.button('Record arrival', () => updateReturn(entry, 'Arrived', 'Arrival recorded'))));
  }
  if (entry.stage === 'Arrived') {
    const grade = Demo.select(grades, grades[0]);
    detail.push(Demo.field('Inspection grade', grade), Demo.actions(Demo.button('Save inspection', () => {
      entry.grade = grade.value;
      entry.outcome = outcomes[grade.value];
      updateReturn(entry, 'Inspected', `Inspection recorded as ${entry.grade.toLowerCase()}`);
    })));
  }
  if (entry.outcome) detail.push(Demo.element('p', `Warehouse outcome · ${entry.outcome}`, 'note'));
  if (entry.stage === 'Inspected') {
    detail.push(Demo.actions(Demo.button('Record outcome', () => updateReturn(entry, 'Closed', `Demo disposition recorded as ${entry.outcome.toLowerCase()}`))));
  }
  Demo.detail(entry.item, ...detail, Demo.element('h3', 'Return activity'), Demo.timeline(entry.events));
}

renderReturns();
