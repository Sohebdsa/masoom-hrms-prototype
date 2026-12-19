/* admin module: settings, audit log, data privacy and API */
(function () {
  /* Forms use data-submit (not data-action) so clicks inside a form do not trigger the action; handled on submit in capture phase. */
  if (!window.__formSubmitGuard) {
    window.__formSubmitGuard = true;
    document.addEventListener('submit', ev => {
      const f = ev.target, n = f.dataset && f.dataset.submit;
      if (!n) return;
      ev.preventDefault(); ev.stopPropagation();
      try { App.actions[n] && App.actions[n](f, ev); } catch (err) { console.error(err); UI.toast('Error: ' + err.message, 'alert-triangle'); }
    }, true);
  }
  document.head.insertAdjacentHTML('beforeend', `<style>
    .admin-tabs .tabs a{flex:none}
    .admin-matrix{overflow-x:auto}
    .admin-matrix table{min-width:760px}
    .admin-matrix th,.admin-matrix td{text-align:center;white-space:nowrap}
    .admin-matrix th:first-child,.admin-matrix td:first-child{text-align:left;position:sticky;left:0;background:var(--panel);z-index:1}
    .admin-matrix th:first-child{background:var(--panel-2)}
    .admin-mk{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:6px;font-size:11px;font-weight:700;margin:0 1px}
    .admin-mk.v{background:var(--blue-soft);color:var(--blue)}
    .admin-mk.e{background:var(--amber-soft);color:var(--amber)}
    .admin-mk.a{background:var(--green-soft);color:var(--green)}
    .admin-mk.o{background:var(--grey-soft);color:var(--muted)}
    .admin-chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
    .admin-chip{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:20px;background:var(--plum-soft);color:var(--primary);font-size:13px;font-weight:600}
    .admin-chip .n{width:18px;height:18px;border-radius:50%;background:var(--primary);color:var(--primary-ink);display:grid;place-items:center;font-size:11px}
    .admin-sw{position:relative;display:inline-block;width:38px;height:22px;flex:none}
    .admin-sw input{opacity:0;width:0;height:0;position:absolute}
    .admin-sw span{position:absolute;inset:0;border-radius:22px;background:var(--grey-soft);border:1px solid var(--line);cursor:pointer;transition:background .15s}
    .admin-sw span::after{content:"";position:absolute;width:16px;height:16px;left:2px;top:2px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.3);transition:transform .15s}
    .admin-sw input:checked + span{background:var(--green);border-color:var(--green)}
    .admin-sw input:checked + span::after{transform:translateX(16px)}
    .admin-sw input:disabled + span{opacity:.5;cursor:not-allowed}
    .admin-sw input:focus-visible + span{outline:2px solid var(--gold);outline-offset:2px}
    .admin-pre{background:var(--panel-2);border:1px solid var(--line);border-radius:8px;padding:14px;font:12.5px/1.55 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;overflow:auto;max-height:420px;margin:0;white-space:pre}
    .admin-code{font:12.5px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;background:var(--panel-2);border:1px solid var(--line);padding:1px 6px;border-radius:5px;word-break:break-all}
    .admin-perm-grid{display:grid;grid-template-columns:minmax(0,1fr) repeat(3,64px);gap:6px 8px;align-items:center;font-size:13px}
    .admin-perm-grid .h{font-weight:600;color:var(--muted);font-size:12px;text-align:center}
    .admin-perm-grid label{display:flex;justify-content:center}
    .admin-filters{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;align-items:end}
    @media (max-width:900px){.admin-filters{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
    @media (max-width:600px){.admin-filters{grid-template-columns:minmax(0,1fr)}.admin-perm-grid{grid-template-columns:minmax(0,1fr) repeat(3,46px)}}
  </style>`);

  const esc = UI.esc;
  const labelTables = root => root.querySelectorAll('table.stack').forEach(t => {
    const hs = [...t.querySelectorAll('thead th')].map(th => th.textContent);
    t.querySelectorAll('tbody tr').forEach(tr => [...tr.children].forEach((td, i) => td.setAttribute('data-l', hs[i] || '')));
  });
  const sw = (id, on, attrs = '') => `<label class="admin-sw"><input type="checkbox" id="${id}" ${on ? 'checked' : ''} ${attrs}><span></span></label>`;
  const lock = (title, text) => UI.pageHead({ title }) + UI.card({ body: UI.empty(text, 'lock') });

  /* ---------------- extra demo data (module-local) ---------------- */
  const MODULES = ['Employee records', 'Personal data (restricted)', 'Attendance', 'Leave', 'Payroll', 'Reimbursements', 'Assets', 'Hiring', 'Performance', 'Projects and tasks', 'Dashboard', 'Settings and roles', 'Audit log'];
  /* o = own records only, v = view, e = edit, a = approve */
  if (!DB.permMatrix) DB.permMatrix = {
    'Employee': ['o', '', 'o', 'o', 'o', 'o', 'o', '', 'o', 'v', '', '', ''],
    'Reporting manager': ['v', '', 'va', 'va', 'o', 'va', 'o', 'v', 'vea', 'v', '', '', ''],
    'HR admin': ['ve', 've', 'vea', 'vea', '', 'v', 've', 'vea', 'vea', 'v', 'v', 'v', ''],
    'Payroll admin': ['v', 'v', 'v', 'v', 'vea', 'vea', '', '', '', 'v', 'v', '', ''],
    'Project manager': ['v', '', 'o', 'o', 'o', 'o', 'o', '', 'o', 'vea', '', '', ''],
    'Leadership': ['v', '', 'v', 'v', 'va', 'v', 'v', 'v', 'v', 'v', 'v', '', ''],
    'Super admin': ['ve', 've', 've', 've', 've', 've', 've', 've', 've', 've', 'v', 'vea', 'v'],
  };
  if (!DB.notifSettings) DB.notifSettings = [
    { event: 'Leave applied, approved or rejected', email: true },
    { event: 'Claim submitted or paid', email: true },
    { event: 'Attendance fix requested', email: true },
    { event: 'Payslip published', email: true },
    { event: 'Task assigned or due tomorrow', email: true },
    { event: 'Review cycle opened or due', email: true },
    { event: 'New joiner invite and onboarding steps', email: true },
    { event: 'Asset assigned or due for return', email: false },
    { event: 'Announcement posted', email: true },
    { event: 'Daily digest of pending approvals (9 AM)', email: false },
  ];
  if (!DB.apiKeys) DB.apiKeys = [
    { id: 'K1', name: 'Leadership dashboard', prefix: 'msk_live_7f3a', scope: 'Read only, de-identified', created: '2026-11-02', lastUsed: '2026-12-18 09:00', rotated: '2026-12-15', status: 'Active' },
    { id: 'K2', name: 'Claude (analysis and Q&A)', prefix: 'msk_live_c21d', scope: 'Read only, de-identified', created: '2026-11-20', lastUsed: '2026-12-17 16:42', rotated: '2026-11-20', status: 'Active' },
    { id: 'K3', name: 'Google Sheets donor report', prefix: 'msk_live_9b0e', scope: 'Read only, projects and headcount', created: '2026-08-10', lastUsed: '2026-12-01 07:30', rotated: '2026-08-10', status: 'Active' },
    { id: 'K4', name: 'Old M&E script', prefix: 'msk_live_41aa', scope: 'Read only, de-identified', created: '2025-12-01', lastUsed: '2026-06-30 22:10', rotated: '2025-12-01', status: 'Revoked' },
  ];
  if (!DB.auditMore) {
    DB.auditMore = true;
    DB.auditLog.push(
      { time: '2026-12-14 11:02', who: 'S19', action: 'Viewed bank details', record: 'Employee S29 (restricted)', ip: '10.0.4.19' },
      { time: '2026-12-13 15:30', who: 'S6', action: 'Changed approval chain', record: 'Reimbursement claim, added Payroll admin step', ip: '10.0.2.5' },
      { time: '2026-12-12 10:05', who: 'S18', action: 'Downloaded document', record: 'PAN for S41 (restricted)', ip: '10.0.4.12' },
      { time: '2026-12-11 19:40', who: 'S17', action: 'Checked in with location', record: 'Night school, Dharavi', ip: 'Mobile' },
      { time: '2026-12-10 09:15', who: 'S1', action: 'Approved payroll', record: 'PR-2026-11', ip: '10.0.1.3' },
      { time: '2026-12-09 14:22', who: 'S6', action: 'API key created', record: 'Claude (analysis and Q&A)', ip: '10.0.2.5' },
    );
  }

  const actionType = a => {
    if (/^Viewed|Downloaded/.test(a.action) && /restricted/i.test(a.record)) return 'Restricted data access';
    if (/Approved|Rejected/.test(a.action)) return 'Approval';
    if (/Exported/.test(a.action)) return 'Export';
    if (/API key/.test(a.action)) return 'API and keys';
    if (/role|chain|holiday|Created/i.test(a.action)) return 'Settings and records';
    return 'Activity';
  };
  const isRestricted = a => /restricted/i.test(a.record) || /bank|Aadhaar|PAN/i.test(a.action);

  /* ---------------- settings ---------------- */
  const TABS = [
    { id: 'roles', label: 'Roles and permissions', admin: true },
    { id: 'departments', label: 'Departments' },
    { id: 'locations', label: 'Locations' },
    { id: 'designations', label: 'Designations' },
    { id: 'approvals', label: 'Approval chains' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'language', label: 'Language', admin: true },
    { id: 'signin', label: 'Sign-in', admin: true },
  ];

  const mark = s => !s ? '<span class="muted">.</span>' : s === 'o' ? '<span class="admin-mk o" title="Own records only">O</span>'
    : s.split('').map(c => `<span class="admin-mk ${c}" title="${({ v: 'View', e: 'Edit', a: 'Approve' })[c]}">${c.toUpperCase()}</span>`).join('');

  function tabRoles() {
    const rs = DB.roles;
    return UI.card({
      title: 'Roles',
      flush: true,
      actions: `<button class="btn sm" data-action="admin-role-edit" data-role="">${UI.icon('plus')} New role</button>`,
      body: UI.table([
        { label: 'Role', render: r => `<div class="strong">${esc(r.name)}</div><div class="small muted">${esc(r.desc)}</div>` },
        { label: 'People', cls: 'num', render: r => r.users },
        { label: 'Key permissions', render: r => `<div class="admin-chips">${r.perms.slice(0, 4).map(p => `<span class="badge">${esc(p)}</span>`).join('')}${r.perms.length > 4 ? `<span class="small muted">+${r.perms.length - 4} more</span>` : ''}</div>` },
        { label: '', render: r => `<button class="btn sm" data-action="admin-role-edit" data-role="${esc(r.name)}">${UI.icon('pencil')} Edit</button>` },
      ], rs),
    }) + `<div class="mt"></div>` + UI.card({
      title: 'Permission matrix',
      actions: `<span class="small muted row">${mark('v')} View ${mark('e')} Edit ${mark('a')} Approve ${mark('o')} Own only</span>`,
      flush: true,
      body: `<div class="admin-matrix"><table><thead><tr><th>Module</th>${rs.map(r => `<th>${esc(r.name)}</th>`).join('')}</tr></thead><tbody>
        ${MODULES.map((m, i) => `<tr><td class="strong">${esc(m)}${i === 1 ? ` ${UI.icon('lock', 'ic-sm')}` : ''}</td>${rs.map(r => `<td>${mark((DB.permMatrix[r.name] || [])[i])}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div>`,
      foot: `<span class="small muted grow">Personal data access is always logged in the audit log. Only Payroll admin and Super admin see bank details.</span>`,
    });
  }

  function simpleTable(kind) {
    const emps = DB.active();
    if (kind === 'departments') {
      return UI.card({ title: `Departments (${DB.departments.length})`, flush: true, actions: `<button class="btn sm primary" data-action="admin-add" data-kind="department">${UI.icon('plus')} Add department</button>`,
        body: UI.table([
          { label: 'Department', render: d => `<span class="strong">${esc(d.name)}</span>` },
          { label: 'Code', render: d => `<span class="badge">${esc(d.id)}</span>` },
          { label: 'Head', render: d => d.head ? UI.person(d.head, '', { size: 'sm' }) : '<span class="muted">Not set</span>' },
          { label: 'People', cls: 'num', render: d => emps.filter(e => e.dept === d.id).length },
          { label: '', render: d => `<button class="btn sm ghost" data-action="admin-add" data-kind="department" data-name="${esc(d.name)}">${UI.icon('pencil')} Edit</button>` },
        ], DB.departments) });
    }
    if (kind === 'locations') {
      return UI.card({ title: `Locations (${DB.locations.length})`, flush: true, actions: `<button class="btn sm primary" data-action="admin-add" data-kind="location">${UI.icon('plus')} Add location</button>`,
        body: UI.table([
          { label: 'Location', render: l => `<div class="strong">${esc(l.name)}</div><div class="small muted">${esc(l.city)}</div>` },
          { label: 'Location head', render: l => UI.person(l.head, '', { size: 'sm' }) },
          { label: 'Attendance mode', render: l => ['FLD', 'NSK'].includes(l.id) ? UI.badge('Check in with location', 'blue') : UI.badge('Check in and out') },
          { label: 'People', cls: 'num', render: l => emps.filter(e => e.location === l.id).length },
          { label: '', render: l => `<button class="btn sm ghost" data-action="admin-add" data-kind="location" data-name="${esc(l.name)}">${UI.icon('pencil')} Edit</button>` },
        ], DB.locations),
        foot: `<span class="small muted grow">Location is captured only at check in and check out, never tracked in between.</span>` });
    }
    const rows = DB.designations.map(d => ({ name: d, n: emps.filter(e => e.designation === d).length, dept: [...new Set(emps.filter(e => e.designation === d).map(e => DB.dept(e.dept).name))].join(', ') }));
    return UI.card({ title: `Designations (${rows.length})`, flush: true, actions: `<button class="btn sm primary" data-action="admin-add" data-kind="designation">${UI.icon('plus')} Add designation</button>`,
      body: UI.table([
        { label: 'Designation', render: r => `<span class="strong">${esc(r.name)}</span>` },
        { label: 'Used in', render: r => r.dept ? esc(r.dept) : '<span class="muted">Not used yet</span>' },
        { label: 'People', cls: 'num', render: r => r.n },
      ], rows) });
  }

  function tabApprovals() {
    return UI.card({ title: 'Approval chains', flush: true,
      body: DB.approvalChains.map((c, i) => `<div class="list-item" style="flex-wrap:wrap">
        <div style="flex:1 1 200px"><div class="strong">${esc(c.type)}</div>${c.note ? `<div class="small muted">${esc(c.note)}</div>` : ''}</div>
        <div class="admin-chips" style="flex:2 1 260px">${c.steps.map((s, j) => `${j ? UI.icon('chevron-right', 'ic-sm') : ''}<span class="admin-chip"><span class="n">${j + 1}</span>${esc(s)}</span>`).join('')}</div>
        <button class="btn sm" data-action="admin-chain-edit" data-i="${i}">${UI.icon('pencil')} Edit</button></div>`).join(''),
      foot: `<span class="small muted grow">If an approver is on leave, items go to their own manager after 2 working days.</span>` });
  }

  function tabNotifications() {
    return UI.card({ title: 'Notifications', flush: true,
      actions: `<span class="badge green">Email on</span> <span class="badge plum">WhatsApp: Later</span>`,
      body: `<div class="table-wrap"><table class="stack"><thead><tr><th>Event</th><th>Email</th><th>WhatsApp</th></tr></thead><tbody>
        ${DB.notifSettings.map((n, i) => `<tr><td>${esc(n.event)}</td><td>${sw('admin-n-' + i, n.email, `data-i="${i}" class="admin-notif"`)}</td><td>${sw('admin-w-' + i, false, 'disabled')} <span class="badge plum">Later</span></td></tr>`).join('')}
      </tbody></table></div>`,
      foot: `<span class="small muted grow">Emails go from hrms@masoom.example. WhatsApp alerts need a verified business number and come in a later phase.</span>` });
  }

  function tabLanguage() {
    const langs = [['English', 'English', true], ['Hindi', 'हिन्दी', false], ['Marathi', 'मराठी', false]];
    return UI.card({ title: 'Language', flush: true,
      body: langs.map(([n, native, on]) => `<div class="list-item"><div class="grow"><div class="strong">${n} <span class="muted">${native}</span></div><div class="small muted">${on ? 'Default for all screens, emails and payslips' : 'Translations of screens and payslips planned'}</div></div>${on ? UI.badge('On', 'green') : UI.badge('Later', 'plum')}${sw('admin-lang-' + n, on, 'disabled')}</div>`).join(''),
      foot: `<span class="small muted grow">Field staff asked for Marathi first. Translation is planned after the first rollout.</span>` });
  }

  function tabSignin() {
    return UI.card({ title: 'Sign-in', body: `
      <div class="list-item" style="padding:0 0 14px">${UI.icon('key-round')}<div class="grow"><div class="strong">Sign in with Google Workspace</div><div class="small muted">Staff use their masoom.example Google account. No separate password.</div></div>${UI.badge('On', 'green')}${sw('admin-g', true)}</div>
      <div class="list-item" style="padding:14px 0">${UI.icon('smartphone')}<div class="grow"><div class="strong">Mobile OTP sign-in</div><div class="small muted">For field staff without a Google account</div></div>${UI.badge('Later', 'plum')}${sw('admin-otp', false, 'disabled')}</div>
      <div class="list-item" style="padding:14px 0">${UI.icon('shield')}<div class="grow"><div class="strong">Two-step verification for HR, payroll and super admin</div><div class="small muted">Enforced through Google Workspace</div></div>${sw('admin-2sv', true)}</div>
      <div class="banner mt small">${UI.icon('info')}<div><b>Assumption:</b> every staff member, including field coordinators and teacher trainers, has a Masoom Google Workspace account. When someone is offboarded, turning off their Google account also blocks HRMS access.</div></div>` });
  }

  App.route('settings', {
    title: 'Settings',
    render(params) {
      if (!App.can('admin', 'hr')) return lock('Settings', 'Settings are available to HR admins and super admins.');
      const tabs = TABS.filter(t => App.role === 'admin' || !t.admin);
      const tab = tabs.find(t => t.id === params[0]) ? params[0] : tabs[0].id;
      const body = { roles: tabRoles, departments: () => simpleTable('departments'), locations: () => simpleTable('locations'), designations: () => simpleTable('designations'), approvals: tabApprovals, notifications: tabNotifications, language: tabLanguage, signin: tabSignin }[tab]();
      return UI.pageHead({ title: 'Settings', sub: App.role === 'admin' ? 'Organisation setup, roles and access' : 'Organisation setup. Roles, language and sign-in are managed by the super admin.' }) +
        `<div class="admin-tabs">${UI.tabs(tabs.map(t => ({ id: t.id, label: t.label, href: '#settings--' + t.id })), tab)}</div>` + body;
    },
    after(root) {
      labelTables(root);
      root.querySelectorAll('.admin-notif').forEach(cb => cb.addEventListener('change', () => {
        const n = DB.notifSettings[+cb.dataset.i]; n.email = cb.checked;
        UI.toast(`Email ${cb.checked ? 'on' : 'off'}: ${n.event}`);
      }));
      ['admin-g', 'admin-2sv'].forEach(id => { const cb = root.querySelector('#' + id); cb && cb.addEventListener('change', () => { cb.checked = true; UI.toast('This must stay on for the pilot. Contact support to change it.', 'info'); }); });
    },
  });

  App.action('admin-role-edit', el => {
    const name = el.dataset.role;
    const r = DB.roles.find(x => x.name === name) || { name: '', desc: '', users: 0, perms: [] };
    const m = DB.permMatrix[r.name] || MODULES.map(() => '');
    UI.modal({
      title: name ? `Edit role: ${name}` : 'New role', wide: true,
      body: `<form id="f-role" data-submit="admin-role-save" data-role="${esc(name)}">
        <div class="grid g2">${UI.field('Role name', `<input id="role-name" value="${esc(r.name)}" required>`)}${UI.field('People with this role', `<input value="${r.users}" disabled>`)}</div>
        ${UI.field('Description', `<textarea id="role-desc">${esc(r.desc)}</textarea>`)}
        <div class="admin-perm-grid"><span class="h" style="text-align:left">Module</span><span class="h">View</span><span class="h">Edit</span><span class="h">Approve</span>
        ${MODULES.map((mod, i) => `<span>${esc(mod)}</span>${['v', 'e', 'a'].map(c => `<label><input type="checkbox" name="p${i}${c}" ${(m[i] || '').includes(c) || (c === 'v' && m[i] === 'o') ? 'checked' : ''} aria-label="${({ v: 'View', e: 'Edit', a: 'Approve' })[c]} ${esc(mod)}"></label>`).join('')}`).join('')}
        </div>
        <div class="small muted mt">Changes apply at next sign-in and are recorded in the audit log.</div></form>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-role">Save role</button>`,
    });
  });
  App.action('admin-role-save', form => {
    const old = form.dataset.role;
    const nm = form.querySelector('#role-name').value.trim() || 'New role';
    const desc = form.querySelector('#role-desc').value.trim();
    const marks = MODULES.map((_, i) => ['v', 'e', 'a'].filter(c => form.querySelector(`[name=p${i}${c}]`).checked).join(''));
    let r = DB.roles.find(x => x.name === old);
    if (!r) { r = { name: nm, users: 0, desc, perms: MODULES.filter((_, i) => marks[i]) }; DB.roles.push(r); }
    if (old && old !== nm) delete DB.permMatrix[old];
    r.name = nm; r.desc = desc; DB.permMatrix[nm] = marks;
    DB.auditLog.unshift({ time: DB.today + ' 11:30', who: App.me.code, action: 'Changed role', record: `Permissions for ${nm}`, ip: '10.0.2.5' });
    UI.simulate(`Role "${nm}" saved`, App.refresh);
  });

  const addDefs = {
    department: { title: 'department', fields: () => UI.field('Department name', '<input id="ad-name" required>') + UI.field('Short code', '<input id="ad-code" maxlength="5" placeholder="e.g. FUND">') + UI.field('Head of department', UI.select('ad-head', UI.empOptions())) },
    location: { title: 'location', fields: () => UI.field('Location name', '<input id="ad-name" required>') + UI.field('City', '<input id="ad-city" required>') + UI.field('Location head', UI.select('ad-head', UI.empOptions())) + UI.field('Attendance mode', UI.select('ad-mode', ['Check in and out', 'Check in and out with location'])) },
    designation: { title: 'designation', fields: () => UI.field('Designation', '<input id="ad-name" required>') + UI.field('Default department', UI.select('ad-dept', DB.departments.map(d => ({ value: d.id, label: d.name })))) },
  };
  App.action('admin-add', el => {
    const k = el.dataset.kind, d = addDefs[k], editing = el.dataset.name;
    UI.modal({
      title: `${editing ? 'Edit' : 'Add'} ${d.title}`,
      body: `<form id="f-admin-add" data-submit="admin-add-save" data-kind="${k}" data-edit="${esc(editing || '')}">${d.fields()}</form>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-admin-add">${editing ? 'Save' : 'Add'}</button>`,
      onOpen: m => {
        if (!editing) return;
        const n = m.querySelector('#ad-name'); n.value = editing;
        const src = k === 'department' ? DB.departments.find(x => x.name === editing) : DB.locations.find(x => x.name === editing);
        if (src) { m.querySelector('#ad-head').value = src.head; if (k === 'department') m.querySelector('#ad-code').value = src.id; else m.querySelector('#ad-city').value = src.city; }
      },
    });
  });
  App.action('admin-add-save', form => {
    const k = form.dataset.kind, edit = form.dataset.edit;
    const v = id => form.querySelector('#' + id)?.value.trim();
    const name = v('ad-name');
    if (k === 'department') {
      const ex = DB.departments.find(x => x.name === edit);
      if (ex) Object.assign(ex, { name, head: v('ad-head') });
      else DB.departments.push({ id: (v('ad-code') || name.slice(0, 4)).toUpperCase(), name, head: v('ad-head') });
    } else if (k === 'location') {
      const ex = DB.locations.find(x => x.name === edit);
      if (ex) Object.assign(ex, { name, city: v('ad-city'), head: v('ad-head') });
      else DB.locations.push({ id: 'L' + DB.locations.length, name, city: v('ad-city'), head: v('ad-head') });
    } else if (!DB.designations.includes(name)) DB.designations.push(name);
    UI.simulate(`${name} ${edit ? 'updated' : 'added'}`, App.refresh);
  });

  const STEP_OPTS = ['None', 'Self', 'Reporting manager', 'HR admin', 'Payroll admin', 'Project manager', 'Leadership', 'Super admin'];
  App.action('admin-chain-edit', el => {
    const c = DB.approvalChains[+el.dataset.i];
    UI.modal({
      title: `Approval chain: ${c.type}`,
      body: `<form id="f-chain" data-submit="admin-chain-save" data-i="${el.dataset.i}">
        ${[0, 1, 2].map(j => UI.field(`Step ${j + 1}`, UI.select('ch-' + j, j === 0 ? STEP_OPTS.slice(1) : STEP_OPTS, c.steps[j] || 'None'))).join('')}
        ${UI.field('Extra rule', `<input id="ch-note" value="${esc(c.note || '')}" placeholder="e.g. Over 10,000 also goes to Leadership">`)}
        <label class="row small"><input type="checkbox" id="ch-esc" checked> Escalate to the approver's manager after 2 working days</label></form>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-chain">Save chain</button>`,
    });
  });
  App.action('admin-chain-save', form => {
    const c = DB.approvalChains[+form.dataset.i];
    c.steps = [0, 1, 2].map(j => form.querySelector('#ch-' + j).value).filter(s => s !== 'None');
    c.note = form.querySelector('#ch-note').value.trim() || undefined;
    DB.auditLog.unshift({ time: DB.today + ' 11:32', who: App.me.code, action: 'Changed approval chain', record: c.type, ip: '10.0.2.5' });
    UI.simulate(`Approval chain for ${c.type} saved`, App.refresh);
  });

  /* ---------------- audit log ---------------- */
  App.route('audit-log', {
    title: 'Audit log',
    render() {
      if (!App.can('admin')) return lock('Audit log', 'The audit log is available to super admins.');
      const people = [...new Set(DB.auditLog.map(a => a.who))];
      const types = [...new Set(DB.auditLog.map(actionType))].sort();
      const restricted = DB.auditLog.filter(isRestricted).length;
      return UI.pageHead({ title: `${restricted} restricted data accesses in the last 7 days`, sub: 'Every view of personal data, approval, export and settings change is recorded and cannot be edited.',
        actions: `<button class="btn" data-action="admin-audit-export">${UI.icon('download')} Export CSV</button>` }) +
        `<div class="card mb"><div class="card-b admin-filters">
          ${UI.field('Person', UI.select('al-who', [{ value: '', label: 'Everyone' }, ...people.map(c => ({ value: c, label: `${DB.emp(c).name} (${c})` }))]))}
          ${UI.field('Action type', UI.select('al-type', [{ value: '', label: 'All actions' }, ...types]))}
          ${UI.field('Search', '<div class="input-search">' + UI.icon('search') + '<input id="al-q" placeholder="Record, action or IP"></div>')}
          <label class="field row" style="align-items:center;gap:8px;flex-direction:row">${sw('al-res', false)}<span class="small strong">Restricted data access only</span></label>
        </div></div>
        <div class="card"><div class="card-h"><h3 id="al-count"></h3><span class="small muted">Retained for 3 years</span></div><div class="card-b flush" id="al-body"></div></div>`;
    },
    after(root) {
      const body = root.querySelector('#al-body');
      if (!body) return;
      const draw = () => {
        const who = root.querySelector('#al-who').value, type = root.querySelector('#al-type').value;
        const q = root.querySelector('#al-q').value.trim().toLowerCase(), res = root.querySelector('#al-res').checked;
        const rows = DB.auditLog.slice().sort((a, b) => b.time.localeCompare(a.time))
          .filter(a => (!who || a.who === who) && (!type || actionType(a) === type) && (!res || isRestricted(a)) && (!q || (a.action + ' ' + a.record + ' ' + a.ip).toLowerCase().includes(q)));
        root.querySelector('#al-count').textContent = `${rows.length} ${rows.length === 1 ? 'entry' : 'entries'}`;
        body.innerHTML = UI.table([
          { label: 'Time', render: a => `<span class="strong">${UI.dateShort(a.time)}</span> <span class="muted">${a.time.slice(11)}</span>` },
          { label: 'Person', render: a => UI.person(a.who, DB.emp(a.who).role, { size: 'sm' }) },
          { label: 'Action', render: a => `${esc(a.action)}${isRestricted(a) ? ' ' + UI.badge('Restricted', 'red') : ''}` },
          { label: 'Record', render: a => esc(a.record) },
          { label: 'Type', render: a => `<span class="small muted">${esc(actionType(a))}</span>` },
          { label: 'IP or device', render: a => `<span class="admin-code">${esc(a.ip)}</span>` },
        ], rows, { empty: 'No entries match these filters' });
        labelTables(body); App.icons();
      };
      root.querySelectorAll('#al-who,#al-type,#al-res').forEach(x => x.addEventListener('change', draw));
      root.querySelector('#al-q').addEventListener('input', draw);
      draw();
    },
  });
  App.action('admin-audit-export', () => {
    const n = document.querySelectorAll('#al-body tbody tr').length;
    DB.auditLog.unshift({ time: DB.today + ' 11:40', who: App.me.code, action: 'Exported audit log', record: `${n} entries`, ip: '10.0.2.5' });
    UI.toast(`Exported ${n} entries to audit_log_18_Dec_2026.csv (simulated). The export itself is logged.`);
  });

  /* ---------------- data privacy and API ---------------- */
  const SAMPLE_FULL = { code: 'S21', name: 'Priya Nair', phone: '+91 9822...', email: 'priya.nair@masoom.example' };
  function sampleJson() {
    const emps = DB.active().filter(e => e.dept === 'PROG').slice(8, 11).map(e => ({ code: e.code, name: e.name, department: DB.dept(e.dept).name, designation: e.designation, location: DB.loc(e.location).name, employment_type: e.type, status: e.status, joined: e.joinDate }));
    return JSON.stringify({ endpoint: 'GET /api/v1/employees?department=PROG&limit=3', generated_at: '2026-12-18T09:00:00+05:30', removed_fields: ['phone', 'email', 'dob', 'address', 'bank', 'pan', 'aadhaar', 'emergency_contact', 'salary'], data: emps, next_cursor: 'eyJvZmZzZXQiOjN9' }, null, 2);
  }

  App.route('data-api', {
    title: 'Data privacy and API',
    render() {
      if (!App.can('admin')) return lock('Data privacy and API', 'This page is available to super admins.');
      const field = DB.active().filter(e => ['FLD', 'NSK'].includes(e.location));
      const consented = field.length - 2;
      const dpdp = DB.policies.find(p => /DPDP/.test(p.name));
      const total = DB.active().length;
      const restrictedViews = DB.auditLog.filter(isRestricted).length;
      const endpoints = [
        ['GET', '/api/v1/headcount', 'Headcount by department, location and type'],
        ['GET', '/api/v1/employees', 'Directory with personal fields removed'],
        ['GET', '/api/v1/attendance/summary?date=', 'Counts by status, no coordinates'],
        ['GET', '/api/v1/leave/summary', 'Leave taken and balances by type'],
        ['GET', '/api/v1/payroll/cost-summary', 'Monthly totals only, no individual salaries'],
        ['GET', '/api/v1/projects', 'Projects, progress, budget used'],
        ['GET', '/api/v1/hiring/funnel', 'Candidates by stage, no contact details'],
      ];
      return UI.pageHead({ title: 'Personal data stays locked, dashboards get de-identified data', sub: 'How Masoom HRMS follows the Digital Personal Data Protection Act, 2023 (DPDP)' }) +
        `<div class="grid g4 keep mb">
          ${UI.stat({ label: 'Restricted tables', value: 2, sub: 'Encrypted at rest' })}
          ${UI.stat({ label: 'Restricted views this week', value: restrictedViews, sub: 'All logged', go: 'audit-log' })}
          ${UI.stat({ label: 'Location consent', value: `${consented} of ${field.length}`, sub: 'Field staff', hl: true })}
          ${UI.stat({ label: 'Active API keys', value: DB.apiKeys.filter(k => k.status === 'Active').length, sub: 'All read only' })}
        </div>
        <div class="grid g2 mb">
          ${UI.card({ title: 'Restricted tables', flush: true, body: UI.table([
            { label: 'Table', render: r => `<span class="admin-code">${r[0]}</span>` },
            { label: 'Holds', render: r => esc(r[1]) },
            { label: 'Who can read', render: r => esc(r[2]) },
          ], [
            ['EmployeePersonal', 'Date of birth, address, emergency contact, bank account, IFSC, PAN, Aadhaar (last 4 digits only)', 'HR admin, Payroll admin (bank), Super admin'],
            ['EmployeeDocument', 'Uploaded ID proofs, PAN card, education and HR letters', 'HR admin, the employee themselves'],
          ]), foot: `<span class="small muted grow">${UI.icon('lock', 'ic-sm')} Encrypted with a separate key. Every read is written to the audit log with person, time and IP.</span>` })}
          ${UI.card({ title: 'Our approach', body: `
            <div class="check done"><span class="box">${UI.icon('check', 'ic-sm')}</span><div><div class="strong">Collect only what payroll and compliance need</div><div class="small muted">No religion, caste or health data is stored.</div></div></div>
            <div class="check done"><span class="box">${UI.icon('check', 'ic-sm')}</span><div><div class="strong">Access by role</div><div class="small muted">Managers and project managers never see personal fields. Values are masked until someone clicks Reveal.</div></div></div>
            <div class="check done"><span class="box">${UI.icon('check', 'ic-sm')}</span><div><div class="strong">Every access is logged</div><div class="small muted">Reveal, download and export all appear in the <a href="#audit-log">audit log</a>.</div></div></div>
            <div class="check done"><span class="box">${UI.icon('check', 'ic-sm')}</span><div><div class="strong">Location only at check in and check out</div><div class="small muted">One point is stored per check in and per check out, with consent. No background tracking.</div></div></div>
            <div class="check done"><span class="box">${UI.icon('check', 'ic-sm')}</span><div><div class="strong">Read-only API with personal fields removed</div><div class="small muted">Dashboards and Claude only get de-identified data.</div></div></div>` })}
        </div>
        <div class="grid g2 mb">
          ${UI.card({ title: 'Read-only API endpoints', flush: true, actions: UI.badge('Read only', 'green'),
            body: endpoints.map(e => `<div class="list-item"><span class="badge blue">${e[0]}</span><div class="grow"><div class="admin-code">${esc(e[1])}</div><div class="small muted mt-s">${esc(e[2])}</div></div></div>`).join(''),
            foot: `<span class="small muted grow">No endpoint can write data. Requests are rate limited to 60 per minute per key.</span>` })}
          ${UI.card({ title: 'Sample response', actions: `<button class="btn sm" data-action="admin-copy-json">${UI.icon('copy')} Copy</button>`,
            body: `<div class="small muted mb">Phone and email are stripped before the response leaves the server. A record like <span class="admin-code">${esc(JSON.stringify(SAMPLE_FULL))}</span> is returned without those fields.</div><pre class="admin-pre" id="admin-json">${esc(sampleJson())}</pre>` })}
        </div>
        ${UI.card({ title: 'API keys', flush: true, actions: `<button class="btn sm primary" data-action="admin-key-new">${UI.icon('plus')} New key</button>`,
          body: UI.table([
            { label: 'Name', render: k => `<div class="strong">${esc(k.name)}</div><div class="small muted">${esc(k.scope)}</div>` },
            { label: 'Key', render: k => `<span class="admin-code">${esc(k.prefix)}...</span>` },
            { label: 'Last used', render: k => `${UI.dateShort(k.lastUsed)} <span class="muted small">${k.lastUsed.slice(11)}</span>` },
            { label: 'Rotated', render: k => UI.date(k.rotated) },
            { label: 'Status', render: k => UI.badge(k.status, k.status === 'Active' ? 'green' : 'red') },
            { label: '', render: k => k.status === 'Active' ? `<div class="row" style="flex-wrap:nowrap"><button class="btn sm" data-action="admin-key-rotate" data-id="${k.id}">${UI.icon('refresh-cw')} Rotate</button><button class="btn sm danger" data-action="admin-key-revoke" data-id="${k.id}">Revoke</button></div>` : '<span class="small muted">Revoked</span>' },
          ], DB.apiKeys) })}
        <div class="mt"></div>
        ${UI.card({ title: 'Consent records', flush: true, body: UI.table([
          { label: 'Consent', render: r => `<span class="strong">${esc(r[0])}</span>` },
          { label: 'Given', render: r => `${r[1]} of ${r[2]}<div style="max-width:200px" class="mt-s">${UI.progress(r[1] / r[2] * 100, r[1] === r[2] ? 'green' : 'gold')}</div>` },
          { label: 'Asked at', render: r => esc(r[3]) },
          { label: '', render: r => r[1] < r[2] ? `<button class="btn sm" data-action="admin-consent-remind" data-c="${esc(r[0])}" data-n="${r[2] - r[1]}">${UI.icon('mail')} Remind ${r[2] - r[1]}</button>` : UI.badge('Complete', 'green') },
        ], [
          ['Privacy notice (DPDP)', total - 3, total, 'First sign-in'],
          ['Location at check in and out', consented, field.length, 'First check in on mobile'],
          ['Data privacy policy acknowledgement', dpdp ? dpdp.ack : 12, total, 'Policy library'],
          ['Photo use in donor reports', 31, total, 'Onboarding, optional'],
        ]), foot: `<span class="small muted grow">Staff can withdraw consent from their profile at any time. Withdrawal stops location capture from the next check in.</span>` })}`;
    },
    after: labelTables,
  });

  App.action('admin-copy-json', () => { try { navigator.clipboard.writeText(document.getElementById('admin-json').textContent); } catch (e) { /* ignore */ } UI.toast('Sample JSON copied'); });
  App.action('admin-key-rotate', el => {
    const k = DB.apiKeys.find(x => x.id === el.dataset.id);
    UI.modal({ title: `Rotate key: ${k.name}`,
      body: `<p>A new key will be created. The old key keeps working for 24 hours so you can update ${esc(k.name)}.</p><div class="banner mt small">${UI.icon('info')}<div>The new key is shown once. Store it in the password manager.</div></div>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" data-action="admin-key-rotate-go" data-id="${k.id}">Rotate key</button>` });
  });
  App.action('admin-key-rotate-go', el => {
    const k = DB.apiKeys.find(x => x.id === el.dataset.id);
    k.prefix = 'msk_live_' + Math.random().toString(16).slice(2, 6); k.rotated = DB.today;
    DB.auditLog.unshift({ time: DB.today + ' 11:45', who: App.me.code, action: 'API key rotated', record: k.name, ip: '10.0.2.5' });
    UI.simulate(`Key rotated for ${k.name}. Old key expires in 24 hours.`, App.refresh);
  });
  App.action('admin-key-revoke', el => {
    const k = DB.apiKeys.find(x => x.id === el.dataset.id);
    UI.modal({ title: `Revoke key: ${k.name}`, body: `<p>${esc(k.name)} will stop working immediately. This cannot be undone.</p>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" data-action="admin-key-revoke-go" data-id="${k.id}">Revoke now</button>` });
  });
  App.action('admin-key-revoke-go', el => {
    const k = DB.apiKeys.find(x => x.id === el.dataset.id);
    k.status = 'Revoked';
    DB.auditLog.unshift({ time: DB.today + ' 11:46', who: App.me.code, action: 'API key revoked', record: k.name, ip: '10.0.2.5' });
    UI.simulate(`${k.name} key revoked`, App.refresh);
  });
  App.action('admin-key-new', () => UI.modal({ title: 'New read-only API key',
    body: `<form id="f-key" data-submit="admin-key-create">${UI.field('Used by', '<input id="k-name" required placeholder="e.g. Board report sheet">')}${UI.field('Scope', UI.select('k-scope', ['Read only, de-identified', 'Read only, projects and headcount', 'Read only, payroll totals']))}<div class="small muted">Keys can never read EmployeePersonal or EmployeeDocument.</div></form>`,
    foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-key">Create key</button>` }));
  App.action('admin-key-create', form => {
    const name = form.querySelector('#k-name').value.trim();
    DB.apiKeys.unshift({ id: 'K' + (DB.apiKeys.length + 1), name, prefix: 'msk_live_' + Math.random().toString(16).slice(2, 6), scope: form.querySelector('#k-scope').value, created: DB.today, lastUsed: DB.today + ' 11:50', rotated: DB.today, status: 'Active' });
    DB.auditLog.unshift({ time: DB.today + ' 11:50', who: App.me.code, action: 'API key created', record: name, ip: '10.0.2.5' });
    UI.simulate(`Key created for ${name}`, App.refresh);
  });
  App.action('admin-consent-remind', el => UI.toast(`Reminder emailed to ${el.dataset.n} people for: ${el.dataset.c}`, 'mail'));
})();
