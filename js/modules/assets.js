/* assets module: my-assets, assets (register), asset--TAG (detail). All actions are simulated. */
(function () {
  document.head.insertAdjacentHTML('beforeend', `<style>
    .assets-stats{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px}
    .assets-tile{display:flex;gap:14px;align-items:flex-start;padding:16px}
    .assets-ico{width:44px;height:44px;border-radius:10px;display:grid;place-items:center;background:var(--plum-soft);color:var(--primary);flex:none}
    .assets-ico svg.lucide{width:22px;height:22px}
    .assets-meta{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:13px;color:var(--muted);margin-top:6px}
    .assets-later{opacity:.75}
    .assets-toolbar .input-search{flex:1;min-width:200px}
    .assets-toolbar select{min-width:140px}
    .assets-tl{position:relative;padding-left:22px}
    .assets-tl::before{content:"";position:absolute;left:7px;top:6px;bottom:6px;width:2px;background:var(--line)}
    .assets-tl .it{position:relative;padding:0 0 16px}
    .assets-tl .it::before{content:"";position:absolute;left:-20px;top:4px;width:12px;height:12px;border-radius:50%;background:var(--panel);border:2px solid var(--primary)}
    .assets-tl .it.cur::before{background:var(--primary)}
    .assets-segwrap{overflow-x:auto;max-width:100%}
    .assets-segwrap .seg button{white-space:nowrap}
    .assets-banner{flex-wrap:wrap}.assets-banner .grow{min-width:220px}
    @media (max-width:900px){.assets-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media (max-width:600px){.assets-tile{flex-wrap:wrap}.assets-tile .assets-act{width:100%}}
  </style>`);

  const TYPE_ICON = { Laptop: 'laptop', Phone: 'smartphone', Tablet: 'tablet', Projector: 'projector', 'SIM card': 'cpu', 'ID card': 'id-card', Furniture: 'armchair' };
  const TYPE_CODE = { Laptop: 'LT', Phone: 'PH', Tablet: 'TB', Projector: 'PJ', 'SIM card': 'SM', 'ID card': 'ID', Furniture: 'FN' };
  const STATUSES = ['Assigned', 'In stock', 'Reserved', 'In repair', 'Retired'];
  const CONDITIONS = ['New', 'Good', 'Fair', 'Damaged'];
  const esc = UI.esc;
  const find = tag => DB.assets.find(a => a.tag === tag);
  const canManage = () => App.can('hr', 'admin');
  const canView = () => App.can('hr', 'admin', 'finance', 'leadership');

  if (!DB.assetIssues) {
    DB.assetIssues = [
      { id: 'AI-17', tag: 'MAS-PH-012', code: 'S29', kind: 'Not working', text: 'Phone does not charge with the original cable.', date: '2026-12-09', status: 'In progress' },
      { id: 'AI-15', tag: 'MAS-LT-001', code: 'S21', kind: 'Needs accessory', text: 'Laptop bag strap is torn, need a replacement bag for field visits.', date: '2026-11-04', status: 'Resolved' },
    ];
  }
  if (!DB.assetMaintenance) {
    DB.assetMaintenance = [
      { tag: 'MAS-LT-007', date: '2026-11-29', text: 'Sent to Dell service centre, Shivaji Nagar for screen replacement', cost: 7800 },
      { tag: 'MAS-LT-003', date: '2025-08-12', text: 'Battery replaced under warranty', cost: 0 },
      { tag: 'MAS-PJ-031', date: '2025-02-03', text: 'Lamp cleaned and filter changed', cost: 650 },
    ];
  }

  /* label stacked table cells on phones with the column header */
  function labelTables(root) {
    root.querySelectorAll('table.stack').forEach(t => {
      const hs = [...t.querySelectorAll('thead th')].map(th => th.textContent.trim());
      t.querySelectorAll('tbody tr').forEach(tr => [...tr.children].forEach((td, i) => td.setAttribute('data-l', hs[i] || '')));
    });
  }
  const lockCard = (msg) => UI.card({ body: `<div class="banner plum">${UI.icon('lock')}<div><div class="strong">Restricted</div><div class="small">${esc(msg)}</div></div></div><div class="mt"><a class="btn" href="#my-assets">${UI.icon('laptop')} Go to my assets</a></div>` });
  const holderCell = a => a.holder ? UI.person(a.holder, a.status === 'Reserved' ? 'Reserved for joiner' : DB.emp(a.holder)?.designation) : '<span class="muted">Not assigned</span>';
  const condBadge = c => UI.badge(c, /damag|fail|broken/i.test(c) ? 'red' : /fair/i.test(c) ? 'amber' : /new|good|active/i.test(c) ? 'green' : '');

  /* ================= My assets ================= */
  App.route('my-assets', {
    title: 'My assets',
    render() {
      const me = App.me;
      const mine = DB.assets.filter(a => a.holder === me.code && ['Assigned', 'Reserved'].includes(a.status));
      const past = DB.assetHistory.filter(h => h.code === me.code && h.returned);
      const issues = DB.assetIssues.filter(i => i.code === me.code);
      const value = mine.reduce((s, a) => s + (a.cost || 0), 0);
      const list = mine.length ? mine.map(a => `
        <div class="card assets-tile mb">
          <div class="assets-ico">${UI.icon(TYPE_ICON[a.type] || 'package')}</div>
          <div class="grow">
            <div class="row between"><div><div class="strong">${esc(a.model)}</div><div class="small muted">${esc(a.type)}, tag <a href="#asset--${a.tag}">${esc(a.tag)}</a></div></div>${condBadge(a.condition)}</div>
            <div class="assets-meta"><span>${UI.icon('calendar', 'ic-sm')} Issued ${a.issued ? UI.date(a.issued) : 'not yet'}</span><span>${UI.icon('hash', 'ic-sm')} Serial ${esc(a.serial)}</span>${a.status === 'Reserved' ? `<span>${UI.badge('Reserved')}</span>` : ''}</div>
          </div>
          <div class="assets-act"><button class="btn sm" data-action="asset-report" data-tag="${a.tag}">${UI.icon('triangle-alert')} Report an issue</button></div>
        </div>`).join('') : UI.card({ body: UI.empty('No company assets are issued to you right now', 'package') });

      const issueRows = UI.table([
        { label: 'Ticket', render: i => `<span class="strong">${esc(i.id)}</span>` },
        { label: 'Asset', render: i => esc(i.tag) },
        { label: 'Issue', render: i => `${esc(i.kind)}<div class="small muted">${esc(i.text)}</div>` },
        { label: 'Reported', render: i => UI.date(i.date) },
        { label: 'Status', render: i => UI.badge(i.status, i.status === 'Resolved' ? 'green' : i.status === 'Open' ? 'blue' : 'amber') },
      ], issues, { empty: 'You have not reported any issues' });

      const pastHtml = past.length ? past.map(h => { const a = find(h.tag); return `<div class="list-item">${UI.icon(TYPE_ICON[a?.type] || 'package')}<div class="grow"><div class="strong">${esc(a?.model || h.tag)}</div><div class="small muted">${esc(h.tag)}, ${UI.date(h.issued)} to ${UI.date(h.returned)}</div></div>${UI.badge('Returned')}</div>`; }).join('') : `<div class="card-b small muted">No returned assets.</div>`;

      return UI.pageHead({ title: 'My assets', sub: `${mine.length} item${mine.length === 1 ? '' : 's'} issued to you${value ? `, worth ${UI.money(value)}` : ''}`, actions: mine.length ? `<button class="btn" data-action="asset-report">${UI.icon('triangle-alert')} Report an issue</button>` : '' })
        + `<div class="grid g-side"><div>${list}${UI.card({ title: 'My issue reports', body: issueRows, flush: true })}</div>
           <div class="grid" style="align-content:start">
             ${UI.card({ title: 'Asset policy', body: `<div class="small" style="display:grid;gap:10px">
                <div class="row" style="flex-wrap:nowrap;align-items:flex-start">${UI.icon('shield-check')}<span>Company assets are for work use. Keep them with you on field visits and never leave them in a night school overnight.</span></div>
                <div class="row" style="flex-wrap:nowrap;align-items:flex-start">${UI.icon('triangle-alert')}<span>Report loss, theft or damage within 24 hours. For theft, also file a police complaint and upload the FIR copy.</span></div>
                <div class="row" style="flex-wrap:nowrap;align-items:flex-start">${UI.icon('undo-2')}<span>All assets are returned on your last working day. Missing items are recovered in full and final settlement.</span></div>
                <div class="row" style="flex-wrap:nowrap;align-items:flex-start">${UI.icon('lock')}<span>Do not install unapproved software. Data on laptops follows the IT and data privacy (DPDP) policy.</span></div>
              </div>`, foot: `<a class="btn sm" href="#documents">${UI.icon('library')} Read full policy</a>` })}
             ${UI.card({ title: 'Returned assets', body: pastHtml, flush: true })}
             <div class="banner info small">${UI.icon('info')}<span>Need a new device? Raise it with your manager. HR admin issues it from stock.</span></div>
           </div></div>`;
    },
    after: root => labelTables(root),
  });

  App.action('asset-report', el => {
    const mine = DB.assets.filter(a => a.holder === App.me.code && ['Assigned', 'Reserved'].includes(a.status));
    if (!mine.length) { UI.toast('No assets are issued to you', 'info'); return; }
    UI.modal({
      title: 'Report an issue',
      body: `<form id="f-asset-issue" data-action="asset-report-submit">
        ${UI.field('Asset', UI.select('ai-tag', mine.map(a => ({ value: a.tag, label: `${a.model} (${a.tag})` })), el.dataset.tag || mine[0].tag))}
        ${UI.field('What is wrong', UI.select('ai-kind', ['Not working', 'Damaged', 'Lost or stolen', 'Needs accessory', 'Software or access', 'Other']))}
        ${UI.field('Details', '<textarea id="ai-text" required placeholder="For example: screen flickers after 10 minutes, started on 15 Dec"></textarea>')}
        ${UI.field('Photo (optional)', '<input type="file" id="ai-file" accept="image/*">', 'Upload a photo of the damage if any')}
        <label class="row small"><input type="checkbox" id="ai-urgent"> I cannot work without this device (urgent)</label>
      </form>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-asset-issue">Send to HR admin</button>`,
    });
  });
  App.action('asset-report-submit', form => {
    const text = form.querySelector('#ai-text').value.trim();
    if (!text) { UI.toast('Please describe the issue', 'info'); return; }
    const id = 'AI-' + (18 + DB.assetIssues.length);
    DB.assetIssues.unshift({ id, tag: form.querySelector('#ai-tag').value, code: App.me.code, kind: form.querySelector('#ai-kind').value, text, date: DB.today, status: 'Open' });
    UI.simulate(`Issue ${id} sent to Anjali Kulkarni (HR admin)`, App.refresh);
  });

  /* ================= Register ================= */
  const filt = { q: '', type: '', status: 'All' };
  function filtered() {
    const q = filt.q.toLowerCase();
    return DB.assets.filter(a => (!filt.type || a.type === filt.type) && (filt.status === 'All' || a.status === filt.status)
      && (!q || `${a.tag} ${a.model} ${a.serial} ${a.type} ${DB.emp(a.holder)?.name || ''}`.toLowerCase().includes(q)));
  }
  function registerTable() {
    const manage = canManage();
    const cols = [
      { label: 'Asset', render: a => `<div class="row" style="flex-wrap:nowrap">${UI.icon(TYPE_ICON[a.type] || 'package')}<div><a class="strong" href="#asset--${a.tag}">${esc(a.tag)}</a><div class="small muted">${esc(a.model)}</div></div></div>` },
      { label: 'Type', key: 'type' },
      { label: 'Holder', render: holderCell },
      { label: 'Status', render: a => UI.badge(a.status) },
      { label: 'Condition', render: a => condBadge(a.condition) },
      { label: 'Cost', cls: 'num', render: a => UI.money(a.cost) },
    ];
    if (manage) cols.push({ label: 'Actions', render: a => a.status === 'Assigned' ? `<button class="btn sm" data-action="asset-return" data-tag="${a.tag}">${UI.icon('undo-2')} Return</button>`
      : a.status === 'In stock' ? `<button class="btn sm" data-action="asset-assign" data-tag="${a.tag}">${UI.icon('user-plus')} Assign</button>`
      : a.status === 'Reserved' ? `<button class="btn sm" data-action="asset-assign" data-tag="${a.tag}" data-emp="${a.holder || ''}">${UI.icon('package-check')} Issue</button>`
      : a.status === 'In repair' ? `<button class="btn sm" data-action="asset-repaired" data-tag="${a.tag}">${UI.icon('wrench')} Back in stock</button>` : '' });
    const rows = filtered();
    return `<div class="small muted" style="padding:10px 14px;border-bottom:1px solid var(--line)">Showing ${rows.length} of ${DB.assets.length} assets</div>` + UI.table(cols, rows, { go: a => 'asset--' + a.tag, empty: 'No assets match these filters' });
  }

  App.route('assets', {
    title: 'Asset register',
    render() {
      if (!canView()) return UI.pageHead({ title: 'Asset register' }) + lockCard('The asset register is managed by HR admin and Super admin. You can see the assets issued to you in My assets.');
      const A = DB.assets;
      const count = s => A.filter(a => a.status === s).length;
      const value = A.filter(a => a.status !== 'Retired').reduce((s, a) => s + (a.cost || 0), 0);
      const stats = `<div class="assets-stats mb">
        ${UI.stat({ label: 'Total assets', value: A.length, sub: `${DB.assetTypes.length} types` })}
        ${UI.stat({ label: 'Assigned', value: count('Assigned'), sub: `${new Set(A.filter(a => a.status === 'Assigned').map(a => a.holder)).size} people` })}
        ${UI.stat({ label: 'In stock', value: count('In stock'), sub: `${count('Reserved')} reserved for joiners`, hl: true })}
        ${UI.stat({ label: 'In repair', value: count('In repair'), sub: `${count('Retired')} retired` })}
        ${UI.stat({ label: 'Book value at cost', value: UI.money(value), sub: 'Excludes retired' })}
      </div>`;
      const reserved = A.filter(a => a.status === 'Reserved' && a.holder);
      const exiting = DB.employees.filter(e => e.status === 'Notice period').map(e => ({ e, items: A.filter(a => a.holder === e.code && a.status === 'Assigned'), off: DB.offboarding.find(o => o.code === e.code) })).filter(x => x.items.length);
      const alerts = reserved.map(a => { const e = DB.emp(a.holder); const on = DB.onboarding.find(o => o.code === a.holder);
          return `<div class="banner plum mb assets-banner">${UI.icon('user-plus')}<div class="grow"><span class="strong">${esc(a.tag)}</span> (${esc(a.model)}) is reserved for new joiner <a href="#employee--${e.code}">${esc(e.name)}</a>, joined ${UI.date(e.joinDate)}. Issue it to close the onboarding step.</div><div class="row">${on ? `<a class="btn sm" href="#onboarding-case--${on.id}">Onboarding case</a>` : ''}${canManage() ? `<button class="btn sm primary" data-action="asset-assign" data-tag="${a.tag}" data-emp="${e.code}">Issue now</button>` : ''}</div></div>`; }).join('')
        + exiting.map(x => `<div class="banner mb assets-banner">${UI.icon('user-minus')}<div class="grow"><a href="#employee--${x.e.code}">${esc(x.e.name)}</a> is exiting${x.off ? ` on ${UI.date(x.off.lwd)}` : ''}. ${x.items.length} asset${x.items.length > 1 ? 's' : ''} to collect: ${x.items.map(i => esc(i.tag)).join(', ')}.</div><div class="row">${x.off ? `<a class="btn sm" href="#offboarding-case--${x.off.id}">Offboarding case</a>` : ''}${canManage() ? `<button class="btn sm primary" data-action="asset-return" data-tag="${x.items[0].tag}">Record return</button>` : ''}</div></div>`).join('');
      const toolbar = `<div class="toolbar assets-toolbar" style="padding:12px 14px 0">
        <div class="input-search">${UI.icon('search')}<input id="as-q" placeholder="Search tag, model, serial or person" value="${esc(filt.q)}"></div>
        ${UI.select('as-type', [{ value: '', label: 'All types' }, ...DB.assetTypes], filt.type)}
        <div class="assets-segwrap">${UI.seg('as-status', ['All', ...STATUSES].map(s => ({ id: s, label: s })), filt.status)}</div>
      </div>`;
      return UI.pageHead({ title: 'Asset register', sub: 'Laptops, phones, tablets and other equipment across all offices and night schools',
          actions: (canManage() ? `<button class="btn" data-action="asset-export">${UI.icon('download')} Export</button><button class="btn primary" data-action="asset-add">${UI.icon('plus')} Add asset</button>` : `<span class="badge">View only</span>`) })
        + stats + alerts
        + `<section class="card">${toolbar}<div id="as-table">${registerTable()}</div></section>`
        + `<div class="small muted mt">${UI.icon('info', 'ic-sm')} Maintenance tracking, depreciation schedules and barcode scanning come later.</div>`;
    },
    after(root) {
      const redraw = () => { const box = root.querySelector('#as-table'); if (!box) return; box.innerHTML = registerTable(); labelTables(box); App.icons(); };
      root.querySelector('#as-q')?.addEventListener('input', e => { filt.q = e.target.value; redraw(); });
      root.querySelector('#as-type')?.addEventListener('change', e => { filt.type = e.target.value; redraw(); });
      root.querySelector('#as-status')?.addEventListener('click', e => { const b = e.target.closest('[data-seg]'); if (b) { filt.status = b.dataset.seg; redraw(); } });
      labelTables(root);
    },
  });

  App.action('asset-export', () => UI.toast(`Exported ${filtered().length} assets to CSV (simulated)`, 'download'));

  App.action('asset-add', () => UI.modal({
    title: 'Add asset',
    body: `<form id="f-asset-add" data-action="asset-add-submit"><div class="grid g2" style="gap:0 16px">
      ${UI.field('Type', UI.select('aa-type', DB.assetTypes, 'Laptop'))}
      ${UI.field('Make and model', UI.input('aa-model', '', 'required placeholder="For example: Dell Latitude 3440"'))}
      ${UI.field('Serial number', UI.input('aa-serial', '', 'required placeholder="From the device sticker"'))}
      ${UI.field('Purchase date', UI.input('aa-date', DB.today, 'type="date"'))}
      ${UI.field('Purchase cost (INR)', UI.input('aa-cost', '', 'type="number" min="0" placeholder="62000"'))}
      ${UI.field('Condition', UI.select('aa-cond', CONDITIONS, 'New'))}
      ${UI.field('Stored at', UI.select('aa-loc', DB.locations.map(l => l.name), DB.locations[0].name))}
      ${UI.field('Funded by', UI.select('aa-fund', ['Core funds', ...DB.projects.map(p => p.donor)]), 'For donor reporting')}
      </div>
      ${UI.field('Invoice (optional)', '<input type="file" id="aa-inv" accept=".pdf,image/*">')}
    </form>`,
    foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-asset-add">Add to register</button>`,
  }));
  App.action('asset-add-submit', form => {
    const v = id => form.querySelector('#' + id).value.trim();
    if (!v('aa-model') || !v('aa-serial')) { UI.toast('Model and serial number are required', 'info'); return; }
    const type = v('aa-type'); const code = TYPE_CODE[type] || 'XX';
    const nums = DB.assets.filter(a => a.tag.includes(`-${code}-`)).map(a => +a.tag.split('-')[2]);
    const tag = `MAS-${code}-${String((nums.length ? Math.max(...nums) : 0) + 1).padStart(3, '0')}`;
    DB.assets.unshift({ tag, type, model: v('aa-model'), serial: v('aa-serial'), purchase: v('aa-date') || DB.today, cost: +v('aa-cost') || 0, status: 'In stock', holder: null, condition: v('aa-cond') });
    UI.simulate(`${tag} added to the register as in stock`, App.refresh);
  });

  App.action('asset-assign', el => {
    const a = find(el.dataset.tag); if (!a) return;
    const people = DB.active().filter(e => e.status !== 'Notice period');
    if (a.status === 'Reserved' && a.holder && !people.some(e => e.code === a.holder) && DB.emp(a.holder)) people.unshift(DB.emp(a.holder));
    UI.modal({
      title: `Assign ${a.tag}`,
      body: `<form id="f-asset-assign" data-action="asset-assign-submit" data-tag="${a.tag}">
        <div class="banner info mb small">${UI.icon(TYPE_ICON[a.type] || 'package')}<span><b>${esc(a.model)}</b>, serial ${esc(a.serial)}${a.note ? `. ${esc(a.note)}` : ''}</span></div>
        ${UI.field('Employee', UI.select('as-emp', [{ value: '', label: 'Select employee' }, ...UI.empOptions(people)], el.dataset.emp || (a.status === 'Reserved' && people.some(e => e.code === a.holder) ? a.holder : '')))}
        <div class="grid g2" style="gap:0 16px">
          ${UI.field('Issue date', UI.input('as-date', DB.today, 'type="date"'))}
          ${UI.field('Condition at issue', UI.select('as-cond', CONDITIONS, a.condition === 'New' ? 'New' : 'Good'))}
        </div>
        ${UI.field('Accessories given', UI.input('as-acc', a.type === 'Laptop' ? 'Charger, laptop bag' : a.type === 'Phone' ? 'Charger, cover' : ''))}
        <label class="row small"><input type="checkbox" id="as-ack" checked> Ask the employee to acknowledge receipt in the app</label>
      </form>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-asset-assign">Assign</button>`,
    });
  });
  App.action('asset-assign-submit', form => {
    const a = find(form.dataset.tag); const code = form.querySelector('#as-emp').value;
    if (!DB.emp(code)) { UI.toast('Select the employee who gets this asset', 'alert-triangle'); return; }
    const date = form.querySelector('#as-date').value || DB.today; const cond = form.querySelector('#as-cond').value;
    Object.assign(a, { status: 'Assigned', holder: code, issued: date, condition: cond }); delete a.note;
    DB.assetHistory.push({ tag: a.tag, code, issued: date, returned: null, condition: cond });
    UI.simulate(`${a.tag} assigned to ${DB.emp(code).name}. Acknowledgement request sent.`, App.refresh);
  });

  App.action('asset-return', el => {
    const a = find(el.dataset.tag); if (!a || !a.holder) return;
    const e = DB.emp(a.holder);
    UI.modal({
      title: `Record return of ${a.tag}`,
      body: `<form id="f-asset-return" data-action="asset-return-submit" data-tag="${a.tag}">
        <div class="mb">${UI.person(e, `Holding since ${a.issued ? UI.date(a.issued) : 'unknown'}`, { nolink: true })}</div>
        <div class="grid g2" style="gap:0 16px">
          ${UI.field('Return date', UI.input('ar-date', DB.today, 'type="date"'))}
          ${UI.field('Condition on return', UI.select('ar-cond', ['Good', 'Fair', 'Damaged', 'Missing accessories'], 'Good'))}
        </div>
        ${UI.field('Move to', UI.select('ar-next', ['In stock', 'In repair', 'Retired'], 'In stock'))}
        ${UI.field('Notes', '<textarea id="ar-notes" placeholder="For example: charger returned, minor scratches on lid"></textarea>')}
        <label class="row small"><input type="checkbox" id="ar-wipe" checked> Data wiped and accounts signed out</label>
        ${e.status === 'Notice period' ? `<div class="banner small mt">${UI.icon('user-minus')}<span>This also ticks "Return laptop and ID card" on the offboarding checklist.</span></div>` : ''}
      </form>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-asset-return">Record return</button>`,
    });
  });
  App.action('asset-return-submit', form => {
    const a = find(form.dataset.tag); const code = a.holder;
    const date = form.querySelector('#ar-date').value || DB.today; const cond = form.querySelector('#ar-cond').value;
    const open = DB.assetHistory.find(h => h.tag === a.tag && h.code === code && !h.returned);
    if (open) Object.assign(open, { returned: date, returnCondition: cond });
    else DB.assetHistory.push({ tag: a.tag, code, issued: a.issued || date, returned: date, condition: a.condition, returnCondition: cond });
    Object.assign(a, { status: form.querySelector('#ar-next').value, holder: null, issued: null, condition: cond });
    UI.simulate(`${a.tag} returned by ${DB.emp(code).name}`, App.refresh);
  });
  App.action('asset-repaired', el => {
    const a = find(el.dataset.tag); if (!a) return;
    Object.assign(a, { status: 'In stock', condition: 'Good' });
    DB.assetMaintenance.unshift({ tag: a.tag, date: DB.today, text: 'Repair completed, back in stock', cost: 0 });
    UI.toast(`${a.tag} is back in stock`); App.refresh();
  });

  /* ================= Asset detail ================= */
  App.route('asset', {
    title: p => p[0] || 'Asset',
    render([tag]) {
      const a = find(tag);
      const crumbs = `<a href="#${canView() ? 'assets' : 'my-assets'}">${canView() ? 'Asset register' : 'My assets'}</a> / ${esc(tag || '')}`;
      if (!a) return UI.pageHead({ title: 'Asset not found', crumbs }) + UI.card({ body: UI.empty(`No asset with tag ${tag || ''}`, 'package-x') });
      const isMine = a.holder === App.me.code;
      if (!canView() && !isMine) return UI.pageHead({ title: a.tag, crumbs }) + lockCard('Only HR admin, Super admin and the current holder can see this asset.');
      const manage = canManage();

      const hist = DB.assetHistory.filter(h => h.tag === a.tag).map(h => ({ ...h }));
      if (a.holder && a.status === 'Assigned' && !hist.some(h => h.code === a.holder && !h.returned)) hist.push({ tag: a.tag, code: a.holder, issued: a.issued, returned: null, condition: a.condition });
      hist.sort((x, y) => String(y.issued).localeCompare(String(x.issued)));
      const histHtml = hist.length ? `<div class="assets-tl">${hist.map(h => `<div class="it ${h.returned ? '' : 'cur'}">
          <div class="row between">${UI.person(h.code, `${UI.date(h.issued)} to ${h.returned ? UI.date(h.returned) : 'now'}`, { size: 'sm' })}${h.returned ? UI.badge('Returned') : UI.badge('Current holder', 'blue')}</div>
          <div class="small muted mt-s">Issued in ${esc(h.condition)} condition${h.returnCondition ? `, returned ${esc(h.returnCondition).toLowerCase()}` : ''}${h.issued && h.returned ? `, ${UI.daysBetween(h.issued, h.returned)} days` : ''}</div></div>`).join('')}
          <div class="it"><div class="small muted">Purchased ${UI.date(a.purchase)} for ${UI.money(a.cost)}</div></div></div>`
        : `<div class="small muted">Never assigned. Purchased ${UI.date(a.purchase)} for ${UI.money(a.cost)}.</div>`;

      const e = a.holder ? DB.emp(a.holder) : null;
      const off = e && DB.offboarding.find(o => o.code === e.code && o.status !== 'Completed');
      const on = e && DB.onboarding.find(o => o.code === e.code && o.status !== 'Completed');
      const holderBody = e ? `${UI.person(e, `${e.designation}, ${DB.loc(e.location).name}`)}
          <dl class="kv mt small"><dt>Status</dt><dd>${UI.badge(a.status)}</dd><dt>Issued on</dt><dd>${a.issued ? UI.date(a.issued) : 'Not issued yet'}</dd>${a.issued ? `<dt>Held for</dt><dd>${UI.daysBetween(a.issued, DB.today)} days</dd>` : ''}</dl>
          ${off ? `<div class="banner small mt">${UI.icon('user-minus')}<span>Exiting on ${UI.date(off.lwd)}. <a href="#offboarding-case--${off.id}">Offboarding case</a></span></div>` : ''}
          ${on ? `<div class="banner plum small mt">${UI.icon('user-plus')}<span>New joiner. <a href="#onboarding-case--${on.id}">Onboarding case</a></span></div>` : ''}`
        : `<div class="small muted">Not assigned. ${a.status === 'In stock' ? 'Ready to issue.' : ''}</div>`;
      const holderActions = manage ? (a.status === 'Assigned' ? `<button class="btn sm" data-action="asset-return" data-tag="${a.tag}">${UI.icon('undo-2')} Record return</button>`
        : a.status === 'In stock' ? `<button class="btn sm primary" data-action="asset-assign" data-tag="${a.tag}">${UI.icon('user-plus')} Assign</button>`
        : a.status === 'Reserved' ? `<button class="btn sm primary" data-action="asset-assign" data-tag="${a.tag}" data-emp="${a.holder}">${UI.icon('package-check')} Issue</button>`
        : a.status === 'In repair' ? `<button class="btn sm" data-action="asset-repaired" data-tag="${a.tag}">${UI.icon('wrench')} Back in stock</button>` : '') : '';

      const maint = DB.assetMaintenance.filter(m => m.tag === a.tag);
      const ageYrs = UI.daysBetween(a.purchase, DB.today) / 365;
      const book = Math.max(0, Math.round(a.cost * (1 - ageYrs / 3)));

      return UI.pageHead({ title: `${a.model}`, crumbs, sub: `${esc(a.tag)}, ${esc(a.type)} ${UI.badge(a.status)}`,
          actions: isMine ? `<button class="btn" data-action="asset-report" data-tag="${a.tag}">${UI.icon('triangle-alert')} Report an issue</button>` : (manage ? `<button class="btn" data-action="asset-label" data-tag="${a.tag}">${UI.icon('printer')} Print label</button>` : '') })
        + `<div class="grid g-side"><div class="grid" style="align-content:start">
            ${UI.card({ title: 'Details', body: `<dl class="kv">
              <dt>Asset tag</dt><dd class="strong">${esc(a.tag)}</dd><dt>Type</dt><dd>${esc(a.type)}</dd><dt>Make and model</dt><dd>${esc(a.model)}</dd>
              <dt>Serial number</dt><dd>${esc(a.serial)}</dd><dt>Purchase date</dt><dd>${UI.date(a.purchase)}</dd><dt>Purchase cost</dt><dd>${UI.money(a.cost)}</dd>
              <dt>Condition</dt><dd>${condBadge(a.condition)}</dd>${a.note ? `<dt>Note</dt><dd>${esc(a.note)}</dd>` : ''}</dl>` })}
            ${UI.card({ title: 'Assignment history', body: histHtml, actions: `<span class="small muted">${hist.length} record${hist.length === 1 ? '' : 's'}</span>` })}
          </div><div class="grid" style="align-content:start">
            ${UI.card({ title: 'Current holder', body: holderBody, foot: holderActions })}
            ${UI.card({ cls: 'assets-later', title: `Maintenance log ${UI.badge('Later')}`, body: maint.length ? maint.map(m => `<div class="dl-line small"><span>${UI.date(m.date)}: ${esc(m.text)}</span><span>${m.cost ? UI.money(m.cost) : 'Free'}</span></div>`).join('') + '<div class="small muted mt-s">Imported notes. Full service tickets and vendor tracking come later.</div>' : '<div class="small muted">Service tickets, warranty dates and vendor tracking come in a later phase.</div>' })}
            ${UI.card({ cls: 'assets-later', title: `Depreciation ${UI.badge('Later')}`, body: `<div class="dl-line small"><span>Method</span><span>Straight line, 3 years</span></div><div class="dl-line small"><span>Age</span><span>${ageYrs.toFixed(1)} years</span></div><div class="dl-line small"><span>Indicative book value</span><span class="strong">${UI.money(book)}</span></div><div class="small muted mt-s">Preview only. Depreciation schedules synced with accounts come later.</div>` })}
          </div></div>`;
    },
  });
  App.action('asset-label', el => UI.toast(`Label for ${el.dataset.tag} sent to printer (simulated)`, 'printer'));
})();
