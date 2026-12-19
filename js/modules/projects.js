/* projects module: projects list, project hub (board, list, members, overview) and My tasks. All changes are in memory only. */
(function () {
  const STATUSES = ['To do', 'In progress', 'In review', 'Done'];
  const PRIORITIES = ['High', 'Medium', 'Low'];
  const P_STATUSES = ['On track', 'At risk', 'Not started', 'Completed'];
  const VIEWS = ['board', 'list', 'members', 'overview'];
  const esc = UI.esc;

  document.head.insertAdjacentHTML('beforeend', `<style>
  .pj-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px}
  .pj-card{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);cursor:pointer;display:flex;flex-direction:column;overflow:hidden}
  .pj-card:hover{border-color:var(--primary)}
  .pj-card .pj-stripe{height:4px}
  .pj-card .pj-body{padding:14px 16px;display:flex;flex-direction:column;gap:12px;flex:1}
  .pj-card h3{font-size:15px;line-height:1.3}
  .pj-card .pj-meta{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
  .pj-lbl{display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:4px;gap:8px}
  .pj-dot{display:inline-block;width:10px;height:10px;border-radius:3px;flex:none}
  .pj-sec{font-size:13px;font-weight:650;color:var(--muted);margin:22px 0 10px;display:flex;align-items:center;gap:8px}
  .pj-sec:first-child{margin-top:0}
  .bar.pj-red > i{background:var(--red)}
  .pj-head{display:flex;gap:16px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap}
  .pj-head h1{font-size:22px}
  .pj-facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-top:16px;padding-top:14px;border-top:1px solid var(--line)}
  .pj-facts .k{font-size:12px;color:var(--muted);margin-bottom:4px}
  .pj-board{grid-auto-columns:minmax(220px,1fr)}
  .pj-board .col{display:flex;flex-direction:column}
  .pj-board .col.pj-over{border-color:var(--primary);background:var(--plum-soft)}
  .pj-kcard .badge{flex:none}
  .pj-kcard .pj-kt{font-weight:600;line-height:1.35;margin-bottom:8px}
  .pj-kcard .pj-kf{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--muted);flex-wrap:wrap}
  .pj-kcard .pj-kf .sp{flex:1}
  .pj-cnt{display:inline-flex;align-items:center;gap:3px}
  .pj-cnt svg.lucide{width:13px;height:13px}
  .pj-due{display:inline-flex;align-items:center;gap:4px;font-size:12px;color:var(--muted);white-space:nowrap}
  .pj-due svg.lucide{width:13px;height:13px}
  .pj-due.late{color:var(--red);font-weight:600}
  .pj-due.today{color:var(--amber);font-weight:600}
  .pj-movebtn{border:0;background:transparent;color:var(--muted);cursor:pointer;border-radius:6px;height:24px;padding:0 6px;font:inherit;font-size:12px;display:inline-flex;align-items:center;gap:3px}
  .pj-movebtn:hover{background:var(--panel-2);color:var(--ink)}
  .pj-moves{display:none;gap:6px;flex-wrap:wrap;margin-top:8px;padding-top:8px;border-top:1px dashed var(--line)}
  .pj-kcard.pj-open .pj-moves{display:flex}
  .pj-moves button{font-size:12px;height:26px;padding:0 8px}
  .pj-addcol{width:100%;justify-content:center;color:var(--muted);margin-top:auto}
  .pj-trow{display:flex;align-items:center;gap:12px;padding:10px 16px;border-bottom:1px solid var(--line)}
  .pj-trow:last-child{border-bottom:0}
  .pj-trow .pj-tt{flex:1;min-width:0}
  .pj-trow .pj-tt a{font-weight:600;color:var(--ink)}
  .pj-trow.done .pj-tt a{text-decoration:line-through;color:var(--muted)}
  .pj-trow .pj-tm{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:flex-end}
  .pj-chk{width:22px;height:22px;border-radius:50%;border:2px solid var(--line);background:var(--panel);display:grid;place-items:center;cursor:pointer;flex:none;color:transparent;padding:0}
  .pj-chk:hover{border-color:var(--green);color:var(--green)}
  .pj-chk.on{background:var(--green);border-color:var(--green);color:#fff}
  .pj-chk svg.lucide{width:13px;height:13px}
  .pj-ptag{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--muted);max-width:220px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  details.pj-done > summary{cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px}
  details.pj-done > summary::-webkit-details-marker{display:none}
  details.pj-done[open] > summary{border-bottom:1px solid var(--line)}
  details.pj-done[open] .pj-chev{transform:rotate(180deg)}
  .pj-dgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px}
  .pj-dgrid .field{margin-bottom:12px}
  .pj-dsec{font-weight:650;margin:18px 0 8px;display:flex;align-items:center;justify-content:space-between;gap:8px}
  .pj-sub{cursor:pointer;padding:8px 0}
  #td-desc{width:100%}
  .pj-cmt{display:flex;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}
  .pj-cmt:last-child{border-bottom:0}
  .pj-cmt .b{background:var(--panel-2);border-radius:8px;padding:8px 10px;flex:1}
  .pj-act{display:flex;gap:10px;padding:10px 16px;border-bottom:1px solid var(--line);align-items:flex-start}
  .pj-act:last-child{border-bottom:0}
  .pj-later{opacity:.6}
  .pj-ms{display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px dashed var(--line)}
  .pj-ms:last-child{border-bottom:0}
  .pj-ms .d{width:12px;height:12px;border-radius:50%;border:2px solid var(--line);flex:none}
  .pj-members-pick{max-height:220px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:4px 10px}
  .pj-members-pick label{display:flex;gap:8px;align-items:center;padding:5px 0;font-weight:500;font-size:13px}
  .pj-tip{font-size:12px;color:var(--muted)}
  @media (max-width:900px){.pj-facts{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:600px){
    .pj-cards{grid-template-columns:minmax(0,1fr)}
    .pj-trow{flex-wrap:wrap;padding:10px 12px}
    .pj-trow .pj-tt{flex-basis:calc(100% - 40px)}
    .pj-trow .pj-tm{justify-content:flex-start;padding-left:34px;width:100%}
    .pj-dgrid{grid-template-columns:minmax(0,1fr)}
    .pj-board{grid-auto-columns:minmax(250px,82%)}
  }
  </style>`);

  /* ================= extra demo data ================= */
  const T = (id, project, title, assignee, due, priority, status) => ({ id, project, title, assignee, due, priority, status, comments: 0, subtasks: 0 });
  [
    T('T-309', 'P1', 'Approve trainer travel claims for December', 'S12', '2026-12-16', 'High', 'In progress'),
    T('T-310', 'P1', 'Review workshop agenda draft', 'S12', '2026-12-18', 'Medium', 'In review'),
    T('T-318', 'P2', 'Review enumerator budget with finance', 'S8', '2026-12-17', 'High', 'In progress'),
    T('T-319', 'P2', 'Sign off school visit plan', 'S8', '2026-12-18', 'Medium', 'To do'),
    T('T-320', 'P2', 'Enter observation notes for Bhosari school', 'S21', '2026-12-16', 'Medium', 'In progress'),
    T('T-325', 'P2', 'Update Yerawada contact list', 'S21', '2026-12-11', 'Low', 'Done'),
    T('T-326', 'P3', 'Approve MoU terms for Nashik schools', 'S1', '2026-12-22', 'High', 'To do'),
    T('T-335', 'P4', 'Sign Q3 report for CSR partners', 'S1', '2026-12-24', 'Medium', 'To do'),
    T('T-336', 'P4', 'Budget utilisation statement for CSR partners', 'S5', '2026-12-21', 'High', 'In progress'),
    T('T-345', 'P5', 'Payroll data mapping for HRMS', 'S5', '2027-01-05', 'Medium', 'To do'),
    T('T-346', 'P5', 'Set up role permissions in HRMS', 'S6', '2026-12-17', 'High', 'In progress'),
    T('T-347', 'P5', 'Upload HR policies to HRMS', 'S4', '2026-12-22', 'Medium', 'To do'),
  ].forEach(t => { if (!DB.tasks.some(x => x.id === t.id)) DB.tasks.push(t); });

  const DESC = {
    'T-301': 'Two day workshop for 40 night school teachers at Kasba Peth. Agenda needs FLN sessions, a demo class and a feedback slot. Share with Kavita for sign off.',
    'T-303': 'Collect signed attendance sheets from all 4 batches of the Kasba Peth training and scan them for the donor file. Originals go to the Pune office.',
    'T-304': 'Pick 20 good photos (with consent forms) and upload to the shared drive under Training / December.',
    'T-305': 'Analyse the 112 responses from the teacher feedback survey. Highlight what teachers want more of in the January refresher.',
    'T-307': 'Mid-year narrative and financial report for Sahyadri Education Foundation. Due to the donor on 15 Jan 2027.',
    'T-313': 'Remove duplicates, fix school codes and flag missing scores in the baseline dataset before analysis.',
    'T-314': 'Plan visits to all 6 Yerawada cluster schools in the first two weeks of January. Share the schedule with the school heads.',
    'T-315': 'Six schools have not returned parent consent forms. Follow up with the school heads and collect scans.',
    'T-320': 'Type up the handwritten observation notes from the Bhosari school visit into the M&E form.',
    'T-321': 'Finalise MoUs with Satpur, Ambad and Cidco night schools. Legal has reviewed the template.',
    'T-331': 'Compile Q3 numbers, photos and two case stories for all CSR partners. Partnerships to review before sending.',
    'T-341': 'Clickable prototype of the HRMS to show leadership. Covers people, time, payroll, claims and projects.',
  };
  const SUBS = {
    'T-301': [['Draft session list', 1], ['Confirm resource persons', 1], ['Share with Kavita', 0], ['Print copies', 0]],
    'T-305': [['Export survey responses', 1], ['Tag open-ended answers', 1], ['Draft summary charts', 0]],
    'T-307': [['Collect training numbers', 1], ['Classroom observation summary', 1], ['Budget utilisation from finance', 0], ['Case stories from 3 teachers', 0], ['Send draft to Kavita for review', 0]],
    'T-303': [['Batch A sheets', 1], ['Batch B sheets', 0], ['Batch C sheets', 0], ['Scan and upload', 0]],
    'T-313': [['Remove duplicates', 1], ['Fix school codes', 1], ['Flag missing scores', 0]],
    'T-314': [['List school heads with phone numbers', 1], ['Draft visit calendar', 0]],
  };
  const LINES = [
    'Shared the first draft in the team folder.',
    'Can we move this by two days? Field visits clash on Monday.',
    'Half done. Will finish the rest tomorrow morning.',
    'Looping in finance for the cost estimate.',
    'Looks good to me. Please go ahead.',
    'Reminder: the donor wants this before the holidays.',
  ];
  const TIMES = ['14 Dec, 11:20', '15 Dec, 16:05', '16 Dec, 10:12', '17 Dec, 12:40', '17 Dec, 18:22', '18 Dec, 09:15'];

  function seed(t) {
    if (t._seeded) return t;
    const p = DB.project(t.project) || { members: [] };
    t.desc = t.desc || DESC[t.id] || '';
    t.subList = (SUBS[t.id] || []).map(([text, d]) => ({ text, done: !!d }));
    const authors = [t.assignee, ...(p.members || []).filter(c => c !== t.assignee)];
    t.commentList = Array.from({ length: t.comments || 0 }, (_, i) => ({ by: authors[(i + 1) % Math.max(1, authors.length)] || t.assignee, text: LINES[(i + t.id.length + Number(t.id.slice(-1))) % LINES.length], when: TIMES[Math.max(0, TIMES.length - (t.comments || 0) + i)] }));
    t.subtasks = t.subList.length;
    t.comments = t.commentList.length;
    t._seeded = true;
    return t;
  }
  DB.tasks.forEach(seed);

  if (!DB.pjRoles) {
    DB.pjRoles = {};
    const roleFor = (p, c) => {
      if (c === p.pm) return 'Project manager';
      const d = (DB.emp(c) || {}).designation || '';
      if (/Head|Lead|Director/.test(d)) return 'Lead';
      if (/Trainer/.test(d)) return 'Trainer';
      if (/M&E|Data/.test(d)) return 'M&E support';
      if (/Field/.test(d)) return 'Field team';
      if (/Developer/.test(d)) return 'Developer';
      if (/HR/.test(d)) return 'Stakeholder';
      return 'Contributor';
    };
    DB.projects.forEach(p => { DB.pjRoles[p.id] = {}; p.members.forEach(c => { DB.pjRoles[p.id][c] = roleFor(p, c); }); });
  }
  const pjRole = (pid, c) => (DB.pjRoles[pid] || {})[c] || 'Contributor';

  if (!DB.pjActivity) DB.pjActivity = [
    { project: 'P1', by: 'S3', text: 'moved "Finalise December workshop agenda" to In progress', when: '18 Dec, 09:40' },
    { project: 'P1', by: 'S37', text: 'moved "Classroom observation round 2" to In review', when: '17 Dec, 17:55' },
    { project: 'P1', by: 'S15', text: 'completed "Book hall for January refresher"', when: '15 Dec, 13:10' },
    { project: 'P1', by: 'S12', text: 'added "Mid-year report to Sahyadri"', when: '12 Dec, 11:00' },
    { project: 'P2', by: 'S24', text: 'commented on "Clean baseline dataset (2,400 rows)"', when: '18 Dec, 10:05' },
    { project: 'P2', by: 'S8', text: 'changed project status to At risk', when: '16 Dec, 18:30' },
    { project: 'P2', by: 'S16', text: 'completed "Baseline tool translation to Marathi"', when: '12 Dec, 15:20' },
    { project: 'P3', by: 'S32', text: 'completed "Site survey report"', when: '10 Dec, 16:45' },
    { project: 'P3', by: 'S11', text: 'moved "MoU with 3 Nashik night schools" to In progress', when: '9 Dec, 12:30' },
    { project: 'P4', by: 'S28', text: 'moved "Q3 report for CSR partners" to In review', when: '17 Dec, 11:15' },
    { project: 'P5', by: 'S4', text: 'completed "Collect Zoho screenshots"', when: '16 Dec, 14:00' },
    { project: 'P5', by: 'S6', text: 'commented on "HRMS prototype demo"', when: '15 Dec, 19:10' },
    { project: 'P6', by: 'S10', text: 'marked the project Completed', when: '13 Dec, 10:00' },
  ];
  const log = (project, text) => DB.pjActivity.unshift({ project, by: App.me.code, text, when: 'Just now' });

  /* ================= helpers ================= */
  const tasksOf = pid => DB.tasks.filter(t => t.project === pid);
  const task = id => DB.tasks.find(t => t.id === id);
  const isLate = t => t.status !== 'Done' && t.due < DB.today;
  const isMember = p => p.members.includes(App.me.code) || p.pm === App.me.code;
  const canCreate = () => App.can('pm', 'admin');
  const canManage = p => App.can('pm', 'admin') || p.pm === App.me.code;
  const prio = p => UI.badge(p, p === 'High' ? 'red' : p === 'Medium' ? 'amber' : '');
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const due = t => {
    if (!t.due) return '';
    const late = isLate(t), today = t.due === DB.today && t.status !== 'Done';
    return `<span class="pj-due ${late ? 'late' : today ? 'today' : ''}" title="${late ? 'Overdue, was due ' : 'Due '}${UI.date(t.due)}">${UI.icon(late ? 'alarm-clock' : 'calendar')}${today ? 'Today' : UI.dateShort(t.due)}</span>`;
  };
  const counts = t => {
    const done = t.subList.filter(s => s.done).length;
    return `${t.commentList.length ? `<span class="pj-cnt" title="${t.commentList.length} comments">${UI.icon('message-square')}${t.commentList.length}</span>` : ''}${t.subList.length ? `<span class="pj-cnt" title="${done} of ${t.subList.length} subtasks done">${UI.icon('list-checks')}${done}/${t.subList.length}</span>` : ''}`;
  };
  const budgetBar = p => { const u = pct(p.spent, p.budget); return UI.progress(u, '').replace('class="bar ', `class="bar ${u >= 90 ? 'pj-red' : u >= 75 ? 'gold' : ''} `); };
  const taskStats = pid => { const ts = tasksOf(pid); const done = ts.filter(t => t.status === 'Done').length; return { total: ts.length, done, late: ts.filter(isLate).length, open: ts.length - done }; };
  const dates = p => `${UI.date(p.start)} to ${UI.date(p.end)}`;
  const fixStackLabels = root => root.querySelectorAll('table.stack').forEach(tb => {
    const ths = [...tb.querySelectorAll('thead th')].map(th => th.textContent);
    tb.querySelectorAll('tbody tr').forEach(tr => [...tr.children].forEach((td, i) => { if (!td.dataset.l) td.dataset.l = ths[i] || ''; }));
  });

  /* ================= projects list ================= */
  const F = { q: '', status: '', donor: '', view: 'cards' };

  function projectCard(p) {
    const s = taskStats(p.id);
    const used = pct(p.spent, p.budget);
    return `<article class="pj-card" data-go="project--${p.id}--board">
      <div class="pj-stripe" style="background:${p.color}"></div>
      <div class="pj-body">
        <div class="pj-meta"><span class="small muted">${esc(p.donor)}</span>${UI.badge(p.status)}</div>
        <h3>${esc(p.name)}</h3>
        <div class="pj-meta">${UI.person(p.pm, 'Project manager', { size: 'sm', nolink: true })}${UI.avatars(p.members, 4)}</div>
        <div><div class="pj-lbl"><span>Tasks</span><span>${s.done} of ${s.total} done${s.late ? `, <span style="color:var(--red)">${s.late} overdue</span>` : ''}</span></div>${UI.progress(pct(s.done, s.total), 'green')}</div>
        <div><div class="pj-lbl"><span>Budget used</span><span>${UI.money(p.spent)} of ${UI.money(p.budget)} (${used}%)</span></div>${budgetBar(p)}</div>
        <div class="small muted row" style="gap:6px">${UI.icon('calendar-range', 'ic-sm')}${dates(p)}</div>
      </div></article>`;
  }

  function projectTable(list) {
    return UI.table([
      { label: 'Project', render: p => `<div class="row" style="gap:8px;flex-wrap:nowrap"><span class="pj-dot" style="background:${p.color}"></span><span class="strong">${esc(p.name)}</span></div>` },
      { label: 'Donor or client', render: p => esc(p.donor) },
      { label: 'Project manager', render: p => UI.person(p.pm, '', { size: 'sm', nolink: true }) },
      { label: 'Members', render: p => UI.avatars(p.members, 4) },
      { label: 'Dates', render: p => `<span class="small">${UI.dateShort(p.start)} ${p.start.slice(0, 4)} to ${UI.dateShort(p.end)} ${p.end.slice(0, 4)}</span>` },
      { label: 'Tasks', render: p => { const s = taskStats(p.id); return `<div style="min-width:110px"><div class="small">${s.done}/${s.total} done</div>${UI.progress(pct(s.done, s.total), 'green')}</div>`; } },
      { label: 'Budget used', render: p => `<div style="min-width:120px"><div class="small">${pct(p.spent, p.budget)}% of ${UI.money(p.budget)}</div>${budgetBar(p)}</div>` },
      { label: 'Status', render: p => UI.badge(p.status) },
    ], list, { go: p => `project--${p.id}--board`, empty: 'No projects match these filters' });
  }

  function filtered() {
    const q = F.q.trim().toLowerCase();
    return DB.projects.filter(p => (!F.status || p.status === F.status) && (!F.donor || p.donor === F.donor) && (!q || (p.name + ' ' + p.donor + ' ' + (DB.emp(p.pm) || {}).name).toLowerCase().includes(q)));
  }

  function listHtml() {
    const list = filtered();
    if (!list.length) return UI.card({ body: UI.empty('No projects match these filters', 'folder-search') });
    const mine = list.filter(isMember), rest = list.filter(p => !isMember(p));
    const block = items => (F.view === 'cards' ? `<div class="pj-cards">${items.map(projectCard).join('')}</div>` : UI.card({ body: projectTable(items), flush: true }));
    if (!mine.length) return `<div class="pj-sec">All projects <span class="badge">${rest.length}</span></div>${block(rest)}`;
    return `<div class="pj-sec">${UI.icon('star', 'ic-sm')} Your projects <span class="badge">${mine.length}</span></div>${block(mine)}${rest.length ? `<div class="pj-sec">Other projects <span class="badge">${rest.length}</span></div>${block(rest)}` : ''}`;
  }

  function newProjectButton() {
    if (canCreate()) return `<button class="btn primary" data-action="pj-new">${UI.icon('plus')} New project</button>`;
    return `<span title="Only project managers and admins can create projects" class="row" style="gap:6px"><button class="btn primary" disabled aria-describedby="pj-tip">${UI.icon('plus')} New project</button></span>`;
  }

  App.route('projects', {
    title: 'Projects',
    render() {
      const active = DB.projects.filter(p => p.status !== 'Completed');
      const open = DB.tasks.filter(t => t.status !== 'Done');
      const late = DB.tasks.filter(isLate);
      const budget = active.reduce((a, p) => a + p.budget, 0), spent = active.reduce((a, p) => a + p.spent, 0);
      const mineCount = DB.projects.filter(isMember).length;
      const donors = [...new Set(DB.projects.map(p => p.donor))].sort();
      return `${UI.pageHead({ title: 'Projects', sub: `${active.length} active projects across Mumbai, Pune and Nashik. You are on ${mineCount}.`, actions: `<a class="btn" href="#tasks">${UI.icon('list-checks')} My tasks</a>${newProjectButton()}` })}
        ${canCreate() ? '' : `<div class="pj-tip mb" id="pj-tip">${UI.icon('lock', 'ic-sm')} Only project managers and admins can create projects. Ask your PM to add you to one.</div>`}
        <div class="grid g4 keep mb">
          ${UI.stat({ label: 'Active projects', value: active.length, sub: `${DB.projects.filter(p => p.status === 'At risk').length} at risk` })}
          ${UI.stat({ label: 'Open tasks', value: open.length, sub: `${DB.tasks.filter(t => t.status === 'In progress').length} in progress` })}
          ${UI.stat({ label: 'Overdue tasks', value: `<span style="color:var(--red)">${late.length}</span>`, sub: 'Past due, not done' })}
          ${UI.stat({ label: 'Budget used', value: pct(spent, budget) + '%', sub: `${UI.money(spent)} of ${UI.money(budget)}`, hl: true })}
        </div>
        <div class="toolbar">
          <div class="input-search grow" style="max-width:320px;min-width:180px">${UI.icon('search')}<input id="pj-q" placeholder="Search projects, donors, PMs" value="${esc(F.q)}"></div>
          ${UI.select('pj-status', [{ value: '', label: 'All statuses' }, ...P_STATUSES], F.status)}
          ${UI.select('pj-donor', [{ value: '', label: 'All donors and clients' }, ...donors], F.donor)}
          <div class="grow"></div>
          ${UI.seg('pj-view', [{ id: 'cards', label: 'Cards' }, { id: 'table', label: 'Table' }], F.view)}
        </div>
        <div id="pj-list">${listHtml()}</div>`;
    },
    after(root) {
      const redraw = () => { const el = root.querySelector('#pj-list'); el.innerHTML = listHtml(); fixStackLabels(el); App.icons(); };
      root.querySelector('#pj-q').addEventListener('input', e => { F.q = e.target.value; redraw(); });
      root.querySelector('#pj-status').addEventListener('change', e => { F.status = e.target.value; redraw(); });
      root.querySelector('#pj-donor').addEventListener('change', e => { F.donor = e.target.value; redraw(); });
      root.querySelector('#pj-view').addEventListener('click', e => { const b = e.target.closest('[data-seg]'); if (b) { F.view = b.dataset.seg; redraw(); } });
      fixStackLabels(root);
    },
  });

  App.action('pj-new', () => {
    if (!canCreate()) return UI.toast('Only project managers and admins can create projects', 'lock');
    const people = DB.active();
    UI.modal({
      title: 'New project', wide: true,
      body: `<form id="f-pj-new" data-pjsubmit="pj-new-submit">
        ${UI.field('Project name', '<input id="np-name" required placeholder="For example, Mumbai Summer Reading Camp 2027">')}
        <div class="grid g2" style="gap:0 16px">
          ${UI.field('Donor or client', '<input id="np-donor" list="np-donors" required placeholder="Donor, CSR partner or Internal">' + `<datalist id="np-donors">${[...new Set(DB.projects.map(p => p.donor))].map(d => `<option value="${esc(d)}">`).join('')}</datalist>`)}
          ${UI.field('Project manager', UI.select('np-pm', UI.empOptions(people), App.me.code))}
          ${UI.field('Start date', `<input type="date" id="np-start" value="2027-01-01" required>`)}
          ${UI.field('End date', `<input type="date" id="np-end" value="2027-06-30" required>`)}
          ${UI.field('Budget (INR)', `<input type="number" id="np-budget" min="0" step="1000" value="1500000">`, 'Spending is pulled from claims and payroll tagged to this project.')}
          ${UI.field('Status', UI.select('np-status', P_STATUSES.slice(0, 3), 'Not started'))}
        </div>
        ${UI.field('Description', '<textarea id="np-desc" placeholder="What will this project deliver, for whom and where?"></textarea>')}
        ${UI.field('Members', `<div class="pj-members-pick">${people.filter(e => e.code !== App.me.code).map(e => `<label><input type="checkbox" name="np-m" value="${e.code}">${UI.avatar(e, 'sm')} ${esc(e.name)} <span class="muted">${esc(e.designation)}</span></label>`).join('')}</div>`, 'Members get an email and see the project under Your projects.')}
      </form>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-pj-new">Create project</button>`,
    });
  });
  App.action('pj-new-submit', form => {
    const v = id => form.querySelector('#' + id).value.trim();
    const n = Math.max(...DB.projects.map(p => Number(p.id.slice(1)))) + 1;
    const pm = v('np-pm');
    const members = [pm, ...[...form.querySelectorAll('[name=np-m]:checked')].map(i => i.value).filter(c => c !== pm)];
    const colors = ['#5a4fcf', '#b03a7a', '#3c6e2f', '#8a5a00', '#0f7c8a'];
    const p = { id: 'P' + n, name: v('np-name'), donor: v('np-donor') || 'Internal', pm, members, start: v('np-start'), end: v('np-end'), budget: Number(v('np-budget')) || 0, spent: 0, status: v('np-status'), color: colors[n % colors.length], desc: v('np-desc') || 'No description yet.' };
    DB.projects.push(p);
    DB.pjRoles[p.id] = {}; members.forEach(c => { DB.pjRoles[p.id][c] = c === pm ? 'Project manager' : 'Contributor'; });
    log(p.id, 'created the project');
    UI.simulate(`Project created. ${members.length - 1} members notified by email.`, () => App.go('project', p.id, 'board'));
  });

  /* ================= task drawer ================= */
  function openTask(id) {
    const t = task(id); if (!t) return;
    seed(t);
    const p = DB.project(t.project) || { members: [], name: 'Unknown project', id: '' };
    const people = [...new Set([...p.members, t.assignee])].map(DB.emp).filter(Boolean);
    const subDone = t.subList.filter(s => s.done).length;
    const body = `
      <div class="row between mb"><a class="row small" style="gap:6px" href="#project--${p.id}--board"><span class="pj-dot" style="background:${p.color}"></span>${esc(p.name)}</a><span class="small muted">${esc(t.id)}</span></div>
      ${isLate(t) ? `<div class="banner mb" style="background:var(--red-soft)">${UI.icon('alarm-clock')}<div><b>Overdue by ${UI.daysBetween(t.due, DB.today)} day${UI.daysBetween(t.due, DB.today) === 1 ? '' : 's'}.</b> It was due on ${UI.date(t.due)}.</div></div>` : ''}
      <div class="pj-dgrid">
        ${UI.field('Status', UI.select('td-status', STATUSES, t.status))}
        ${UI.field('Assignee', UI.select('td-assignee', people.map(e => ({ value: e.code, label: e.name })), t.assignee))}
        ${UI.field('Due date', `<input type="date" id="td-due" value="${esc(t.due)}">`)}
        ${UI.field('Priority', UI.select('td-priority', PRIORITIES, t.priority))}
      </div>
      <div class="pj-dsec"><span>Description</span></div>
      <textarea id="td-desc" placeholder="Add details, links or context for this task">${esc(t.desc)}</textarea>
      <div class="row mt-s" style="justify-content:flex-end"><button class="btn sm" data-action="pj-save-desc" data-id="${t.id}">Save description</button></div>
      <div class="pj-dsec"><span>Subtasks ${t.subList.length ? `<span class="badge">${subDone}/${t.subList.length}</span>` : ''}</span></div>
      ${t.subList.length ? UI.progress(pct(subDone, t.subList.length), 'green') : ''}
      <div>${t.subList.map((s, i) => `<div class="check pj-sub ${s.done ? 'done' : ''}" data-action="pj-sub" data-id="${t.id}" data-i="${i}" role="checkbox" aria-checked="${s.done}" tabindex="0"><span class="box">${s.done ? UI.icon('check', 'ic-sm') : ''}</span><span class="t">${esc(s.text)}</span></div>`).join('') || '<div class="small muted">No subtasks yet. Break this task into smaller steps.</div>'}</div>
      <form class="row mt-s" data-pjsubmit="pj-add-sub" data-id="${t.id}" style="flex-wrap:nowrap"><input id="td-sub" class="grow" placeholder="Add a subtask"><button class="btn sm" type="submit">${UI.icon('plus', 'ic-sm')} Add</button></form>
      <div class="pj-dsec"><span>Comments <span class="badge">${t.commentList.length}</span></span></div>
      <div>${t.commentList.map(c => `<div class="pj-cmt">${UI.avatar(c.by, 'sm')}<div class="b"><div class="row between small"><b>${esc((DB.emp(c.by) || {}).name || c.by)}</b><span class="muted">${esc(c.when)}</span></div><div class="mt-s" style="margin-top:2px">${esc(c.text)}</div></div></div>`).join('') || '<div class="small muted">No comments yet.</div>'}</div>
      <form class="mt-s" data-pjsubmit="pj-comment" data-id="${t.id}">
        <div class="row" style="align-items:flex-start;flex-wrap:nowrap">${UI.avatar(App.me, 'sm')}<textarea id="td-cmt" class="grow" style="min-height:60px" placeholder="Write a comment. Use @name to mention someone." required></textarea></div>
        <div class="row mt-s" style="justify-content:flex-end"><button class="btn primary sm" type="submit">${UI.icon('send', 'ic-sm')} Comment</button></div>
      </form>
      <div class="row between mt small muted" style="border-top:1px solid var(--line);padding-top:12px"><span>Changes notify the assignee by email</span><button class="btn ghost sm danger" data-action="pj-del" data-id="${t.id}">${UI.icon('trash-2', 'ic-sm')} Delete</button></div>`;
    const el = UI.drawer({ title: t.title, body });
    el.addEventListener('change', ev => {
      const id2 = ev.target.id;
      if (id2 === 'td-status') return setStatus(t, ev.target.value, true);
      if (id2 === 'td-assignee') { t.assignee = ev.target.value; log(t.project, `assigned "${t.title}" to ${DB.emp(t.assignee).name}`); return reopen(t, `Assigned to ${DB.emp(t.assignee).name}`); }
      if (id2 === 'td-due' && ev.target.value) { t.due = ev.target.value; log(t.project, `changed the due date of "${t.title}" to ${UI.date(t.due)}`); return reopen(t, `Due date set to ${UI.date(t.due)}`); }
      if (id2 === 'td-priority') { t.priority = ev.target.value; return reopen(t, `Priority set to ${t.priority}`); }
    });
    el.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('.pj-sub')) { ev.preventDefault(); ev.target.click(); } });
  }
  function reopen(t, msg) { App.refresh(); openTask(t.id); if (msg) UI.toast(msg); }
  function setStatus(t, status, fromDrawer) {
    if (t.status === status) return;
    t.status = status;
    log(t.project, status === 'Done' ? `completed "${t.title}"` : `moved "${t.title}" to ${status}`);
    if (fromDrawer) reopen(t, `Moved to ${status}`);
    else { App.refresh(); UI.toast(status === 'Done' ? `Completed "${t.title}"` : `Moved to ${status}`); }
  }

  App.actionsFrom({
    'pj-open': el => openTask(el.dataset.id),
    'pj-move-menu': el => { const c = el.closest('.pj-kcard'); const was = c.classList.contains('pj-open'); document.querySelectorAll('.pj-kcard.pj-open').forEach(k => k.classList.remove('pj-open')); c.classList.toggle('pj-open', !was); },
    'pj-move': el => setStatus(task(el.dataset.id), el.dataset.to),
    'pj-complete': el => { const t = task(el.dataset.id); setStatus(t, t.status === 'Done' ? 'To do' : 'Done'); },
    'pj-save-desc': el => { const t = task(el.dataset.id); t.desc = document.getElementById('td-desc').value.trim(); reopen(t, 'Description saved'); },
    'pj-sub': el => { const t = task(el.dataset.id); const s = t.subList[+el.dataset.i]; s.done = !s.done; reopen(t, s.done ? 'Subtask done' : 'Subtask reopened'); },
    'pj-add-sub': form => { const t = task(form.dataset.id); const v = form.querySelector('#td-sub').value.trim(); if (!v) return; t.subList.push({ text: v, done: false }); t.subtasks = t.subList.length; reopen(t, 'Subtask added'); },
    'pj-comment': form => {
      const t = task(form.dataset.id); const v = form.querySelector('#td-cmt').value.trim(); if (!v) return;
      t.commentList.push({ by: App.me.code, text: v, when: 'Just now' }); t.comments = t.commentList.length;
      log(t.project, `commented on "${t.title}"`);
      reopen(t, t.assignee !== App.me.code ? `Comment posted. ${DB.emp(t.assignee).name} notified.` : 'Comment posted');
      const b = document.querySelector('#drawer .modal-b'); if (b) b.scrollTop = b.scrollHeight;
    },
    'pj-del': el => {
      const t = task(el.dataset.id);
      UI.closeDrawer();
      UI.modal({ title: 'Delete task?', body: `<p>"${esc(t.title)}" and its comments will be removed for everyone on the project.</p>`, foot: `<button class="btn" data-close>Cancel</button><button class="btn danger" data-action="pj-del-ok" data-id="${t.id}">Delete task</button>` });
    },
    'pj-del-ok': el => { const i = DB.tasks.findIndex(t => t.id === el.dataset.id); const t = DB.tasks[i]; DB.tasks.splice(i, 1); log(t.project, `deleted "${t.title}"`); UI.simulate('Task deleted', () => App.refresh()); },
  });

  /* add task */
  App.action('pj-add-task', el => {
    const p = DB.project(el.dataset.p); const status = el.dataset.status || 'To do';
    UI.modal({
      title: `Add task to ${status}`,
      body: `<form id="f-pj-task" data-pjsubmit="pj-add-task-submit" data-p="${p.id}">
        ${UI.field('Task name', '<input id="nt-title" required placeholder="For example, Share attendance report with donor">')}
        <div class="grid g2" style="gap:0 16px">
          ${UI.field('Assignee', UI.select('nt-assignee', p.members.map(c => ({ value: c, label: DB.emp(c).name })), p.members.includes(App.me.code) ? App.me.code : p.pm))}
          ${UI.field('Due date', `<input type="date" id="nt-due" value="${UI.addDays(DB.today, 7)}" required>`)}
          ${UI.field('Priority', UI.select('nt-priority', PRIORITIES, 'Medium'))}
          ${UI.field('Status', UI.select('nt-status', STATUSES, status))}
        </div>
        ${UI.field('Description', '<textarea id="nt-desc" placeholder="Optional details"></textarea>')}
      </form>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-pj-task">Add task</button>`,
    });
  });
  App.action('pj-add-task-submit', form => {
    const v = id => form.querySelector('#' + id).value.trim();
    const n = Math.max(...DB.tasks.map(t => Number(t.id.replace(/\D/g, '')) || 0)) + 1;
    const t = { id: 'T-' + n, project: form.dataset.p, title: v('nt-title'), assignee: v('nt-assignee'), due: v('nt-due'), priority: v('nt-priority'), status: v('nt-status'), comments: 0, subtasks: 0, desc: v('nt-desc') };
    seed(t); t.desc = v('nt-desc');
    DB.tasks.push(t);
    log(t.project, `added "${t.title}"`);
    UI.simulate(t.assignee === App.me.code ? 'Task added' : `Task added and assigned to ${DB.emp(t.assignee).name}`, () => App.refresh());
  });

  /* members */
  App.action('pj-add-member', el => {
    const p = DB.project(el.dataset.p);
    const avail = DB.active().filter(e => !p.members.includes(e.code));
    UI.modal({
      title: 'Add member',
      body: `<form id="f-pj-mem" data-pjsubmit="pj-add-member-submit" data-p="${p.id}">
        ${UI.field('Person', UI.select('nm-code', UI.empOptions(avail)))}
        ${UI.field('Role on project', UI.select('nm-role', ['Contributor', 'Lead', 'Trainer', 'Field team', 'M&E support', 'Developer', 'Stakeholder', 'Viewer'], 'Contributor'), 'Viewers can see tasks but not edit them.')}
        <label class="row small"><input type="checkbox" id="nm-notify" checked> Send an email invite</label>
      </form>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-pj-mem">Add to project</button>`,
    });
  });
  App.action('pj-add-member-submit', form => {
    const p = DB.project(form.dataset.p); const c = form.querySelector('#nm-code').value; const r = form.querySelector('#nm-role').value;
    p.members.push(c); DB.pjRoles[p.id] = DB.pjRoles[p.id] || {}; DB.pjRoles[p.id][c] = r;
    log(p.id, `added ${DB.emp(c).name} as ${r}`);
    UI.simulate(`${DB.emp(c).name} added as ${r}`, () => App.refresh());
  });
  App.action('pj-remove-member', el => {
    const p = DB.project(el.dataset.p); const c = el.dataset.c;
    const open = tasksOf(p.id).filter(t => t.assignee === c && t.status !== 'Done').length;
    UI.modal({ title: 'Remove from project?', body: `<p>${esc(DB.emp(c).name)} will lose access to ${esc(p.name)}.${open ? ` They have ${open} open task${open > 1 ? 's' : ''}, which will move to ${esc(DB.emp(p.pm).name)}.` : ''}</p>`, foot: `<button class="btn" data-close>Cancel</button><button class="btn danger" data-action="pj-remove-ok" data-p="${p.id}" data-c="${c}">Remove</button>` });
  });
  App.action('pj-remove-ok', el => {
    const p = DB.project(el.dataset.p); const c = el.dataset.c;
    p.members = p.members.filter(x => x !== c);
    tasksOf(p.id).forEach(t => { if (t.assignee === c && t.status !== 'Done') t.assignee = p.pm; });
    log(p.id, `removed ${DB.emp(c).name} from the project`);
    UI.simulate(`${DB.emp(c).name} removed`, () => App.refresh());
  });
  App.action('pj-edit-status', el => {
    const p = DB.project(el.dataset.p);
    UI.modal({ title: 'Update project status', body: `<form id="f-pj-st" data-pjsubmit="pj-edit-status-submit" data-p="${p.id}">${UI.field('Status', UI.select('ps-status', P_STATUSES, p.status))}${UI.field('Update for the team', '<textarea id="ps-note" placeholder="What changed and what is needed?"></textarea>', 'Posted to recent activity and emailed to members.')}</form>`, foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-pj-st">Save</button>` });
  });
  App.action('pj-edit-status-submit', form => {
    const p = DB.project(form.dataset.p); p.status = form.querySelector('#ps-status').value;
    const note = form.querySelector('#ps-note').value.trim();
    log(p.id, `changed project status to ${p.status}${note ? `: ${note}` : ''}`);
    UI.simulate('Project status updated', () => App.refresh());
  });

  /* forms submit through their own attribute so that clicks inside a form never trigger the submit action */
  document.addEventListener('submit', ev => {
    const f = ev.target, n = f && f.dataset && f.dataset.pjsubmit;
    if (!n) return;
    ev.preventDefault(); ev.stopPropagation();
    try { App.actions[n](f, ev); } catch (err) { console.error(err); UI.toast('Error: ' + err.message, 'alert-triangle'); }
  }, true);

  /* close open move menus when clicking elsewhere */
  document.addEventListener('click', ev => { if (!ev.target.closest('.pj-kcard')) document.querySelectorAll('.pj-kcard.pj-open').forEach(k => k.classList.remove('pj-open')); });

  /* ================= project hub ================= */
  const BF = { who: 'all', q: '' };

  function kcard(t) {
    const others = STATUSES.filter(s => s !== t.status);
    return `<div class="kcard pj-kcard" draggable="true" data-action="pj-open" data-id="${t.id}" data-who="${t.assignee}" data-title="${esc(t.title.toLowerCase())}" tabindex="0">
      <div class="row between" style="align-items:flex-start;flex-wrap:nowrap;gap:6px"><div class="pj-kt">${esc(t.title)}</div>${prio(t.priority)}</div>
      <div class="pj-kf">${UI.avatar(t.assignee, 'sm')}${due(t)}${counts(t)}<span class="sp"></span><button class="pj-movebtn" data-action="pj-move-menu" aria-label="Move task">${UI.icon('arrow-right-left', 'ic-sm')} Move</button></div>
      <div class="pj-moves">${others.map(s => `<button class="btn sm" data-action="pj-move" data-id="${t.id}" data-to="${s}">${esc(s)}</button>`).join('')}</div>
    </div>`;
  }

  function boardView(p) {
    const ts = tasksOf(p.id);
    const meIn = p.members.includes(App.me.code) || ts.some(t => t.assignee === App.me.code);
    return `<div class="toolbar">
        <div class="input-search" style="width:260px;max-width:100%">${UI.icon('search')}<input id="pb-q" placeholder="Filter tasks" value="${esc(BF.q)}"></div>
        ${UI.select('pb-who', [{ value: 'all', label: 'All assignees' }, ...(meIn ? [{ value: App.me.code, label: 'Only my tasks' }] : []), ...p.members.filter(c => c !== App.me.code).map(c => ({ value: c, label: DB.emp(c).name }))], BF.who)}
        <div class="grow"></div><span class="small muted">${UI.icon('move', 'ic-sm')} Drag cards between columns or use Move</span>
      </div>
      <div class="board pj-board">${STATUSES.map(s => {
        const list = ts.filter(t => t.status === s).sort((a, b) => (a.due || '').localeCompare(b.due || ''));
        return `<div class="col" data-status="${s}">
          <div class="col-h"><span class="row" style="gap:8px">${UI.badge(s)}<span class="muted small">${list.length}</span></span><button class="btn ghost sm" data-action="pj-add-task" data-p="${p.id}" data-status="${s}" aria-label="Add task to ${s}">${UI.icon('plus', 'ic-sm')}</button></div>
          ${list.map(kcard).join('') || `<div class="small muted" style="padding:6px 4px 12px">No tasks</div>`}
          <button class="btn ghost sm pj-addcol" data-action="pj-add-task" data-p="${p.id}" data-status="${s}">${UI.icon('plus', 'ic-sm')} Add task</button>
        </div>`;
      }).join('')}</div>`;
  }

  function listView(p) {
    const ts = tasksOf(p.id);
    return `<div class="row between mb"><span class="small muted">${ts.length} tasks, grouped by status</span><button class="btn sm" data-action="pj-add-task" data-p="${p.id}" data-status="To do">${UI.icon('plus', 'ic-sm')} Add task</button></div>` +
      STATUSES.map(s => {
        const list = ts.filter(t => t.status === s).sort((a, b) => (a.due || '').localeCompare(b.due || ''));
        return `<div class="mb">${UI.card({
          title: `<span class="row" style="gap:8px">${UI.badge(s)}<span class="muted small">${list.length} task${list.length === 1 ? '' : 's'}</span></span>`,
          actions: `<button class="btn ghost sm" data-action="pj-add-task" data-p="${p.id}" data-status="${s}">${UI.icon('plus', 'ic-sm')} Add</button>`,
          flush: true,
          body: UI.table([
            { label: 'Task', render: t => `<a href="#" class="strong" data-action="pj-open" data-id="${t.id}">${esc(t.title)}</a>` },
            { label: 'Assignee', render: t => UI.person(t.assignee, '', { size: 'sm', nolink: true }) },
            { label: 'Due', render: t => due(t) },
            { label: 'Priority', render: t => prio(t.priority) },
            { label: 'Activity', render: t => `<span class="pj-kf row" style="gap:8px;font-size:12px;color:var(--muted)">${counts(t) || '<span class="muted">None</span>'}</span>` },
            { label: 'Status', render: t => `<button class="pj-movebtn" data-action="pj-cycle" data-id="${t.id}" title="Click to move to the next status">${UI.badge(t.status)}</button>` },
          ], list, { empty: 'No tasks in this status' }),
        })}</div>`;
      }).join('');
  }
  App.action('pj-cycle', el => { const t = task(el.dataset.id); setStatus(t, STATUSES[(STATUSES.indexOf(t.status) + 1) % STATUSES.length]); });

  function membersView(p) {
    const ts = tasksOf(p.id); const manage = canManage(p);
    const rows = p.members.map(c => DB.emp(c)).filter(Boolean);
    return UI.card({
      title: `Members <span class="badge">${rows.length}</span>`,
      actions: manage ? `<button class="btn sm primary" data-action="pj-add-member" data-p="${p.id}">${UI.icon('user-plus', 'ic-sm')} Add member</button>` : `<span class="small muted" title="Only the project manager or an admin can change members">${UI.icon('lock', 'ic-sm')} Managed by ${esc(DB.emp(p.pm).name)}</span>`,
      flush: true,
      body: UI.table([
        { label: 'Person', render: e => UI.person(e) },
        { label: 'Role on project', render: e => (e.code === p.pm ? UI.badge('Project manager', 'plum') : esc(pjRole(p.id, e.code))) },
        { label: 'Department', render: e => esc(DB.dept(e.dept).name) },
        { label: 'Location', render: e => esc(DB.loc(e.location).city || DB.loc(e.location).name) },
        { label: 'Open tasks', cls: 'num', render: e => { const o = ts.filter(t => t.assignee === e.code && t.status !== 'Done'); const l = o.filter(isLate).length; return `${o.length}${l ? ` <span class="badge red">${l} overdue</span>` : ''}`; } },
        { label: '', cls: 'right', render: e => (manage && e.code !== p.pm ? `<button class="btn ghost sm" data-action="pj-remove-member" data-p="${p.id}" data-c="${e.code}">Remove</button>` : '') },
      ], rows),
    });
  }

  function overviewView(p) {
    const s = taskStats(p.id); const used = pct(p.spent, p.budget);
    const elapsed = Math.max(0, Math.min(100, pct(UI.daysBetween(p.start, DB.today), UI.daysBetween(p.start, p.end))));
    const acts = DB.pjActivity.filter(a => a.project === p.id).slice(0, 8);
    const ms = [['Kick-off and planning', p.start], ['Mid-term review', UI.addDays(p.start, Math.round(UI.daysBetween(p.start, p.end) / 2))], ['Donor report', UI.addDays(p.end, -30)], ['Close-out', p.end]];
    const byStatus = STATUSES.map(st => [st, tasksOf(p.id).filter(t => t.status === st).length]);
    return `<div class="grid g-side">
      <div class="grid" style="align-content:start">
        ${UI.card({ title: 'About this project', body: `<p>${esc(p.desc)}</p><dl class="kv mt"><dt>Donor or client</dt><dd>${esc(p.donor)}</dd><dt>Project manager</dt><dd>${UI.person(p.pm, '', { size: 'sm' })}</dd><dt>Timeline</dt><dd>${dates(p)}</dd><dt>Time elapsed</dt><dd><div class="pj-lbl"><span>${elapsed}% of the project period</span></div>${UI.progress(elapsed, 'gold')}</dd></dl>` })}
        ${UI.card({ title: 'Milestones and timeline', actions: UI.badge('Later', 'blue'), body: `<div class="banner info mb small">${UI.icon('info')} Milestones and a Gantt style timeline are planned for a later phase. A preview of what it will look like:</div><div class="pj-later">${ms.map(([n, d]) => `<div class="pj-ms"><span class="d"></span><span class="grow">${esc(n)}</span><span class="small muted">${UI.date(d)}</span></div>`).join('')}</div>` })}
        ${UI.card({ title: 'Recent activity', flush: true, body: acts.length ? acts.map(a => `<div class="pj-act">${UI.avatar(a.by, 'sm')}<div class="grow"><div><b>${esc((DB.emp(a.by) || {}).name || '')}</b> ${esc(a.text)}</div><div class="small muted">${esc(a.when)}</div></div></div>`).join('') : UI.empty('No activity yet', 'activity') })}
      </div>
      <div class="grid" style="align-content:start">
        ${UI.card({ title: 'Budget', body: `<div class="stat" style="padding:0"><div class="label">Spent</div><div class="value">${UI.money(p.spent)}</div><div class="delta muted">of ${UI.money(p.budget)} budget</div></div><div class="mt">${budgetBar(p)}</div><div class="mt">
            <div class="dl-line"><span class="muted">Used</span><b>${used}%</b></div>
            <div class="dl-line"><span class="muted">Remaining</span><b>${UI.money(p.budget - p.spent)}</b></div>
            <div class="dl-line"><span class="muted">Time elapsed</span><b>${elapsed}%</b></div></div>
            ${used > elapsed + 10 ? `<div class="banner mt small">${UI.icon('triangle-alert')} Spending is ahead of the timeline.</div>` : ''}
            <div class="small muted mt">Payroll cost by project comes later.</div>` })}
        ${UI.card({ title: 'Tasks', actions: `<a class="small" href="#project--${p.id}--list">View list</a>`, body: `<div class="pj-lbl"><span>${s.done} of ${s.total} done</span><span>${pct(s.done, s.total)}%</span></div>${UI.progress(pct(s.done, s.total), 'green')}<div class="mt">${byStatus.map(([st, n]) => `<div class="dl-line"><span>${UI.badge(st)}</span><b>${n}</b></div>`).join('')}<div class="dl-line"><span class="badge red">Overdue</span><b>${s.late}</b></div></div>` })}
        ${UI.card({ title: 'Team', actions: `<a class="small" href="#project--${p.id}--members">Manage</a>`, body: `${UI.avatars(p.members, 8)}<div class="small muted mt-s">${p.members.length} members</div>` })}
      </div>
    </div>`;
  }

  App.route('project', {
    title: params => (DB.project(params[0]) || {}).name || 'Project',
    render([id, view]) {
      const p = DB.project(id);
      if (!p) return `${UI.pageHead({ title: 'Project not found', crumbs: '<a href="#projects">Projects</a>' })}${UI.card({ body: UI.empty('This project does not exist or was removed.', 'folder-x') })}`;
      if (!VIEWS.includes(view)) view = 'board';
      const s = taskStats(p.id); const used = pct(p.spent, p.budget);
      const header = `<section class="card mb" style="border-top:4px solid ${p.color}"><div class="card-b">
        <div class="crumbs"><a href="#projects">Projects</a> / ${esc(p.donor)}</div>
        <div class="pj-head">
          <div><div class="row" style="gap:10px"><h1>${esc(p.name)}</h1>${UI.badge(p.status)}</div><div class="muted mt-s" style="margin-top:4px">${esc(p.desc)}</div></div>
          <div class="row">${UI.avatars(p.members, 5)}${canManage(p) ? `<button class="btn sm" data-action="pj-edit-status" data-p="${p.id}">${UI.icon('flag', 'ic-sm')} Update status</button>` : ''}<button class="btn sm primary" data-action="pj-add-task" data-p="${p.id}" data-status="To do">${UI.icon('plus', 'ic-sm')} Add task</button></div>
        </div>
        <div class="pj-facts">
          <div><div class="k">Donor or client</div><div class="strong">${esc(p.donor)}</div></div>
          <div><div class="k">Project manager</div>${UI.person(p.pm, '', { size: 'sm' })}</div>
          <div><div class="k">Dates</div><div class="small strong">${dates(p)}</div></div>
          <div><div class="k">Budget used</div><div class="small strong">${UI.money(p.spent)} of ${UI.money(p.budget)}</div><div class="mt-s" style="margin-top:4px">${budgetBar(p)}</div><div class="small muted">${used}% used, ${s.done}/${s.total} tasks done</div></div>
        </div></div></section>`;
      const tabs = UI.tabs([
        { id: 'board', label: 'Board', href: `#project--${p.id}--board` },
        { id: 'list', label: 'List', href: `#project--${p.id}--list`, count: s.open },
        { id: 'members', label: 'Members', href: `#project--${p.id}--members`, count: p.members.length },
        { id: 'overview', label: 'Overview', href: `#project--${p.id}--overview` },
      ], view);
      const body = { board: boardView, list: listView, members: membersView, overview: overviewView }[view](p);
      return header + tabs + body;
    },
    after(root, [id]) {
      fixStackLabels(root);
      const p = DB.project(id); if (!p) return;
      const q = root.querySelector('#pb-q'), who = root.querySelector('#pb-who');
      if (q) {
        const apply = () => {
          const qq = BF.q.toLowerCase();
          root.querySelectorAll('.pj-kcard').forEach(c => { c.style.display = (BF.who === 'all' || c.dataset.who === BF.who) && (!qq || c.dataset.title.includes(qq)) ? '' : 'none'; });
        };
        if (BF.who !== 'all' && ![...who.options].some(o => o.value === BF.who)) BF.who = 'all';
        who.value = BF.who;
        q.addEventListener('input', () => { BF.q = q.value; apply(); });
        who.addEventListener('change', () => { BF.who = who.value; apply(); });
        apply();
        let dragId = null;
        root.querySelectorAll('.pj-kcard').forEach(c => c.addEventListener('dragstart', ev => { dragId = c.dataset.id; ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', dragId); }));
        root.querySelectorAll('.pj-board .col').forEach(col => {
          col.addEventListener('dragover', ev => { ev.preventDefault(); col.classList.add('pj-over'); });
          col.addEventListener('dragleave', () => col.classList.remove('pj-over'));
          col.addEventListener('drop', ev => { ev.preventDefault(); col.classList.remove('pj-over'); const t = task(dragId || ev.dataTransfer.getData('text/plain')); if (t) setStatus(t, col.dataset.status); });
        });
        root.querySelectorAll('.pj-kcard').forEach(c => c.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target === c) openTask(c.dataset.id); }));
      }
    },
  });

  /* ================= My tasks ================= */
  const MF = { project: '' };
  const weekEnd = () => UI.addDays(DB.today, 7);

  function taskRow(t) {
    const p = DB.project(t.project) || { color: '#999', name: '' };
    const done = t.status === 'Done';
    return `<div class="pj-trow ${done ? 'done' : ''}">
      <button class="pj-chk ${done ? 'on' : ''}" data-action="pj-complete" data-id="${t.id}" aria-label="${done ? 'Mark as not done' : 'Mark complete'}" title="${done ? 'Mark as not done' : 'Mark complete'}">${UI.icon('check')}</button>
      <div class="pj-tt"><a href="#" data-action="pj-open" data-id="${t.id}">${esc(t.title)}</a><div><a class="pj-ptag" href="#project--${t.project}--board"><span class="pj-dot" style="background:${p.color}"></span>${esc(p.name)}</a></div></div>
      <div class="pj-tm">${done ? '' : UI.badge(t.status)}${prio(t.priority)}<span class="pj-kf row" style="gap:8px;font-size:12px;color:var(--muted)">${counts(t)}</span>${due(t)}</div>
    </div>`;
  }

  App.route('tasks', {
    title: 'My tasks',
    render() {
      const all = DB.tasks.filter(t => t.assignee === App.me.code);
      if (MF.project && !all.some(t => t.project === MF.project)) MF.project = '';
      const mine = all.filter(t => !MF.project || t.project === MF.project);
      const open = mine.filter(t => t.status !== 'Done').sort((a, b) => (a.due || '').localeCompare(b.due || ''));
      const groups = [
        { id: 'overdue', label: 'Overdue', icon: 'alarm-clock', tone: 'red', list: open.filter(t => t.due < DB.today) },
        { id: 'today', label: 'Due today', icon: 'sun', tone: 'amber', list: open.filter(t => t.due === DB.today) },
        { id: 'week', label: 'This week', icon: 'calendar-days', tone: 'blue', sub: `Next 7 days, to ${UI.date(weekEnd())}`, list: open.filter(t => t.due > DB.today && t.due <= weekEnd()) },
        { id: 'later', label: 'Later', icon: 'calendar-clock', tone: '', list: open.filter(t => t.due > weekEnd() || !t.due) },
      ];
      const done = mine.filter(t => t.status === 'Done');
      const projIds = [...new Set(all.map(t => t.project))];
      const head = UI.pageHead({ title: 'My tasks', sub: `${UI.weekday(DB.today)}, ${UI.date(DB.today)}. ${open.length} open across ${new Set(open.map(t => t.project)).size} project${new Set(open.map(t => t.project)).size === 1 ? '' : 's'}.`, actions: `<a class="btn" href="#projects">${UI.icon('folder-kanban')} All projects</a>` });
      const stats = `<div class="grid g4 keep mb">
        ${UI.stat({ label: 'Overdue', value: `<span style="color:${groups[0].list.length ? 'var(--red)' : 'inherit'}">${groups[0].list.length}</span>` })}
        ${UI.stat({ label: 'Due today', value: groups[1].list.length, hl: groups[1].list.length > 0 })}
        ${UI.stat({ label: 'This week', value: groups[2].list.length })}
        ${UI.stat({ label: 'Done', value: done.length })}</div>`;
      const toolbar = `<div class="toolbar">${UI.select('mt-project', [{ value: '', label: 'All projects' }, ...projIds.map(id => ({ value: id, label: (DB.project(id) || {}).name || id }))], MF.project)}<div class="grow"></div><span class="small muted">${UI.icon('mail', 'ic-sm')} You get an email when someone assigns you a task</span></div>`;
      if (!all.length) return head + UI.card({ body: UI.empty('No tasks assigned to you yet. Tasks from your projects will show up here.', 'list-checks') + `<div class="row" style="justify-content:center;margin-bottom:16px"><a class="btn" href="#projects">Browse projects</a></div>` });
      const body = groups.map(g => `<div class="mb">${UI.card({
        title: `<span class="row" style="gap:8px">${UI.icon(g.icon, 'ic-sm')}${g.label}${UI.badge(String(g.list.length), g.list.length ? g.tone : '')}${g.sub ? `<span class="small muted" style="font-weight:400">${g.sub}</span>` : ''}</span>`,
        flush: true,
        body: g.list.length ? g.list.map(taskRow).join('') : `<div class="small muted" style="padding:14px 16px">${g.id === 'overdue' ? 'Nothing overdue. Nice work.' : 'Nothing here'}</div>`,
      })}</div>`).join('');
      const doneHtml = `<details class="card pj-done"><summary><span class="row" style="gap:8px;font-weight:650">${UI.icon('circle-check', 'ic-sm')} Done ${UI.badge(String(done.length), 'green')}</span><span class="pj-chev">${UI.icon('chevron-down')}</span></summary>${done.length ? done.map(taskRow).join('') : '<div class="small muted" style="padding:14px 16px">No completed tasks yet</div>'}</details>`;
      return head + stats + toolbar + body + doneHtml;
    },
    after(root) {
      const s = root.querySelector('#mt-project');
      s && s.addEventListener('change', () => { MF.project = s.value; App.refresh(); });
    },
  });
})();
