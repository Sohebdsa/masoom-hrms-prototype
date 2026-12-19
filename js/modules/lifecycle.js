/* lifecycle module: onboarding and offboarding (routes: onboarding, onboarding-case, offboarding, offboarding-case) */
(function () {
  const esc = UI.esc;

  /* Make DB.emp also find employees added at runtime (new joiners created from hiring or onboarding). */
  if (!DB.emp._live) {
    const base = DB.emp;
    DB.emp = c => base(c) || DB.employees.find(e => e.code === c);
    DB.emp._live = true;
  }

  document.head.insertAdjacentHTML('beforeend', `<style>
    .lc-check{cursor:pointer}
    .lc-check:hover .t{color:var(--primary)}
    .lc-check .box svg{width:14px;height:14px}
    .lc-check .own{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:4px}
    .lc-group{font-size:12px;font-weight:600;color:var(--muted);margin:14px 0 2px}
    .lc-group:first-child{margin-top:0}
    .lc-doc{display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line);flex-wrap:wrap}
    .lc-doc:last-child{border-bottom:0}
    .lc-doc .ic{width:36px;height:36px;border-radius:8px;background:var(--plum-soft);color:var(--primary);display:grid;place-items:center;flex:none}
    .lc-doc .info{flex:1;min-width:160px}
    .lc-phone{border:10px solid #1f1720;border-radius:30px;background:var(--panel);overflow:hidden;max-width:400px;margin:0 auto}
    .lc-phone .top{background:var(--plum);color:#fff;padding:16px}
    .lc-phone .top .muted{color:rgba(255,255,255,.75)}
    .lc-phone .sec{padding:14px 16px;border-bottom:1px solid var(--line)}
    .lc-phone .sec h4{display:flex;align-items:center;gap:8px;margin-bottom:10px}
    .lc-phone .field input,.lc-phone .field select{width:100%}
    .lc-drop{border:2px dashed var(--line);border-radius:10px;padding:10px 12px;display:flex;gap:10px;align-items:center;margin-bottom:8px;font-size:13px}
    .lc-mask{font-family:ui-monospace,Menlo,monospace;letter-spacing:.5px}
    .lc-kv dd{overflow-wrap:anywhere}
    .lc-later{border-style:dashed}
    .lc-later .card-b{color:var(--muted)}
    .lc-sign{display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line);flex-wrap:wrap}
    .lc-sign:last-child{border-bottom:0}
    .lc-mini{display:flex;flex-direction:column;gap:4px;min-width:120px}
  </style>`);

  /* ---------- extra demo data ---------- */
  // Approvals inbox says Rakesh's documents are still waiting for HR, so the "HR verifies documents" step is open.
  const on31 = DB.onboarding.find(o => o.id === 'ON-31');
  if (on31) on31.done = on31.done.filter(i => i !== 3);
  DB.onboarding.forEach(o => {
    o.invited = o.invited || ({ 'ON-31': '2026-12-02', 'ON-32': '2026-12-17', 'ON-30': '2026-09-24' })[o.id] || DB.today;
    o.submitted = o.submitted !== undefined ? o.submitted : ({ 'ON-31': '2026-12-15', 'ON-30': '2026-09-29' })[o.id] || null;
  });
  const docSet = (st, files) => [
    ['Aadhaar card', 'ID proof'], ['PAN card', 'Tax'], ['Cancelled cheque or bank passbook', 'Bank proof'],
    ['Highest education certificate', 'Education'], ['Passport size photo', 'Photo'],
  ].map(([name, type], i) => ({ id: 'D' + (i + 1), name, type, file: files ? files[i] : null, size: files ? ['412 KB', '188 KB', '256 KB', '1.2 MB', '96 KB'][i] : null, status: Array.isArray(st) ? st[i] : st, by: null, note: '' }));
  DB.onboardingDocs = DB.onboardingDocs || {
    'ON-31': docSet(['Verified', 'Pending', 'Pending', 'Pending', 'Verified'], ['aadhaar_rakesh_yadav.pdf', 'pan_rakesh.jpg', 'sbi_passbook_page1.jpg', 'ba_degree_pune_university.pdf', 'photo_rakesh.jpg']),
    'ON-32': docSet('Not uploaded'),
    'ON-30': docSet('Verified', ['aadhaar_zoya.pdf', 'pan_zoya.pdf', 'hdfc_cheque.jpg', 'bmm_marksheet.pdf', 'zoya_photo.jpg']),
  };
  DB.onboardingDocs['ON-31'].forEach(d => { if (d.status === 'Verified') d.by = 'S4'; });
  DB.onboardingDocs['ON-30'].forEach(d => { d.by = 'S18'; });

  const offCategory = ['Approval', 'Handover', 'Assets', 'Access', 'Finance', 'Exit interview', 'Finance', 'Letters'];
  const FNF = 6; // full and final settlement, shown as "Later"
  DB.offboarding.forEach(o => {
    o.returned = o.returned || (o.id === 'OFF-11' ? [{ tag: 'MAS-LT-003', model: 'HP ProBook 440', date: '2024-08-30', condition: 'Good' }] : []);
    o.rehire = o.rehire || 'Yes';
    o.notes = o.notes || ({ 'OFF-12': 'Joining a masters program in public policy at TISS. Handover to Nikhil Sawant for the Pune dashboards.' })[o.id] || '';
  });

  /* ---------- helpers ---------- */
  /* UI.table stacks on phones using data-l labels; fill them in from the header cells. */
  const labelTables = root => root.querySelectorAll('table.stack').forEach(t => { const hs = [...t.querySelectorAll('thead th')].map(th => th.textContent); t.querySelectorAll('tbody tr').forEach(tr => [...tr.children].forEach((td, i) => { if (!td.dataset.l) td.dataset.l = hs[i] || ''; })); });
  const canManage = () => App.can('hr', 'admin');
  const canSeeRestricted = () => App.can('hr', 'finance', 'admin');
  const revealed = new Set();
  const ownerCode = (owner, emp) => ({ 'HR admin': 'S4', 'Super admin': 'S6', 'Payroll admin': 'S5', 'Reporting manager': emp.manager, 'Employee': emp.code })[owner];
  const nextEmpCode = () => 'S' + (Math.max(...DB.employees.map(e => Number(e.code.slice(1)) || 0)) + 1);
  const obCase = id => DB.onboarding.find(o => o.id === id);
  const offCase = id => { const o = DB.offboarding.find(x => x.id === id); if (o) { o.done = o.done || []; o.returned = o.returned || []; } return o; };
  const obPct = o => Math.round(o.done.length / DB.onboardingTemplate.length * 100);
  const offItems = () => DB.offboardingTemplate.map((t, i) => i).filter(i => i !== FNF);
  const offPct = o => Math.round(offItems().filter(i => o.done.includes(i)).length / offItems().length * 100);
  const docs = o => DB.onboardingDocs[o.id] || (DB.onboardingDocs[o.id] = docSet('Not uploaded'));
  const obStage = o => {
    if (o.status === 'Completed') return 5;
    if (!o.done.includes(1) || !o.done.includes(2)) return 1;
    if (!o.done.includes(3)) return 2;
    return 3;
  };
  const offStage = o => {
    if (o.status === 'Completed') return 5;
    if (!o.mgrSignoff) return 1;
    if (offPct(o) < 100) return 2;
    if (!o.hrSignoff) return 3;
    return 4;
  };
  const toggleDone = (arr, i) => { const k = arr.indexOf(i); if (k >= 0) arr.splice(k, 1); else arr.push(i); arr.sort((a, b) => a - b); };
  const markApproval = (ref, status) => DB.approvals.filter(a => a.ref === ref && a.status === 'Pending').forEach(a => { a.status = status; });
  const audit = (action, record) => DB.auditLog.unshift({ time: DB.today + ' 11:30', who: App.me.code, action, record, ip: '10.0.4.11' });
  const accessGate = () => canManage() ? '' : `<div class="banner info mb">${UI.icon('lock')}<div>Onboarding and offboarding are managed by HR admins. You are seeing a read-only view.</div></div>`;
  const notFound = (what, back) => UI.pageHead({ title: what + ' not found', crumbs: `<a href="#${back}">${back === 'onboarding' ? 'Onboarding' : 'Offboarding'}</a>` }) + UI.card({ body: UI.empty('This case does not exist in the demo data.', 'search-x') });

  function maskedField(label, key, value, kind) {
    if (!canSeeRestricted()) return UI.field(label, `<div class="banner" style="padding:8px 10px">${UI.icon('lock', 'ic-sm')}<span class="small">Restricted. Only HR, payroll and super admin can view.</span></div>`);
    const shown = revealed.has(key);
    const masked = kind === 'tail' ? 'XXXX ' + String(value).slice(-4) : 'Hidden';
    return UI.field(label, `<div class="row between" style="border:1px solid var(--line);border-radius:8px;padding:6px 8px 6px 10px;min-height:38px">
      <span class="lc-mask">${esc(shown ? value : masked)}</span>
      ${shown ? `<span class="badge plum">${UI.icon('eye', 'ic-sm')} Visible</span>` : `<button type="button" class="btn ghost sm" data-action="lc-reveal" data-key="${esc(key)}">${UI.icon('eye')} Reveal (access is logged)</button>`}
    </div>`);
  }

  /* =====================================================================
     ONBOARDING TRACKER
     ===================================================================== */
  let obFilter = 'active';
  App.route('onboarding', {
    title: 'Onboarding',
    render() {
      const all = DB.onboarding;
      const list = all.filter(o => obFilter === 'all' || (obFilter === 'active' ? o.status !== 'Completed' : o.status === 'Completed'));
      const pendingDocs = all.reduce((s, o) => s + (o.status === 'Completed' ? 0 : docs(o).filter(d => d.status === 'Pending').length), 0);
      const joiningSoon = all.filter(o => o.status !== 'Completed' && UI.daysBetween(DB.today, o.start) <= 30).length;
      const rows = list.map(o => ({ o, e: DB.emp(o.code) })).filter(r => r.e);
      const table = UI.table([
        { label: 'New joiner', render: r => UI.person(r.e, `${r.e.designation}, ${DB.loc(r.e.location).name}`) },
        { label: 'Joining date', render: r => `${UI.date(r.o.start)}<div class="small muted">${r.o.start > DB.today ? 'in ' + UI.daysBetween(DB.today, r.o.start) + ' days' : r.o.start === DB.today ? 'today' : 'joined ' + UI.daysBetween(r.o.start, DB.today) + ' days ago'}</div>` },
        { label: 'Stage', render: r => esc(['Profile and invite', 'Employee fills details', 'HR verifies', 'Joining tasks', 'Joining tasks', 'Active'][obStage(r.o)]) },
        { label: 'Progress', render: r => `<div style="min-width:120px">${UI.progress(obPct(r.o), obPct(r.o) === 100 ? 'green' : '')}<div class="small muted mt-s">${r.o.done.length} of ${DB.onboardingTemplate.length} tasks</div></div>` },
        { label: 'Documents', render: r => { const d = docs(r.o); const v = d.filter(x => x.status === 'Verified').length; const p = d.filter(x => x.status === 'Pending').length; return p ? UI.badge(`${p} to verify`, 'amber') : `<span class="small muted">${v} of ${d.length} verified</span>`; } },
        { label: 'Buddy', render: r => r.o.buddy ? UI.person(r.o.buddy, '', { size: 'sm', nolink: true }) : '<span class="muted small">Not assigned</span>' },
        { label: 'Status', render: r => UI.badge(r.o.status) },
      ], rows, { go: r => 'onboarding-case--' + r.o.id, empty: 'No onboarding cases in this view' });

      const tpl = DB.onboardingTemplate.map((t, i) => `<div class="check"><span class="box" style="font-size:11px;color:var(--muted)">${i + 1}</span><div class="grow"><div class="t">${esc(t.item)}</div><div class="small muted">${esc(t.owner)}</div></div></div>`).join('');

      return UI.pageHead({
        title: 'Onboarding',
        sub: 'HR adds a basic profile and sends an invite, the new joiner fills in their details and documents, HR verifies, then joining tasks are tracked to day one.',
        actions: canManage() ? `<a class="btn" href="#add-employee">${UI.icon('user-round-plus')} Full add employee form</a><button class="btn primary" data-action="lc-start-onboarding">${UI.icon('send')} Add new joiner and invite</button>` : '',
      }) + accessGate() + `
      <div class="grid g4 keep mb">
        ${UI.stat({ label: 'In progress', value: all.filter(o => o.status === 'In progress').length, sub: 'Joined or joining, tasks open' })}
        ${UI.stat({ label: 'Invited', value: all.filter(o => o.status === 'Invited').length, sub: 'Waiting for the joiner to fill details' })}
        ${UI.stat({ label: 'Documents to verify', value: pendingDocs, sub: 'Aadhaar, PAN, bank, education', hl: pendingDocs > 0 })}
        ${UI.stat({ label: 'Joining in 30 days', value: joiningSoon, sub: 'Plan laptops and buddies' })}
      </div>
      <div class="grid g-side">
        <div>
          ${UI.card({ title: 'New joiners', actions: UI.seg('lc-ob-filter', [{ id: 'active', label: 'Active' }, { id: 'done', label: 'Completed' }, { id: 'all', label: 'All' }], obFilter), body: table, flush: true })}
        </div>
        <div class="grid" style="align-content:start">
          ${UI.card({ title: 'How onboarding works', body: ['HR adds a basic profile and sends the invite', 'Joiner fills personal, bank and emergency details and uploads documents', 'HR verifies documents and approves', 'Joining tasks: laptop, accounts, payroll, buddy, policies'].map((t, i) => `<div class="check"><span class="box" style="font-size:11px;color:var(--primary);border-color:var(--primary)">${i + 1}</span><div class="small">${esc(t)}</div></div>`).join('') + `<p class="small muted">The joiner gets an email link that works on a phone. Personal and bank details go straight into restricted fields that only HR and payroll can see.</p>` })}
          ${UI.card({ title: 'Joining checklist template', actions: canManage() ? `<button class="btn ghost sm" data-action="lc-edit-template">${UI.icon('pencil')} Edit</button>` : '', body: tpl })}
        </div>
      </div>`;
    },
    after(root) {
      labelTables(root);
      root.querySelector('#lc-ob-filter')?.addEventListener('click', ev => { const b = ev.target.closest('[data-seg]'); if (b) { obFilter = b.dataset.seg; App.refresh(); } });
    },
  });

  App.action('lc-edit-template', () => UI.modal({
    title: 'Joining checklist template',
    body: `<p class="small muted mb">Every new onboarding case starts with these tasks. Changes apply to new cases only.</p>` + DB.onboardingTemplate.map((t, i) => `<div class="row mb" style="flex-wrap:nowrap"><input value="${esc(t.item)}" class="grow" aria-label="Task ${i + 1}">${UI.select('tpl-o-' + i, ['HR admin', 'Employee', 'Reporting manager', 'Payroll admin', 'Super admin'], t.owner)}</div>`).join('') + `<button class="btn sm" type="button" data-action="lc-noop-add">${UI.icon('plus')} Add task</button>`,
    foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" data-action="lc-save-template">Save template</button>`,
    wide: true,
  }));
  App.action('lc-noop-add', () => UI.toast('New task row added (simulated)'));
  App.action('lc-save-template', () => UI.simulate('Checklist template saved for new cases'));

  /* Start onboarding: HR adds a basic profile and sends the invite */
  App.action('lc-start-onboarding', (el) => {
    const pre = el.dataset || {};
    const code = nextEmpCode();
    UI.modal({
      title: 'Add new joiner and send invite',
      wide: true,
      body: `<form id="f-lc-ob" data-action="lc-submit-onboarding">
        <div class="banner info mb">${UI.icon('info')}<div class="small">Only the basics are needed now. The joiner fills in personal, bank and emergency contact details and uploads documents from the invite link.</div></div>
        <div class="grid g2" style="gap:0 16px">
          ${UI.field('Employee code', UI.input('ob-code', code, 'required'), 'Next available code suggested')}
          ${UI.field('Full name', UI.input('ob-name', pre.name || '', 'required placeholder="As on Aadhaar"'))}
          ${UI.field('Personal email', UI.input('ob-email', pre.email || '', 'type="email" required placeholder="name@gmail.com"'), 'The invite link goes here')}
          ${UI.field('Mobile', UI.input('ob-phone', pre.phone || '', 'placeholder="+91"'))}
          ${UI.field('Designation', UI.select('ob-desig', DB.designations, pre.designation || 'Field Coordinator'))}
          ${UI.field('Department', UI.select('ob-dept', DB.departments.map(d => ({ value: d.id, label: d.name })), pre.dept || 'PROG'))}
          ${UI.field('Location', UI.select('ob-loc', DB.locations.map(l => ({ value: l.id, label: l.name })), pre.location || 'FLD'))}
          ${UI.field('Reporting manager', UI.select('ob-mgr', UI.empOptions(), pre.manager || 'S8'))}
          ${UI.field('Employment type', UI.select('ob-type', ['Full time', 'Contract', 'Intern'], 'Full time'))}
          ${UI.field('Joining date', UI.input('ob-start', pre.joining || UI.addDays(DB.today, 17), 'type="date" required'))}
          ${UI.field('Annual CTC', UI.input('ob-ctc', pre.ctc || '380000', 'type="number" min="0"'), 'Goes to payroll setup, not shown to the joiner here')}
          ${UI.field('Buddy', UI.select('ob-buddy', [{ value: '', label: 'Assign later' }, ...UI.empOptions()], 'S17'))}
        </div>
        <label class="row small"><input type="checkbox" checked id="ob-send"> Send the invite email now</label>
        ${pre.candidate ? `<input type="hidden" id="ob-cand" value="${esc(pre.candidate)}">` : ''}
      </form>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-lc-ob">${UI.icon('send')} Create and send invite</button>`,
    });
  });

  App.action('lc-submit-onboarding', form => {
    const v = id => form.querySelector('#' + id)?.value?.trim();
    const name = v('ob-name');
    if (!name) { UI.toast('Enter the joiner name', 'alert-triangle'); return; }
    const code = v('ob-code') || nextEmpCode();
    if (DB.emp(code)) { UI.toast(`${code} is already taken, try ${nextEmpCode()}`, 'alert-triangle'); return; }
    const caseId = createJoiner({ code, name, email: v('ob-email'), phone: v('ob-phone'), designation: v('ob-desig'), dept: v('ob-dept'), location: v('ob-loc'), manager: v('ob-mgr'), type: v('ob-type'), joinDate: v('ob-start'), ctc: Number(v('ob-ctc')) || 0, buddy: v('ob-buddy'), candidate: v('ob-cand') });
    UI.simulate(`Profile ${code} created. Invite sent to ${v('ob-email') || 'the joiner'}`, () => App.go('onboarding-case', caseId));
  });

  /* Shared with hiring.js: creates an Invited employee and an onboarding case. Returns the case id. */
  function createJoiner(p) {
    const i = DB.employees.length;
    const palette = ['#7a3b69', '#1d5fd1', '#137a48', '#a86200', '#c2352b', '#5a4fcf', '#0f7c8a'];
    const first = p.name.split(' ')[0].toLowerCase(), last = p.name.split(' ').slice(-1)[0].toLowerCase();
    const emp = {
      code: p.code, name: p.name, gender: '', dept: p.dept || 'PROG', designation: p.designation || 'Program Associate', location: p.location || 'PUN',
      manager: p.manager || 'S8', type: p.type || 'Full time', joinDate: p.joinDate || UI.addDays(DB.today, 14), status: 'Invited', ctc: p.ctc || 0,
      email: `${first}.${last}@masoom.example`, personalEmail: p.email || '', phone: p.phone || '', initials: p.name.split(' ').map(s => s[0]).join('').slice(0, 2).toUpperCase(),
      color: palette[i % palette.length], role: 'Employee', workMode: ['FLD', 'NSK'].includes(p.location) ? 'Check in and out with location' : 'Check in and out',
    };
    DB.employees.push(emp);
    const id = 'ON-' + (Math.max(...DB.onboarding.map(o => Number(o.id.split('-')[1]) || 0)) + 1);
    DB.onboarding.unshift({ id, code: p.code, start: emp.joinDate, status: 'Invited', done: [0], buddy: p.buddy || null, invited: DB.today, submitted: null, candidate: p.candidate || null });
    DB.onboardingDocs[id] = docSet('Not uploaded');
    audit('Created employee', `${p.code} ${p.name}`);
    return id;
  }
  window.Lifecycle = { createJoiner, nextEmpCode };

  /* =====================================================================
     ONBOARDING CASE
     ===================================================================== */
  App.route('onboarding-case', {
    title: p => 'Onboarding ' + (p[0] || ''),
    render([id, tab = 'overview']) {
      const o = obCase(id);
      if (!o) return notFound('Onboarding case', 'onboarding');
      const e = DB.emp(o.code);
      const stage = obStage(o);
      const allDone = o.done.length === DB.onboardingTemplate.length;
      const pct = obPct(o);
      const head = UI.pageHead({
        title: e.name,
        crumbs: `<a href="#onboarding">Onboarding</a> / ${esc(o.id)}`,
        sub: `${esc(e.designation)}, ${esc(DB.dept(e.dept).name)}, ${esc(DB.loc(e.location).name)}. Joining ${UI.date(o.start)}. ${UI.badge(o.status)}`,
        actions: canManage() && o.status !== 'Completed' ? `<button class="btn" data-action="lc-resend" data-id="${o.id}">${UI.icon('mail')} Resend invite</button><button class="btn primary" data-action="lc-activate" data-id="${o.id}" ${allDone ? '' : 'disabled title="Finish all joining tasks first"'}>${UI.icon('badge-check')} Approve and activate</button>` : `<a class="btn" href="#employee--${e.code}">${UI.icon('user-round')} Open employee record</a>`,
      });
      const tabs = UI.tabs([
        { id: 'overview', label: 'Overview', href: `#onboarding-case--${o.id}` },
        { id: 'employee', label: 'Employee view', href: `#onboarding-case--${o.id}--employee` },
      ], tab);
      const steps = `<div class="card mb" style="padding:14px 16px 0">${UI.steps(['Profile and invite', 'Employee fills details', 'HR verifies', 'Joining tasks', 'Active'], stage)}</div>`;
      const body = tab === 'employee' ? employeeView(o, e) : overview(o, e, pct);
      return head + accessGate() + steps + tabs + body;
    },
  });

  function overview(o, e, pct) {
    const tpl = DB.onboardingTemplate;
    const checklist = tpl.map((t, i) => {
      const done = o.done.includes(i);
      const who = ownerCode(t.owner, e);
      const p = DB.emp(who);
      return `<div class="check lc-check ${done ? 'done' : ''}" ${canManage() ? `data-action="lc-ob-toggle" data-id="${o.id}" data-i="${i}" role="checkbox" aria-checked="${done}" tabindex="0"` : ''}>
        <span class="box">${done ? UI.icon('check') : ''}</span>
        <div class="grow"><div class="t">${esc(t.item)}</div>
          <div class="own">${UI.badge(t.owner, 'plum')}${p ? `<span class="small muted">${esc(p.code === e.code ? 'The new joiner' : p.name)}</span>` : ''}${!done && o.start < DB.today ? UI.badge('Overdue', 'red') : ''}</div>
        </div>
      </div>`;
    }).join('');

    const dl = docs(o);
    const docList = dl.map(d => `<div class="lc-doc">
      <span class="ic">${UI.icon(d.type === 'Photo' ? 'image' : 'file-text')}</span>
      <div class="info"><div class="strong">${esc(d.name)}</div>
        <div class="small muted">${d.file ? `${esc(d.file)}, ${esc(d.size)}` : 'Not uploaded yet'}${d.by ? `, verified by ${esc(DB.emp(d.by)?.name || d.by)}` : ''}${d.note ? `. ${esc(d.note)}` : ''}</div></div>
      ${UI.badge(d.status, d.status === 'Not uploaded' ? '' : undefined)}
      ${canManage() && d.status === 'Pending' ? `<div class="row"><button class="btn sm" data-action="lc-doc-view" data-id="${o.id}" data-doc="${d.id}">${UI.icon('eye')} View</button><button class="btn sm danger" data-action="lc-doc-reject" data-id="${o.id}" data-doc="${d.id}">Reject</button><button class="btn sm primary" data-action="lc-doc-approve" data-id="${o.id}" data-doc="${d.id}">Approve</button></div>` : ''}
    </div>`).join('');
    const pendingDocs = dl.filter(d => d.status === 'Pending').length;

    const reserved = DB.assets.filter(a => a.holder === e.code);
    const assetBody = reserved.length ? reserved.map(a => `<div class="lc-doc">
        <span class="ic">${UI.icon(a.type === 'Phone' ? 'smartphone' : a.type === 'Tablet' ? 'tablet' : 'laptop')}</span>
        <div class="info"><a class="strong" href="#asset--${a.tag}">${esc(a.model)}</a><div class="small muted">${esc(a.tag)}, serial ${esc(a.serial)}, ${esc(a.condition)}</div></div>
        ${UI.badge(a.status)}
        ${canManage() && a.status === 'Reserved' ? `<button class="btn sm primary" data-action="lc-issue-asset" data-id="${o.id}" data-tag="${a.tag}">Issue on day one</button>` : ''}
      </div>`).join('') : UI.empty('No asset reserved yet', 'laptop');

    const buddy = o.buddy ? DB.emp(o.buddy) : null;
    const buddyBody = buddy ? `${UI.person(buddy, `${buddy.designation}, ${DB.loc(buddy.location).name}`)}<p class="small muted mt">Buddy meets the joiner on day one, walks them through the night school routine and checks in every Friday for the first month.</p>` : UI.empty('No buddy assigned', 'handshake');

    const mgr = DB.emp(e.manager);
    const profile = `<dl class="kv lc-kv">
      <dt>Employee code</dt><dd>${esc(e.code)}</dd>
      <dt>Work email</dt><dd>${esc(e.email)}</dd>
      <dt>Reporting manager</dt><dd>${mgr ? `<a href="#employee--${mgr.code}">${esc(mgr.name)}</a>` : ''}</dd>
      <dt>Employment type</dt><dd>${esc(e.type)}</dd>
      <dt>Attendance mode</dt><dd>${esc(e.workMode)}</dd>
      <dt>Invite sent</dt><dd>${UI.date(o.invited)}</dd>
      <dt>Details submitted</dt><dd>${o.submitted ? UI.date(o.submitted) : '<span class="muted">Not yet</span>'}</dd>
    </dl>`;

    return `<div class="grid g-side">
      <div class="grid" style="align-content:start">
        ${UI.card({ title: 'Joining checklist', actions: `<span class="small muted">${o.done.length} of ${DB.onboardingTemplate.length} done</span>`, body: `${UI.progress(pct, pct === 100 ? 'green' : '')}<div class="mt">${checklist}</div>` })}
        ${UI.card({ title: 'Document verification', actions: pendingDocs ? UI.badge(`${pendingDocs} waiting`, 'amber') : '', body: docList, foot: canManage() && pendingDocs ? `<button class="btn primary sm" data-action="lc-doc-approve-all" data-id="${o.id}">${UI.icon('check-check')} Approve all pending</button>` : (o.status === 'Invited' && canManage() ? `<button class="btn sm" data-action="lc-resend" data-id="${o.id}">${UI.icon('bell-ring')} Remind to upload</button>` : '') })}
      </div>
      <div class="grid" style="align-content:start">
        ${UI.card({ title: 'Basic profile', body: profile })}
        ${UI.card({ title: 'Assets', actions: canManage() && !reserved.length ? `<button class="btn sm" data-action="lc-reserve-asset" data-id="${o.id}">${UI.icon('plus')} Reserve</button>` : '', body: assetBody })}
        ${UI.card({ title: 'Buddy', actions: canManage() ? `<button class="btn ghost sm" data-action="lc-buddy" data-id="${o.id}">${buddy ? 'Change' : 'Assign'}</button>` : '', body: buddyBody })}
      </div>
    </div>`;
  }

  function employeeView(o, e) {
    const pd = DB.personal[e.code];
    const filled = !!o.submitted && pd;
    const val = (k, v) => filled ? v : '';
    const dl = docs(o);
    const k = o.id + ':';
    const inp = (label, v, ph = '') => UI.field(label, `<input value="${esc(v)}" placeholder="${esc(ph)}" disabled>`);
    const secTitle = (icon, t, done) => `<h4>${UI.icon(icon)} ${t} ${done ? UI.badge('Done', 'green') : UI.badge('To fill', 'amber')}</h4>`;
    const restricted = (label, key, v, kind) => filled ? maskedField(label, k + key, v, kind) : inp(label, '', 'Not filled yet');

    const phone = `<div class="lc-phone">
      <div class="top"><div class="small muted">Masoom joining form</div><h2 style="margin-top:4px">Welcome, ${esc(e.name.split(' ')[0])}</h2>
        <div class="small muted mt-s">Joining ${UI.date(o.start)} as ${esc(e.designation)}. Takes about 10 minutes.</div>
        <div class="mt-s">${UI.progress(filled ? (dl.every(d => d.status !== 'Not uploaded') ? 100 : 75) : 10, 'gold')}</div></div>
      <div class="sec">${secTitle('user-round', 'Personal details', filled)}
        ${inp('Full name as on Aadhaar', e.name)}
        ${restricted('Date of birth', 'dob', pd ? UI.date(pd.dob) : '', 'hidden')}
        ${inp('Blood group', val('blood', pd?.blood || ''), 'Select')}
        ${restricted('Current address', 'addr', pd?.address || '', 'hidden')}
      </div>
      <div class="sec">${secTitle('landmark', 'Bank and ID', filled)}
        ${restricted('Bank account', 'bank', pd?.bank || '', 'tail')}
        ${restricted('IFSC', 'ifsc', pd?.ifsc || '', 'tail')}
        ${restricted('PAN', 'pan', pd?.pan || '', 'tail')}
        ${restricted('Aadhaar number', 'aadhaar', pd?.aadhaar || '', 'tail')}
      </div>
      <div class="sec">${secTitle('phone', 'Emergency contact', filled)}
        ${filled ? inp('Contact', pd.emergency) : inp('Contact name and relation', '', 'e.g. Mother') + inp('Phone', '', '+91')}
      </div>
      <div class="sec">${secTitle('upload', 'Documents', dl.every(d => d.status !== 'Not uploaded'))}
        ${dl.map(d => `<div class="lc-drop">${UI.icon(d.file ? 'file-check-2' : 'upload')}<div class="grow"><div class="strong">${esc(d.name)}</div><div class="small muted">${d.file ? esc(d.file) : 'Tap to take a photo or choose a file'}</div></div>${d.file ? UI.badge(d.status) : ''}</div>`).join('')}
      </div>
      <div class="sec">${secTitle('shield-check', 'Policies', o.done.includes(8))}
        ${['Code of conduct', 'POSH policy', 'Child safeguarding policy'].map(p => `<label class="row small mb"><input type="checkbox" ${o.done.includes(8) ? 'checked' : ''} disabled> I have read the ${esc(p)}</label>`).join('')}
      </div>
      <div class="sec" style="border:0"><button class="btn primary lg" style="width:100%;justify-content:center" disabled>${filled ? 'Submitted on ' + UI.date(o.submitted) : 'Submit to HR'}</button></div>
    </div>`;

    const side = `<div class="grid" style="align-content:start">
      ${UI.card({ title: 'About this preview', body: `<p class="small">This is what ${esc(e.name)} sees from the invite link, on a phone or laptop. Fields are read only here.</p><p class="small muted mt-s">Personal, bank and ID fields are restricted. Revealing a value is written to the audit log.</p>` })}
      ${UI.card({ title: 'Invite link', body: `<dl class="kv lc-kv"><dt>Sent to</dt><dd>${esc(e.personalEmail || e.email)}</dd><dt>Sent on</dt><dd>${UI.date(o.invited)}</dd><dt>Link expires</dt><dd>${UI.date(UI.addDays(o.invited, 14))}</dd><dt>Status</dt><dd>${o.submitted ? UI.badge('Submitted') : UI.badge('Invited')}</dd></dl>`, foot: canManage() && o.status !== 'Completed' ? `<button class="btn sm" data-action="lc-copy-link">${UI.icon('link')} Copy link</button><button class="btn sm primary" data-action="lc-resend" data-id="${o.id}">${UI.icon('mail')} Resend invite</button>` : '' })}
    </div>`;
    return `<div class="grid g-side"><div>${phone}</div>${side}</div>`;
  }

  /* ---------- onboarding actions ---------- */
  App.actionsFrom({
    'lc-reveal'(el) { revealed.add(el.dataset.key); audit('Viewed restricted field', el.dataset.key); UI.toast('Shown for this session. Access is logged in the audit log', 'eye'); App.refresh(); },
    'lc-copy-link'() { UI.toast('Invite link copied'); },
    'lc-resend'(el) { const o = obCase(el.dataset.id); const e = DB.emp(o.code); o.invited = DB.today; UI.toast(`Invite resent to ${e.personalEmail || e.email}`, 'mail'); App.refresh(); },
    'lc-ob-toggle'(el) {
      const o = obCase(el.dataset.id); const i = Number(el.dataset.i);
      toggleDone(o.done, i);
      if (o.status === 'Invited' && o.done.length > 1) o.status = 'In progress';
      if (i === 1 && o.done.includes(1) && !o.submitted) o.submitted = DB.today;
      UI.toast(o.done.includes(i) ? `Marked done: ${DB.onboardingTemplate[i].item}` : 'Task reopened');
      App.refresh();
    },
    'lc-doc-view'(el) {
      const o = obCase(el.dataset.id); const d = docs(o).find(x => x.id === el.dataset.doc);
      UI.modal({ title: d.name, wide: true, body: `<div style="height:300px;border-radius:10px;background:var(--panel-2);border:1px solid var(--line);display:grid;place-items:center;color:var(--muted)"><div style="text-align:center">${UI.icon('file-image')}<div class="mt-s">${esc(d.file)}</div><div class="small">Preview placeholder</div></div></div>`,
        foot: `<button class="btn" data-close>Close</button><button class="btn danger" data-action="lc-doc-reject" data-id="${o.id}" data-doc="${d.id}">Reject</button><button class="btn primary" data-action="lc-doc-approve" data-id="${o.id}" data-doc="${d.id}">Approve</button>` });
    },
    'lc-doc-approve'(el) { const o = obCase(el.dataset.id); const d = docs(o).find(x => x.id === el.dataset.doc); setDoc(o, [d], 'Verified'); },
    'lc-doc-approve-all'(el) { const o = obCase(el.dataset.id); setDoc(o, docs(o).filter(d => d.status === 'Pending'), 'Verified'); },
    'lc-doc-reject'(el) {
      const o = obCase(el.dataset.id); const d = docs(o).find(x => x.id === el.dataset.doc);
      UI.modal({ title: 'Reject ' + d.name, body: `<form id="f-lc-rej" data-action="lc-doc-reject-submit" data-id="${o.id}" data-doc="${d.id}">${UI.field('Reason', UI.select('rej-reason', ['Image is blurred or cut off', 'Name does not match Aadhaar', 'Wrong document uploaded', 'Document expired', 'Other']))}${UI.field('Message to the joiner', '<textarea id="rej-note" placeholder="Please upload a clear photo of the front side."></textarea>')}</form>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn danger" type="submit" form="f-lc-rej">Reject and ask to re-upload</button>` });
    },
    'lc-doc-reject-submit'(form) {
      const o = obCase(form.dataset.id); const d = docs(o).find(x => x.id === form.dataset.doc);
      d.status = 'Rejected'; d.note = form.querySelector('#rej-reason').value; d.by = null;
      UI.simulate(`${DB.emp(o.code).name} asked to re-upload ${d.name}`, App.refresh);
    },
    'lc-issue-asset'(el) {
      const o = obCase(el.dataset.id); const a = DB.assets.find(x => x.tag === el.dataset.tag);
      a.status = 'Assigned'; a.issued = DB.today < o.start ? o.start : DB.today; a.note = '';
      DB.assetHistory.push({ tag: a.tag, code: o.code, issued: a.issued, returned: null, condition: a.condition });
      if (!o.done.includes(4)) toggleDone(o.done, 4);
      UI.toast(`${a.model} (${a.tag}) issued to ${DB.emp(o.code).name}`); App.refresh();
    },
    'lc-reserve-asset'(el) {
      const o = obCase(el.dataset.id);
      const stock = DB.assets.filter(a => a.status === 'In stock');
      UI.modal({ title: 'Reserve an asset', body: stock.length ? `<form id="f-lc-res" data-action="lc-reserve-submit" data-id="${o.id}">${UI.field('Asset in stock', UI.select('res-tag', stock.map(a => ({ value: a.tag, label: `${a.model} (${a.tag}), ${a.condition}` }))))}${UI.field('Note', UI.input('res-note', 'For new joiner ' + DB.emp(o.code).name))}</form>` : UI.empty('Nothing in stock right now', 'package'),
        foot: `<button class="btn" data-close>Cancel</button>${stock.length ? '<button class="btn primary" type="submit" form="f-lc-res">Reserve</button>' : ''}` });
    },
    'lc-reserve-submit'(form) {
      const o = obCase(form.dataset.id); const a = DB.assets.find(x => x.tag === form.querySelector('#res-tag').value);
      a.status = 'Reserved'; a.holder = o.code; a.note = form.querySelector('#res-note').value;
      UI.simulate(`${a.model} reserved for ${DB.emp(o.code).name}`, App.refresh);
    },
    'lc-buddy'(el) {
      const o = obCase(el.dataset.id); const e = DB.emp(o.code);
      const opts = UI.empOptions(DB.active().filter(x => x.code !== e.code && x.status === 'Active'));
      UI.modal({ title: 'Assign buddy', body: `<form id="f-lc-bud" data-action="lc-buddy-submit" data-id="${o.id}">${UI.field('Buddy', UI.select('bud', opts, o.buddy || ''), 'Pick someone in the same team or location')}<label class="row small"><input type="checkbox" checked> Email the buddy with the joiner details and first week plan</label></form>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-lc-bud">Save</button>` });
    },
    'lc-buddy-submit'(form) {
      const o = obCase(form.dataset.id); o.buddy = form.querySelector('#bud').value;
      if (!o.done.includes(7)) toggleDone(o.done, 7);
      UI.simulate(`${DB.emp(o.buddy).name} is now the buddy`, App.refresh);
    },
    'lc-activate'(el) {
      const o = obCase(el.dataset.id); const e = DB.emp(o.code);
      UI.modal({ title: 'Approve and activate ' + e.name, body: `<p>All ${DB.onboardingTemplate.length} joining tasks are done and documents are verified.</p><ul class="small muted"><li>Status changes to Active</li><li>${esc(e.name)} gets login access and appears in the directory and payroll from ${UI.date(o.start)}</li><li>The manager ${esc(DB.emp(e.manager)?.name || '')} is notified</li></ul>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" data-action="lc-activate-confirm" data-id="${o.id}">Approve and activate</button>` });
    },
    'lc-activate-confirm'(el) {
      const o = obCase(el.dataset.id); const e = DB.emp(o.code);
      o.status = 'Completed'; e.status = 'Active';
      markApproval(o.id, 'Approved');
      audit('Activated employee', `${e.code} ${e.name}`);
      UI.simulate(`${e.name} is now active`, App.refresh);
    },
  });

  function setDoc(o, list, status) {
    list.forEach(d => { d.status = status; d.by = App.me.code; d.note = ''; audit('Approved document', `${d.name} for ${o.code}`); });
    const dl = docs(o);
    const all = dl.every(d => d.status === 'Verified');
    if (all && !o.done.includes(3)) { toggleDone(o.done, 3); markApproval(o.id, 'Approved'); }
    UI.simulate(all ? 'All documents verified. Checklist updated' : `${list.length === 1 ? list[0].name : list.length + ' documents'} verified`, App.refresh);
  }

  /* =====================================================================
     OFFBOARDING TRACKER
     ===================================================================== */
  let offFilter = 'active';
  App.route('offboarding', {
    title: 'Offboarding',
    render() {
      const all = DB.offboarding;
      const list = all.filter(o => offFilter === 'all' || (offFilter === 'active' ? o.status !== 'Completed' : o.status === 'Completed'));
      const rows = list.map(o => ({ o, e: DB.emp(o.code) })).filter(r => r.e);
      const assetsOut = all.filter(o => o.status !== 'Completed').reduce((s, o) => s + DB.assets.filter(a => a.holder === o.code && a.status === 'Assigned').length, 0);
      const table = UI.table([
        { label: 'Employee', render: r => UI.person(r.e, `${r.e.designation}, ${DB.dept(r.e.dept).name}`) },
        { label: 'Type', render: r => esc(r.o.type) },
        { label: 'Last working day', render: r => `${UI.date(r.o.lwd)}<div class="small muted">${r.o.lwd >= DB.today ? UI.daysBetween(DB.today, r.o.lwd) + ' days left' : 'left ' + UI.daysBetween(r.o.lwd, DB.today) + ' days ago'}</div>` },
        { label: 'Clearance', render: r => `<div style="min-width:110px">${UI.progress(offPct(r.o), offPct(r.o) === 100 ? 'green' : '')}<div class="small muted mt-s">${offPct(r.o)}% done</div></div>` },
        { label: 'Sign-off', render: r => `<div class="small">Manager ${r.o.mgrSignoff ? UI.badge('Done', 'green') : UI.badge('Pending')}</div><div class="small mt-s">HR ${r.o.hrSignoff ? UI.badge('Done', 'green') : UI.badge('Pending')}</div>` },
        { label: 'Status', render: r => UI.badge(r.o.status) },
      ], rows, { go: r => 'offboarding-case--' + r.o.id, empty: 'No exits in this view' });
      const tpl = DB.offboardingTemplate.map((t, i) => `<div class="check"><span class="box" style="font-size:11px;color:var(--muted)">${i + 1}</span><div class="grow"><div class="t">${esc(t.item)}</div><div class="small muted">${esc(t.owner)}${i === FNF ? ', comes later' : ''}</div></div></div>`).join('');
      return UI.pageHead({
        title: 'Offboarding',
        sub: 'Record a resignation or exit, run the clearance checklist, collect assets and get manager and HR sign-off.',
        actions: canManage() ? `<button class="btn primary" data-action="lc-start-exit">${UI.icon('log-out')} Record resignation or exit</button>` : '',
      }) + accessGate() + `
      <div class="grid g4 keep mb">
        ${UI.stat({ label: 'Exits in progress', value: all.filter(o => o.status !== 'Completed').length })}
        ${UI.stat({ label: 'On notice period', value: DB.employees.filter(e => e.status === 'Notice period').length, go: 'people' })}
        ${UI.stat({ label: 'Assets to collect', value: assetsOut, sub: 'From people leaving', hl: assetsOut > 0 })}
        ${UI.stat({ label: 'Exited this year', value: DB.employees.filter(e => e.status === 'Exited').length, sub: 'Attrition so far in 2026' })}
      </div>
      <div class="grid g-side">
        ${UI.card({ title: 'Exits', actions: UI.seg('lc-off-filter', [{ id: 'active', label: 'Active' }, { id: 'done', label: 'Completed' }, { id: 'all', label: 'All' }], offFilter), body: table, flush: true })}
        ${UI.card({ title: 'Clearance checklist template', body: tpl })}
      </div>`;
    },
    after(root) {
      labelTables(root);
      root.querySelector('#lc-off-filter')?.addEventListener('click', ev => { const b = ev.target.closest('[data-seg]'); if (b) { offFilter = b.dataset.seg; App.refresh(); } });
    },
  });

  App.action('lc-start-exit', (el) => {
    const leaving = DB.offboarding.filter(o => o.status !== 'Completed').map(o => o.code);
    const opts = UI.empOptions(DB.active().filter(e => e.status === 'Active' && !leaving.includes(e.code)));
    UI.modal({
      title: 'Record resignation or exit',
      body: `<form id="f-lc-exit" data-action="lc-submit-exit">
        ${UI.field('Employee', UI.select('ex-emp', [{ value: '', label: 'Select employee' }, ...opts], el.dataset.code || ''))}
        <div class="grid g2" style="gap:0 16px">
          ${UI.field('Exit type', UI.select('ex-type', ['Resignation', 'End of contract', 'Termination', 'Retirement', 'Absconding']))}
          ${UI.field('Eligible for rehire', UI.select('ex-rehire', ['Yes', 'No', 'Decide later']))}
          ${UI.field('Resignation date', UI.input('ex-res', DB.today, 'type="date" required'))}
          ${UI.field('Last working day', UI.input('ex-lwd', UI.addDays(DB.today, 30), 'type="date" required'), '30 days notice by default')}
        </div>
        ${UI.field('Reason', UI.select('ex-reason', ['Higher studies', 'Better opportunity', 'Relocation', 'Personal or family reasons', 'Health', 'Contract ended', 'Performance', 'Other']))}
        ${UI.field('Notes', '<textarea id="ex-notes" placeholder="Context for HR and the manager"></textarea>')}
        <label class="row small"><input type="checkbox" checked> Notify the reporting manager and start the clearance checklist</label>
      </form>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-lc-exit">Start exit</button>`,
    });
  });
  App.action('lc-submit-exit', form => {
    const v = id => form.querySelector('#' + id).value;
    const e = DB.emp(v('ex-emp'));
    if (!e) { UI.toast('Select the employee who is leaving', 'alert-triangle'); return; }
    if (v('ex-lwd') < v('ex-res')) { UI.toast('Last working day cannot be before the resignation date', 'alert-triangle'); return; }
    const id = 'OFF-' + (Math.max(...DB.offboarding.map(o => Number(o.id.split('-')[1]) || 0)) + 1);
    DB.offboarding.unshift({ id, code: e.code, resigned: v('ex-res'), lwd: v('ex-lwd'), reason: v('ex-reason'), type: v('ex-type'), status: 'In progress', done: [], mgrSignoff: false, hrSignoff: false, returned: [], rehire: v('ex-rehire'), notes: v('ex-notes') });
    e.status = 'Notice period';
    audit('Started exit', `${e.code} ${e.name}`);
    UI.simulate(`Exit started for ${e.name}. ${DB.emp(e.manager)?.name || 'Manager'} notified`, () => App.go('offboarding-case', id));
  });

  /* =====================================================================
     OFFBOARDING CASE
     ===================================================================== */
  App.route('offboarding-case', {
    title: p => 'Offboarding ' + (p[0] || ''),
    render([id]) {
      const o = offCase(id);
      if (!o) return notFound('Offboarding case', 'offboarding');
      const e = DB.emp(o.code);
      const mgr = DB.emp(e.manager);
      const open = o.status !== 'Completed';
      const pct = offPct(o);
      const ready = o.mgrSignoff && o.hrSignoff && pct === 100;

      // checklist grouped by category
      const groups = [];
      DB.offboardingTemplate.forEach((t, i) => { const c = offCategory[i]; let g = groups.find(x => x.c === c); if (!g) groups.push(g = { c, items: [] }); g.items.push({ t, i }); });
      const checklist = groups.map(g => `<div class="lc-group">${esc(g.c)}</div>` + g.items.map(({ t, i }) => {
        const done = o.done.includes(i);
        const who = DB.emp(ownerCode(t.owner, e));
        if (i === FNF) return `<div class="check"><span class="box">${UI.icon('clock', 'ic-sm')}</span><div class="grow"><div class="t">${esc(t.item)}</div><div class="own">${UI.badge(t.owner, 'plum')}${UI.badge('Later')}</div></div></div>`;
        return `<div class="check lc-check ${done ? 'done' : ''}" ${canManage() && open ? `data-action="lc-off-toggle" data-id="${o.id}" data-i="${i}" role="checkbox" aria-checked="${done}" tabindex="0"` : ''}>
          <span class="box">${done ? UI.icon('check') : ''}</span>
          <div class="grow"><div class="t">${esc(t.item)}</div><div class="own">${UI.badge(t.owner, 'plum')}${who ? `<span class="small muted">${esc(who.code === e.code ? e.name : who.name)}</span>` : ''}</div></div>
        </div>`;
      }).join('')).join('');

      const held = DB.assets.filter(a => a.holder === e.code && a.status === 'Assigned');
      const assetRows = held.map(a => `<div class="lc-doc">
          <span class="ic">${UI.icon(a.type === 'Phone' ? 'smartphone' : a.type === 'ID card' ? 'id-card' : a.type === 'Tablet' ? 'tablet' : 'laptop')}</span>
          <div class="info"><a class="strong" href="#asset--${a.tag}">${esc(a.model)}</a><div class="small muted">${esc(a.tag)}, issued ${UI.date(a.issued)}, ${esc(a.condition)}</div></div>
          ${UI.badge('To return', 'amber')}
          ${canManage() && open ? `<button class="btn sm primary" data-action="lc-return" data-id="${o.id}" data-tag="${a.tag}">Mark returned</button>` : ''}
        </div>`).join('') + o.returned.map(r => `<div class="lc-doc"><span class="ic">${UI.icon('package-check')}</span><div class="info"><div class="strong">${esc(r.model)}</div><div class="small muted">${esc(r.tag)}, returned ${UI.date(r.date)}, ${esc(r.condition)}</div></div>${UI.badge('Returned')}</div>`).join('');

      const sign = (who, label, done, action, person, disabled, hint) => `<div class="lc-sign">
        ${person ? UI.avatar(person, 'md') : ''}
        <div class="grow"><div class="strong">${label}</div><div class="small muted">${done ? 'Signed off' : hint}</div></div>
        ${done ? UI.badge('Signed off', 'green') : canManage() && open ? `<button class="btn ${disabled ? '' : 'primary'} sm" data-action="${action}" data-id="${o.id}" ${disabled ? 'disabled' : ''}>Sign off</button>` : UI.badge('Pending')}
      </div>`;

      return UI.pageHead({
        title: e.name,
        crumbs: `<a href="#offboarding">Offboarding</a> / ${esc(o.id)}`,
        sub: `${esc(e.designation)}, ${esc(DB.dept(e.dept).name)}. ${esc(o.type)}, last working day ${UI.date(o.lwd)}. ${UI.badge(o.status)}`,
        actions: `<a class="btn" href="#employee--${e.code}">${UI.icon('user-round')} Employee record</a>` + (canManage() && open ? `<button class="btn primary" data-action="lc-close-exit" data-id="${o.id}" ${ready ? '' : 'disabled title="Needs clearance and both sign-offs"'}>${UI.icon('circle-check-big')} Close exit</button>` : ''),
      }) + accessGate() + `<div class="card mb" style="padding:14px 16px 0">${UI.steps(['Exit recorded', 'Manager accepts', 'Clearance', 'HR sign-off', 'Closed'], offStage(o))}</div>
      <div class="grid g-side">
        <div class="grid" style="align-content:start">
          ${UI.card({ title: 'Clearance checklist', actions: `<span class="small muted">${pct}% done</span>`, body: UI.progress(pct, pct === 100 ? 'green' : '') + `<div class="mt">${checklist}</div>` })}
          ${UI.card({ title: 'Assets to return', actions: held.length ? UI.badge(`${held.length} pending`, 'amber') : UI.badge('All returned', 'green'), body: assetRows || UI.empty('No company assets with this person', 'package') })}
        </div>
        <div class="grid" style="align-content:start">
          ${UI.card({ title: 'Exit details', actions: canManage() && open ? `<button class="btn ghost sm" data-action="lc-edit-exit" data-id="${o.id}">${UI.icon('pencil')} Edit</button>` : '', body: `<dl class="kv lc-kv">
            <dt>Type</dt><dd>${esc(o.type)}</dd>
            <dt>Resignation date</dt><dd>${UI.date(o.resigned)}</dd>
            <dt>Last working day</dt><dd>${UI.date(o.lwd)}</dd>
            <dt>Notice served</dt><dd>${UI.daysBetween(o.resigned, o.lwd)} days</dd>
            <dt>Reason</dt><dd>${esc(o.reason)}</dd>
            <dt>Eligible for rehire</dt><dd>${esc(o.rehire)}</dd>
            <dt>Manager</dt><dd>${mgr ? `<a href="#employee--${mgr.code}">${esc(mgr.name)}</a>` : ''}</dd>
          </dl>${o.notes ? `<p class="small muted mt">${esc(o.notes)}</p>` : ''}` })}
          ${UI.card({ title: 'Sign-off', body: sign('mgr', 'Reporting manager', o.mgrSignoff, 'lc-sign-mgr', mgr, false, `${mgr ? mgr.name : 'Manager'} confirms handover is complete`) + sign('hr', 'HR admin', o.hrSignoff, 'lc-sign-hr', DB.emp('S4'), !o.mgrSignoff || pct < 100, !o.mgrSignoff ? 'Waits for manager sign-off' : pct < 100 ? 'Waits for clearance to finish' : 'Ready for HR sign-off') })}
          ${UI.card({ cls: 'lc-later', title: `Full and final settlement ${UI.badge('Later')}`, body: `<p class="small">Final salary, leave encashment, notice recovery and pending claims will be calculated here and paid in the next payroll run.</p><div class="mt">${UI.progress(0)}</div><p class="small mt-s">Coming in a later phase. Finance handles it manually for now.</p>` })}
        </div>
      </div>`;
    },
  });

  App.actionsFrom({
    'lc-off-toggle'(el) {
      const o = offCase(el.dataset.id); const i = Number(el.dataset.i);
      if (i === 2 && !o.done.includes(2) && DB.assets.some(a => a.holder === o.code && a.status === 'Assigned')) { UI.toast('Mark each asset returned below first', 'alert-triangle'); return; }
      toggleDone(o.done, i);
      UI.toast(o.done.includes(i) ? `Marked done: ${DB.offboardingTemplate[i].item}` : 'Item reopened');
      App.refresh();
    },
    'lc-return'(el) {
      const o = offCase(el.dataset.id); const a = DB.assets.find(x => x.tag === el.dataset.tag);
      UI.modal({ title: 'Mark returned: ' + a.model, body: `<form id="f-lc-ret" data-action="lc-return-submit" data-id="${o.id}" data-tag="${a.tag}">
          <dl class="kv lc-kv mb"><dt>Asset tag</dt><dd>${esc(a.tag)}</dd><dt>Serial</dt><dd>${esc(a.serial)}</dd><dt>Issued</dt><dd>${UI.date(a.issued)}</dd></dl>
          ${UI.field('Condition on return', UI.select('ret-cond', ['Good', 'Fair', 'Damaged', 'Missing charger', 'Lost'], 'Good'))}
          ${UI.field('Received by', UI.select('ret-by', UI.empOptions(DB.active().filter(e => ['HR', 'TECH'].includes(e.dept))), App.me.code))}
          ${UI.field('Notes', '<textarea id="ret-note" placeholder="Data wiped, charger and bag received"></textarea>')}
        </form>`, foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-lc-ret">Mark returned</button>` });
    },
    'lc-return-submit'(form) {
      const o = offCase(form.dataset.id); const a = DB.assets.find(x => x.tag === form.dataset.tag);
      const cond = form.querySelector('#ret-cond').value;
      const h = DB.assetHistory.find(x => x.tag === a.tag && x.code === o.code && !x.returned);
      if (h) { h.returned = DB.today; h.condition = cond; } else DB.assetHistory.push({ tag: a.tag, code: o.code, issued: a.issued, returned: DB.today, condition: cond });
      o.returned.push({ tag: a.tag, model: a.model, date: DB.today, condition: cond });
      a.holder = null; a.issued = null; a.status = /Damaged|Lost/.test(cond) ? (cond === 'Lost' ? 'Lost' : 'In repair') : 'In stock'; a.condition = cond;
      const left = DB.assets.filter(x => x.holder === o.code && x.status === 'Assigned').length;
      if (!left && !o.done.includes(2)) toggleDone(o.done, 2);
      UI.simulate(left ? `${a.tag} returned. ${left} more to collect` : `${a.tag} returned. All assets collected`, App.refresh);
    },
    'lc-sign-mgr'(el) {
      const o = offCase(el.dataset.id); o.mgrSignoff = true; if (!o.done.includes(0)) toggleDone(o.done, 0);
      UI.toast('Manager sign-off recorded'); App.refresh();
    },
    'lc-sign-hr'(el) {
      const o = offCase(el.dataset.id);
      UI.modal({ title: 'HR sign-off', body: `<p>Confirm clearance is complete for ${esc(DB.emp(o.code).name)}. Relieving and experience letters will be issued after the last working day.</p>${UI.field('Comment', '<textarea placeholder="Optional"></textarea>')}`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" data-action="lc-sign-hr-confirm" data-id="${o.id}">Sign off</button>` });
    },
    'lc-sign-hr-confirm'(el) {
      const o = offCase(el.dataset.id); o.hrSignoff = true; markApproval(o.id, 'Approved'); audit('HR sign-off', `${o.id} for ${o.code}`);
      UI.simulate('HR sign-off recorded', App.refresh);
    },
    'lc-close-exit'(el) {
      const o = offCase(el.dataset.id); const e = DB.emp(o.code);
      UI.modal({ title: 'Close exit for ' + e.name, body: `<p>${esc(e.name)} will be marked Exited after ${UI.date(o.lwd)}. Login and payroll stop from the next day. Full and final settlement stays with finance.</p>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" data-action="lc-close-confirm" data-id="${o.id}">Close exit</button>` });
    },
    'lc-close-confirm'(el) {
      const o = offCase(el.dataset.id); const e = DB.emp(o.code); o.status = 'Completed'; e.status = 'Exited';
      audit('Closed exit', `${e.code} ${e.name}`);
      UI.simulate(`Exit closed for ${e.name}`, App.refresh);
    },
    'lc-edit-exit'(el) {
      const o = offCase(el.dataset.id);
      UI.modal({ title: 'Edit exit details', body: `<form id="f-lc-ed" data-action="lc-edit-submit" data-id="${o.id}"><div class="grid g2" style="gap:0 16px">${UI.field('Resignation date', UI.input('ed-res', o.resigned, 'type="date"'))}${UI.field('Last working day', UI.input('ed-lwd', o.lwd, 'type="date"'))}</div>${UI.field('Reason', UI.input('ed-reason', o.reason))}${UI.field('Eligible for rehire', UI.select('ed-rehire', ['Yes', 'No', 'Decide later'], o.rehire))}</form>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-lc-ed">Save</button>` });
    },
    'lc-edit-submit'(form) {
      const o = offCase(form.dataset.id); const v = id => form.querySelector('#' + id).value;
      o.resigned = v('ed-res'); o.lwd = v('ed-lwd'); o.reason = v('ed-reason'); o.rehire = v('ed-rehire');
      UI.simulate('Exit details updated', App.refresh);
    },
  });
  /* Who can open lifecycle screens at all: HR and super admin manage, managers, leadership and finance get a read-only view. */
  const lcGate = (names, roles) => names.forEach(n => {
    const d = App.routes[n]; if (!d) return;
    const r = d.render, a = d.after;
    d.render = params => roles.includes(App.role) ? r.call(d, params) : UI.pageHead({ title: n.startsWith('on') ? 'Onboarding' : 'Offboarding' }) + UI.card({ body: `<div class="banner info">${UI.icon('lock')}<div>Joining and exit records are restricted to HR admins, managers and leadership. You can see your own details in <a href="#profile">My profile</a>.</div></div>` });
    if (a) d.after = (root, params) => { if (roles.includes(App.role)) a.call(d, root, params); };
  });
  lcGate(['onboarding', 'onboarding-case'], ['hr', 'admin', 'manager', 'leadership']);
  lcGate(['offboarding', 'offboarding-case'], ['hr', 'admin', 'manager', 'leadership', 'finance']);
})();
