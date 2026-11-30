'use strict';

const Demo = (() => {
  function element(tag, content, className) {
    const node = document.createElement(tag);
    if (content !== undefined) node.textContent = content;
    if (className) node.className = className;
    return node;
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function metrics(entries) {
    byId('metrics').replaceChildren(...entries.map(([label, value]) => {
      const item = element('div', undefined, 'metric');
      item.append(element('strong', value), element('span', label));
      return item;
    }));
  }

  function toolbar(...items) {
    byId('toolbar').replaceChildren(...items);
  }

  function field(label, control) {
    const container = element('label', undefined, 'field');
    container.append(element('span', label), control);
    return container;
  }

  function select(values, selected, onChange) {
    const control = element('select');
    for (const value of values) {
      const option = element('option', value);
      option.value = value;
      option.selected = value === selected;
      control.append(option);
    }
    if (onChange) control.addEventListener('change', () => onChange(control.value));
    return control;
  }

  function button(label, onClick, secondary = false) {
    const control = element('button', label, secondary ? 'secondary' : 'primary');
    control.type = 'button';
    control.addEventListener('click', onClick);
    return control;
  }

  function badge(value) {
    return element('span', value, 'badge');
  }

  function table({caption, headers, rows, active, onSelect}) {
    const grid = element('table');
    grid.append(element('caption', caption, 'sr-only'));
    const head = grid.createTHead().insertRow();
    for (const label of headers) {
      const column = element('th', label);
      column.scope = 'col';
      head.append(column);
    }
    const body = grid.createTBody();
    for (const row of rows) {
      const line = body.insertRow();
      for (const [index, value] of row.values.entries()) {
        const cell = line.insertCell();
        if (!index && onSelect) {
          const action = button(value, () => onSelect(row.id), true);
          action.className = 'row-select';
          action.setAttribute('aria-pressed', String(active === row.id));
          cell.append(action);
        } else if (value instanceof HTMLElement) {
          cell.append(value);
        } else {
          cell.textContent = value;
        }
      }
    }
    byId('results').replaceChildren(grid);
  }

  function detail(title, ...children) {
    byId('detail').replaceChildren(element('h2', title), ...children);
  }

  function actions(...buttons) {
    const group = element('div', undefined, 'actions');
    group.append(...buttons);
    return group;
  }

  function timeline(items) {
    const list = element('ol', undefined, 'timeline');
    for (const entry of items) list.append(element('li', entry));
    return list;
  }

  function notice(message) {
    byId('notice').textContent = message;
  }

  return {element, metrics, toolbar, field, select, button, badge, table, detail, actions, timeline, notice};
})();
