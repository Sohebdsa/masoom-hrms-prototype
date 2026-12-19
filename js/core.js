/* Masoom HRMS prototype: app shell, router, UI helpers. No backend: every action is simulated. */
(function () {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const parse = s => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };

  /* ================= UI helpers (use these in every module) ================= */
  const UI = {
    esc,
    icon: (name, cls = '') => `<i data-lucide="${name}" class="${cls}"></i>`,
    money: n => '\u20B9' + Math.round(Number(n) || 0).toLocaleString('en-IN'),
    num: n => Number(n || 0).toLocaleString('en-IN'),
    parse,
    date: s => { if (!s) return ''; const d = parse(s); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; },
    dateShort: s => { if (!s) return ''; const d = parse(s); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; },
    weekday: s => DAYS[parse(s).getDay()],
    MONTHS, DAYS,
    daysBetween: (a, b) => Math.round((parse(b) - parse(a)) / 86400000),
    addDays: (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },

    /* status -> colour tone */
    tone(status) {
      const s = String(status || '').toLowerCase();
      if (/(approved|active|present|paid|done|final|completed|on track|hired|ready|verified|good|open|in stock|submitted|returned)/.test(s)) return 'green';
      if (/(rejected|absent|exited|at risk|overdue|retired|failed|lost|declined|damaged)/.test(s)) return 'red';
      if (/(pending|draft|half|notice|in progress|in review|reserved|repair|invited|onboarding|screening|interview|offer|late|not started|to do)/.test(s)) return 'amber';
      if (/(leave|assigned|scheduled|sent)/.test(s)) return 'blue';
      return '';
    },
    badge: (text, tone) => `<span class="badge ${tone ?? UI.tone(text)}">${esc(text)}</span>`,

    avatar(emp, size = '') {
      if (typeof emp === 'string') emp = DB.emp(emp);
      if (!emp) return `<span class="avatar ${size}" style="background:#999">?</span>`;
      const initials = emp.initials || emp.name.split(' ').map(s => s[0]).join('').slice(0, 2);
      return `<span class="avatar ${size}" style="background:${emp.color || '#7a3b69'}" title="${esc(emp.name)}">${esc(initials)}</span>`;
    },
    /* avatar + name + subtitle, clickable to the employee record */
    person(code, sub, opts = {}) {
      const e = typeof code === 'string' ? DB.emp(code) : code;
      if (!e) return '';
      const subtitle = sub === undefined ? e.designation : sub;
      const nm = opts.nolink ? `<div class="nm">${esc(e.name)}</div>` : `<a class="nm" href="#employee--${e.code}">${esc(e.name)}</a>`;
      return `<div class="person">${UI.avatar(e, opts.size || '')}<div>${nm}${subtitle ? `<div class="meta">${esc(subtitle)}</div>` : ''}</div></div>`;
    },
    avatars(codes, max = 5) {
      const list = codes.slice(0, max).map(c => UI.avatar(c, 'sm')).join('');
      const more = codes.length > max ? `<span class="avatar sm" style="background:var(--grey-soft);color:var(--muted)">+${codes.length - max}</span>` : '';
      return `<div class="avatars">${list}${more}</div>`;
    },

    pageHead({ title, sub = '', actions = '', crumbs = '' }) {
      return `<div class="page-head"><div>${crumbs ? `<div class="crumbs">${crumbs}</div>` : ''}<h1>${esc(title)}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div><div class="row">${actions}</div></div>`;
    },
    card({ title = '', body = '', actions = '', foot = '', flush = false, cls = '' }) {
      return `<section class="card ${cls}">${title || actions ? `<div class="card-h"><h3>${title}</h3><div class="row">${actions}</div></div>` : ''}<div class="card-b ${flush ? 'flush' : ''}">${body}</div>${foot ? `<div class="card-f">${foot}</div>` : ''}</section>`;
    },
    stat({ label, value, sub = '', hl = false, go = '' }) {
      return `<div class="card stat ${hl ? 'hl' : ''}" ${go ? `data-go="${go}" style="cursor:pointer"` : ''}><div class="label">${esc(label)}</div><div class="value">${value}</div>${sub ? `<div class="delta muted">${sub}</div>` : ''}</div>`;
    },
    /* cols: [{label, key | render(row), cls}] ; opts: {go: row => 'route', stack: true} */
    table(cols, rows, opts = {}) {
      if (!rows.length) return `<div class="empty">${opts.empty || 'Nothing here yet'}</div>`;
      const head = cols.map(c => `<th class="${c.cls || ''}">${esc(c.label)}</th>`).join('');
      const body = rows.map(r => {
        const go = opts.go ? opts.go(r) : '';
        return `<tr ${go ? `class="click" data-go="${go}"` : ''}>${cols.map(c => `<td class="${c.cls || ''}" data-l="${esc(c.label)}">${c.render ? c.render(r) : esc(r[c.key])}</td>`).join('')}</tr>`;
      }).join('');
      return `<div class="table-wrap"><table class="${opts.stack === false ? '' : 'stack'}"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
    },
    /* tabs: [{id, label, href}] */
    tabs(items, active) {
      return `<nav class="tabs">${items.map(t => `<a href="${t.href}" class="${t.id === active ? 'on' : ''}">${esc(t.label)}${t.count != null ? ` <span class="badge">${t.count}</span>` : ''}</a>`).join('')}</nav>`;
    },
    seg(id, items, active) {
      return `<div class="seg" id="${id}">${items.map(i => `<button type="button" data-seg="${i.id}" class="${i.id === active ? 'on' : ''}">${esc(i.label)}</button>`).join('')}</div>`;
    },
    progress(pct, tone = '') { return `<div class="bar ${tone}"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`; },
    steps(labels, current) {
      return `<div class="steps">${labels.map((l, i) => `<div class="step ${i < current ? 'done' : i === current ? 'cur' : ''}"><span class="n">${i < current ? UI.icon('check', 'ic-sm') : i + 1}</span>${esc(l)}</div>`).join('')}</div>`;
    },
    empty(text, icon = 'inbox') { return `<div class="empty">${UI.icon(icon)}<div class="mt-s">${esc(text)}</div></div>`; },
    field(label, control, hint = '') { return `<div class="field"><label>${esc(label)}</label>${control}${hint ? `<div class="hint">${esc(hint)}</div>` : ''}</div>`; },
    input(id, value = '', attrs = '') { return `<input id="${id}" value="${esc(value)}" ${attrs}>`; },
    select(id, options, value = '') {
      return `<select id="${id}">${options.map(o => { const v = typeof o === 'object' ? o.value : o; const l = typeof o === 'object' ? o.label : o; return `<option value="${esc(v)}" ${String(v) === String(value) ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`;
    },
    empOptions(list) { return (list || DB.active()).map(e => ({ value: e.code, label: `${e.name} (${e.code})` })); },

    /* modal: returns the overlay element. Buttons with data-close close it. */
    modal({ title, body, foot = '', wide = false, onOpen }) {
      UI.closeModal();
      const el = document.createElement('div');
      el.className = 'overlay';
      el.id = 'modal';
      el.innerHTML = `<div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true"><div class="modal-h"><h2>${esc(title)}</h2><button class="btn ghost sm" data-close aria-label="Close">${UI.icon('x')}</button></div><div class="modal-b">${body}</div>${foot ? `<div class="modal-f">${foot}</div>` : ''}</div>`;
      el.addEventListener('click', ev => { if (ev.target === el || ev.target.closest('[data-close]')) UI.closeModal(); });
      document.body.appendChild(el);
      App.icons();
      onOpen && onOpen(el);
      const f = el.querySelector('input,select,textarea'); f && f.focus();
      return el;
    },
    closeModal() { const m = document.getElementById('modal'); m && m.remove(); },
    drawer({ title, body }) {
      UI.closeDrawer();
      const ov = document.createElement('div'); ov.className = 'overlay'; ov.id = 'drawer-ov'; ov.style.background = 'rgba(20,8,18,.25)'; ov.style.zIndex = '84';
      const el = document.createElement('aside'); el.className = 'drawer'; el.id = 'drawer';
      el.innerHTML = `<div class="modal-h"><h2>${esc(title)}</h2><button class="btn ghost sm" data-close-drawer aria-label="Close">${UI.icon('x')}</button></div><div class="modal-b" style="flex:1">${body}</div>`;
      ov.addEventListener('click', UI.closeDrawer);
      el.addEventListener('click', ev => { if (ev.target.closest('[data-close-drawer]')) UI.closeDrawer(); });
      document.body.append(ov, el); App.icons();
      return el;
    },
    closeDrawer() { document.getElementById('drawer')?.remove(); document.getElementById('drawer-ov')?.remove(); },
    toast(msg, icon = 'check-circle-2') {
      let box = document.querySelector('.toasts');
      if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
      const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `${UI.icon(icon)}<span>${esc(msg)}</span>`;
      box.appendChild(t); App.icons(); setTimeout(() => t.remove(), 3200);
    },
    /* simple "it worked" for simulated actions */
    simulate(msg, then) { UI.closeModal(); UI.toast(msg); then && then(); },
  };

  /* ================= Navigation definition ================= */
  const ALL = ['employee', 'manager', 'hr', 'finance', 'pm', 'leadership', 'admin'];
  const NAV = [
    { group: '', items: [
      { id: 'home', label: 'Home', icon: 'home', roles: ALL },
      { id: 'approvals', label: 'Inbox', icon: 'inbox', roles: ALL, count: () => App.pendingCount() },
      { id: 'team', label: 'My team', icon: 'users-round', roles: ['manager', 'hr', 'pm', 'leadership'] },
      { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard', roles: ['leadership', 'hr', 'finance', 'admin'] },
    ] },
    { group: 'Me', items: [
      { id: 'profile', label: 'My profile', icon: 'circle-user-round', roles: ALL },
      { id: 'attendance', label: 'Attendance', icon: 'map-pin-check', roles: ALL },
      { id: 'leave', label: 'Time off', icon: 'palmtree', roles: ALL },
      { id: 'payslips', label: 'Payslips', icon: 'receipt-indian-rupee', roles: ALL },
      { id: 'claims', label: 'Reimbursements', icon: 'wallet', roles: ALL },
      { id: 'my-assets', label: 'My assets', icon: 'laptop', roles: ALL },
      { id: 'tasks', label: 'My tasks', icon: 'list-checks', roles: ALL },
      { id: 'performance', label: 'Goals and review', icon: 'target', roles: ALL },
      { id: 'requests', label: 'Letters and travel', icon: 'file-text', roles: ALL },
    ] },
    { group: 'People', items: [
      { id: 'people', label: 'Directory', icon: 'contact', roles: ['manager', 'hr', 'finance', 'pm', 'leadership', 'admin'] },
      { id: 'org-chart', label: 'Org chart', icon: 'network', roles: ALL },
      { id: 'onboarding', label: 'Onboarding', icon: 'user-plus', roles: ['hr', 'admin'] },
      { id: 'offboarding', label: 'Offboarding', icon: 'user-minus', roles: ['hr', 'admin'] },
      { id: 'hiring', label: 'Hiring', icon: 'briefcase', roles: ['hr', 'manager', 'admin'] },
      { id: 'time-admin', label: 'Attendance and leave', icon: 'calendar-clock', roles: ['hr', 'admin', 'manager'] },
      { id: 'assets', label: 'Asset register', icon: 'package', roles: ['hr', 'admin'] },
      { id: 'review-cycles', label: 'Performance cycles', icon: 'chart-no-axes-combined', roles: ['hr', 'admin', 'manager'] },
    ] },
    { group: 'Money', items: [
      { id: 'payroll', label: 'Payroll', icon: 'banknote', roles: ['finance', 'admin', 'leadership'] },
      { id: 'salary-structures', label: 'Salary structures', icon: 'layers', roles: ['finance', 'admin'] },
      { id: 'claims-payout', label: 'Claims payout', icon: 'hand-coins', roles: ['finance', 'admin'] },
    ] },
    { group: 'Work', items: [
      { id: 'projects', label: 'Projects', icon: 'folder-kanban', roles: ALL },
    ] },
    { group: 'Company', items: [
      { id: 'documents', label: 'Documents and policies', icon: 'library', roles: ALL },
      { id: 'announcements', label: 'Announcements', icon: 'megaphone', roles: ALL },
      { id: 'settings', label: 'Settings', icon: 'settings', roles: ['admin', 'hr'] },
      { id: 'audit-log', label: 'Audit log', icon: 'scroll-text', roles: ['admin'] },
      { id: 'data-api', label: 'Data privacy and API', icon: 'shield-check', roles: ['admin'] },
    ] },
  ];

  /* ================= App ================= */
  const App = {
    routes: {},
    actions: {},
    role: 'employee',
    me: null,
    NAV,
    /* register a page. def = { title, render(params) => html, after?(rootEl, params) } */
    route(name, def) { App.routes[name] = def; },
    /* register click handlers for [data-action="name"]: fn(el, event) */
    action(name, fn) { App.actions[name] = fn; },
    actionsFrom(obj) { Object.entries(obj).forEach(([k, v]) => App.action(k, v)); },
    go(...parts) { const h = parts.filter(p => p !== undefined && p !== null && p !== '').join('--'); if (location.hash.slice(1) === h) App.render(); else location.hash = h; },
    icons() { try { window.lucide && lucide.createIcons(); } catch (e) { /* ignore */ } },
    can: (...roles) => roles.includes(App.role),
    isAdminish: () => ['hr', 'admin', 'finance', 'leadership'].includes(App.role),
    setRole(role) {
      App.role = role; App.me = DB.emp(DB.personas[role].code);
      try { localStorage.setItem('masoom-role', role); } catch (e) { /* ignore */ }
      App.renderShell(); App.go('home');
    },
    pendingCount() {
      if (App.role === 'employee') return DB.approvals.filter(a => a.from === App.me.code && a.status === 'Pending').length || null;
      return DB.approvals.filter(a => a.approver === App.me.code && a.status === 'Pending').length || null;
    },
    current: { name: 'home', params: [] },

    renderShell() {
      const me = App.me;
      const roleOpts = Object.entries(DB.personas).map(([k, p]) => `<option value="${k}" ${k === App.role ? 'selected' : ''}>${esc(p.label)}: ${esc(DB.emp(p.code).name)}</option>`).join('');
      const unread = DB.notifications.filter(n => n.to === me.code && !n.read).length;
      document.getElementById('topbar').innerHTML = `
        <button class="tb-btn menu-btn" id="menu-btn" aria-label="Menu">${UI.icon('menu')}</button>
        <a class="brand" href="#home"><span class="logo">M</span><span class="name">Masoom HRMS</span></a>
        <div class="search">${UI.icon('search')}<input id="global-search" placeholder="Search people, projects, pages" autocomplete="off"><div class="search-results" id="search-results"></div></div>
        <div class="sp"></div>
        <label class="small" style="color:rgba(255,255,255,.75);white-space:nowrap" for="role-sel">View as</label>
        <select id="role-sel" class="role-sel">${roleOpts}</select>
        <button class="tb-btn" id="notif-btn" aria-label="Notifications">${UI.icon('bell')}${unread ? '<span class="dot"></span>' : ''}</button>
        <button class="tb-btn" data-go="employee--${me.code}" aria-label="My profile">${UI.avatar(me, 'sm')}</button>`;
      App.renderNav();
      App.icons();
    },
    renderNav() {
      const html = NAV.map(g => {
        const items = g.items.filter(i => i.roles.includes(App.role));
        if (!items.length) return '';
        return `<div class="nav-group">${g.group ? `<div class="nav-group-title">${g.group}</div>` : ''}<nav class="nav">${items.map(i => {
          const c = i.count ? i.count() : null;
          return `<a href="#${i.id}" data-nav="${i.id}">${UI.icon(i.icon)}<span>${i.label}</span>${c ? `<span class="count">${c}</span>` : ''}</a>`;
        }).join('')}</nav></div>`;
      }).join('');
      const me = App.me;
      document.getElementById('sidebar').innerHTML = `<div class="role-card">${UI.avatar(me, 'md')}<div><div class="strong">${esc(me.name)}</div><div class="small muted">${esc(DB.personas[App.role].label)}</div></div></div>${html}
        <div class="small muted" style="padding:20px 10px 0">Prototype with dummy data. Nothing is saved.</div>`;
      App.highlightNav();
    },
    highlightNav() {
      const name = App.current.name;
      const alias = { employee: App.current.params[0] === App.me?.code ? 'profile' : 'people', project: 'projects', 'payroll-run': 'payroll', payslip: 'payslips', 'onboarding-case': 'onboarding', 'offboarding-case': 'offboarding', job: 'hiring', candidate: 'hiring', 'add-employee': 'people', asset: 'assets', review: 'performance', mobile: 'home' }[name] || name;
      document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === alias));
    },
    render() {
      const raw = decodeURIComponent(location.hash.slice(1)) || 'home';
      const [name, ...params] = raw.split('--');
      App.current = { name, params };
      const def = App.routes[name];
      const root = document.getElementById('page');
      document.body.classList.remove('nav-open');
      UI.closeModal(); UI.closeDrawer();
      if (!def) {
        root.innerHTML = `<div class="page">${UI.pageHead({ title: 'Page not found' })}${UI.card({ body: `<p>No screen called <b>${esc(name)}</b> yet. <a href="#home">Go home</a></p>` })}</div>`;
      } else {
        try {
          root.innerHTML = `<div class="page">${def.render(params) || ''}</div>`;
          document.title = (def.title ? (typeof def.title === 'function' ? def.title(params) : def.title) + ' | ' : '') + 'Masoom HRMS';
          def.after && def.after(root, params);
        } catch (err) {
          console.error(err);
          root.innerHTML = `<div class="page">${UI.card({ title: 'Something broke on this screen', body: `<pre style="white-space:pre-wrap">${esc(err.stack || err)}</pre>` })}</div>`;
        }
      }
      App.renderNav();
      App.icons();
      window.scrollTo(0, 0);
    },
    /* re-render current page without scrolling to top */
    refresh() { const y = window.scrollY; App.render(); window.scrollTo(0, y); },

    search(q) {
      q = q.trim().toLowerCase();
      const box = document.getElementById('search-results');
      if (!q) { box.classList.remove('open'); return; }
      const people = DB.employees.filter(e => (e.name + ' ' + e.code + ' ' + e.designation).toLowerCase().includes(q)).slice(0, 6)
        .map(e => `<a href="#employee--${e.code}">${UI.avatar(e, 'sm')}<span><b>${esc(e.name)}</b> <span class="muted small">${e.code}, ${esc(e.designation)}</span></span></a>`);
      const projects = DB.projects.filter(p => (p.name + ' ' + p.donor).toLowerCase().includes(q)).slice(0, 4)
        .map(p => `<a href="#project--${p.id}">${UI.icon('folder-kanban')}<span>${esc(p.name)} <span class="muted small">${esc(p.donor)}</span></span></a>`);
      const pages = NAV.flatMap(g => g.items).filter(i => i.roles.includes(App.role) && i.label.toLowerCase().includes(q)).slice(0, 5)
        .map(i => `<a href="#${i.id}">${UI.icon(i.icon)}<span>${esc(i.label)}</span></a>`);
      const all = [...pages, ...people, ...projects];
      box.innerHTML = all.length ? all.join('') : '<div class="muted small" style="padding:8px">No matches</div>';
      box.classList.add('open'); App.icons();
    },
    showNotifications() {
      const list = DB.notifications.filter(n => n.to === App.me.code);
      UI.drawer({ title: 'Notifications', body: list.length ? list.map(n => `<a href="#${n.go}" class="list-item" style="color:inherit;padding:12px 0" data-read="${n.id}">${n.read ? UI.icon('bell') : `<span style="color:var(--gold)">${UI.icon('bell-dot')}</span>`}<div><div class="${n.read ? '' : 'strong'}">${esc(n.text)}</div><div class="small muted">${esc(n.time)}</div></div></a>`).join('') + `<div class="mt small muted">${UI.icon('mail', 'ic-sm')} Email notifications are on. WhatsApp comes later.</div>` : UI.empty('No notifications') });
      list.forEach(n => n.read = true);
      document.querySelector('#notif-btn .dot')?.remove();
      document.querySelectorAll('#drawer a[href^="#"]').forEach(a => a.addEventListener('click', () => { UI.closeDrawer(); if (location.hash === a.getAttribute('href')) setTimeout(App.render); }));
    },

    THEMES: [['plum', 'Plum and gold (default)'], ['ocean', 'Ocean'], ['forest', 'Forest'], ['sunset', 'Sunset'], ['slate', 'Slate'], ['royal', 'Royal']],
    MODES: [['system', 'Match my device'], ['light', 'Light'], ['dark', 'Dark']],
    prefs() {
      let t = 'plum', m = 'system';
      try { t = localStorage.getItem('masoom-theme') || t; m = localStorage.getItem('masoom-mode') || m; } catch (e) { /* ignore */ }
      return { theme: App.THEMES.some(x => x[0] === t) ? t : 'plum', mode: App.MODES.some(x => x[0] === m) ? m : 'system' };
    },
    applyTheme(theme, mode) {
      const cur = App.prefs(); theme = theme || cur.theme; mode = mode || cur.mode;
      const r = document.documentElement;
      if (theme === 'plum') r.removeAttribute('data-palette'); else r.dataset.palette = theme;
      if (mode === 'system') r.removeAttribute('data-theme'); else r.dataset.theme = mode;
      try { localStorage.setItem('masoom-theme', theme); localStorage.setItem('masoom-mode', mode); } catch (e) { /* ignore */ }
    },

    boot() {
      App.applyTheme();
      document.body.innerHTML = `<header class="topbar" id="topbar"></header><aside class="sidebar" id="sidebar"></aside><main class="main" id="page"></main>`;
      let role = 'employee';
      try { role = localStorage.getItem('masoom-role') || 'employee'; } catch (e) { /* ignore */ }
      if (!DB.personas[role]) role = 'employee';
      App.role = role; App.me = DB.emp(DB.personas[role].code);
      App.renderShell();

      document.addEventListener('click', ev => {
        const t = ev.target;
        if (t.closest('#menu-btn')) { document.body.classList.toggle('nav-open'); return; }
        if (t.closest('#notif-btn')) { App.showNotifications(); return; }
        if (!t.closest('.search')) document.getElementById('search-results')?.classList.remove('open');
        else if (t.closest('#search-results a')) { document.getElementById('search-results').classList.remove('open'); document.getElementById('global-search').value = ''; document.body.classList.remove('nav-open'); }
        const act = t.closest('[data-action]:not(form)');
        if (act) {
          const fn = App.actions[act.dataset.action];
          ev.preventDefault();
          if (fn) { try { fn(act, ev); } catch (err) { console.error(err); UI.toast('Error: ' + err.message, 'alert-triangle'); } }
          else UI.toast('Simulated: ' + (act.textContent.trim() || act.dataset.action));
          return;
        }
        const go = t.closest('[data-go]');
        if (go && !t.closest('a[href]:not([data-go])') && !t.closest('button[data-action]')) { ev.preventDefault(); App.go(go.dataset.go); return; }
        const seg = t.closest('[data-seg]');
        if (seg) { seg.parentElement.querySelectorAll('[data-seg]').forEach(b => b.classList.toggle('on', b === seg)); }
        if (window.innerWidth <= 900 && t.closest('.sidebar a')) document.body.classList.remove('nav-open');
      });
      document.addEventListener('submit', ev => {
        const f = ev.target; ev.preventDefault();
        const fn = f.dataset.action && App.actions[f.dataset.action];
        if (fn) fn(f, ev); else UI.simulate('Saved (simulated)');
      });
      document.addEventListener('keydown', ev => { if (ev.key === 'Escape') { UI.closeModal(); UI.closeDrawer(); } });
      document.addEventListener('change', ev => {
        if (ev.target.id === 'role-sel') App.setRole(ev.target.value);
        else if (ev.target.id === 'theme-sel') { App.applyTheme(ev.target.value, null); App.refresh(); UI.toast('Theme changed', 'palette'); }
        else if (ev.target.id === 'mode-sel') { App.applyTheme(null, ev.target.value); App.refresh(); UI.toast('Appearance changed', 'sun-moon'); }
      });
      document.addEventListener('input', ev => { if (ev.target.id === 'global-search') App.search(ev.target.value); });
      window.addEventListener('hashchange', App.render);

      // simple aliases
      App.route('profile', { title: 'My profile', render: () => { setTimeout(() => App.go('employee', App.me.code)); return ''; } });
      App.render();
    },
  };

  window.UI = UI;
  window.App = App;
})();
