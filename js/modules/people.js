/* People module: directory, employee record hub, add employee, org chart. Everything is simulated. */
(function () {
  const esc = UI.esc;

  document.head.insertAdjacentHTML('beforeend', `<style>
  .pp-root{overflow-wrap:anywhere}
  .pp-root .tabs a{flex:none}
  .pp-root .card-h{flex-wrap:wrap}
  .pp-root .card-h h3{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
  .people-hero{overflow:hidden;margin-bottom:18px}
  .people-band{height:64px;background:linear-gradient(110deg,var(--plum),var(--plum-2))}
  .people-hero-b{display:flex;gap:18px;align-items:flex-end;padding:0 20px 18px;margin-top:-36px;flex-wrap:wrap}
  .people-hero-b .avatar.lg{border:4px solid var(--panel);width:88px;height:88px;font-size:28px}
  .people-hero-info{flex:1;min-width:220px;padding-top:40px}
  .people-hero-info h1{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  .people-meta{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:8px;color:var(--muted);font-size:13px}
  .people-meta span{display:inline-flex;gap:6px;align-items:center}
  .people-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;position:relative}
  .people-menu{position:absolute;right:0;top:42px;background:var(--panel);border:1px solid var(--line);border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.15);min-width:220px;padding:6px;z-index:20;display:none}
  .people-menu.open{display:block}
  .people-menu button{display:flex;width:100%;gap:10px;align-items:center;border:0;background:none;padding:9px 10px;border-radius:8px;font:inherit;color:var(--ink);cursor:pointer;text-align:left}
  .people-menu button:hover{background:var(--panel-2)}
  .people-menu button.danger{color:var(--red)}
  .people-lock{display:flex;gap:12px;align-items:flex-start;padding:16px;border-radius:10px;background:var(--panel-2);border:1px dashed var(--line);color:var(--muted)}
  .people-lock svg{flex:none;margin-top:2px}
  .people-masked{font-family:ui-monospace,Menlo,Consolas,monospace;letter-spacing:.5px}
  .people-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}
  .people-card{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:16px;cursor:pointer;display:flex;flex-direction:column;gap:10px}
  .people-card:hover{border-color:var(--primary)}
  .people-card .top{display:flex;gap:12px;align-items:center}
  .people-card .nm{font-weight:650}
  .people-card .info{font-size:13px;color:var(--muted);display:flex;flex-direction:column;gap:3px}
  .people-card .info span{display:flex;gap:6px;align-items:center}
  .people-card .info svg{width:14px;height:14px}
  .people-card .info .em{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;overflow-wrap:normal}
  .people-toolbar select{min-width:0}
  .people-tl{position:relative;padding-left:22px}
  .people-tl::before{content:"";position:absolute;left:7px;top:6px;bottom:6px;width:2px;background:var(--line)}
  .people-tl .it{position:relative;padding-bottom:16px}
  .people-tl .it:last-child{padding-bottom:0}
  .people-tl .it::before{content:"";position:absolute;left:-20px;top:4px;width:12px;height:12px;border-radius:50%;background:var(--panel);border:2px solid var(--primary)}
  .people-tl .it.cur::before{background:var(--primary)}
  .people-chain{display:flex;flex-direction:column;gap:0}
  .people-chain .lnk{width:2px;height:14px;background:var(--line);margin-left:15px}
  .people-org-wrap{overflow:auto;border:1px solid var(--line);border-radius:var(--radius);background:var(--panel-2);padding:24px;max-height:72vh}
  .people-org{display:inline-flex;min-width:100%;justify-content:center}
  .people-org .org-kids{gap:0}
  .people-org .org-branch{padding:20px 8px 0}
  .people-org .org-branch::after{content:"";position:absolute;top:0;left:0;right:0;height:2px;background:var(--line)}
  .people-org .org-branch:first-child::after{left:50%}
  .people-org .org-branch:last-child::after{right:50%}
  .people-org .org-branch:only-child::after{display:none}
  .people-org .org-node{min-width:210px;max-width:240px}
  .people-org .org-node.dim{opacity:.45}
  .people-org .org-node .t{font-size:12px;color:var(--muted);line-height:1.3}
  .people-org .org-node .nm{font-weight:600;line-height:1.3}
  .people-org .org-node.me{border-color:var(--gold);box-shadow:0 0 0 2px var(--gold-soft)}
  .people-org-tg{margin-top:6px;height:24px;padding:0 8px;font-size:12px;border-radius:12px;border:1px solid var(--line);background:var(--panel);color:var(--muted);cursor:pointer;display:inline-flex;align-items:center;gap:4px;position:relative;z-index:1}
  .people-org-tg:hover{color:var(--primary);border-color:var(--primary)}
  .people-org-tg svg{width:14px;height:14px}
  .people-bal{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px}
  .people-dot{width:10px;height:10px;border-radius:50%;display:inline-block}
  @media (max-width:600px){
    .people-hero-b{padding:0 14px 14px;gap:12px}
    .people-hero-info{padding-top:0;min-width:0;flex-basis:100%}
    .people-actions{width:100%}
    .people-org-wrap{padding:14px}
  }
  </style>`);

  /* ---------- state kept between renders ---------- */
  const S = {
    filters: { q: '', dept: '', loc: '', status: 'current', type: '' },
    view: 'grid',
    revealed: new Set(),
    orgCollapsed: null,
    orgDept: '',
  };

  /* ---------- access helpers ---------- */
  const isSelf = code => App.me && App.me.code === code;
  const inChainOf = (code, mgr) => {
    let e = DB.emp(code), guard = 0;
    while (e && e.manager && guard++ < 20) { if (e.manager === mgr) return true; e = DB.emp(e.manager); }
    return false;
  };
  const isMyReport = code => inChainOf(code, App.me.code);
  const isHR = () => App.can('hr', 'admin');
  const canSeePersonal = () => App.can('hr', 'finance', 'admin');
  const canSeeBank = code => App.can('finance') || isSelf(code);
  const canManage = () => App.can('hr', 'admin');

  function tabAccess(code, tab) {
    const self = isSelf(code), mgr = isMyReport(code);
    switch (tab) {
      case 'profile': case 'job': case 'projects': return true;
      case 'attendance': case 'leave': return self || mgr || App.can('hr', 'admin', 'leadership');
      case 'pay': return self || App.can('finance', 'admin');
      case 'assets': return self || mgr || App.can('hr', 'admin');
      case 'documents': return self || App.can('hr', 'admin');
      case 'reviews': return self || mgr || App.can('hr', 'admin', 'leadership');
      default: return false;
    }
  }

  const lock = (title, text) => `<div class="people-lock">${UI.icon('lock')}<div><div class="strong" style="color:var(--ink)">${esc(title)}</div><div class="small mt-s">${esc(text)}</div></div></div>`;
  const mask = v => { const s = String(v || ''); return '\u2022\u2022\u2022\u2022 ' + s.slice(-4); };
  const kv = pairs => `<dl class="kv">${pairs.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>`;
  const fmtType = e => e.type;
  const yearsSince = d => { const n = UI.daysBetween(d, DB.today); if (n < 0) return 'Joins ' + UI.date(d); const y = Math.floor(n / 365), m = Math.floor((n % 365) / 30); return y ? `${y} yr ${m} mo` : `${m} mo`; };

  /* ---------- generated demo data used only by this module ---------- */
  DB.peopleMessages = DB.peopleMessages || [];
  function docsFor(code) {
    if (!DB.documents[code]) {
      const e = DB.emp(code);
      const verifier = ['S4', 'S18'][Number(code.slice(1)) % 2];
      const list = [
        { name: 'Offer letter', type: 'HR letter', uploaded: UI.addDays(e.joinDate, -14), verified: 'S4', restricted: false },
        { name: 'Appointment letter', type: 'HR letter', uploaded: e.joinDate, verified: 'S4', restricted: false },
      ];
      if (!['Invited'].includes(e.status)) {
        list.push({ name: 'Aadhaar card', type: 'ID proof', uploaded: UI.addDays(e.joinDate, 2), verified: verifier, restricted: true });
        list.push({ name: 'PAN card', type: 'Tax', uploaded: UI.addDays(e.joinDate, 2), verified: verifier, restricted: true });
        list.push({ name: 'Highest degree certificate', type: 'Education', uploaded: UI.addDays(e.joinDate, 3), verified: e.status === 'Onboarding' ? null : verifier, restricted: false });
        list.push({ name: 'Cancelled cheque', type: 'Bank proof', uploaded: UI.addDays(e.joinDate, 3), verified: e.status === 'Onboarding' ? null : 'S19', restricted: true });
      }
      if (e.joinDate < '2025-04-01') list.push({ name: 'Increment letter 2025', type: 'HR letter', uploaded: '2025-04-01', verified: 'S4', restricted: false });
      if (e.status === 'Notice period') list.push({ name: 'Resignation letter', type: 'Exit', uploaded: '2026-12-01', verified: 'S4', restricted: false });
      DB.documents[code] = list;
    }
    return DB.documents[code];
  }
  function jobHistory(e) {
    const items = [];
    const jy = Number(e.joinDate.slice(0, 4));
    const promo = { 'Program Manager': 'Program Officer', 'Program Officer': 'Program Associate', 'Project Manager': 'Program Officer', 'Regional Coordinator': 'Field Coordinator', 'M&E Lead': 'M&E Associate', 'Communications Lead': 'Communications Associate', 'Data Analyst': 'M&E Associate' }[e.designation];
    items.push({ date: e.joinDate, title: `Joined as ${promo && jy < 2021 ? promo : e.designation}`, sub: `${DB.dept(e.dept).name}, ${DB.loc(e.location).name}` });
    if (promo && jy < 2021) items.push({ date: `${jy + 3}-04-01`, title: `Promoted to ${e.designation}`, sub: 'Annual review outcome' });
    for (let y = jy + 1; y <= 2026; y++) {
      if (y > jy + 3 || !(promo && jy < 2021)) { if ((y - jy) % 2 === 1 || y === 2026) items.push({ date: `${y}-04-01`, title: 'Annual increment', sub: `Revised CTC effective 1 Apr ${y}` }); }
    }
    if (e.status === 'Notice period') items.push({ date: '2026-12-01', title: 'Resignation submitted', sub: 'Last working day 31 Dec 2026' });
    return items.filter(i => i.date <= DB.today || i === items[0]).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);
  }
  const nextCode = () => 'S' + (Math.max(...DB.employees.map(e => Number(e.code.slice(1)))) + 1);

  /* ================= Directory ================= */
  function filtered() {
    const f = S.filters, q = f.q.trim().toLowerCase();
    return DB.employees.filter(e => {
      if (q && !(`${e.name} ${e.code} ${e.designation} ${e.email}`.toLowerCase().includes(q))) return false;
      if (f.dept && e.dept !== f.dept) return false;
      if (f.loc && e.location !== f.loc) return false;
      if (f.type && e.type !== f.type) return false;
      if (f.status === 'current' && e.status === 'Exited') return false;
      if (f.status && f.status !== 'current' && f.status !== 'all' && e.status !== f.status) return false;
      return true;
    });
  }
  function dirResults() {
    const list = filtered();
    if (!list.length) return UI.card({ body: UI.empty('No one matches these filters. Try clearing the search.', 'search-x') });
    if (S.view === 'table') {
      return UI.card({ flush: true, body: UI.table([
        { label: 'Name', render: e => UI.person(e, e.designation) },
        { label: 'Code', key: 'code' },
        { label: 'Department', render: e => esc(DB.dept(e.dept).name) },
        { label: 'Location', render: e => esc(DB.loc(e.location).name) },
        { label: 'Manager', render: e => e.manager ? esc(DB.emp(e.manager).name) : '<span class="muted">None</span>' },
        { label: 'Type', key: 'type' },
        { label: 'Joined', render: e => UI.date(e.joinDate) },
        { label: 'Status', render: e => UI.badge(e.status) },
      ], list, { go: e => 'employee--' + e.code }) });
    }
    return `<div class="people-grid">${list.map(e => `<div class="people-card" data-go="employee--${e.code}">
      <div class="top">${UI.avatar(e, 'md')}<div class="grow"><div class="nm">${esc(e.name)}</div><div class="small muted">${esc(e.designation)}</div></div></div>
      <div class="info"><span>${UI.icon('building-2')}${esc(DB.dept(e.dept).name)}</span><span>${UI.icon('map-pin')}${esc(DB.loc(e.location).name)}</span><span>${UI.icon('mail')}<span class="em" title="${esc(e.email)}">${esc(e.email)}</span></span></div>
      <div class="row between"><span class="small muted">${e.code}, ${esc(e.type)}</span>${UI.badge(e.status)}</div></div>`).join('')}</div>`;
  }

  App.route('people', {
    title: 'Directory',
    render() {
      const f = S.filters;
      const all = DB.employees;
      const stat = s => all.filter(e => e.status === s).length;
      const actions = `<button class="btn" data-action="people-export">${UI.icon('download')}Export</button>${canManage() ? `<a class="btn primary" href="#add-employee">${UI.icon('user-plus')}Add employee</a>` : ''}`;
      const opt = (arr, label) => [{ value: '', label }].concat(arr);
      return '<div class="pp-root">' + UI.pageHead({ title: 'Directory', sub: `${all.filter(e => e.status !== 'Exited').length} current people across ${DB.locations.length} locations`, actions })
        + `<div class="grid g4 keep mb">${UI.stat({ label: 'Active', value: stat('Active') })}${UI.stat({ label: 'Onboarding or invited', value: stat('Onboarding') + stat('Invited'), go: isHR() ? 'onboarding' : '' })}${UI.stat({ label: 'Notice period', value: stat('Notice period'), go: isHR() ? 'offboarding' : '' })}${UI.stat({ label: 'Exited this year', value: stat('Exited') })}</div>`
        + `<div class="toolbar people-toolbar">
            <div class="input-search grow" style="min-width:200px">${UI.icon('search')}<input id="pp-q" placeholder="Search by name, code, designation or email" value="${esc(f.q)}"></div>
            ${UI.select('pp-dept', opt(DB.departments.map(d => ({ value: d.id, label: d.name })), 'All departments'), f.dept)}
            ${UI.select('pp-loc', opt(DB.locations.map(l => ({ value: l.id, label: l.name })), 'All locations'), f.loc)}
            ${UI.select('pp-status', [{ value: 'current', label: 'Current staff' }, { value: 'Active', label: 'Active' }, { value: 'Onboarding', label: 'Onboarding' }, { value: 'Invited', label: 'Invited' }, { value: 'Notice period', label: 'Notice period' }, { value: 'Exited', label: 'Exited' }, { value: 'all', label: 'All statuses' }], f.status)}
            ${UI.select('pp-type', opt(['Full time', 'Contract', 'Intern'].map(t => ({ value: t, label: t })), 'All types'), f.type)}
          </div>
          <div class="row between mb"><div class="small muted" id="pp-count"></div><div class="row"><button class="btn ghost sm" data-action="people-clear">Clear filters</button>${UI.seg('pp-view', [{ id: 'grid', label: 'Cards' }, { id: 'table', label: 'Table' }], S.view)}</div></div>
          <div id="pp-results"></div></div>`;
    },
    after(root) {
      const update = () => {
        S.filters.q = root.querySelector('#pp-q').value;
        S.filters.dept = root.querySelector('#pp-dept').value;
        S.filters.loc = root.querySelector('#pp-loc').value;
        S.filters.status = root.querySelector('#pp-status').value;
        S.filters.type = root.querySelector('#pp-type').value;
        const n = filtered().length;
        root.querySelector('#pp-count').textContent = `Showing ${n} ${n === 1 ? 'person' : 'people'}`;
        root.querySelector('#pp-results').innerHTML = dirResults();
        App.icons();
      };
      root.querySelector('#pp-q').addEventListener('input', update);
      ['#pp-dept', '#pp-loc', '#pp-status', '#pp-type'].forEach(s => root.querySelector(s).addEventListener('change', update));
      root.querySelector('#pp-view').addEventListener('click', ev => { const b = ev.target.closest('[data-seg]'); if (b) { S.view = b.dataset.seg; update(); } });
      update();
    },
  });
  App.action('people-clear', () => { S.filters = { q: '', dept: '', loc: '', status: 'current', type: '' }; App.refresh(); });
  App.action('people-export', () => {
    const n = filtered().length;
    UI.modal({ title: 'Export directory', body: `<p>Export <b>${n}</b> ${n === 1 ? 'person' : 'people'} matching the current filters.</p>
      ${UI.field('Format', UI.select('pp-fmt', ['CSV', 'Excel (.xlsx)', 'PDF']))}
      ${UI.field('Columns', `<label class="row small"><input type="checkbox" checked> Work details (name, code, designation, department, location, manager)</label><label class="row small"><input type="checkbox" checked> Contact (work email, phone)</label><label class="row small"><input type="checkbox" disabled> Personal data (not allowed in exports)</label>`)}
      <div class="banner info small">${UI.icon('shield-check')}<span>Exports never include restricted personal data. This export is recorded in the audit log.</span></div>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" data-action="people-export-go">${UI.icon('download')}Export</button>` });
  });
  App.action('people-export-go', () => {
    const fmt = document.getElementById('pp-fmt')?.value || 'CSV';
    DB.auditLog.unshift({ time: DB.today + ' 11:05', who: App.me.code, action: 'Exported directory', record: `${filtered().length} employees, ${fmt}`, ip: '10.0.4.11' });
    UI.simulate(`masoom-directory-18-dec-2026 exported as ${fmt} (simulated)`);
  });

  /* ================= Employee record hub ================= */
  const TABS = [
    ['profile', 'Profile'], ['job', 'Job'], ['attendance', 'Attendance'], ['leave', 'Leave'], ['pay', 'Pay'],
    ['assets', 'Assets'], ['documents', 'Documents'], ['reviews', 'Reviews'], ['projects', 'Projects'],
  ];

  function header(e) {
    const mgr = e.manager ? DB.emp(e.manager) : null;
    const self = isSelf(e.code);
    const menu = canManage() ? `<div style="position:relative"><button class="btn" data-action="people-more" aria-haspopup="true" aria-label="More actions">${UI.icon('ellipsis')}<span>More</span></button>
      <div class="people-menu" id="pp-menu" role="menu">
        <button data-action="people-change-mgr" data-code="${e.code}">${UI.icon('git-branch')}Change manager</button>
        <button data-action="people-assign-asset" data-code="${e.code}">${UI.icon('laptop')}Assign asset</button>
        <button data-action="people-letter" data-code="${e.code}">${UI.icon('file-text')}Generate letter</button>
        <button class="danger" data-action="people-offboard" data-code="${e.code}">${UI.icon('user-minus')}Start offboarding</button>
      </div></div>` : '';
    const canEdit = canManage() || self;
    return `<section class="card people-hero"><div class="people-band"></div><div class="people-hero-b">
      ${UI.avatar(e, 'lg')}
      <div class="people-hero-info">
        <h1>${esc(e.name)} ${UI.badge(e.status)}${self ? UI.badge('You', 'plum') : ''}</h1>
        <div class="muted mt-s">${esc(e.designation)}, ${esc(DB.dept(e.dept).name)}</div>
        <div class="people-meta">
          <span>${UI.icon('id-card', 'ic-sm')}${e.code}</span>
          <span>${UI.icon('map-pin', 'ic-sm')}${esc(DB.loc(e.location).name)}</span>
          <span>${UI.icon('user-round', 'ic-sm')}${mgr ? `Reports to <a href="#employee--${mgr.code}">${esc(mgr.name)}</a>` : 'Top of organisation'}</span>
          <span>${UI.icon('calendar', 'ic-sm')}${e.joinDate > DB.today ? 'Joins' : 'Joined'} ${UI.date(e.joinDate)}</span>
        </div>
      </div>
      <div class="people-actions">
        ${self ? '' : `<button class="btn" data-action="people-message" data-code="${e.code}">${UI.icon('message-square')}Message</button>`}
        ${canEdit ? `<button class="btn ${self && !canManage() ? '' : 'primary'}" data-action="people-edit" data-code="${e.code}">${UI.icon('pencil')}Edit</button>` : ''}
        ${menu}
      </div></div></section>`;
  }

  function tabProfile(e) {
    const p = DB.personal[e.code];
    const self = isSelf(e.code);
    const mgr = e.manager ? DB.emp(e.manager) : null;
    const work = UI.card({ title: 'Work information', body: kv([
      ['Employee code', esc(e.code)],
      ['Work email', `<a href="mailto:${esc(e.email)}">${esc(e.email)}</a>`],
      ['Work phone', esc(e.phone)],
      ['Department', esc(DB.dept(e.dept).name)],
      ['Designation', esc(e.designation)],
      ['Location', esc(DB.loc(e.location).name)],
      ['Reporting manager', mgr ? UI.person(mgr, mgr.designation, { size: 'sm' }) : '<span class="muted">None</span>'],
      ['Employment type', esc(e.type)],
      ['Date of joining', `${UI.date(e.joinDate)} <span class="muted small">(${yearsSince(e.joinDate)})</span>`],
      ['Attendance mode', esc(e.workMode)],
      ['System role', esc(e.role)],
    ]) });

    let personal;
    if (!p) {
      personal = UI.card({ title: `${UI.icon('shield', 'ic-sm')} Personal details`, body: (self || canSeePersonal())
        ? UI.empty(e.status === 'Invited' || e.status === 'Onboarding' ? 'Not filled yet. The joiner adds personal, bank and ID details from the invite link.' : 'No personal details on file yet.', 'user-round-pen')
        : lock('Restricted personal data', 'Date of birth, address, PAN, Aadhaar and bank details are visible only to HR and payroll admins, and to the employee.') });
    } else if (self) {
      personal = UI.card({ title: `${UI.icon('shield', 'ic-sm')} Personal details`, actions: `<button class="btn sm" data-action="people-edit-personal" data-code="${e.code}">${UI.icon('pencil')}Edit</button>`,
        body: kv([['Date of birth', UI.date(p.dob)], ['Blood group', esc(p.blood)], ['Address', esc(p.address)], ['Emergency contact', esc(p.emergency)], ['PAN', esc(p.pan)], ['Aadhaar', esc(p.aadhaar)], ['Bank account', `${esc(p.bank)}, IFSC ${esc(p.ifsc)}`]])
          + `<div class="small muted mt">${UI.icon('info', 'ic-sm')} Only you, HR and payroll can see this. Changes go to HR for approval.</div>` });
    } else if (canSeePersonal()) {
      const shown = S.revealed.has(e.code);
      const val = v => shown ? esc(v) : `<span class="people-masked">${esc(mask(v))}</span>`;
      const rows = [['Date of birth', shown ? UI.date(p.dob) : `<span class="people-masked">\u2022\u2022 \u2022\u2022\u2022 ${p.dob.slice(0, 4)}</span>`], ['Blood group', val(p.blood)], ['Address', shown ? esc(p.address) : `<span class="people-masked">\u2022\u2022\u2022\u2022\u2022\u2022, ${esc(p.address.split(', ').pop())}</span>`], ['Emergency contact', val(p.emergency)], ['PAN', val(p.pan)], ['Aadhaar', `<span class="people-masked">${esc(p.aadhaar)}</span>`]];
      rows.push(['Bank account', canSeeBank(e.code) ? (shown ? `${esc(p.bank)}, IFSC ${esc(p.ifsc)}` : `<span class="people-masked">${esc(mask(p.ifsc))}</span>`) : `<span class="muted small">${UI.icon('lock', 'ic-sm')} Payroll admins only</span>`]);
      personal = UI.card({ title: `${UI.icon('shield-alert', 'ic-sm')} Personal details ${UI.badge('Restricted', 'amber')}`,
        actions: shown ? `<button class="btn sm" data-action="people-hide" data-code="${e.code}">${UI.icon('eye-off')}Hide</button>` : `<button class="btn sm" data-action="people-reveal" data-code="${e.code}">${UI.icon('eye')}Reveal (access is logged)</button>`,
        body: kv(rows) + `<div class="small muted mt">${UI.icon('scroll-text', 'ic-sm')} Every reveal is written to the audit log under your name (${esc(App.me.name)}).</div>` });
    } else {
      personal = UI.card({ title: `${UI.icon('shield', 'ic-sm')} Personal details`, body: lock('Restricted personal data', 'Date of birth, address, PAN, Aadhaar and bank details are visible only to HR and payroll admins, and to the employee.') });
    }

    const reports = DB.reports(e.code);
    const team = UI.card({ title: 'Team', body: `${mgr ? `<div class="small muted mb">Manager</div>${UI.person(mgr)}` : ''}
      ${reports.length ? `<div class="small muted mt mb">Direct reports (${reports.length})</div><div class="grid" style="gap:10px">${reports.slice(0, 6).map(r => UI.person(r)).join('')}</div>${reports.length > 6 ? `<div class="small mt-s"><a href="#org-chart">and ${reports.length - 6} more in the org chart</a></div>` : ''}` : `<div class="small muted mt">No direct reports</div>`}` });
    const about = UI.card({ title: 'At a glance', body: `<div class="dl-line"><span class="muted">Tenure</span><b>${yearsSince(e.joinDate)}</b></div><div class="dl-line"><span class="muted">Projects</span><b>${projectsOf(e.code).length}</b></div><div class="dl-line"><span class="muted">Open tasks</span><b>${DB.tasks.filter(t => t.assignee === e.code && t.status !== 'Done').length}</b></div><div class="dl-line"><span class="muted">Assets held</span><b>${DB.assets.filter(a => a.holder === e.code && a.status === 'Assigned').length}</b></div>` });
    return `<div class="grid g-side"><div class="grid">${work}${personal}</div><div class="grid" style="align-content:start">${about}${team}</div></div>`;
  }

  function tabJob(e) {
    const chain = [];
    let m = e.manager ? DB.emp(e.manager) : null, g = 0;
    while (m && g++ < 10) { chain.unshift(m); m = m.manager ? DB.emp(m.manager) : null; }
    const hist = jobHistory(e);
    const struct = e.type === 'Intern' ? 'Interns (stipend)' : e.type === 'Contract' ? 'Contract staff' : 'Standard staff';
    return `<div class="grid g2">
      ${UI.card({ title: 'Current job', body: kv([
        ['Designation', esc(e.designation)], ['Department', esc(DB.dept(e.dept).name)], ['Location', esc(DB.loc(e.location).name)],
        ['Employment type', esc(e.type)], ['Date of joining', UI.date(e.joinDate)], ['Probation', e.joinDate > '2026-06-18' ? UI.badge('In probation', 'amber') : UI.badge('Confirmed', 'green')],
        ['Salary structure', esc(struct)], ['Attendance policy', esc(e.workMode)], ['Status', UI.badge(e.status)]]) })}
      ${UI.card({ title: 'Reporting line', body: `<div class="people-chain">${chain.map(c => `${UI.person(c)}<div class="lnk"></div>`).join('')}<div>${UI.person(e, e.designation, { nolink: true })}</div></div>
        ${DB.reports(e.code).length ? `<div class="small muted mt">${DB.reports(e.code).length} direct reports</div><div class="mt-s">${UI.avatars(DB.reports(e.code).map(r => r.code), 8)}</div>` : ''}`,
        actions: `<a class="btn sm ghost" href="#org-chart">${UI.icon('network')}Org chart</a>` })}
      </div>
      <div class="mt">${UI.card({ title: 'Job history', body: `<div class="people-tl">${hist.map((h, i) => `<div class="it ${i === 0 ? 'cur' : ''}"><div class="strong">${esc(h.title)}</div><div class="small muted">${UI.date(h.date)}, ${esc(h.sub)}</div></div>`).join('')}</div>` })}</div>`;
  }

  function tabAttendance(e) {
    const recs = DB.attendance.filter(a => a.code === e.code);
    if (!recs.length) return UI.card({ body: UI.empty(e.status === 'Invited' ? 'Attendance starts after joining.' : 'No attendance records yet.', 'calendar-x') });
    const month = recs.filter(a => a.date >= '2026-12-01');
    const c = s => month.filter(a => a.status === s).length;
    const late = month.filter(a => a.late).length;
    const recent = recs.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12);
    return `<div class="grid g4 keep mb">${UI.stat({ label: 'Present (Dec)', value: c('Present'), sub: `of ${month.length} working days` })}${UI.stat({ label: 'Half days', value: c('Half day') })}${UI.stat({ label: 'On leave', value: c('On leave') })}${UI.stat({ label: 'Absent or late', value: `${c('Absent')} / ${late}`, sub: 'absent / late check ins' })}</div>
      ${UI.card({ title: 'Recent records', flush: true, actions: isSelf(e.code) ? `<a class="btn sm" href="#attendance">${UI.icon('map-pin-check')}Open attendance</a>` : (App.can('hr', 'admin', 'manager') ? `<a class="btn sm" href="#time-admin">${UI.icon('calendar-clock')}Team view</a>` : ''),
        body: UI.table([
          { label: 'Date', render: a => `${UI.weekday(a.date)}, ${UI.date(a.date)}` },
          { label: 'Status', render: a => UI.badge(a.status) + (a.late ? ' ' + UI.badge('Late', 'amber') : '') },
          { label: 'Check in', render: a => a.in || '<span class="muted">None</span>' },
          { label: 'Check out', render: a => a.out || (a.in ? '<span class="muted">Not yet</span>' : '<span class="muted">None</span>') },
          { label: 'Place', render: a => a.place ? esc(a.place) : '<span class="muted">None</span>' },
        ], recent) })}`;
  }

  function tabLeave(e) {
    const bal = DB.leaveBalances[e.code] || {};
    const reqs = DB.leaveRequests.filter(l => l.code === e.code);
    const cards = Object.entries(bal).filter(([id]) => id !== 'LWP').map(([id, b]) => {
      const lt = DB.leaveType(id); const left = b.quota - b.used;
      return `<div class="card stat"><div class="row between"><span class="label"><span class="people-dot" style="background:${lt.color}"></span> ${esc(lt.name)}</span></div><div class="value">${left}</div><div class="delta muted">of ${b.quota} days left, ${b.used} used</div><div class="mt-s">${UI.progress(b.quota ? b.used / b.quota * 100 : 0)}</div></div>`;
    }).join('');
    const lwp = bal.LWP ? `<div class="card stat"><span class="label">Leave without pay</span><div class="value">${bal.LWP.used}</div><div class="delta muted">days taken this year</div></div>` : '';
    return `<div class="people-bal mb">${cards}${lwp}</div>
      ${UI.card({ title: 'Leave requests', flush: true, actions: isSelf(e.code) ? `<a class="btn sm primary" href="#leave">${UI.icon('plus')}Apply for leave</a>` : '',
        body: UI.table([
          { label: 'Type', render: l => esc(DB.leaveType(l.type).name) },
          { label: 'Dates', render: l => l.from === l.to ? UI.date(l.from) : `${UI.dateShort(l.from)} to ${UI.date(l.to)}` },
          { label: 'Days', render: l => l.half ? 'Half day' : String(l.days) },
          { label: 'Reason', render: l => esc(l.reason) + (l.note ? `<div class="small muted">${esc(l.note)}</div>` : '') },
          { label: 'Approver', render: l => esc(DB.emp(l.approver).name) },
          { label: 'Status', render: l => UI.badge(l.status) },
        ], reqs, { empty: 'No leave requests this year' }) })}`;
  }

  function tabPay(e) {
    if (['Invited'].includes(e.status)) return UI.card({ body: UI.empty('Pay details are set up when payroll adds this person in their first run.', 'banknote') });
    const b = DB.salaryBreakup(e.ctc, e.type);
    const ded = b.deductions.reduce((s, x) => s + x[1], 0);
    const p = DB.personal[e.code];
    const slips = DB.payslips.filter(s => s.code === e.code);
    const lines = rows => rows.map(([k, v]) => `<div class="dl-line"><span>${esc(k)}</span><span>${UI.money(v)}</span></div>`).join('');
    const bank = !p ? UI.card({ title: 'Bank account', body: UI.empty('Bank details not added yet', 'landmark') })
      : isSelf(e.code)
      ? UI.card({ title: 'Bank account', body: kv([['Bank', esc(p.bank)], ['IFSC', esc(p.ifsc)], ['PAN', esc(p.pan)], ['Payment mode', 'Bank transfer (NEFT)']]) })
      : canSeeBank(e.code)
      ? (() => {
        const shown = S.revealed.has(e.code);
        const m = v => shown ? esc(v) : `<span class="people-masked">${esc(mask(v))}</span>`;
        return UI.card({ title: `Bank account ${UI.badge('Restricted', 'amber')}`,
          actions: shown ? `<button class="btn sm" data-action="people-hide" data-code="${e.code}">${UI.icon('eye-off')}Hide</button>` : `<button class="btn sm" data-action="people-reveal" data-code="${e.code}">${UI.icon('eye')}Reveal (access is logged)</button>`,
          body: kv([['Bank', shown ? esc(p.bank) : `<span class="people-masked">${esc(p.bank.split(' ****')[0])} \u2022\u2022\u2022\u2022</span>`], ['IFSC', m(p.ifsc)], ['PAN', m(p.pan)], ['Payment mode', 'Bank transfer (NEFT)']]) + `<div class="small muted mt">${UI.icon('scroll-text', 'ic-sm')} Every reveal is written to the audit log under your name.</div>` });
      })()
      : UI.card({ title: 'Bank account', body: lock('Payroll admins only', 'Bank details are visible only to the payroll team and the employee.') });
    return `<div class="grid g3 mb">${UI.stat({ label: 'Annual CTC', value: UI.money(e.ctc), hl: true })}${UI.stat({ label: 'Monthly gross', value: UI.money(b.gross) })}${UI.stat({ label: 'Monthly net (est.)', value: UI.money(b.gross - ded), sub: 'before LOP and reimbursements' })}</div>
      <div class="grid g-side"><div>${UI.card({ title: 'Salary breakup (monthly)', actions: App.can('finance', 'admin') ? `<a class="btn sm" href="#salary-structures">${UI.icon('layers')}Structure</a>` : '', body: `<div class="grid g2"><div><div class="strong mb">Earnings</div>${lines(b.earnings)}<div class="dl-line strong"><span>Gross</span><span>${UI.money(b.gross)}</span></div></div><div><div class="strong mb">Deductions</div>${b.deductions.length ? lines(b.deductions) : '<div class="muted small">No deductions</div>'}<div class="dl-line strong"><span>Total</span><span>${UI.money(ded)}</span></div></div></div>` })}
      <div class="mt">${UI.card({ title: 'Recent payslips', flush: true, body: UI.table([
        { label: 'Month', key: 'month' },
        { label: 'Paid days', render: s => `${s.paidDays} of ${s.workDays}` + (s.lop ? ' ' + UI.badge(`${s.lop} LOP`, 'amber') : '') },
        { label: 'Gross', cls: 'num', render: s => UI.money(s.gross) },
        { label: 'Net pay', cls: 'num', render: s => `<b>${UI.money(s.net)}</b>` },
      ], slips.slice(0, 6), { go: s => `payslip--${s.run}--${s.code}`, empty: 'No payslips yet' }) })}</div></div>
      <div>${bank}</div></div>`;
  }

  function tabAssets(e) {
    const held = DB.assets.filter(a => a.holder === e.code);
    const hist = DB.assetHistory.filter(h => h.code === e.code && h.returned);
    return UI.card({ title: 'Assets held', flush: true, actions: canManage() ? `<button class="btn sm primary" data-action="people-assign-asset" data-code="${e.code}">${UI.icon('plus')}Assign asset</button>` : '',
      body: UI.table([
        { label: 'Asset', render: a => `<div class="strong">${esc(a.model)}</div><div class="small muted">${esc(a.type)}, ${a.tag}</div>` },
        { label: 'Serial', key: 'serial' },
        { label: 'Issued', render: a => a.issued ? UI.date(a.issued) : '<span class="muted">Not yet</span>' },
        { label: 'Condition', key: 'condition' },
        { label: 'Status', render: a => UI.badge(a.status) },
      ], held, { go: a => 'asset--' + a.tag, empty: 'No company assets assigned' }) })
      + (hist.length ? `<div class="mt">${UI.card({ title: 'Returned', flush: true, body: UI.table([
        { label: 'Asset', render: h => esc(h.tag) },
        { label: 'Issued', render: h => UI.date(h.issued) },
        { label: 'Returned', render: h => UI.date(h.returned) },
        { label: 'Condition on return', key: 'condition' },
      ], hist) })}</div>` : '');
  }

  function tabDocuments(e) {
    const docs = docsFor(e.code);
    const seeRestricted = isSelf(e.code) || App.can('hr', 'admin');
    return UI.card({ title: 'Documents', flush: true, actions: `<button class="btn sm primary" data-action="people-upload" data-code="${e.code}">${UI.icon('upload')}Upload</button>`,
      body: UI.table([
        { label: 'Document', render: d => `<div class="row" style="flex-wrap:nowrap">${UI.icon(d.restricted ? 'file-lock-2' : 'file-text')}<div><div class="strong">${esc(d.name)}</div><div class="small muted">${esc(d.type)}</div></div></div>` },
        { label: 'Uploaded', render: d => UI.date(d.uploaded) },
        { label: 'Verified by', render: d => d.verified ? `${UI.badge('Verified')} <span class="small muted">${esc(DB.emp(d.verified)?.name || '')}</span>` : UI.badge('Pending') },
        { label: 'Access', render: d => d.restricted ? UI.badge('Restricted', 'amber') : UI.badge('Standard', '') },
        { label: '', render: (d) => d.restricted && !seeRestricted ? `<span class="small muted">${UI.icon('lock', 'ic-sm')} Locked</span>` : `<button class="btn sm ghost" data-action="people-view-doc" data-name="${esc(d.name)}" data-restricted="${d.restricted ? 1 : 0}">${UI.icon('eye')}View</button>` },
      ], docs, { empty: 'No documents uploaded' }) });
  }

  function tabReviews(e) {
    const k = DB.kras[e.code];
    const rv = DB.reviews.find(r => r.code === e.code && r.cycle === 'RC-2026-H2');
    const cyc = DB.reviewCycles[0];
    const status = rv ? `<div class="grid g3 mb">${UI.stat({ label: 'Cycle', value: `<span style="font-size:18px">${esc(cyc.name)}</span>`, sub: cyc.period })}${UI.stat({ label: 'Self review', value: `<span style="font-size:18px">${UI.badge(rv.self)}</span>`, sub: rv.selfRating ? `Self rating ${rv.selfRating}` : `Due ${UI.date(cyc.selfDue)}` })}${UI.stat({ label: 'Manager review', value: `<span style="font-size:18px">${UI.badge(rv.mgr)}</span>`, sub: rv.mgrRating ? `Manager rating ${rv.mgrRating}` : `Due ${UI.date(cyc.managerDue)}` })}</div>` : `<div class="banner info mb">${UI.icon('info')}<span>${esc(cyc.name)} is open. Self review is due ${UI.date(cyc.selfDue)}.</span></div>`;
    const act = isSelf(e.code) ? `<a class="btn sm primary" href="#performance">${UI.icon('target')}Open my review</a>` : (isMyReport(e.code) || isHR()) ? `<a class="btn sm primary" href="#review--${e.code}">${UI.icon('star')}Rate review</a>` : '';
    const body = k ? k.map(x => `<div class="mb"><div class="row between"><div class="strong">${esc(x.kra)}</div>${UI.badge(`Weight ${x.weight}%`, 'plum')}</div>
        ${UI.table([{ label: 'KPI', key: 'kpi' }, { label: 'Target', key: 'target' }, { label: 'Actual', key: 'actual' }, { label: 'Self', render: r => r.self ? `${r.self} / 5` : '<span class="muted">None</span>' }, { label: 'Manager', render: r => r.mgr ? `${r.mgr} / 5` : '<span class="muted">Pending</span>' }], x.kpis)}</div>`).join('')
      : UI.empty('KRAs for this cycle have not been set yet.', 'target');
    return status + UI.card({ title: 'KRAs and KPIs', actions: act, body });
  }

  function projectsOf(code) { return DB.projects.filter(p => p.pm === code || p.members.includes(code)); }
  function tabProjects(e) {
    const ps = projectsOf(e.code);
    const tasks = DB.tasks.filter(t => t.assignee === e.code && t.status !== 'Done').sort((a, b) => a.due.localeCompare(b.due));
    return `<div class="grid g2 mb">${ps.length ? ps.map(p => `<div class="card" data-go="project--${p.id}--board" style="cursor:pointer"><div class="card-b"><div class="row between"><div class="row" style="flex-wrap:nowrap"><span class="people-dot" style="background:${p.color}"></span><span class="strong">${esc(p.name)}</span></div>${UI.badge(p.status)}</div>
        <div class="small muted mt-s">${esc(p.donor)}, ${p.pm === e.code ? 'Project manager' : 'Member'}</div><div class="row mt-s between"><span class="small muted">Budget used</span><span class="small">${Math.round(p.spent / p.budget * 100)}%</span></div>${UI.progress(p.spent / p.budget * 100, 'gold')}</div></div>`).join('') : `<div class="card">${UI.empty('Not a member of any project', 'folder-kanban')}</div>`}</div>
      ${UI.card({ title: `Open tasks (${tasks.length})`, flush: true, body: UI.table([
        { label: 'Task', render: t => `<div class="strong">${esc(t.title)}</div><div class="small muted">${t.id}, ${esc(DB.project(t.project).name)}</div>` },
        { label: 'Due', render: t => t.due < DB.today ? `<span style="color:var(--red)">${UI.date(t.due)}</span> ${UI.badge('Overdue')}` : t.due === DB.today ? `${UI.date(t.due)} ${UI.badge('Today', 'blue')}` : UI.date(t.due) },
        { label: 'Priority', render: t => UI.badge(t.priority, t.priority === 'High' ? 'red' : t.priority === 'Medium' ? 'amber' : '') },
        { label: 'Status', render: t => UI.badge(t.status) },
      ], tasks, { go: t => `project--${t.project}--board`, empty: 'No open tasks' }) })}`;
  }

  const RENDER = { profile: tabProfile, job: tabJob, attendance: tabAttendance, leave: tabLeave, pay: tabPay, assets: tabAssets, documents: tabDocuments, reviews: tabReviews, projects: tabProjects };
  const LOCKS = {
    attendance: 'Attendance is visible to the employee, their managers, HR and leadership.',
    leave: 'Leave is visible to the employee, their managers, HR and leadership.',
    pay: 'Salary and payslips are visible only to the employee and the payroll team.',
    assets: 'Assets are visible to the employee, their managers and HR.',
    documents: 'Documents are visible only to the employee and HR.',
    reviews: 'Reviews are visible to the employee, their managers, HR and leadership.',
  };

  const SWATCH = { plum: ['#4a1d3a', '#f5b324'], ocean: ['#0f3d5e', '#3fc1c9'], forest: ['#1f4d36', '#e9b949'], sunset: ['#8a2f1d', '#ffb347'], slate: ['#26303e', '#7aa2f7'], royal: ['#2e2a7a', '#f4a6c6'] };
  function themeCard() {
    const p = App.prefs();
    const opts = list => list.map(([v, l]) => ({ value: v, label: l }));
    const sw = SWATCH[p.theme].map(c => `<i style="background:${c}"></i>`).join('');
    return `<div class="mb">${UI.card({ title: 'Appearance', body: `<div class="grid g2" style="gap:0 16px">
      ${UI.field('Colour theme', UI.select('theme-sel', opts(App.THEMES), p.theme) + `<div class="theme-swatches" aria-hidden="true">${sw}</div>`)}
      ${UI.field('Light or dark', UI.select('mode-sel', opts(App.MODES), p.mode), 'Saved in this browser only')}
      </div>` })}</div>`;
  }

  App.route('employee', {
    title: p => (DB.emp(p[0] || App.me.code) || {}).name || 'Employee',
    render(params) {
      const code = params[0] || App.me.code;
      const e = DB.emp(code);
      if (!e) return UI.pageHead({ title: 'Employee not found' }) + UI.card({ body: UI.empty(`No employee with code ${code}.`, 'user-x') + `<div class="row" style="justify-content:center"><a class="btn" href="#people">Back to directory</a></div>` });
      const tab = RENDER[params[1]] ? params[1] : 'profile';
      const staffish = App.can('hr', 'admin', 'finance', 'leadership', 'manager') || isSelf(code);
      const visible = TABS.filter(([id]) => staffish || tabAccess(code, id));
      const crumbs = App.can('employee') ? `<a href="#org-chart">Org chart</a> / ${esc(e.name)}` : `<a href="#people">Directory</a> / ${esc(e.name)}`;
      let body;
      if (!tabAccess(code, tab)) body = UI.card({ body: lock('You do not have access to this section', LOCKS[tab] || 'Restricted.') });
      else body = RENDER[tab](e);
      if (tab === 'profile' && isSelf(code)) body = themeCard() + body;
      const banner = e.status === 'Notice period' ? `<div class="banner mb">${UI.icon('log-out')}<span>${esc(e.name.split(' ')[0])} is serving notice. ${isHR() ? `<a href="#offboarding">View offboarding</a>` : ''}</span></div>`
        : e.status === 'Onboarding' ? `<div class="banner info mb">${UI.icon('user-plus')}<span>Onboarding in progress. ${isHR() ? `<a href="#onboarding">View checklist</a>` : ''}</span></div>`
        : e.status === 'Invited' ? `<div class="banner info mb">${UI.icon('mail')}<span>Invite sent. Joins on ${UI.date(e.joinDate)}.</span></div>`
        : e.status === 'Exited' ? `<div class="banner mb" style="background:var(--red-soft)">${UI.icon('user-x')}<span>This person has left the organisation. Record kept for compliance.</span></div>` : '';
      return `<div class="pp-root"><div class="crumbs">${crumbs}</div>${header(e)}${banner}${UI.tabs(visible.map(([id, label]) => ({ id, label, href: `#employee--${code}--${id}` })), tab)}${body}</div>`;
    },
  });

  /* ---------- employee actions ---------- */
  let menuBound = false;
  App.action('people-more', el => {
    const m = document.getElementById('pp-menu'); if (!m) return;
    m.classList.toggle('open');
    if (!menuBound) {
      menuBound = true;
      document.addEventListener('click', ev => { if (!ev.target.closest('[data-action="people-more"]')) document.getElementById('pp-menu')?.classList.remove('open'); }, true);
    }
  });
  const empOf = el => DB.emp(el.dataset.code);

  App.action('people-message', el => {
    const e = empOf(el);
    UI.modal({ title: `Message ${e.name}`, body: `<form id="f-pp-msg" data-action="people-message-send" data-code="${e.code}">
      ${UI.field('Send via', UI.select('pp-msg-ch', ['Email (' + e.email + ')', 'In-app notification', 'WhatsApp (coming later)']))}
      ${UI.field('Message', `<textarea id="pp-msg-body" required placeholder="Write a short note"></textarea>`)}</form>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-pp-msg">${UI.icon('send')}Send</button>` });
  });
  App.action('people-message-send', f => {
    const e = empOf(f);
    DB.peopleMessages.push({ to: e.code, from: App.me.code, text: f.querySelector('#pp-msg-body').value, date: DB.today });
    UI.simulate(`Message sent to ${e.name}`);
  });

  App.action('people-edit', el => {
    const e = empOf(el);
    if (!canManage()) return App.actions['people-edit-personal'](el);
    UI.modal({ title: `Edit ${e.name}`, wide: true, body: `<form id="f-pp-edit" data-action="people-edit-save" data-code="${e.code}"><div class="grid g2" style="gap:0 16px">
      ${UI.field('Full name', UI.input('pe-name', e.name, 'required'))}
      ${UI.field('Work phone', UI.input('pe-phone', e.phone))}
      ${UI.field('Department', UI.select('pe-dept', DB.departments.map(d => ({ value: d.id, label: d.name })), e.dept))}
      ${UI.field('Designation', UI.select('pe-desig', DB.designations, e.designation))}
      ${UI.field('Location', UI.select('pe-loc', DB.locations.map(l => ({ value: l.id, label: l.name })), e.location))}
      ${UI.field('Employment type', UI.select('pe-type', ['Full time', 'Contract', 'Intern'], e.type))}
      ${UI.field('Effective from', UI.input('pe-eff', DB.today, 'type="date"'), 'Job changes are added to the job history')}
      ${UI.field('Reason', UI.select('pe-reason', ['Correction', 'Promotion', 'Transfer', 'Re-organisation']))}
      </div></form>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-pp-edit">Save changes</button>` });
  });
  App.action('people-edit-save', f => {
    const e = empOf(f), v = id => f.querySelector('#' + id).value;
    Object.assign(e, { name: v('pe-name') || e.name, phone: v('pe-phone'), dept: v('pe-dept'), designation: v('pe-desig'), location: v('pe-loc'), type: v('pe-type') });
    DB.auditLog.unshift({ time: DB.today + ' 11:10', who: App.me.code, action: 'Updated employee', record: `${e.code} ${e.name} (${v('pe-reason')})`, ip: '10.0.4.11' });
    UI.simulate(`${e.name}'s record updated`, () => App.refresh());
  });

  App.action('people-edit-personal', el => {
    const e = empOf(el), p = DB.personal[e.code] || { address: '', emergency: '', blood: '' };
    UI.modal({ title: 'Edit personal details', body: `<form id="f-pp-pers" data-action="people-personal-save" data-code="${e.code}">
      ${UI.field('Personal phone', UI.input('pp-ph', e.phone))}
      ${UI.field('Address', `<textarea id="pp-addr">${esc(p.address)}</textarea>`)}
      ${UI.field('Emergency contact', UI.input('pp-emg', p.emergency))}
      ${UI.field('Blood group', UI.select('pp-bl', ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'], p.blood))}
      ${UI.field('Bank account change', `<input type="file" id="pp-bank-proof">`, 'To change bank details, upload a cancelled cheque. Payroll verifies it.')}
      </form><div class="banner info small">${UI.icon('shield-check')}<span>Changes are sent to HR for approval before they apply.</span></div>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-pp-pers">Submit for approval</button>` });
  });
  App.action('people-personal-save', () => UI.simulate('Change request sent to HR (Anjali Kulkarni) for approval'));

  App.action('people-reveal', el => {
    const e = empOf(el);
    S.revealed.add(e.code);
    DB.auditLog.unshift({ time: DB.today + ' 11:02', who: App.me.code, action: 'Viewed personal details', record: `Employee ${e.code} (restricted)`, ip: '10.0.4.11' });
    UI.toast(`Revealed ${e.name}'s personal details. Your access is logged.`, 'shield-alert');
    App.refresh();
  });
  App.action('people-hide', el => { S.revealed.delete(el.dataset.code); App.refresh(); });

  App.action('people-change-mgr', el => {
    const e = empOf(el);
    const opts = UI.empOptions(DB.active().filter(x => x.code !== e.code && !inChainOf(x.code, e.code)));
    UI.modal({ title: 'Change manager', body: `<form id="f-pp-mgr" data-action="people-change-mgr-save" data-code="${e.code}">
      <div class="mb">${UI.person(e, `Currently reports to ${e.manager ? DB.emp(e.manager).name : 'no one'}`, { nolink: true })}</div>
      ${UI.field('New reporting manager', UI.select('pp-new-mgr', opts, e.manager))}
      ${UI.field('Effective from', UI.input('pp-mgr-eff', DB.today, 'type="date"'))}
      <label class="row small"><input type="checkbox" checked id="pp-mgr-move"> Move pending approvals to the new manager</label></form>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-pp-mgr">Change manager</button>` });
  });
  App.action('people-change-mgr-save', f => {
    const e = empOf(f), m = f.querySelector('#pp-new-mgr').value;
    e.manager = m;
    UI.simulate(`${e.name} now reports to ${DB.emp(m).name}`, () => App.refresh());
  });

  App.action('people-assign-asset', el => {
    const e = empOf(el);
    const stock = DB.assets.filter(a => a.status === 'In stock');
    UI.modal({ title: `Assign asset to ${e.name}`, body: stock.length ? `<form id="f-pp-asset" data-action="people-assign-save" data-code="${e.code}">
      ${UI.field('Asset', UI.select('pp-asset', stock.map(a => ({ value: a.tag, label: `${a.tag}: ${a.type}, ${a.model} (${a.condition})` }))))}
      ${UI.field('Issue date', UI.input('pp-asset-date', DB.today, 'type="date"'))}
      ${UI.field('Note', UI.input('pp-asset-note', '', 'placeholder="Optional, for example charger included"'))}
      <label class="row small"><input type="checkbox" checked> Ask ${esc(e.name.split(' ')[0])} to acknowledge receipt</label></form>` : UI.empty('No assets in stock right now.', 'package'),
      foot: `<button class="btn" data-close>Cancel</button>${stock.length ? `<button class="btn primary" type="submit" form="f-pp-asset">Assign</button>` : ''}` });
  });
  App.action('people-assign-save', f => {
    const e = empOf(f), tag = f.querySelector('#pp-asset').value, a = DB.assets.find(x => x.tag === tag);
    Object.assign(a, { status: 'Assigned', holder: e.code, issued: f.querySelector('#pp-asset-date').value || DB.today });
    DB.assetHistory.push({ tag, code: e.code, issued: a.issued, returned: null, condition: a.condition });
    UI.simulate(`${a.model} (${tag}) assigned to ${e.name}`, () => App.go('employee', e.code, 'assets'));
  });

  App.action('people-letter', el => {
    const e = empOf(el);
    UI.modal({ title: 'Generate letter', body: `${UI.field('Letter', UI.select('pp-letter', ['Salary certificate', 'Employment verification', 'Address proof letter', 'Experience letter']))}${UI.field('Addressed to', UI.input('pp-letter-to', 'To whom it may concern'))}<div class="small muted">The letter uses the HR template with ${esc(e.name)}'s current details and a digital signature.</div>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" data-action="people-letter-go" data-code="${e.code}">Generate PDF</button>` });
  });
  App.action('people-letter-go', el => UI.simulate(`${document.getElementById('pp-letter')?.value || 'Letter'} generated for ${empOf(el).name}`));

  App.action('people-offboard', el => {
    const e = empOf(el);
    const existing = DB.offboarding.find(o => o.code === e.code && o.status !== 'Completed');
    if (existing) { UI.toast(`Offboarding is already in progress (${existing.id})`, 'info'); App.go('offboarding-case', existing.id); return; }
    UI.modal({ title: `Start offboarding for ${e.name}`, body: `<form id="f-pp-off" data-action="people-offboard-save" data-code="${e.code}">
      ${UI.field('Exit type', UI.select('po-type', ['Resignation', 'Termination', 'End of contract', 'Retirement']))}
      <div class="grid g2" style="gap:0 16px">${UI.field('Resignation date', UI.input('po-res', DB.today, 'type="date"'))}${UI.field('Last working day', UI.input('po-lwd', UI.addDays(DB.today, 30), 'type="date"'), 'Notice period is 30 days')}</div>
      ${UI.field('Reason', UI.input('po-reason', '', 'required placeholder="For example, higher studies"'))}
      <div class="banner small">${UI.icon('list-checks')}<span>This creates the exit checklist: handover, asset return (${DB.assets.filter(a => a.holder === e.code && a.status === 'Assigned').length} assets), access removal, exit interview and full and final settlement.</span></div></form>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn danger" type="submit" form="f-pp-off">Start offboarding</button>` });
  });
  App.action('people-offboard-save', f => {
    const e = empOf(f), v = id => f.querySelector('#' + id).value;
    const id = 'OFF-' + (Math.max(...DB.offboarding.map(o => Number(o.id.split('-')[1]))) + 1);
    DB.offboarding.unshift({ id, code: e.code, resigned: v('po-res'), lwd: v('po-lwd'), reason: v('po-reason'), type: v('po-type'), status: 'In progress', done: [], mgrSignoff: false, hrSignoff: false, returned: [], rehire: 'Decide later' });
    e.status = 'Notice period';
    DB.auditLog.unshift({ time: DB.today + ' 11:15', who: App.me.code, action: 'Started exit', record: `${e.code} ${e.name}`, ip: '10.0.4.11' });
    UI.simulate(`Offboarding started for ${e.name} (${id})`, () => App.go('offboarding-case', id));
  });

  App.action('people-upload', el => {
    const e = empOf(el);
    UI.modal({ title: 'Upload document', body: `<form id="f-pp-up" data-action="people-upload-save" data-code="${e.code}">
      ${UI.field('Document type', UI.select('pu-type', ['ID proof', 'Tax', 'Education', 'Bank proof', 'HR letter', 'Medical', 'Other']))}
      ${UI.field('Document name', UI.input('pu-name', '', 'required placeholder="For example, Passport"'))}
      ${UI.field('File', `<input type="file" id="pu-file" accept=".pdf,.jpg,.jpeg,.png">`, 'PDF, JPG or PNG up to 5 MB')}
      <label class="row small"><input type="checkbox" id="pu-restr"> Contains personal data (restrict to HR and the employee)</label></form>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-pp-up">${UI.icon('upload')}Upload</button>` });
  });
  App.action('people-upload-save', f => {
    const e = empOf(f);
    docsFor(e.code).unshift({ name: f.querySelector('#pu-name').value || 'Document', type: f.querySelector('#pu-type').value, uploaded: DB.today, verified: isHR() ? App.me.code : null, restricted: f.querySelector('#pu-restr').checked });
    UI.simulate(isHR() ? 'Document uploaded and marked verified' : 'Document uploaded. HR will verify it.', () => App.refresh());
  });
  App.action('people-view-doc', el => {
    if (el.dataset.restricted === '1' && !isSelf(App.current.params[0])) UI.toast('Opened restricted document. Your access is logged.', 'shield-alert');
    else UI.toast(`Opened ${el.dataset.name} (simulated preview)`, 'file-text');
  });

  /* ================= Add employee ================= */
  App.route('add-employee', {
    title: 'Add employee',
    render() {
      const crumbs = '<a href="#people">Directory</a> / Add employee';
      if (!canManage()) return UI.pageHead({ title: 'Add employee', crumbs }) + UI.card({ body: lock('HR admins only', 'Only HR and super admins can add employees.') });
      const code = nextCode();
      const dOpts = DB.departments.map(d => ({ value: d.id, label: d.name }));
      return UI.pageHead({ title: 'Add employee', crumbs, sub: 'Add the basic work profile. The new joiner fills personal, bank and ID details from the invite.' })
        + UI.steps(['Basic profile', 'Employee fills details', 'HR verifies', 'Onboarding'], 0)
        + `<form id="f-add-emp" data-action="people-add-save"><div class="grid g-side">
          <div class="grid" style="align-content:start">
          ${UI.card({ title: 'Personal and contact', body: `<div class="grid g2" style="gap:0 16px">
            ${UI.field('Full name', UI.input('ae-name', '', 'required placeholder="First and last name"'))}
            ${UI.field('Employee code', UI.input('ae-code', code, 'required'), 'Next sequential code, suggested automatically')}
            ${UI.field('Work email', UI.input('ae-email', '', 'type="email" required placeholder="first.last@masoom.example"'))}
            ${UI.field('Personal email (for invite)', UI.input('ae-pemail', '', 'type="email" placeholder="name@gmail.com"'))}
            ${UI.field('Mobile phone', UI.input('ae-phone', '', 'type="tel" required placeholder="+91 98XXX XXXXX"'))}
            ${UI.field('Gender', UI.select('ae-gender', ['Female', 'Male', 'Other', 'Prefer not to say']))}
          </div>` })}
          ${UI.card({ title: 'Job', body: `<div class="grid g2" style="gap:0 16px">
            ${UI.field('Department', UI.select('ae-dept', dOpts, 'PROG'))}
            ${UI.field('Designation', UI.select('ae-desig', DB.designations, 'Field Coordinator'))}
            ${UI.field('Location', UI.select('ae-loc', DB.locations.map(l => ({ value: l.id, label: l.name })), 'FLD'))}
            ${UI.field('Reporting manager', UI.select('ae-mgr', UI.empOptions(DB.active().filter(e => DB.reports(e.code).length || ['Program Manager', 'Project Manager'].includes(e.designation))), 'S8'))}
            ${UI.field('Employment type', UI.select('ae-type', ['Full time', 'Contract', 'Intern']))}
            ${UI.field('Date of joining', UI.input('ae-join', '2027-01-11', 'type="date" required'))}
          </div>` })}
          ${UI.card({ title: 'Pay', body: `<div class="grid g2" style="gap:0 16px">
            ${UI.field('Salary structure', UI.select('ae-struct', DB.salaryStructures.map(s => ({ value: s.id, label: s.name }))))}
            ${UI.field('Annual CTC (INR)', UI.input('ae-ctc', '380000', 'type="number" min="0" step="1000"'))}
          </div><div class="small muted" id="ae-ctc-hint"></div>` })}
          </div>
          <div class="grid" style="align-content:start">
          ${UI.card({ title: 'What happens next', body: `<div class="check"><span class="box"></span><div class="t">Invite email and WhatsApp-ready link sent to the new joiner</div></div><div class="check"><span class="box"></span><div class="t">They fill personal, bank and ID details and upload documents</div></div><div class="check"><span class="box"></span><div class="t">HR verifies documents, IT creates accounts</div></div><div class="check"><span class="box"></span><div class="t">Payroll adds them to the next run</div></div>` })}
          ${UI.card({ title: 'Onboarding options', body: `<label class="row small mb"><input type="checkbox" checked id="ae-laptop"> Reserve a laptop</label><label class="row small mb"><input type="checkbox" checked> Create Google Workspace account</label><label class="row small mb"><input type="checkbox" checked> Assign a buddy from the team</label><label class="row small"><input type="checkbox"> Announce to everyone on joining day</label>` })}
          <div class="row" style="justify-content:flex-end"><a class="btn" href="#people">Cancel</a><button class="btn" type="button" data-action="people-add-draft">Save draft</button><button class="btn primary" type="submit">${UI.icon('send')}Save and send invite</button></div>
          </div></div></form>`;
    },
    after(root) {
      const f = root.querySelector('#f-add-emp'); if (!f) return;
      const name = f.querySelector('#ae-name'), mail = f.querySelector('#ae-email');
      name.addEventListener('input', () => {
        if (mail.dataset.touched) return;
        const parts = name.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
        mail.value = parts.length ? `${parts[0]}${parts.length > 1 ? '.' + parts[parts.length - 1] : ''}@masoom.example` : '';
      });
      mail.addEventListener('input', () => { mail.dataset.touched = '1'; });
      const ctc = f.querySelector('#ae-ctc'), hint = f.querySelector('#ae-ctc-hint'), type = f.querySelector('#ae-type'), struct = f.querySelector('#ae-struct');
      const upd = () => { const b = DB.salaryBreakup(Number(ctc.value) || 0, type.value); hint.textContent = `Monthly gross ${UI.money(b.gross)}, estimated take home ${UI.money(b.gross - b.deductions.reduce((s, x) => s + x[1], 0))}`; };
      type.addEventListener('change', () => { struct.value = type.value === 'Intern' ? 'SS3' : type.value === 'Contract' ? 'SS2' : 'SS1'; upd(); });
      ctc.addEventListener('input', upd); upd();
    },
  });
  App.action('people-add-draft', () => UI.toast('Draft saved. You can finish it later from Onboarding.'));
  App.action('people-add-save', f => {
    const name = f.querySelector('#ae-name').value.trim();
    const code = f.querySelector('#ae-code').value.trim().toUpperCase();
    const v = id => f.querySelector('#' + id).value.trim();
    if (!name) { UI.toast('Enter the full name', 'alert-triangle'); return; }
    if (!/^S\d+$/.test(code)) { UI.toast('Employee code must look like S44', 'alert-triangle'); return; }
    if (DB.emp(code)) { UI.toast(`${code} is already taken, try ${nextCode()}`, 'alert-triangle'); return; }
    const p = { code, name, email: v('ae-pemail') || v('ae-email'), phone: v('ae-phone'), designation: v('ae-desig'), dept: v('ae-dept'), location: v('ae-loc'), manager: v('ae-mgr'), type: v('ae-type'), joinDate: v('ae-join'), ctc: Number(v('ae-ctc')) || 0 };
    let caseId = null;
    if (window.Lifecycle && Lifecycle.createJoiner) caseId = Lifecycle.createJoiner(p);
    else {
      DB.employees.push({ code, name, dept: p.dept, designation: p.designation, location: p.location, manager: p.manager, type: p.type, joinDate: p.joinDate, status: 'Invited', ctc: p.ctc, email: v('ae-email'), phone: p.phone, role: 'Employee', workMode: 'Check in and out' });
      DB.auditLog.unshift({ time: DB.today + ' 11:20', who: App.me.code, action: 'Created employee', record: `${code} ${name}`, ip: '10.0.4.11' });
    }
    const e = DB.emp(code);
    if (e) { if (v('ae-email')) e.email = v('ae-email'); e.gender = { Female: 'F', Male: 'M' }[v('ae-gender')] || ''; }
    if (e && f.querySelector('#ae-laptop')?.checked) {
      const lt = DB.assets.find(a => a.type === 'Laptop' && a.status === 'In stock');
      if (lt) Object.assign(lt, { status: 'Reserved', holder: code, note: `For new joiner ${name}` });
    }
    UI.simulate(`${name} (${code}) added. Invite sent to ${p.email || 'the joiner'}`, () => caseId ? App.go('onboarding-case', caseId) : App.go('employee', code));
  });

  /* ================= Org chart ================= */
  function orgVisible(e, dept) {
    if (!dept) return true;
    if (e.dept === dept) return true;
    return kidsOf(e.code).some(k => orgVisible(k, dept));
  }
  const kidsOf = code => DB.employees.filter(x => x.manager === code && x.status !== 'Exited');
  function countAll(code) { return kidsOf(code).reduce((n, k) => n + 1 + countAll(k.code), 0); }
  function orgNode(e, depth) {
    const dept = S.orgDept;
    const kids = kidsOf(e.code).filter(k => orgVisible(k, dept));
    const collapsed = S.orgCollapsed.has(e.code);
    const dim = dept && e.dept !== dept;
    const node = `<div class="org-node ${dim ? 'dim' : ''} ${isSelf(e.code) ? 'me' : ''}" data-go="employee--${e.code}" role="link" tabindex="0" title="Open ${esc(e.name)}">${UI.avatar(e, 'md')}<div><div class="nm">${esc(e.name)}</div><div class="t">${esc(e.designation)}</div><div class="t">${esc(DB.dept(e.dept).name)}${e.status !== 'Active' ? ` ${UI.badge(e.status)}` : ''}</div></div></div>`;
    const tg = kids.length ? `<button type="button" class="people-org-tg" data-action="people-org-toggle" data-code="${e.code}" aria-expanded="${!collapsed}">${UI.icon(collapsed ? 'chevron-down' : 'chevron-up')}${collapsed ? `${kids.length} reports` : 'Hide'}</button>` : '';
    const sub = kids.length && !collapsed ? `<div class="org-kids">${kids.map(k => `<div class="org-branch">${orgNode(k, depth + 1)}</div>`).join('')}</div>` : '';
    return `<div class="tree">${node}${tg}${sub}</div>`;
  }
  function defaultCollapsed() {
    const set = new Set();
    DB.employees.forEach(e => { if (e.code !== 'S1' && kidsOf(e.code).length) set.add(e.code); });
    // keep the viewer's own branch open so they can find themselves
    let m = App.me && App.me.manager, g = 0;
    while (m && g++ < 10) { set.delete(m); m = DB.emp(m).manager; }
    return set;
  }

  App.route('org-chart', {
    title: 'Org chart',
    render() {
      if (!S.orgCollapsed) S.orgCollapsed = defaultCollapsed();
      const root = DB.emp('S1');
      const total = countAll('S1') + 1;
      const dOpts = [{ value: '', label: 'All departments' }].concat(DB.departments.map(d => ({ value: d.id, label: d.name })));
      return UI.pageHead({ title: 'Org chart', sub: `${total} people, ${DB.departments.length} departments. Click anyone to open their profile.`,
        actions: `<button class="btn" data-action="people-org-all">${UI.icon('unfold-vertical')}Expand all</button><button class="btn" data-action="people-org-none">${UI.icon('fold-vertical')}Collapse all</button>` })
        + `<div class="toolbar">${UI.select('org-dept', dOpts, S.orgDept)}<button class="btn" data-action="people-org-me">${UI.icon('locate-fixed')}Find me</button><span class="small muted">${S.orgDept ? 'Showing people in this department and the managers above them' : 'Scroll sideways inside the chart to see every team'}</span></div>`
        + `<div class="people-org-wrap" id="org-wrap"><div class="people-org">${orgNode(root, 0)}</div></div>`
        + `<div class="grid g3 mt">${DB.departments.slice(0, 9).map(d => { const n = DB.employees.filter(e => e.dept === d.id && e.status !== 'Exited').length; return `<div class="card" style="cursor:pointer" data-action="people-org-dept" data-dept="${d.id}"><div class="card-b row between"><div>${UI.person(d.head, d.name, { nolink: true })}</div><span class="badge">${n}</span></div></div>`; }).join('')}</div>`;
    },
    after(root) {
      root.querySelector('#org-dept').addEventListener('change', ev => {
        S.orgDept = ev.target.value;
        if (S.orgDept) S.orgCollapsed = new Set();
        App.refresh();
      });
      const wrap = root.querySelector('#org-wrap');
      // center the chart on the top node initially
      const me = wrap.querySelector('.org-node.me');
      if (me && !S.orgDept) {
        const wr = wrap.getBoundingClientRect(), r = me.getBoundingClientRect();
        wrap.scrollLeft += (r.left + r.width / 2) - (wr.left + wr.width / 2);
      } else wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) / 2;
      root.querySelectorAll('.org-node').forEach(n => n.addEventListener('keydown', ev => { if (ev.key === 'Enter') App.go(n.dataset.go); }));
    },
  });
  App.action('people-org-toggle', el => { const c = el.dataset.code; S.orgCollapsed.has(c) ? S.orgCollapsed.delete(c) : S.orgCollapsed.add(c); keepScroll(); });
  App.action('people-org-all', () => { S.orgCollapsed = new Set(); keepScroll(); });
  App.action('people-org-none', () => { S.orgCollapsed = new Set(DB.employees.filter(e => kidsOf(e.code).length && e.code !== 'S1').map(e => e.code)); keepScroll(); });
  App.action('people-org-dept', el => { S.orgDept = el.dataset.dept; S.orgCollapsed = new Set(); App.refresh(); });
  App.action('people-org-me', () => {
    S.orgDept = ''; S.orgCollapsed = defaultCollapsed(); App.refresh();
    const n = document.querySelector('.org-node.me');
    if (n) { const w = document.getElementById('org-wrap'); w.scrollTop += n.getBoundingClientRect().top - w.getBoundingClientRect().top - 60; UI.toast('You are highlighted in gold', 'locate-fixed'); }
  });
  function keepScroll() {
    const w = document.getElementById('org-wrap'); const x = w ? w.scrollLeft : 0, y = w ? w.scrollTop : 0;
    App.refresh();
    const w2 = document.getElementById('org-wrap'); if (w2) { w2.scrollLeft = x; w2.scrollTop = y; }
  }
})();
