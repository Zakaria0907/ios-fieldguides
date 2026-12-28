(() => {
  'use strict';
  const data = window.FIELDGUIDE;
  const reader = data.slug === 'reader';
  const features = new Map(data.features.map(f => [f.id, f]));
  const tiers = { core: 'Core', later: 'Later', exclude: 'Exclude' };
  const chapters = [
    ['paths', 'Journeys', 'Follow a user', 'route'],
    ['scope', 'Features', 'Cut the scope', 'list-filter'],
    ['systems', 'Architecture', 'Trace a connection', 'workflow'],
    ['business', 'Business', 'Model the business', 'chart-no-axes-combined'],
    ['delivery', 'Delivery', 'Plan the release', 'milestone'],
    ['dives', 'Deep dives', 'Field notes', 'book-open'],
    ['sources', 'Sources', 'Check the evidence', 'library-big']
  ];

  // Only these constructors create DOM. Plain guide strings become text nodes.
  function el(tag, cls, ...children) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    node.append(...children);
    return node;
  }
  function link(href, ...content) {
    const a = el('a', '', ...content);
    a.href = href;
    return a;
  }
  function icon(name) {
    const img = el('img', 'icon');
    img.src = `../shared/lucide/${name}.svg`;
    img.alt = '';
    return img;
  }
  const box = (cls, ...items) => el('div', cls, ...items);
  const p = (...items) => el('p', '', ...items);
  const label = text => el('span', 'label', text);
  const number = n => String(n).padStart(2, '0');
  const note = (title, text) => box('note', label(title), p(text));
  function cite(item) {
    const refs = el('span', 'refs', ...item.refs.map(id => link(`#${id}`, id)));
    refs.hidden = !item.refs.length;
    return refs;
  }
  function button(text, click) {
    const b = el('button', '', text);
    b.type = 'button';
    b.onclick = click;
    return b;
  }
  function select(name, choices, change) {
    const node = el('select');
    node.setAttribute('aria-label', name);
    for (const [key, title] of Object.entries(choices)) node.add(new Option(title, key));
    node.onchange = () => change(node.value);
    return node;
  }
  function switcher(name, choices, change) {
    const group = box('switcher');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', name);
    for (const [key, title] of Object.entries(choices)) {
      const control = button(title, () => {
        for (const b of group.children) b.setAttribute('aria-pressed', String(b === control));
        change(key);
      });
      control.setAttribute('aria-pressed', String(!group.children.length));
      group.append(control);
    }
    return group;
  }
  function chapter(id, ...items) {
    const index = chapters.findIndex(c => c[0] === id);
    const [, name, title, image] = chapters[index];
    const section = el('section', '', box('eyebrow', icon(image), label(`${number(index + 1)} / ${name}`)),
      el('h2', '', title), ...items);
    section.id = id;
    document.querySelector('main').append(section);
  }

  function cover() {
    const other = reader ? link('../cycle/index.html', 'Cycle log ↗') : link('../reader/index.html', 'Comic reader ↗');
    const home = link('../index.html', icon('panels-top-left'), 'iOS Field Guides');
    const art = el('img');
    art.src = reader ? '../shared/reader.svg' : '../shared/cycle.svg';
    art.alt = reader ? 'Library with a local CBZ file and a Resume button for page 42 of 96.' : 'Daily log with June 5 selected, period start enabled and an on-device privacy reminder.';
    const image = el('figure', '', art, el('figcaption', '', 'Original iOS concept · not a screenshot'));
    const focus = reader ? /personal server host keiyoushi/i : /privacy|private|confidential/i;
    const dive = data.deepDives.findIndex(d => focus.test(d.title));
    const jump = link(dive < 0 ? '#dives' : `#note-${dive + 1}`, reader ? 'Keiyoushi feasibility ↓' : 'Privacy review ↓');
    const copy = box('intro', label(`Study ${reader ? '01' : '02'}  /  ${data.reference}  ·  ${data.asOf}`),
      el('h1', '', data.title), p(data.thesis), box('actions', link('#paths', 'Explore journeys ↓'), jump));
    document.querySelector('header').append(box('mast', home, other), box('hero', copy, image),
      box('gate', label('Build decision'), p(data.verdict)));
    document.querySelector('footer').append(link('../index.html', 'All guides'),
      link('../shared/lucide/LICENSE.txt', 'Lucide icons · license'), link('#top', 'Top ↑'));
  }

  function navigation() {
    const links = chapters.map(([id, name]) => link(`#${id}`, name));
    const picker = select('Go to chapter', Object.fromEntries([['', 'Chapters'], ...chapters.map(([id, name], i) =>
      [id, `${number(i + 1)}   ${name}`])]), id => {
      picker.selectedIndex = 0;
      if (location.hash === `#${id}`) document.getElementById(id).scrollIntoView();
      else location.hash = id;
    });
    picker.options[0].hidden = picker.options[0].disabled = true;
    document.querySelector('nav').append(box('index', ...links, picker, link('#top', 'Top ↑')));
    const sections = [...document.querySelectorAll('section')];
    let active;
    function markChapter() {
      const current = sections.findLastIndex(section => section.getBoundingClientRect().top <= 100);
      if (current === active) return;
      active = current;
      picker.options[0].text = current < 0 ? 'Chapters' : picker.options[current + 1].text;
      links.forEach((a, i) => {
        if (i === current) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }
    addEventListener('scroll', markChapter, { passive: true });
    markChapter();
  }

  function paths() {
    const list = data.journeys;
    const view = box('journey');
    const picker = select('Choose journey', list.map((j, i) => `${number(i + 1)}  /  ${j.name}`), n => show(Number(n)));
    const prev = button('←', () => show(picker.selectedIndex - 1));
    const next = button('→', () => show(picker.selectedIndex + 1));
    prev.setAttribute('aria-label', 'Previous journey');
    next.setAttribute('aria-label', 'Next journey');
    function show(index) {
      picker.selectedIndex = index;
      prev.disabled = index === 0;
      next.disabled = index === list.length - 1;
      const j = list[index];
      const route = el('ol', 'route', ...j.steps.map((step, i) => el('li', '', label(number(i + 1)), p(step))));
      const related = j.features.map(id => link(`#${id}`, label(id), features.get(id).name, ' ↘'));
      view.replaceChildren(box('trigger', label(`Trigger · ${index + 1} of ${list.length}`), el('h3', '', j.name), p(j.trigger)),
        box('journey-map', route, box('recovery', note('If it goes wrong', j.failure),
          box('related', label('Related features'), ...related), cite(j))));
    }
    chapter('paths', box('panel', box('toolbar', picker, prev, next), view));
    show(0);
  }

  function groupChart(names, show) {
    const groups = names.map(name => {
      const rows = data.features.filter(f => f.group === name);
      const counts = { core: 0, later: 0, exclude: 0 };
      for (const f of rows) counts[f.tier]++;
      return { name, counts, total: rows.length };
    }).sort((a, b) => b.counts.core - a.counts.core || b.total - a.total);
    const max = Math.max(...groups.map(g => g.total));
    const key = box('legend', ...Object.entries(tiers).map(([key, name]) => el('span', key, name)));
    const chart = box('feature-chart', el('h3', '', 'Features by group'),
      p(`Scale: 0–${max} features. Choose a group to see its paths.`), key);
    for (const { name, counts, total } of groups) {
      const bar = el('span', 'distribution');
      for (const [tier, count] of Object.entries(counts)) {
        const slice = el('span', tier);
        slice.style.width = `${100 * count / max}%`;
        bar.append(slice);
      }
      const row = button(el('span', '', name), () => show(name));
      row.append(bar, el('span', 'tally', `${counts.core} core / ${total}`));
      row.setAttribute('aria-label', `${name}: ${counts.core} core, ${counts.later} later, ${counts.exclude} excluded, ${total} total`);
      chart.append(row);
    }
    return chart;
  }

  function catalog() {
    const { hypothesis, test, metric } = data.pareto;
    const bar = box('distribution');
    const legend = box('legend');
    for (const [key, name] of Object.entries(tiers)) {
      const count = data.features.filter(f => f.tier === key).length;
      const slice = box(key);
      slice.style.flex = count;
      bar.append(slice);
      legend.append(el('span', key, `${name} · ${count}`));
    }
    const search = el('input');
    search.type = 'search';
    search.placeholder = 'Search features, paths or rationale';
    search.setAttribute('aria-label', 'Search features');
    search.oninput = () => render();
    const tier = select('Tier', { '': 'All tiers', ...tiers }, () => render());
    const names = [...new Set(data.features.map(f => f.group))].sort();
    const group = select('Feature group', Object.fromEntries([['', 'All groups'], ...names.map(g => [g, g])]), () => render());
    const evidence = select('Evidence', { '': 'All evidence', documented: 'Documented', inferred: 'Inferred', uncertain: 'Uncertain' }, () => render());
    function clear() { for (const field of [search, tier, group, evidence]) field.value = ''; }
    const reset = button('Reset', () => { clear(); render(); });
    const status = el('span');
    status.setAttribute('role', 'status');
    const results = box('results');
    const filters = box('filters', box('query', icon('search'), search), tier, group, evidence);
    filters.id = 'filters';
    const pageSize = 10;
    let page = 0;
    const prev = button('← Previous', () => turn(page - 1));
    const next = button('Next →', () => turn(page + 1));
    const pager = box('pager', prev, next);
    function turn(n) {
      render(n);
      filters.scrollIntoView();
      results.firstChild.querySelector('summary').focus({ preventScroll: true });
    }
    function render(n = 0) {
      page = n;
      const term = search.value.trim().toLowerCase();
      const rows = data.features.filter(f => (!tier.value || tier.value === f.tier) && (!group.value || group.value === f.group) &&
        (!evidence.value || evidence.value === f.evidence) && [f.id, f.name, f.group, f.path, f.why].join(' ').toLowerCase().includes(term));
      const start = n * pageSize;
      const end = Math.min(rows.length, start + pageSize);
      status.textContent = rows.length ? `${start + 1}–${end} of ${rows.length} features` : 'No matches. Try fewer filters.';
      prev.disabled = !start;
      next.disabled = end === rows.length;
      pager.hidden = rows.length <= pageSize;
      results.replaceChildren(...rows.slice(start, end).map(f => {
        const summary = el('summary', '', label(f.id), box('feature', el('strong', '', f.name), p(f.group, ' · ', f.evidence)),
          el('span', `badge ${f.tier}`, tiers[f.tier]));
        const row = el('details', '', summary, box('detail', note('Path', f.path), note('Why', f.why), cite(f)));
        row.id = f.id;
        return row;
      }));
    }
    chapter('scope', box('panel inset', note('80/20 hypothesis', hypothesis), bar, legend,
      box('split', note('Measure', metric), note('Test', test))),
      groupChart(names, name => { clear(); group.value = name; turn(0); }), el('h3', '', 'Feature inventory'),
      p(`Evidence describes what we know about ${data.reference}. Tiers are our own build priorities. Open a feature for its path and rationale.`), filters,
      box('counter', status, reset), results, pager);
    render();
    return id => {
      clear();
      render(Math.floor(data.features.indexOf(features.get(id)) / pageSize));
    };
  }

  function systems() {
    const graph = box('graph');
    const reset = button('All nodes', () => {
      draw();
      document.querySelector('#systems [aria-pressed="true"]').focus();
    });
    const caption = p();
    let phase = 'launch';
    function draw(node) {
      const edges = data.architecture.filter(e => e.phase === phase && (!node || e.from === node || e.to === node));
      reset.disabled = !node;
      caption.textContent = `${edges.length} connections · ${node || 'Choose a node to follow its links.'}`;
      function endpoint(name) {
        const b = button(name, () => {
          draw(name);
          document.getElementById('systems').scrollIntoView();
          reset.focus({ preventScroll: true });
        });
        b.setAttribute('aria-pressed', String(name === node));
        return b;
      }
      graph.replaceChildren(...edges.map(e => box('edge', box('flow', endpoint(e.from), el('span', 'via', e.via), endpoint(e.to)),
        p(e.why, ' ', cite(e)))));
    }
    chapter('systems', switcher('Architecture phase', { launch: 'Launch', scale: 'Scale' }, key => { phase = key; draw(); }),
      box('counter', caption, reset), graph);
    draw();
  }

  function business() {
    const topics = box('topics');
    function show(kind) {
      topics.replaceChildren(...data.business.filter(b => b.kind === kind).map(b => box('topic', el('h4', '', b.title), p(b.body, ' ', cite(b)))));
    }
    const kinds = { observed: 'Observed', inferred: 'Inferred', proposal: 'Proposal' };
    for (const key in kinds) if (!data.business.some(b => b.kind === key)) delete kinds[key];
    const model = switcher('Business evidence', kinds, show);
    show(Object.keys(kinds)[0]);
    const econ = data.economics;
    const plan = box('plan');
    const funnel = box('funnel');
    const ledger = box('ledger');
    ledger.setAttribute('aria-live', 'polite');
    const host = reader && box('host-case');
    if (host) host.setAttribute('aria-live', 'polite');
    let scale = data.scale[0];
    const sizing = switcher('Monthly active users', Object.fromEntries(data.scale.map(s => [s.mau, `${s.mau / 1000}k`])), mau => {
      scale = data.scale.find(s => s.mau === Number(mau));
      update();
    });
    const fields = {};
    const inputs = box('inputs');
    for (const [key, name] of Object.entries({ price: 'Price · USD/mo', conversion: 'Paid · %', fee: 'Apple fee · %' })) {
      const input = el('input');
      input.type = 'number';
      input.inputMode = 'decimal';
      input.name = key;
      input.min = 0;
      if (key !== 'price') input.max = 100;
      input.step = 'any';
      input.value = econ[key];
      input.oninput = update;
      fields[key] = input;
      inputs.append(el('label', '', name, input));
    }
    const reset = button('Reset rates', () => {
      for (const key in fields) fields[key].value = econ[key];
      update();
    });
    const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
    function row(name, amount, gross) {
      const line = box(amount < 0 ? 'amount loss' : 'amount', el('span', '', name), el('strong', '', usd.format(amount)));
      line.style.setProperty('--share', `${gross ? Math.min(100, Math.abs(amount) / gross * 100) : 0}%`);
      return line;
    }
    const stage = (name, n) => box('stage', label(name), el('strong', '', n.toLocaleString('en-US')));
    function update() {
      const { mau, fixed, variable } = scale;
      plan.replaceChildren(note('Run', scale.plan), note('Cost drivers', scale.drivers), note('Change when', scale.trigger), cite(scale));
      // Remove binary noise before rounding a half-payer (e.g. 16.15% of 1k).
      const payers = Math.round(Number((mau * fields.conversion.valueAsNumber / 100).toPrecision(14)));
      const gross = payers * fields.price.valueAsNumber;
      const fee = gross * fields.fee.valueAsNumber / 100;
      const contribution = gross - fee - fixed - variable;
      if (!Number.isFinite(contribution) || Object.values(fields).some(f => !f.validity.valid)) {
        funnel.replaceChildren();
        ledger.replaceChildren(p('Use a non-negative price and percentages from 0 to 100.'));
        if (host) host.replaceChildren();
        return;
      }
      funnel.replaceChildren(stage('Active', mau), stage('Paying', payers), stage('Gross', usd.format(gross)));
      ledger.replaceChildren(row('Apple fee', fee, gross), row('Fixed costs', fixed, gross),
        row(reader ? 'Support · 0.75%' : 'Usage costs', variable, gross), row('Contribution', contribution, gross));
      if (host) {
        ledger.prepend(label('Direct edition'));
        const support = 2 * variable;
        host.replaceChildren(label('Personal server · stress test'),
          box('comparison', 'Support · 1.5%', el('strong', 'host-support', usd.format(support))),
          box('comparison', 'Contribution', el('strong', 'host-contribution', usd.format(gross - fee - fixed - support))),
          p('Not a prediction. Readers pay for hosting. Double the support contact rate, with the same sales, fee and fixed costs. Both cases exclude engineering and rights costs.'));
      }
    }
    const title = el('h3', '', 'Monthly scenario');
    title.id = 'scenario';
    chapter('business', box('population', model, link('#scenario', 'Try a monthly scenario ↓')), topics, title,
      box('panel inset', box('population', label('Monthly active users'), sizing), box('calculator',
        box('', inputs, funnel, ledger, host || '', box('counter', p('USD / month · not profit'), reset)), plan),
        note('How to read it', 'Round active users × paid % to whole payers. Multiply by monthly price for gross. Subtract the Apple fee on gross, then fixed and total usage costs, for contribution. Bars compare amounts with gross, capped at 100%. Rounding to cents can cause small differences.'),
        note('Base assumptions', econ.assumptions), cite(econ)));
    update();
  }

  function release() {
    chapter('delivery', el('h3', '', 'Risks & controls'), ...data.risks.map(r => el('details', '',
      el('summary', '', el('span', `badge ${r.severity}`, r.severity), r.area),
      box('detail', p(r.risk), note('Control', r.mitigation), cite(r)))),
      el('h3', '', 'Roadmap'), el('ol', 'roadmap', ...data.roadmap.map((r, i) => el('li', '', label(number(i + 1)),
        box('', el('h4', '', r.stage), p(r.effort), p(r.work), note('Exit', r.exit))))));
    chapter('dives', ...data.deepDives.map((d, i) => {
      const entry = el('details', '', el('summary', '', box('', el('strong', '', d.title), p(d.summary))),
        box('detail', ...d.points.map(point => p(point)), cite(d)));
      entry.id = `note-${i + 1}`;
      return entry;
    }));
  }

  function sources() {
    const context = `Independent study of ${data.reference} as of ${data.asOf}. Features and prices can vary by version and region.`;
    const entries = data.sources.map(s => {
      const title = s.url.startsWith('https://') ? link(s.url, s.name, icon('arrow-up-right')) : s.name;
      const source = box('source', label(s.id), box('', title, p(s.note)));
      source.id = s.id;
      return source;
    });
    const find = el('input');
    find.type = 'search';
    find.placeholder = 'Find a source by ID or keyword';
    find.setAttribute('aria-label', 'Find a source');
    const count = el('span');
    count.setAttribute('role', 'status');
    function filter() {
      const term = find.value.trim().toLowerCase();
      const byID = /^s\d+$/.test(term);
      for (const source of entries) {
        source.hidden = byID ? source.id.toLowerCase() !== term : !source.textContent.toLowerCase().includes(term);
      }
      count.textContent = `${entries.filter(s => !s.hidden).length} of ${entries.length} sources`;
    }
    function reset() { find.value = ''; filter(); }
    find.oninput = filter;
    filter();
    chapter('sources', p(context, reader ? '' : ' This is product research, not medical advice.'),
      box('query', icon('search'), find), box('counter', count, button('Reset', reset)), ...entries);
    return reset;
  }

  cover();
  paths();
  const revealFeature = catalog();
  systems();
  business();
  release();
  const resetSources = sources();
  navigation();

  // Fragment targets can be on another page of results or inside closed notes.
  function reveal(id) {
    if (features.has(id)) revealFeature(id);
    const entry = document.getElementById(id);
    if (entry?.classList.contains('source') && entry.hidden) {
      resetSources();
      entry.scrollIntoView();
    }
    if (entry?.tagName === 'DETAILS') {
      entry.open = true;
      entry.querySelector('summary').focus({ preventScroll: true });
      entry.scrollIntoView();
    }
  }
  addEventListener('hashchange', () => reveal(location.hash.slice(1)));
  document.addEventListener('click', event => {
    const a = event.target.closest('a');
    if (a?.hash && a.hash === location.hash && a.href === location.href) reveal(a.hash.slice(1));
  });
  reveal(location.hash.slice(1));
})();
