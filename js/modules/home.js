/* home module: role-aware home, unified approvals inbox, my team, mobile preview */
(function () {
  const esc = UI.esc;
  const NOW = '09:26'; // demo clock for simulated check in
  const S = { apFilter: 'all', mobTab: 'home', teamScope: 'direct' };

  /* ---------- module styles ---------- */
  document.head.insertAdjacentHTML('beforeend', `<style>
  .home-ci{display:flex;gap:20px;align-items:center;justify-content:space-between;flex-wrap:wrap}
  .home-ci .clock{font-size:40px;font-weight:750;line-height:1.1;margin-top:6px}
  .home-ci .meta{display:flex;gap:16px;flex-wrap:wrap;margin-top:10px;font-size:13px}
  .home-ci .meta span{display:inline-flex;gap:6px;align-items:center}
  .home-cibtn{width:128px;height:128px;border-radius:50%;border:0;background:var(--gold);color:#2b1a00;font:inherit;font-weight:700;font-size:15px;display:flex;flex-direction:column;gap:6px;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 0 0 8px rgba(245,179,36,.22);flex:none}
  .home-cibtn svg.lucide{width:28px;height:28px}
  .home-cibtn.out{background:#fff;color:var(--plum);box-shadow:0 0 0 8px rgba(255,255,255,.18)}
  .home-cibtn.done{background:rgba(255,255,255,.14);color:#fff;box-shadow:none;cursor:default}
  .home-ci-mini{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap}
  .home-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
  .home-tile{border:1px solid var(--line);border-radius:10px;padding:12px;background:var(--panel)}
  .home-tile .v{font-size:24px;font-weight:750;line-height:1.1;margin:4px 0}
  .home-tile .lbl{font-size:12px;color:var(--muted)}
  .home-ap{display:flex;gap:12px;padding:14px 16px;border-bottom:1px solid var(--line);align-items:flex-start}
  .home-ap:last-child{border-bottom:0}
  .home-ap .body{flex:1}
  .home-ap .ttl{font-weight:600;color:var(--ink);cursor:pointer}
  .home-ap .ttl:hover{text-decoration:underline}
  .home-ap .acts{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
  .home-ic,.home-ap .ic{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:var(--plum-soft);color:var(--primary);flex:none}
  .home-ap.compact{flex-wrap:wrap}.home-ap.compact .acts{width:100%;padding-left:44px}
  .home-ap.decided{background:var(--panel-2)}
  .home-li{display:flex;gap:12px;align-items:center;padding:11px 16px;border-bottom:1px solid var(--line)}
  .home-li:last-child{border-bottom:0}
  .home-li .grow{flex:1}
  .home-tick{width:20px;height:20px;border-radius:6px;border:2px solid var(--line);background:var(--panel);cursor:pointer;flex:none;display:grid;place-items:center;padding:0;color:#fff}
  .home-tick:hover{border-color:var(--green)}
  .home-ann{padding:12px 16px;border-bottom:1px solid var(--line)}
  .home-ann:last-child{border-bottom:0}
  .home-hol{display:flex;gap:12px;align-items:center;padding:10px 16px;border-bottom:1px solid var(--line)}
  .home-hol:last-child{border-bottom:0}
  .home-hol .dt{width:44px;text-align:center;border-radius:8px;background:var(--gold-soft);padding:4px 0;flex:none}
  .home-hol .dt b{display:block;font-size:18px;line-height:1.1}
  .home-hol .dt span{font-size:11px;color:var(--muted)}
  .home-hero-nums{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-top:16px}
  .home-hero-nums .v{font-size:28px;font-weight:750;line-height:1.1}
  .home-hero-nums .l{font-size:12px;color:rgba(255,255,255,.75)}
  .home-split{display:flex;height:10px;border-radius:8px;overflow:hidden;background:var(--grey-soft)}
  .home-split i{display:block;height:100%}
  .home-legend{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:var(--muted);margin-top:8px}
  .home-legend span{display:inline-flex;gap:6px;align-items:center}
  .home-legend i{width:10px;height:10px;border-radius:3px;display:inline-block}
  .home-health{display:flex;gap:12px;align-items:center;padding:11px 16px;border-bottom:1px solid var(--line)}
  .home-health:last-child{border-bottom:0}
  #home-ap-filter button,#home-team-scope button{white-space:nowrap}
  .home-dot{width:10px;height:10px;border-radius:50%;flex:none}
  .home-cal .d .n{font-weight:600}
  .home-cal .d.hol{background:var(--gold-soft)}
  .home-cal .chip.pend{background:var(--amber-soft);color:var(--amber);border:1px dashed var(--amber)}
  .home-cal .chip.appr{background:var(--blue-soft);color:var(--blue)}
  .home-cal .chip.hol{background:var(--gold);color:#2b1a00}
  .home-cal .blank{background:transparent;border-color:transparent}
  .home-mob-wrap{display:grid;grid-template-columns:minmax(0,420px) minmax(0,1fr);gap:28px;align-items:start}
  .home-phone{width:100%;margin:0 auto;border:10px solid #1c1a1d;border-radius:42px;background:var(--bg);overflow:hidden;box-shadow:0 20px 50px rgba(20,10,20,.25);height:820px;display:flex;flex-direction:column;position:relative}
  .home-phone .sb{display:flex;justify-content:space-between;align-items:center;padding:8px 22px 6px;font-size:12px;font-weight:650;background:var(--plum);color:#fff}
  .home-phone .sb .r{display:flex;gap:4px}
  .home-phone .sb svg.lucide{width:14px;height:14px}
  .home-phone .ah{background:var(--plum);color:#fff;padding:8px 16px 16px;display:flex;gap:10px;align-items:center}
  .home-phone .ah .muted{color:rgba(255,255,255,.75)}
  .home-phone .scr{flex:1;overflow-y:auto;padding:14px 12px;display:flex;flex-direction:column;gap:12px}
  .home-phone .scr .card-b:not(.flush){padding:12px}
  .home-phone .tabbar{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-top:1px solid var(--line);background:var(--panel);padding:6px 4px 14px}
  .home-phone .tabbar button{border:0;background:transparent;font:inherit;font-size:11px;color:var(--muted);display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 0;cursor:pointer}
  .home-phone .tabbar button.on{color:var(--primary);font-weight:650}
  .home-phone .mci{background:var(--plum);color:#fff;border-radius:14px;padding:14px;display:flex;justify-content:space-between;align-items:center;gap:10px}
  .home-phone .mci .muted{color:rgba(255,255,255,.75)}
  .home-phone .home-tiles{gap:8px}
  .home-phone .home-tile{padding:10px}
  .home-phone .home-tile .v{font-size:20px}
  @media (max-width:900px){.home-mob-wrap{grid-template-columns:minmax(0,1fr)}.home-hero-nums{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:600px){
    .home-ap{flex-wrap:wrap}.home-ap .acts{width:100%;padding-left:48px}
    .home-ci .clock{font-size:32px}.home-cibtn{width:108px;height:108px;font-size:14px}
    .home-tile .v{font-size:20px}.home-tiles{gap:8px}.home-tile{padding:10px}
    .home-phone{border-width:6px;border-radius:30px;height:720px}
    .home-cal .chip{font-size:10px;padding:0 3px}
  }
  </style>`);

  /* ---------- extra demo data (approvals for PM and admin, decided history) ---------- */
  const addOnce = (list, item, key = 'id') => { if (!list.some(x => x[key] === item[key])) list.push(item); };
  addOnce(DB.leaveRequests, { id: 'LV-2292', code: 'S26', type: 'CL', from: '2026-12-29', to: '2026-12-29', days: 1, half: false, reason: 'Sister\'s engagement in Thane', status: 'Pending', approver: 'S12', applied: '2026-12-17' });
  addOnce(DB.leaveRequests, { id: 'LV-2293', code: 'S18', type: 'EL', from: '2026-12-28', to: '2026-12-30', days: 3, half: false, reason: 'Trip to Goa with family', status: 'Pending', approver: 'S4', applied: '2026-12-16' });
  addOnce(DB.claims, { id: 'CL-882', code: 'S36', category: 'Local conveyance', amount: 520, date: '2026-12-15', project: 'P1', desc: 'Auto fares between Dharavi night schools', receipt: 'auto_dec15.jpg', status: 'Pending manager', approver: 'S12' });
  [
    { id: 'AP-19', type: 'Leave', ref: 'LV-2292', from: 'S26', approver: 'S12', title: 'Casual leave, 29 Dec (1 day)', detail: 'Sister\'s engagement in Thane', date: '2026-12-17', status: 'Pending' },
    { id: 'AP-20', type: 'Claim', ref: 'CL-882', from: 'S36', approver: 'S12', title: 'Local conveyance claim, 520', detail: 'Auto fares between Dharavi night schools', date: '2026-12-15', status: 'Pending' },
    { id: 'AP-21', type: 'Access', ref: 'ACC-7', from: 'S24', approver: 'S6', title: 'Read-only API key for M&E dashboard', detail: 'Personal fields removed, needed for learner attendance dashboard', date: '2026-12-16', status: 'Pending' },
    { id: 'AP-22', type: 'Role change', ref: 'RL-3', from: 'S4', approver: 'S6', title: 'Make Ritu Sharma a backup payroll viewer', detail: 'Cover for Manoj Pillai during his leave in January', date: '2026-12-17', status: 'Pending' },
    { id: 'AP-23', type: 'Leave', ref: 'LV-2293', from: 'S18', approver: 'S4', title: 'Earned leave, 28 to 30 Dec (3 days)', detail: 'Trip to Goa with family', date: '2026-12-16', status: 'Pending' },
    { id: 'AP-24', type: 'Leave', ref: 'LV-2289', from: 'S35', approver: 'S8', title: 'Sick leave, 18 Dec (1 day)', detail: 'Fever', date: '2026-12-18', status: 'Approved', decided: '2026-12-18' },
    { id: 'AP-25', type: 'Claim', ref: 'CL-860', from: 'S13', approver: 'S8', title: 'Travel claim, 4,800', detail: 'Cab to Lonavala workshop', date: '2026-11-28', status: 'Rejected', decided: '2026-11-30', note: 'Please use the shared bus booked for the workshop.' },
    { id: 'AP-26', type: 'Attendance fix', ref: 'AF-099', from: 'S17', approver: 'S8', title: 'Attendance fix for 24 Nov', detail: 'Location did not capture at Yerawada', date: '2026-11-25', status: 'Approved', decided: '2026-11-25' },
    { id: 'AP-27', type: 'Claim', ref: 'CL-870', from: 'S21', approver: 'S8', title: 'Stationery claim, 1,240', detail: 'Chart paper and markers for training', date: '2026-11-18', status: 'Approved', decided: '2026-11-19' },
    { id: 'AP-28', type: 'Leave', ref: 'LV-2280', from: 'S21', approver: 'S8', title: 'Sick leave, 20 Nov (1 day)', detail: 'Viral fever', date: '2026-11-20', status: 'Approved', decided: '2026-11-20' },
  ].forEach(a => addOnce(DB.approvals, a));

  /* ---------- helpers ---------- */
  const TYPE_ICON = { Leave: 'palmtree', Claim: 'wallet', 'Attendance fix': 'map-pin-check', Review: 'target', Onboarding: 'user-plus', Offboarding: 'user-minus', Letter: 'file-text', Payroll: 'banknote', Travel: 'plane', Access: 'key-round', 'Role change': 'shield-check' };
  const FILTERS = [{ id: 'all', label: 'All' }, { id: 'leave', label: 'Leave' }, { id: 'claims', label: 'Claims' }, { id: 'att', label: 'Attendance fixes' }, { id: 'reviews', label: 'Reviews' }, { id: 'other', label: 'Other' }];
  const fkey = t => ({ Leave: 'leave', Claim: 'claims', 'Attendance fix': 'att', Review: 'reviews' })[t] || 'other';
  const first = code => (DB.emp(code)?.name || '').split(' ')[0];
  const greet = () => 'Good morning';
  const longDate = d => `${({ Sun: 'Sunday', Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday' })[UI.weekday(d)]}, ${UI.date(d)}`;

  function attRec(code) { return DB.attendance.find(a => a.date === DB.today && a.code === code); }
  function myRec() {
    let r = attRec(App.me.code);
    if (!r) { r = { code: App.me.code, date: DB.today, status: 'Not checked in', in: null, out: null, place: null, late: false }; DB.attendance.push(r); }
    return r;
  }
  function onLeaveCodes() {
    const s = new Set(DB.onLeaveToday().map(l => l.code));
    DB.todayAttendance().forEach(a => { if (a.status === 'On leave') s.add(a.code); });
    return s;
  }
  function statusToday(code) {
    if (onLeaveCodes().has(code)) return { key: 'leave', label: 'On leave', tone: 'blue', sub: leaveSub(code) };
    const r = attRec(code);
    if (!r || !r.in) {
      if (r && r.status === 'Absent') return { key: 'out', label: 'Absent', tone: 'red', sub: 'No check in, no leave applied' };
      return { key: 'out', label: 'Not checked in', tone: '', sub: 'Expected by 09:45' };
    }
    if (r.status === 'Half day') return { key: 'in', label: 'Half day', tone: 'amber', sub: `In at ${r.in}, ${r.place || ''}` };
    if (r.late) return { key: 'late', label: 'Late', tone: 'amber', sub: `In at ${r.in}, ${r.place || ''}` };
    return { key: 'in', label: r.out ? 'Checked out' : 'In', tone: 'green', sub: `In at ${r.in}${r.out ? `, out at ${r.out}` : ''}, ${r.place || ''}` };
  }
  function leaveSub(code) {
    const l = DB.onLeaveToday().find(x => x.code === code);
    if (!l) return 'Marked on leave';
    return `${DB.leaveType(l.type).name}${l.to !== l.from ? `, back ${UI.dateShort(UI.addDays(l.to, 1))}` : ', today only'}`;
  }
  function orgToday() {
    const act = DB.employees.filter(e => ['Active', 'Notice period', 'Onboarding'].includes(e.status));
    const c = { total: act.length, in: 0, late: 0, leave: 0, out: 0 };
    act.forEach(e => { const s = statusToday(e.code); c[s.key === 'late' ? 'late' : s.key]++; });
    c.present = c.in + c.late;
    return c;
  }
  function teamCodes() {
    const me = App.me.code;
    let codes = DB.reports(me).map(e => e.code);
    if (App.role === 'pm') DB.projects.filter(p => p.pm === me).forEach(p => p.members.forEach(c => codes.push(c)));
    if (S.teamScope === 'org' && ['hr', 'leadership'].includes(App.role)) codes = DB.employees.filter(e => ['Active', 'Notice period', 'Onboarding'].includes(e.status)).map(e => e.code);
    return [...new Set(codes)].filter(c => c !== me && DB.emp(c) && DB.emp(c).status !== 'Exited');
  }
  const myPending = () => DB.approvals.filter(a => a.approver === App.me.code && a.status === 'Pending');
  const dueLabel = d => d < DB.today ? UI.badge(`Overdue, ${UI.dateShort(d)}`, 'red') : d === DB.today ? UI.badge('Due today', 'amber') : `<span class="small muted">Due ${UI.dateShort(d)}</span>`;
  const tasksFor = codes => DB.tasks.filter(t => codes.includes(t.assignee) && t.status !== 'Done').sort((a, b) => a.due.localeCompare(b.due));
  const latestSlip = code => { const finals = DB.payrollRuns.filter(r => r.status === 'Final').map(r => r.id); return DB.payslips.find(p => p.code === code && finals.includes(p.run)); };

  /* ---------- shared blocks ---------- */
  function checkinHero() {
    const r = myRec();
    const field = App.me.workMode.includes('location');
    let btn, title, line;
    if (!r.in) {
      title = 'You have not checked in yet'; line = `Office hours 9:30 to 18:00. ${field ? 'Location is captured when you check in.' : 'Check in from the office or the field.'}`;
      btn = `<button class="home-cibtn" data-action="home-checkin">${UI.icon('fingerprint')}Check in</button>`;
    } else if (!r.out) {
      title = `Checked in at ${r.in}`; line = `${r.place || ''}. Remember to check out before you leave.`;
      btn = `<button class="home-cibtn out" data-action="home-checkout">${UI.icon('log-out')}Check out</button>`;
    } else {
      title = 'Done for today'; line = `In ${r.in}, out ${r.out}. Have a good evening.`;
      btn = `<button class="home-cibtn done" type="button" disabled>${UI.icon('check-circle-2')}Day logged</button>`;
    }
    return `<section class="hero home-ci">
      <div class="grow" style="min-width:200px">
        <div class="small muted">${esc(longDate(DB.today))}</div>
        <div class="clock">${r.in && !r.out ? r.in : NOW}</div>
        <h2 style="margin-top:8px">${esc(title)}</h2>
        <div class="muted small mt-s">${esc(line)}</div>
        <div class="meta muted"><span>${UI.icon('map-pin', 'ic-sm')}${esc(DB.loc(App.me.location).name)}</span><span>${UI.icon('clock', 'ic-sm')}${esc(App.me.workMode)}</span></div>
      </div>${btn}</section>`;
  }
  function checkinMini() {
    const r = myRec();
    const state = !r.in ? `<div><div class="strong">Not checked in</div><div class="small muted">${esc(longDate(DB.today))}</div></div><button class="btn primary sm" data-action="home-checkin">${UI.icon('fingerprint')}Check in</button>`
      : !r.out ? `<div><div class="strong">In since ${r.in}</div><div class="small muted">${esc(r.place || '')}</div></div><button class="btn sm" data-action="home-checkout">${UI.icon('log-out')}Check out</button>`
        : `<div><div class="strong">Day logged</div><div class="small muted">In ${r.in}, out ${r.out}</div></div>${UI.badge('Done', 'green')}`;
    return UI.card({ body: `<div class="home-ci-mini">${state}</div>` });
  }
  function leaveTiles(code, compact) {
    const b = DB.leaveBalances[code] || {};
    const tiles = ['CL', 'SL', 'EL'].map(t => { const x = b[t] || { quota: 0, used: 0 }; const left = x.quota - x.used; return `<a class="home-tile" href="#leave" style="color:inherit;text-decoration:none"><div class="lbl">${esc(DB.leaveType(t).name)}</div><div class="v">${left}</div><div class="lbl">of ${x.quota} left</div>${compact ? '' : `<div class="mt-s">${UI.progress(x.quota ? left / x.quota * 100 : 0, t === 'EL' ? 'green' : '')}</div>`}</a>`; }).join('');
    return `<div class="home-tiles">${tiles}</div>`;
  }
  function tasksCard(codes, title = 'Tasks due', showWho = false, limit = 6) {
    const list = tasksFor(codes).slice(0, limit);
    const body = list.length ? list.map(t => `<div class="home-li">
        <button class="home-tick" data-action="home-task-done" data-id="${t.id}" aria-label="Mark done" title="Mark done"></button>
        <div class="grow"><a class="strong" href="#project--${t.project}--board" style="color:var(--ink)">${esc(t.title)}</a>
        <div class="small muted">${esc(DB.project(t.project)?.name || '')}${showWho ? `, ${esc(DB.emp(t.assignee)?.name)}` : ''}</div></div>
        <div class="right">${dueLabel(t.due)}</div></div>`).join('') : UI.empty('No open tasks. Nice work.', 'list-checks');
    return UI.card({ title, actions: `<a class="small" href="#tasks">All tasks</a>`, body, flush: true });
  }
  function payslipCard(code) {
    const p = latestSlip(code);
    if (!p) return UI.card({ title: 'Latest payslip', body: UI.empty('Your first payslip will appear after your first payroll run', 'receipt-indian-rupee') });
    return UI.card({ title: 'Latest payslip', actions: UI.badge('Paid', 'green'), body: `
      <div class="small muted">${esc(p.month)}, paid on ${UI.date(DB.payrollRuns.find(r => r.id === p.run).payDate)}</div>
      <div style="font-size:28px;font-weight:750;margin:6px 0">${UI.money(p.net)}</div>
      <div class="small muted">Net pay. Gross ${UI.money(p.gross)}, deductions ${UI.money(p.deductionsTotal)}</div>
      <div class="dl-line mt small"><span class="muted">Paid days</span><span>${p.paidDays} of ${p.workDays}</span></div>`,
      foot: `<a class="btn sm" href="#payslips">All payslips</a><a class="btn sm primary" href="#payslip--${p.run}--${code}">${UI.icon('file-down', 'ic-sm')}View payslip</a>` });
  }
  function myRequestsCard(code) {
    const list = DB.approvals.filter(a => a.from === code && a.status === 'Pending');
    const body = list.length ? list.map(a => `<div class="home-li"><span class="muted">${UI.icon(TYPE_ICON[a.type] || 'file')}</span><div class="grow"><div class="strong">${esc(apTitle(a))}</div><div class="small muted">With ${esc(DB.emp(a.approver)?.name)}, sent ${UI.dateShort(a.date)}</div></div>${UI.badge('Pending')}</div>`).join('') : UI.empty('No pending requests', 'inbox');
    return UI.card({ title: 'My pending requests', actions: `<a class="small" href="#approvals">View all</a>`, body, flush: true });
  }
  function announcementsCard(n = 3) {
    const list = DB.announcements.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, n);
    return UI.card({ title: 'Announcements', actions: `<a class="small" href="#announcements">All</a>`, flush: true, body: list.map(a => `<div class="home-ann"><div class="strong">${esc(a.title)}</div><div class="small mt-s">${esc(a.body)}</div><div class="small muted mt-s">${esc(DB.emp(a.by)?.name)}, ${UI.dateShort(a.date)}</div></div>`).join('') });
  }
  function holidaysCard(n = 3) {
    const list = DB.holidays.filter(h => h.date >= DB.today).slice(0, n);
    return UI.card({ title: 'Upcoming holidays', actions: `<a class="small" href="#leave">Calendar</a>`, flush: true, body: list.map(h => { const d = UI.parse(h.date); return `<div class="home-hol"><div class="dt"><b>${d.getDate()}</b><span>${UI.MONTHS[d.getMonth()]}</span></div><div class="grow"><div class="strong">${esc(h.name)}</div><div class="small muted">${UI.weekday(h.date)}, ${esc(h.location === 'All' ? 'All locations' : h.location)}</div></div><span class="small muted">in ${UI.daysBetween(DB.today, h.date)} days</span></div>`; }).join('') });
  }
  /* claim titles in data carry a bare amount, show it as INR */
  const apTitle = a => a.type === 'Claim' ? String(a.title).replace(/, ([\d,]+)$/, ', \u20B9$1') : a.title;
  function apItem(a, opts = {}) {
    const e = DB.emp(a.from);
    const mine = opts.mine;
    const who = mine ? `With ${esc(DB.emp(a.approver)?.name)}` : `${esc(e?.name)}, ${esc(e?.designation)}`;
    let acts = '';
    if (a.status === 'Pending' && !mine) {
      acts = a.type === 'Review'
        ? `<a class="btn sm primary" href="#review--${a.from}">${UI.icon('star', 'ic-sm')}Rate now</a>`
        : `<button class="btn sm danger" data-action="home-ap-reject" data-id="${a.id}">${UI.icon('x', 'ic-sm')}Reject</button><button class="btn sm primary" data-action="home-ap-approve" data-id="${a.id}">${UI.icon('check', 'ic-sm')}${a.type === 'Onboarding' ? 'Verify' : 'Approve'}</button>`;
    } else if (a.status === 'Pending' && mine) {
      acts = `${UI.badge('Pending')}${a.type !== 'Review' ? `<button class="btn sm ghost" data-action="home-ap-withdraw" data-id="${a.id}">Withdraw</button>` : ''}`;
    } else {
      acts = `${UI.badge(a.status)}${a.decided ? `<span class="small muted">${UI.dateShort(a.decided)}</span>` : ''}`;
    }
    return `<div class="home-ap ${opts.compact ? 'compact' : ''} ${a.status !== 'Pending' ? 'decided' : ''}" data-type="${fkey(a.type)}">
      ${opts.compact ? UI.avatar(e) : `<span class="ic">${UI.icon(TYPE_ICON[a.type] || 'file')}</span>`}
      <div class="body"><div class="row" style="gap:8px"><span class="ttl" data-action="home-ap-view" data-id="${a.id}">${esc(apTitle(a))}</span>${opts.compact ? '' : UI.badge(a.type, 'plum')}</div>
        <div class="small muted">${who}</div>
        <div class="small mt-s">${esc(a.detail)}</div>
        ${a.note ? `<div class="small mt-s" style="color:var(--red)">Note: ${esc(a.note)}</div>` : ''}
        <div class="small muted mt-s">Requested ${UI.date(a.date)}, ${esc(a.ref)}</div></div>
      <div class="acts">${acts}</div></div>`;
  }
  function approvalsCard(limit = 4) {
    const list = myPending();
    return UI.card({ title: `Waiting for you <span class="badge amber">${list.length}</span>`, actions: `<a class="small" href="#approvals">Open inbox</a>`, flush: true, body: list.length ? list.slice(0, limit).map(a => apItem(a, { compact: true })).join('') + (list.length > limit ? `<div class="home-li"><a href="#approvals" class="small">${list.length - limit} more in your inbox</a></div>` : '') : UI.empty('You are all caught up', 'check-check') });
  }
  function teamTodayCard(codes, title = 'Team today') {
    const rows = codes.map(c => ({ c, s: statusToday(c) }));
    const order = { leave: 2, late: 1, out: 0, in: 3 };
    rows.sort((a, b) => order[a.s.key] - order[b.s.key]);
    const n = k => rows.filter(r => r.s.key === k).length;
    const tot = rows.length || 1;
    const bar = `<div class="home-split"><i style="width:${n('in') / tot * 100}%;background:var(--green)"></i><i style="width:${n('late') / tot * 100}%;background:var(--amber)"></i><i style="width:${n('leave') / tot * 100}%;background:var(--blue)"></i></div>
      <div class="home-legend"><span><i style="background:var(--green)"></i>In ${n('in')}</span><span><i style="background:var(--amber)"></i>Late ${n('late')}</span><span><i style="background:var(--blue)"></i>On leave ${n('leave')}</span><span><i style="background:var(--grey-soft)"></i>Not in ${n('out')}</span></div>`;
    return UI.card({ title, actions: `<a class="small" href="#team">My team</a>`, flush: true, body: `<div style="padding:14px 16px;border-bottom:1px solid var(--line)">${bar}</div>` + rows.map(r => `<div class="home-li">${UI.person(r.c, r.s.sub)}<span class="grow"></span>${UI.badge(r.s.label, r.s.tone)}</div>`).join('') });
  }
  function head(actions = '') {
    return UI.pageHead({ title: `${greet()}, ${first(App.me.code)}`, sub: `${esc(longDate(DB.today))}. ${esc(DB.personas[App.role].label)} view.`, actions });
  }
  const stat = (label, value, sub, go, hl) => UI.stat({ label, value, sub, go, hl });

  /* ---------- role homes ---------- */
  function homeEmployee() {
    const me = App.me.code;
    return head(`<a class="btn" href="#mobile">${UI.icon('smartphone')}View mobile version</a><a class="btn primary" href="#leave">${UI.icon('palmtree')}Apply for leave</a>`) + `
      <div class="grid g-side">
        <div class="grid" style="align-content:start">
          ${checkinHero()}
          ${UI.card({ title: 'Leave balance', actions: `<a class="small" href="#leave">Apply or view history</a>`, body: leaveTiles(me) })}
          ${tasksCard([me])}
          ${myRequestsCard(me)}
        </div>
        <div class="grid" style="align-content:start">
          ${payslipCard(me)}
          ${announcementsCard()}
          ${holidaysCard()}
          ${UI.card({ body: `<div class="row" style="align-items:flex-start">${UI.icon('smartphone')}<div class="grow"><div class="strong">On the go?</div><div class="small muted">Check in, apply for leave and see payslips from your phone.</div><a class="btn sm mt-s" href="#mobile">View mobile version</a></div></div>` })}
        </div>
      </div>`;
  }

  function homeManager() {
    const team = teamCodes();
    const st = team.map(statusToday);
    return head(`<a class="btn" href="#team">${UI.icon('users-round')}My team</a><a class="btn primary" href="#approvals">${UI.icon('inbox')}Inbox</a>`) + `
      <div class="grid g4 keep mb">
        ${stat('Team size', team.length, 'Direct reports', 'team')}
        ${stat('In today', st.filter(s => s.key === 'in' || s.key === 'late').length, `${st.filter(s => s.key === 'late').length} came in late`, 'team')}
        ${stat('On leave', st.filter(s => s.key === 'leave').length, 'Today', 'team')}
        ${stat('Waiting for you', myPending().length, 'Approvals', 'approvals', true)}
      </div>
      <div class="grid g-side">
        <div class="grid" style="align-content:start">
          ${approvalsCard(5)}
          ${tasksCard(team, 'Team tasks', true, 7)}
        </div>
        <div class="grid" style="align-content:start">
          ${checkinMini()}
          ${teamTodayCard(team)}
          ${announcementsCard(2)}
        </div>
      </div>`;
  }

  const DOC_CHECKS = DB.homeDocChecks = DB.homeDocChecks || [
    { id: 'DV1', code: 'S41', doc: 'Aadhaar card', uploaded: '2026-12-15', status: 'Pending' },
    { id: 'DV2', code: 'S41', doc: 'PAN card', uploaded: '2026-12-15', status: 'Pending' },
    { id: 'DV3', code: 'S41', doc: 'Bank proof (cancelled cheque)', uploaded: '2026-12-15', status: 'Pending' },
    { id: 'DV4', code: 'S40', doc: 'Updated address proof', uploaded: '2026-12-16', status: 'Pending' },
    { id: 'DV5', code: 'S42', doc: 'Education certificates', uploaded: '2026-12-17', status: 'Pending' },
  ];

  function homeHr() {
    const c = orgToday();
    const onb = DB.onboarding.filter(o => o.status !== 'Completed');
    const off = DB.offboarding.filter(o => o.status !== 'Completed');
    const jobs = DB.jobs.filter(j => j.status === 'Open');
    const docs = DOC_CHECKS.filter(d => d.status === 'Pending');
    const byLoc = DB.locations.map(l => { const ppl = DB.employees.filter(e => e.location === l.id && ['Active', 'Notice period', 'Onboarding'].includes(e.status)); const ins = ppl.filter(e => ['in', 'late'].includes(statusToday(e.code).key)).length; return { l, total: ppl.length, ins }; });
    const caseRow = (o, tpl, kind) => { const pct = Math.round(o.done.length / tpl.length * 100); const e = DB.emp(o.code); return `<div class="home-li" style="cursor:pointer" data-go="${kind}-case--${o.id}">${UI.person(e, kind === 'onboarding' ? `${e.designation}, starts ${UI.dateShort(o.start)}` : `Last day ${UI.dateShort(o.lwd)}, ${o.reason}`, { nolink: true })}<span class="grow"></span><div style="width:110px"><div class="small muted right">${o.done.length} of ${tpl.length}</div>${UI.progress(pct, 'green')}</div></div>`; };
    return head(`<a class="btn" href="#add-employee">${UI.icon('user-plus')}Add employee</a><a class="btn primary" href="#approvals">${UI.icon('inbox')}Inbox</a>`) + `
      <div class="grid g4 keep mb">
        ${stat('Headcount', c.total, '2 joining, 1 exiting', 'people')}
        ${stat('Present today', c.present, `${Math.round(c.present / c.total * 100)}% of staff, ${c.late} late`, 'time-admin')}
        ${stat('On leave today', c.leave, `${c.out} not checked in`, 'time-admin')}
        ${stat('Open positions', jobs.reduce((s, j) => s + j.openings, 0), `${jobs.length} jobs`, 'hiring', true)}
      </div>
      <div class="grid g2 mb">
        ${UI.card({ title: `Onboarding in progress <span class="badge">${onb.length}</span>`, actions: `<a class="small" href="#onboarding">Tracker</a>`, flush: true, body: onb.map(o => caseRow(o, DB.onboardingTemplate, 'onboarding')).join('') || UI.empty('No one joining') })}
        ${UI.card({ title: `Offboarding in progress <span class="badge">${off.length}</span>`, actions: `<a class="small" href="#offboarding">Tracker</a>`, flush: true, body: off.map(o => caseRow(o, DB.offboardingTemplate, 'offboarding')).join('') || UI.empty('No exits in progress') })}
      </div>
      <div class="grid g-side">
        <div class="grid" style="align-content:start">
          ${UI.card({ title: `Documents to verify <span class="badge amber">${docs.length}</span>`, flush: true, body: docs.length ? docs.map(d => `<div class="home-li" style="flex-wrap:wrap">${UI.person(d.code, `${d.doc}, uploaded ${UI.dateShort(d.uploaded)}`)}<span class="grow"></span><div class="row" style="gap:6px;margin-left:auto"><button class="btn sm ghost" data-action="home-doc-view" data-id="${d.id}">${UI.icon('eye', 'ic-sm')}View</button><button class="btn sm danger" data-action="home-doc-reject" data-id="${d.id}">Reject</button><button class="btn sm primary" data-action="home-doc-verify" data-id="${d.id}">Verify</button></div></div>`).join('') : UI.empty('All documents verified', 'shield-check') })}
          ${UI.card({ title: "Today's attendance", actions: `<a class="small" href="#time-admin">Attendance board</a>`, body: `
            <div class="home-split"><i style="width:${c.in / c.total * 100}%;background:var(--green)"></i><i style="width:${c.late / c.total * 100}%;background:var(--amber)"></i><i style="width:${c.leave / c.total * 100}%;background:var(--blue)"></i></div>
            <div class="home-legend"><span><i style="background:var(--green)"></i>On time ${c.in}</span><span><i style="background:var(--amber)"></i>Late ${c.late}</span><span><i style="background:var(--blue)"></i>On leave ${c.leave}</span><span><i style="background:var(--grey-soft)"></i>Not in ${c.out}</span></div>
            <div class="mt">${byLoc.map(x => `<div class="dl-line"><span>${esc(x.l.name)}</span><span class="strong">${x.ins} of ${x.total} in</span></div>`).join('')}</div>` })}
          ${UI.card({ title: 'Open jobs', actions: `<a class="small" href="#hiring">Hiring</a>`, flush: true, body: jobs.map(j => `<div class="home-li" style="cursor:pointer" data-go="job--${j.id}"><span class="muted">${UI.icon('briefcase')}</span><div class="grow"><div class="strong">${esc(j.title)}</div><div class="small muted">${esc(DB.loc(j.location).name)}, posted ${UI.dateShort(j.posted)}</div></div><div class="right small"><div class="strong">${j.openings} opening${j.openings === 1 ? '' : 's'}</div><div class="muted">${DB.candidates.filter(x => x.job === j.id && x.stage !== 'Hired').length} candidates</div></div></div>`).join('') })}
        </div>
        <div class="grid" style="align-content:start">
          ${checkinMini()}
          ${approvalsCard(3)}
          ${announcementsCard(2)}
        </div>
      </div>`;
  }

  function homeFinance() {
    const run = DB.payrollRuns.find(r => r.status !== 'Final') || DB.payrollRuns[0];
    const last = DB.payrollRuns.find(r => r.status === 'Final');
    const waitFin = DB.claims.filter(c => c.status === 'Pending finance');
    const toPay = DB.claims.filter(c => c.status === 'Approved');
    const claimSum = [...waitFin, ...toPay].reduce((s, c) => s + c.amount, 0);
    const daysToPay = UI.daysBetween(DB.today, run.payDate);
    const byDept = DB.departments.map(d => ({ d, amt: DB.payslips.filter(p => p.run === run.id && DB.emp(p.code)?.dept === d.id).reduce((s, p) => s + p.gross, 0) })).filter(x => x.amt).sort((a, b) => b.amt - a.amt);
    const max = Math.max(...byDept.map(x => x.amt));
    const claimRow = c => `<div class="home-li">${UI.person(c.code, `${c.category}, ${UI.dateShort(c.date)}${c.project ? `, ${DB.project(c.project)?.name}` : ''}`)}<span class="grow"></span><span class="strong">${UI.money(c.amount)}</span>${c.status === 'Pending finance' ? `<button class="btn sm primary" data-action="home-claim-fin" data-id="${c.id}">Approve</button>` : `<button class="btn sm" data-action="home-claim-paid" data-id="${c.id}">Mark paid</button>`}</div>`;
    return head(`<a class="btn" href="#claims-payout">${UI.icon('hand-coins')}Claims payout</a><a class="btn primary" href="#payroll-run--${run.id}--${run.step}">${UI.icon('banknote')}Continue ${esc(run.month.split(' ')[0])} run</a>`) + `
      <div class="grid g4 keep mb">
        ${stat(`${run.month} run`, run.status, `Pay date ${UI.dateShort(run.payDate)}, in ${daysToPay} days`, `payroll-run--${run.id}--${run.step}`, true)}
        ${stat('Cost this month', UI.money(run.gross), `Estimate, ${run.employees} employees`, 'payroll')}
        ${stat(`${last.month.split(' ')[0]} net pay`, UI.money(last.net), 'Paid', 'payroll')}
        ${stat('Claims waiting', waitFin.length + toPay.length, `${UI.money(claimSum)} to clear`, 'claims-payout')}
      </div>
      <div class="grid g-side">
        <div class="grid" style="align-content:start">
          ${UI.card({ title: `Payroll run: ${esc(run.month)}`, actions: UI.badge(run.status), body: `
            ${UI.steps(['Inputs', 'Review', 'Finalise', 'Payslips published'], run.step - 1)}
            <div class="grid g3">
              <div><div class="small muted">Inputs locked on</div><div class="strong">24 Dec 2026</div></div>
              <div><div class="small muted">Leadership approval</div><div class="strong">Meera Iyer</div></div>
              <div><div class="small muted">Pay date</div><div class="strong">${UI.date(run.payDate)}</div></div>
            </div>
            <div class="banner mt">${UI.icon('alert-triangle')}<div class="small">4 employees have loss of pay days this month and 1 new joiner (Rakesh Yadav) needs a salary structure.</div></div>`,
            foot: `<a class="btn sm" href="#payroll">All runs</a><a class="btn sm primary" href="#payroll-run--${run.id}--${run.step}">Open run</a>` })}
          ${UI.card({ title: `Claims waiting for payout <span class="badge amber">${waitFin.length + toPay.length}</span>`, actions: `<a class="small" href="#claims-payout">Payout queue</a>`, flush: true, body: (waitFin.concat(toPay)).map(claimRow).join('') || UI.empty('No claims waiting', 'wallet') })}
        </div>
        <div class="grid" style="align-content:start">
          ${UI.card({ title: 'Cost this month by department', body: byDept.map(x => `<div class="mb"><div class="row between small"><span>${esc(x.d.name)}</span><span class="strong">${UI.money(x.amt)}</span></div>${UI.progress(x.amt / max * 100, 'gold')}</div>`).join('') + `<div class="small muted">Gross pay from the draft run, before reimbursements.</div>` })}
          ${checkinMini()}
          ${approvalsCard(3)}
        </div>
      </div>`;
  }

  function projPct(p) { const ts = DB.tasks.filter(t => t.project === p.id); return ts.length ? Math.round(ts.filter(t => t.status === 'Done').length / ts.length * 100) : 0; }
  function homePm() {
    const me = App.me.code;
    const mine = DB.projects.filter(p => p.pm === me || p.members.includes(me));
    const ids = mine.map(p => p.id);
    const open = DB.tasks.filter(t => ids.includes(t.project) && t.status !== 'Done');
    const overdue = open.filter(t => t.due < DB.today).sort((a, b) => a.due.localeCompare(b.due));
    const week = open.filter(t => t.due >= DB.today && t.due <= UI.addDays(DB.today, 7));
    const team = teamCodes();
    return head(`<a class="btn" href="#tasks">${UI.icon('list-checks')}My tasks</a><a class="btn primary" href="#projects">${UI.icon('folder-kanban')}Projects</a>`) + `
      <div class="grid g4 keep mb">
        ${stat('My projects', mine.length, `${mine.filter(p => p.pm === me).length} as project manager`, 'projects')}
        ${stat('Open tasks', open.length, 'Across my projects', 'tasks')}
        ${stat('Overdue', overdue.length, 'Need a nudge', 'tasks', true)}
        ${stat('Due this week', week.length, `By ${UI.dateShort(UI.addDays(DB.today, 7))}`, 'tasks')}
      </div>
      <div class="grid g-side">
        <div class="grid" style="align-content:start">
          ${UI.card({ title: 'My projects', actions: `<a class="small" href="#projects">All projects</a>`, flush: true, body: mine.map(p => { const pct = projPct(p); return `<div class="home-li" style="cursor:pointer;align-items:flex-start" data-go="project--${p.id}--board"><span class="home-dot" style="background:${p.color};margin-top:6px"></span><div class="grow"><div class="row between"><span class="strong">${esc(p.name)}</span>${UI.badge(p.status)}</div><div class="small muted">${esc(p.donor)}, PM ${esc(DB.emp(p.pm)?.name)}, ends ${UI.date(p.end)}</div><div class="grid g2 mt-s" style="gap:12px"><div><div class="small muted">Tasks done ${pct}%</div>${UI.progress(pct, 'green')}</div><div><div class="small muted">Budget used ${Math.round(p.spent / p.budget * 100)}% of ${UI.money(p.budget)}</div>${UI.progress(p.spent / p.budget * 100, 'gold')}</div></div></div></div>`; }).join('') })}
          ${UI.card({ title: `Overdue tasks <span class="badge red">${overdue.length}</span>`, flush: true, body: overdue.length ? overdue.map(t => `<div class="home-li">${UI.avatar(t.assignee, 'sm')}<div class="grow"><a class="strong" href="#project--${t.project}--board" style="color:var(--ink)">${esc(t.title)}</a><div class="small muted">${esc(DB.emp(t.assignee)?.name)}, ${esc(t.status)}, ${esc(t.priority)} priority</div></div>${dueLabel(t.due)}<button class="btn sm ghost" data-action="home-nudge" data-code="${t.assignee}">${UI.icon('bell-ring', 'ic-sm')}Nudge</button></div>`).join('') : UI.empty('Nothing overdue', 'check-check') })}
          ${tasksCard([me], 'My tasks')}
        </div>
        <div class="grid" style="align-content:start">
          ${checkinMini()}
          ${approvalsCard(3)}
          ${teamTodayCard(team.slice(0, 8), 'Project team today')}
        </div>
      </div>`;
  }

  function homeLeadership() {
    const c = orgToday();
    const last = DB.payrollRuns.find(r => r.status === 'Final');
    const atRisk = DB.projects.filter(p => p.status === 'At risk');
    const openRoles = DB.jobs.filter(j => j.status === 'Open').reduce((s, j) => s + j.openings, 0);
    const active = DB.projects.filter(p => p.status !== 'Completed');
    return head(`<a class="btn primary" href="#dashboard">${UI.icon('layout-dashboard')}Open dashboard</a>`) + `
      <section class="hero mb">
        <div class="row between"><div><div class="small muted">Masoom at a glance, ${esc(UI.date(DB.today))}</div><h2 style="margin-top:4px">${c.total} people across Mumbai, Pune and Nashik</h2></div><a class="btn gold" href="#dashboard">${UI.icon('layout-dashboard')}Full dashboard</a></div>
        <div class="home-hero-nums">
          <div><div class="v">${Math.round(c.present / c.total * 100)}%</div><div class="l">Present today (${c.present} of ${c.total})</div></div>
          <div><div class="v">${c.leave}</div><div class="l">On leave today</div></div>
          <div><div class="v">${UI.money(last.gross)}</div><div class="l">${esc(last.month)} payroll cost</div></div>
          <div><div class="v">${openRoles}</div><div class="l">Open roles being hired</div></div>
        </div>
      </section>
      <div class="grid g-side">
        <div class="grid" style="align-content:start">
          ${approvalsCard(3)}
          ${UI.card({ title: 'Project status', actions: `<a class="small" href="#projects">All projects</a>`, flush: true, body: active.map(p => `<div class="home-li" style="cursor:pointer" data-go="project--${p.id}--overview"><span class="home-dot" style="background:${p.color}"></span><div class="grow"><div class="strong">${esc(p.name)}</div><div class="small muted">${esc(p.donor)}, ${UI.money(p.spent)} of ${UI.money(p.budget)} spent</div></div>${UI.badge(p.status)}</div>`).join('') })}
        </div>
        <div class="grid" style="align-content:start">
          ${atRisk.length ? `<div class="banner">${UI.icon('alert-triangle')}<div class="small"><b>${atRisk.length} project at risk:</b> ${atRisk.map(p => esc(p.name)).join(', ')}. Consent forms from 6 schools are overdue.</div></div>` : ''}
          ${UI.card({ title: 'People this month', body: `
            <div class="dl-line"><span>New joiners</span><span class="strong">2</span></div>
            <div class="dl-line"><span>Exits (incl. notice period)</span><span class="strong">1</span></div>
            <div class="dl-line"><span>Attrition, last 12 months</span><span class="strong">6.8%</span></div>
            <div class="dl-line"><span>H2 self reviews submitted</span><span class="strong">21 of 38</span></div>` })}
          ${checkinMini()}
          ${announcementsCard(2)}
        </div>
      </div>`;
  }

  function homeAdmin() {
    const health = [
      ['Web app and mobile', 'Operational', 'green', '99.98% uptime, 30 days'],
      ['Google Workspace sync', 'Operational', 'green', 'Last sync 09:10 today'],
      ['Email notifications', 'Operational', 'green', '312 sent today'],
      ['Dashboard read-only API', 'Operational', 'green', '1,284 calls today, personal fields removed'],
      ['Nightly backup', 'Completed', 'green', '02:00 today, 1.2 GB'],
      ['WhatsApp notifications', 'Not started', '', 'Planned for a later phase'],
    ];
    return head(`<a class="btn" href="#audit-log">${UI.icon('scroll-text')}Audit log</a><a class="btn primary" href="#settings">${UI.icon('settings')}Settings</a>`) + `
      <div class="grid g4 keep mb">
        ${stat('Active users', DB.active().length, 'With login access', 'people')}
        ${stat('Logins today', 27, 'Web 11, mobile 16')}
        ${stat('Failed logins', 2, 'Last 24 hours', 'audit-log', true)}
        ${stat('Restricted data views', 3, 'This week, all logged', 'audit-log')}
      </div>
      <div class="grid g-side">
        <div class="grid" style="align-content:start">
          ${UI.card({ title: 'System health', actions: UI.badge('All systems normal', 'green'), flush: true, body: health.map(h => `<div class="home-health"><span class="home-dot" style="background:${h[2] ? `var(--${h[2]})` : 'var(--line)'}"></span><div class="grow"><div class="strong">${esc(h[0])}</div><div class="small muted">${esc(h[3])}</div></div>${UI.badge(h[1], h[2])}</div>`).join('') })}
          ${UI.card({ title: 'Recent audit entries', actions: `<a class="small" href="#audit-log">Full log</a>`, flush: true, body: DB.auditLog.slice(0, 6).map(a => `<div class="home-li">${UI.avatar(a.who, 'sm')}<div class="grow"><div><span class="strong">${esc(DB.emp(a.who)?.name)}</span> ${esc(a.action.toLowerCase())}</div><div class="small muted">${esc(a.record)}, IP ${esc(a.ip)}</div></div><span class="small muted" style="white-space:nowrap">${UI.dateShort(a.time)} ${esc(a.time.slice(11))}</span></div>`).join('') })}
        </div>
        <div class="grid" style="align-content:start">
          ${approvalsCard(3)}
          ${UI.card({ title: 'Roles', actions: `<a class="small" href="#settings">Permissions</a>`, flush: true, body: DB.roles.map(r => `<div class="home-li"><span class="muted">${UI.icon('shield')}</span><div class="grow"><div class="strong">${esc(r.name)}</div><div class="small muted">${esc(r.desc)}</div></div><span class="badge">${r.users}</span></div>`).join('') })}
          ${checkinMini()}
        </div>
      </div>`;
  }

  App.route('home', {
    title: 'Home',
    render() {
      return ({ employee: homeEmployee, manager: homeManager, hr: homeHr, finance: homeFinance, pm: homePm, leadership: homeLeadership, admin: homeAdmin })[App.role]();
    },
  });

  /* ---------- approvals inbox ---------- */
  App.route('approvals', {
    title: 'Inbox',
    render(params) {
      const me = App.me.code;
      const emp = App.role === 'employee';
      const tab = params[0] || (emp ? 'mine' : 'pending');
      const pend = DB.approvals.filter(a => a.approver === me && a.status === 'Pending');
      const done = DB.approvals.filter(a => a.approver === me && a.status !== 'Pending');
      const mineAll = DB.approvals.filter(a => a.from === me);
      let list, tabs;
      if (emp) {
        const open = mineAll.filter(a => a.status === 'Pending'), closed = mineAll.filter(a => a.status !== 'Pending');
        tabs = UI.tabs([{ id: 'mine', label: 'Pending', href: '#approvals--mine', count: open.length }, { id: 'closed', label: 'Done', href: '#approvals--closed', count: closed.length }], tab === 'closed' ? 'closed' : 'mine');
        list = tab === 'closed' ? closed : open;
      } else {
        tabs = UI.tabs([{ id: 'pending', label: 'Pending', href: '#approvals--pending', count: pend.length }, { id: 'done', label: 'Done', href: '#approvals--done', count: done.length }, { id: 'mine', label: 'My requests', href: '#approvals--mine', count: mineAll.filter(a => a.status === 'Pending').length }], tab);
        list = tab === 'done' ? done : tab === 'mine' ? mineAll : pend;
      }
      const mineView = emp || tab === 'mine';
      list = list.slice().sort((a, b) => b.date.localeCompare(a.date));
      const counts = k => list.filter(a => k === 'all' || fkey(a.type) === k).length;
      const seg = UI.seg('home-ap-filter', FILTERS.map(f => ({ id: f.id, label: `${f.label} ${counts(f.id)}` })), S.apFilter);
      const shown = list.filter(a => S.apFilter === 'all' || fkey(a.type) === S.apFilter);
      const quick = !mineView && tab === 'pending' && shown.some(a => a.type === 'Leave')
        ? `<button class="btn sm" data-action="home-ap-bulk">${UI.icon('check-check', 'ic-sm')}Approve all leave shown</button>` : '';
      const emptyText = mineView ? (tab === 'closed' ? 'No decided requests yet' : 'You have no pending requests') : tab === 'done' ? 'Nothing decided yet' : 'You are all caught up. Nothing waiting for you.';
      return UI.pageHead({
        title: emp ? 'My requests' : 'Inbox',
        sub: emp ? 'Everything you have asked for, and where it is in the approval chain.' : 'One place for every approval: leave, claims, attendance fixes, reviews and more.',
        actions: `<button class="btn primary" data-action="home-new-request">${UI.icon('plus')}New request</button>`,
      }) + tabs + `<div class="toolbar"><div style="max-width:100%;overflow-x:auto">${seg}</div><span class="grow"></span>${quick}</div>` +
        UI.card({ flush: true, body: shown.length ? shown.map(a => apItem(a, { mine: mineView })).join('') : UI.empty(emptyText, 'inbox') }) +
        (mineView ? `<div class="small muted mt">${UI.icon('mail', 'ic-sm')} You get an email when a request is approved or rejected.</div>` : `<div class="small muted mt">${UI.icon('info', 'ic-sm')} Approval chains are set by the super admin in Settings. Claims go to finance after you approve.</div>`);
    },
    after(root) {
      const seg = root.querySelector('#home-ap-filter');
      seg && seg.addEventListener('click', ev => { const b = ev.target.closest('[data-seg]'); if (!b) return; S.apFilter = b.dataset.seg; setTimeout(App.refresh); });
    },
  });

  /* sync linked records when a decision is made */
  function decide(id, status, note) {
    const a = DB.approvals.find(x => x.id === id);
    if (!a) return '';
    a.status = status; a.decided = DB.today; a.decidedBy = App.me.code; if (note) a.note = note;
    const ok = status === 'Approved';
    const lr = DB.leaveRequests.find(l => l.id === a.ref);
    if (lr) {
      if (ok && lr.status === 'Pending') { const b = (DB.leaveBalances[lr.code] || {})[lr.type]; if (b) b.used += Number(lr.days) || 0; }
      lr.status = status; if (note) lr.note = note;
    }
    const af = DB.attendanceFixes.find(f => f.id === a.ref);
    if (af) af.status = status;
    const tr = DB.travelRequests.find(t => t.id === a.ref);
    if (tr) tr.status = ok ? 'Approved' : 'Rejected';
    const lt = DB.letterRequests.find(l => l.id === a.ref);
    if (lt) lt.status = ok ? 'Ready' : 'Rejected';
    const off = DB.offboarding.find(o => o.id === a.ref);
    if (off && ok) off.hrSignoff = true;
    const cl = DB.claims.find(c => c.id === a.ref);
    let extra = '';
    if (cl) {
      if (!ok) { cl.status = 'Rejected'; if (note) cl.note = note; }
      else if (cl.status === 'Pending manager') {
        cl.status = 'Pending finance'; cl.approver = 'S5';
        DB.approvals.push({ id: 'AP-' + (DB.approvals.length + 100), type: 'Claim', ref: cl.id, from: cl.code, approver: 'S5', title: a.title, detail: 'Manager approved, finance check', date: DB.today, status: 'Pending' });
        extra = '. Sent to Vikram Shah for finance check';
      } else { cl.status = 'Approved'; cl.payWith = 'December 2026 payroll'; extra = '. Will be paid with December payroll'; }
    }
    if (a.type === 'Payroll' && ok) { const run = DB.payrollRuns.find(r => r.id === a.ref); if (run) run.approved = true; }
    DB.notifications.unshift({ id: 'N' + (DB.notifications.length + 50), to: a.from, text: `${DB.emp(App.me.code).name} ${ok ? 'approved' : 'rejected'}: ${apTitle(a)}`, time: `${DB.today} ${NOW}`, read: false, go: 'approvals' });
    return extra;
  }

  /* ---------- team ---------- */
  App.route('team', {
    title: 'My team',
    render() {
      const codes = teamCodes();
      const canOrg = ['hr', 'leadership'].includes(App.role);
      const rows = codes.map(c => ({ e: DB.emp(c), s: statusToday(c) }));
      const n = k => rows.filter(r => r.s.key === k).length;
      const leaves = DB.leaveRequests.filter(l => codes.includes(l.code) && ['Approved', 'Pending'].includes(l.status));
      const upcoming = leaves.filter(l => l.to >= DB.today && !(l.from <= DB.today && l.status === 'Approved')).sort((a, b) => a.from.localeCompare(b.from));
      const sub = App.role === 'pm' ? 'Your direct reports and project members.' : codes.length ? (S.teamScope === 'org' && canOrg ? 'Everyone in the organisation.' : 'Your direct reports.') : '';
      const scope = canOrg ? UI.seg('home-team-scope', [{ id: 'direct', label: 'Direct reports' }, { id: 'org', label: 'Whole organisation' }], S.teamScope) : '';
      if (!codes.length) {
        return UI.pageHead({ title: 'My team', sub: 'Team view is for people with direct reports.' }) + UI.card({ body: UI.empty('Nobody reports to you yet. Your manager sees your attendance and leave here.', 'users-round') });
      }
      return UI.pageHead({ title: 'My team', sub: `${esc(sub)} Today is ${esc(longDate(DB.today))}.`, actions: `${scope}<a class="btn" href="#approvals">${UI.icon('inbox')}Approvals</a>` }) + `
        <div class="grid g4 keep mb">
          ${stat('Team', rows.length, 'People')}
          ${stat('In today', n('in') + n('late'), `${n('late')} late`)}
          ${stat('On leave', n('leave'), 'Today', '', true)}
          ${stat('Not checked in', n('out'), 'Yet')}
        </div>
        <div class="grid g-side mb">
          ${UI.card({ title: 'Who is in today', flush: true, body: rows.sort((a, b) => ({ out: 0, late: 1, leave: 2, in: 3 })[a.s.key] - ({ out: 0, late: 1, leave: 2, in: 3 })[b.s.key]).map(r => `<div class="home-li" style="flex-wrap:wrap">${UI.person(r.e)}<div class="grow" style="min-width:160px"><div>${UI.badge(r.s.label, r.s.tone)}</div><div class="small muted mt-s">${esc(r.s.sub)}</div></div>${r.s.key === 'out' ? `<button class="btn sm ghost" data-action="home-nudge" data-code="${r.e.code}">${UI.icon('bell-ring', 'ic-sm')}Nudge</button>` : ''}</div>`).join('') })}
          <div class="grid" style="align-content:start">
            ${UI.card({ title: 'On leave today', flush: true, body: rows.filter(r => r.s.key === 'leave').map(r => `<div class="home-li">${UI.person(r.e, r.s.sub)}</div>`).join('') || UI.empty('Everyone is working today', 'sun') })}
            ${UI.card({ title: 'Coming up', flush: true, body: upcoming.length ? upcoming.slice(0, 6).map(l => `<div class="home-li">${UI.avatar(l.code, 'sm')}<div class="grow"><div class="strong">${esc(DB.emp(l.code).name)}</div><div class="small muted">${esc(DB.leaveType(l.type).name)}, ${UI.dateShort(l.from)}${l.to !== l.from ? ` to ${UI.dateShort(l.to)}` : ''}${l.half ? ', half day' : ''}</div></div>${UI.badge(l.status)}</div>`).join('') : UI.empty('No upcoming leave', 'calendar') })}
          </div>
        </div>
        ${UI.card({ title: 'Team calendar: December 2026', actions: `<div class="home-legend" style="margin:0"><span><i style="background:var(--blue-soft);border:1px solid var(--blue)"></i>Approved leave</span><span><i style="background:var(--amber-soft);border:1px dashed var(--amber)"></i>Pending</span><span><i style="background:var(--gold)"></i>Holiday</span></div>`, body: teamCalendar(codes) })}`;
    },
    after(root) {
      const seg = root.querySelector('#home-team-scope');
      seg && seg.addEventListener('click', ev => { const b = ev.target.closest('[data-seg]'); if (!b) return; S.teamScope = b.dataset.seg; setTimeout(App.refresh); });
    },
  });

  function teamCalendar(codes) {
    const heads = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<div class="h">${d}</div>`).join('');
    const firstDow = (UI.parse('2026-12-01').getDay() + 6) % 7;
    const cells = [];
    for (let i = 0; i < firstDow; i++) cells.push('<div class="d blank"></div>');
    const reqs = DB.leaveRequests.filter(l => codes.includes(l.code) && ['Approved', 'Pending'].includes(l.status));
    const small = codes.length <= 12;
    for (let day = 1; day <= 31; day++) {
      const ds = `2026-12-${String(day).padStart(2, '0')}`;
      const dow = UI.parse(ds).getDay();
      const hol = DB.holidays.find(h => h.date === ds);
      const chips = [];
      if (hol) chips.push(`<span class="chip hol" title="${esc(hol.name)}">${esc(hol.name)}</span>`);
      const seen = new Set();
      reqs.filter(l => l.from <= ds && l.to >= ds && dow % 6 !== 0).forEach(l => { seen.add(l.code); chips.push(`<span class="chip ${l.status === 'Approved' ? 'appr' : 'pend'}" title="${esc(DB.emp(l.code).name)}, ${esc(DB.leaveType(l.type).name)}, ${esc(l.status)}">${esc(first(l.code))}${l.half ? ' (half)' : ''}</span>`); });
      if (small && ds < DB.today) DB.attendance.filter(a => a.date === ds && a.status === 'On leave' && codes.includes(a.code) && !seen.has(a.code)).forEach(a => chips.push(`<span class="chip appr" title="${esc(DB.emp(a.code).name)}, on leave">${esc(first(a.code))}</span>`));
      const more = chips.length > 3 ? `<span class="small muted">+${chips.length - 3} more</span>` : '';
      cells.push(`<div class="d ${dow % 6 === 0 ? 'off' : ''} ${ds === DB.today ? 'today' : ''} ${hol ? 'hol' : ''}"><span class="n">${day}</span>${chips.slice(0, 3).join('')}${more}</div>`);
    }
    return `<div class="cal home-cal">${heads}${cells.join('')}</div>`;
  }

  /* ---------- mobile preview ---------- */
  App.route('mobile', {
    title: 'Mobile app',
    render() {
      const me = App.me;
      const tabs = [['home', 'home', 'Home'], ['leave', 'palmtree', 'Time off'], ['pay', 'receipt-indian-rupee', 'Pay'], ['inbox', 'inbox', 'Requests'], ['me', 'circle-user-round', 'Me']];
      const unread = DB.notifications.filter(n => n.to === me.code && !n.read).length;
      return UI.pageHead({ title: 'Mobile version', sub: 'How staff see Masoom HRMS on their phone. Tap around, it works like the app.', crumbs: `<a href="#home">Home</a> / Mobile`, actions: `<a class="btn" href="#home">${UI.icon('monitor')}Back to desktop</a>` }) + `
        <div class="home-mob-wrap">
          <div class="phone-frame home-phone" style="max-width:420px">
            <div class="sb"><span>${NOW}</span><span class="r">${UI.icon('signal')}${UI.icon('wifi')}${UI.icon('battery-full')}</span></div>
            <div class="ah">${UI.avatar(me, 'md')}<div class="grow"><div class="small muted">${greet()}</div><div class="strong">${esc(me.name)}</div></div><button class="btn ghost sm" style="color:#fff" data-action="home-mob-notif" aria-label="Notifications">${UI.icon('bell')}${unread ? `<span class="badge" style="background:var(--gold);color:#3a2300">${unread}</span>` : ''}</button></div>
            <div class="scr">${mobileScreen(S.mobTab)}</div>
            <nav class="tabbar">${tabs.map(t => `<button type="button" class="${S.mobTab === t[0] ? 'on' : ''}" data-action="home-mob-tab" data-tab="${t[0]}">${UI.icon(t[1])}<span>${t[2]}</span></button>`).join('')}</nav>
          </div>
          <div class="grid" style="align-content:start">
            ${UI.card({ title: 'Built for phones first', body: `
              <div class="check done"><span class="box">${UI.icon('check', 'ic-sm')}</span><span>One tap check in with location for field staff, with consent</span></div>
              <div class="check done"><span class="box">${UI.icon('check', 'ic-sm')}</span><span>Apply for leave, half day included, in under 30 seconds</span></div>
              <div class="check done"><span class="box">${UI.icon('check', 'ic-sm')}</span><span>Snap a receipt and file a claim from the night school</span></div>
              <div class="check done"><span class="box">${UI.icon('check', 'ic-sm')}</span><span>Payslips and letters, downloadable as PDF</span></div>
              <div class="check"><span class="box"></span><span>Hindi and Marathi, coming later</span></div>` })}
            ${UI.card({ title: 'Install on your phone', body: `<div class="row"><div style="width:96px;height:96px;border-radius:8px;background:repeating-conic-gradient(var(--ink) 0 25%,var(--panel) 0 50%) 0 0/16px 16px;border:6px solid var(--panel);outline:1px solid var(--line)" aria-label="QR code placeholder"></div><div class="grow small">Scan with your phone camera, then choose <b>Add to home screen</b>. Works on Android and iPhone, no app store needed.</div></div>`, foot: `<button class="btn sm" data-action="home-send-link">${UI.icon('mail', 'ic-sm')}Email me the link</button>` })}
          </div>
        </div>`;
    },
  });

  function mobileScreen(tab) {
    const me = App.me.code;
    const r = myRec();
    if (tab === 'leave') {
      const mine = DB.leaveRequests.filter(l => l.code === me).slice(0, 4);
      return `${UI.card({ title: 'Leave balance', body: leaveTiles(me, true) })}
        <button class="btn primary" style="justify-content:center;width:100%" data-action="home-mob-leave">${UI.icon('plus')}Apply for leave</button>
        ${UI.card({ title: 'My leave', flush: true, body: mine.map(l => `<div class="home-li"><div class="grow"><div class="strong">${esc(DB.leaveType(l.type).name)}</div><div class="small muted">${UI.dateShort(l.from)}${l.to !== l.from ? ` to ${UI.dateShort(l.to)}` : ''}, ${l.days} day${l.days === 1 ? '' : 's'}</div></div>${UI.badge(l.status)}</div>`).join('') || UI.empty('No leave yet') })}
        ${holidaysCard(2)}`;
    }
    if (tab === 'pay') {
      const finals = DB.payrollRuns.filter(x => x.status === 'Final').map(x => x.id);
      const slips = DB.payslips.filter(p => p.code === me && finals.includes(p.run));
      return UI.card({ title: 'Payslips', flush: true, body: slips.map(p => `<a class="home-li" href="#payslip--${p.run}--${me}" style="color:inherit;text-decoration:none"><span class="muted">${UI.icon('receipt-indian-rupee')}</span><div class="grow"><div class="strong">${esc(p.month)}</div><div class="small muted">Net pay</div></div><span class="strong">${UI.money(p.net)}</span></a>`).join('') || UI.empty('No payslips yet') }) +
        `<button class="btn" style="justify-content:center;width:100%" data-action="home-mob-claim">${UI.icon('camera')}New claim from a receipt</button>`;
    }
    if (tab === 'inbox') {
      const mine = DB.approvals.filter(a => a.from === me).sort((a, b) => b.date.localeCompare(a.date));
      return UI.card({ title: 'My requests', flush: true, body: mine.map(a => `<div class="home-li"><div class="grow"><div class="strong small">${esc(apTitle(a))}</div><div class="small muted">With ${esc(first(a.approver))}, ${UI.dateShort(a.date)}</div></div>${UI.badge(a.status)}</div>`).join('') || UI.empty('No requests') });
    }
    if (tab === 'me') {
      const e = App.me;
      return UI.card({ body: `<div class="row">${UI.avatar(e, 'lg')}<div><div class="strong">${esc(e.name)}</div><div class="small muted">${esc(e.designation)}, ${esc(e.code)}</div><div class="small muted">${esc(DB.loc(e.location).name)}</div></div></div>` }) +
        UI.card({ flush: true, body: [['circle-user-round', 'My profile', `employee--${me}`], ['laptop', 'My assets', 'my-assets'], ['target', 'Goals and review', 'performance'], ['file-text', 'Letters and travel', 'requests'], ['library', 'Policies', 'documents']].map(x => `<a class="home-li" href="#${x[2]}" style="color:inherit;text-decoration:none">${UI.icon(x[0])}<span class="grow">${x[1]}</span>${UI.icon('chevron-right')}</a>`).join('') });
    }
    const ciBtn = !r.in ? `<button class="btn gold" data-action="home-checkin">${UI.icon('fingerprint')}Check in</button>` : !r.out ? `<button class="btn" data-action="home-checkout">${UI.icon('log-out')}Check out</button>` : UI.badge('Day logged', 'green');
    const tasks = tasksFor([me]).slice(0, 3);
    const slip = latestSlip(me);
    return `<div class="mci"><div><div class="small muted">${esc(UI.weekday(DB.today))}, ${UI.dateShort(DB.today)}</div><div class="strong" style="font-size:18px">${!r.in ? 'Not checked in' : !r.out ? `In since ${r.in}` : `In ${r.in}, out ${r.out}`}</div><div class="small muted">${esc(r.place || DB.loc(App.me.location).name)}</div></div>${ciBtn}</div>
      ${leaveTiles(me, true)}
      ${UI.card({ title: 'Tasks due', flush: true, body: tasks.map(t => `<div class="home-li"><button class="home-tick" data-action="home-task-done" data-id="${t.id}" aria-label="Mark done"></button><div class="grow small strong">${esc(t.title)}</div>${dueLabel(t.due)}</div>`).join('') || UI.empty('No open tasks') })}
      ${slip ? `<a class="card" href="#payslip--${slip.run}--${me}" style="display:block;padding:12px;color:inherit;text-decoration:none"><div class="small muted">${esc(slip.month)} payslip</div><div class="row between"><span style="font-size:22px;font-weight:750">${UI.money(slip.net)}</span>${UI.icon('chevron-right')}</div></a>` : ''}
      ${announcementsCard(2)}`;
  }

  /* ---------- actions ---------- */
  App.actionsFrom({
    'home-checkin'() {
      const field = App.me.workMode.includes('location');
      const place = App.me.location === 'FLD' ? 'Night school, Kasba Peth' : DB.loc(App.me.location).name;
      UI.modal({
        title: 'Check in',
        body: `<div class="map"><span class="pin">${UI.icon('map-pin')}</span></div>
          <div class="row mt between"><div><div class="strong">${esc(place)}</div><div class="small muted">Location found, accuracy 18 m. ${esc(longDate(DB.today))}, ${NOW}</div></div>${UI.badge('Within office radius', 'green')}</div>
          <form id="f-home-ci" data-action="home-checkin-submit" class="mt">
            <label class="row small" style="align-items:flex-start;gap:8px"><input type="checkbox" id="home-ci-consent" ${field ? 'required' : ''} checked><span>I agree that my location is captured only at check in and check out, and is visible to my manager and HR. ${field ? 'Required for field staff.' : ''}</span></label>
            ${UI.field('Note (optional)', '<input id="home-ci-note" placeholder="For example: at the Yerawada cluster meeting">')}
          </form>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-home-ci">${UI.icon('fingerprint')}Check in at ${NOW}</button>`,
      });
      document.getElementById('f-home-ci').dataset.place = place;
    },
    'home-checkin-submit'(form) {
      const r = myRec();
      r.in = NOW; r.out = null; r.status = 'Present'; r.late = false; r.place = form.dataset.place;
      UI.simulate(`Checked in at ${NOW} from ${r.place}`, App.refresh);
    },
    'home-checkout'() {
      UI.modal({ title: 'Check out', body: `<p>You checked in at <b>${myRec().in}</b>. Check out now at <b>18:12</b>? Your location will be captured once more.</p>`, foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" data-action="home-checkout-ok">${UI.icon('log-out')}Check out</button>` });
    },
    'home-checkout-ok'() { const r = myRec(); r.out = '18:12'; UI.simulate('Checked out at 18:12. Total 8 h 46 min', App.refresh); },
    'home-task-done'(el) {
      const t = DB.tasks.find(x => x.id === el.dataset.id); if (!t) return;
      t.status = 'Done'; UI.toast(`Marked done: ${t.title}`); App.refresh();
    },
    'home-ap-approve'(el) {
      const a = DB.approvals.find(x => x.id === el.dataset.id); if (!a) return;
      const extra = decide(a.id, 'Approved');
      UI.toast(`Approved: ${apTitle(a)} for ${DB.emp(a.from).name}${extra}`); App.refresh();
    },
    'home-ap-reject'(el) {
      const a = DB.approvals.find(x => x.id === el.dataset.id); if (!a) return;
      UI.modal({
        title: 'Reject request',
        body: `<div class="banner plum mb">${UI.avatar(a.from)}<div><div class="strong">${esc(apTitle(a))}</div><div class="small muted">${esc(DB.emp(a.from).name)}, ${esc(a.detail)}</div></div></div>
          <form id="f-home-rej" data-action="home-ap-reject-submit" data-id="${a.id}">
            ${UI.field('Reason for rejecting', '<textarea id="home-rej-note" required placeholder="Tell them why, and what to do next"></textarea>', `${first(a.from)} will see this note and get an email.`)}
            <div class="row small">${['Please pick another date', 'Team is short that week', 'Receipt is not clear, please re-upload', 'Outside policy'].map(s => `<button type="button" class="btn sm" data-action="home-rej-fill">${esc(s)}</button>`).join('')}</div>
          </form>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn danger" type="submit" form="f-home-rej">${UI.icon('x')}Reject</button>`,
      });
    },
    'home-rej-fill'(el) { const t = document.getElementById('home-rej-note'); if (t) { t.value = el.textContent.trim() + '.'; t.focus(); } },
    'home-ap-reject-submit'(form) {
      const a = DB.approvals.find(x => x.id === form.dataset.id); if (!a) return;
      const note = form.querySelector('#home-rej-note').value.trim();
      decide(a.id, 'Rejected', note);
      UI.simulate(`Rejected: ${apTitle(a)}. ${first(a.from)} has been told why`, App.refresh);
    },
    'home-ap-withdraw'(el) {
      const a = DB.approvals.find(x => x.id === el.dataset.id); if (!a) return;
      a.status = 'Withdrawn'; a.decided = DB.today;
      const lr = DB.leaveRequests.find(l => l.id === a.ref); if (lr) lr.status = 'Withdrawn';
      const af = DB.attendanceFixes.find(f => f.id === a.ref); if (af) af.status = 'Withdrawn';
      const tr = DB.travelRequests.find(t => t.id === a.ref); if (tr) tr.status = 'Withdrawn';
      const lt = DB.letterRequests.find(l => l.id === a.ref); if (lt) lt.status = 'Withdrawn';
      const ci = DB.claims.findIndex(c => c.id === a.ref); if (ci > -1 && DB.claims[ci].status === 'Pending manager') DB.claims.splice(ci, 1);
      UI.toast(`Withdrawn: ${apTitle(a)}`); App.refresh();
    },
    'home-ap-bulk'() {
      const list = myPending().filter(a => a.type === 'Leave' && (S.apFilter === 'all' || S.apFilter === 'leave'));
      list.forEach(a => decide(a.id, 'Approved'));
      UI.toast(`Approved ${list.length} leave request${list.length === 1 ? '' : 's'}`); App.refresh();
    },
    'home-ap-view'(el) {
      const a = DB.approvals.find(x => x.id === el.dataset.id); if (!a) return;
      const e = DB.emp(a.from);
      const chainType = { Claim: 'Reimbursement claim', Review: 'Performance review', Travel: 'Travel request', Letter: 'Letter request', Payroll: 'Payroll run' }[a.type] || a.type;
      const chain = DB.approvalChains.find(c => c.type === chainType);
      let extra = '';
      if (a.type === 'Leave') { const b = DB.leaveBalances[a.from] || {}; extra = `<h4 class="mt">Leave balance</h4><div class="mt-s">${['CL', 'SL', 'EL'].map(t => `<div class="dl-line"><span>${esc(DB.leaveType(t).name)}</span><span>${b[t] ? b[t].quota - b[t].used : 0} left</span></div>`).join('')}</div>`; }
      const cl = DB.claims.find(c => c.id === a.ref);
      if (cl) extra = `<h4 class="mt">Claim</h4><div class="mt-s"><div class="dl-line"><span>Amount</span><span class="strong">${UI.money(cl.amount)}</span></div><div class="dl-line"><span>Category</span><span>${esc(cl.category)}</span></div><div class="dl-line"><span>Project</span><span>${esc(DB.project(cl.project)?.name || 'None')}</span></div><div class="dl-line"><span>Receipt</span><a href="#" data-action="home-receipt">${esc(cl.receipt)}</a></div></div>`;
      UI.drawer({ title: apTitle(a), body: `${UI.person(e)}
        <dl class="kv mt"><dt>Type</dt><dd>${UI.badge(a.type, 'plum')}</dd><dt>Status</dt><dd>${UI.badge(a.status)}</dd><dt>Reference</dt><dd>${esc(a.ref)}</dd><dt>Requested</dt><dd>${UI.date(a.date)}</dd><dt>Approver</dt><dd>${esc(DB.emp(a.approver)?.name)}</dd><dt>Details</dt><dd>${esc(a.detail)}</dd>${a.note ? `<dt>Note</dt><dd>${esc(a.note)}</dd>` : ''}</dl>
        ${extra}
        ${chain ? `<h4 class="mt">Approval chain</h4><div class="mt-s">${['Submitted'].concat(chain.steps).map((s, i) => `<div class="check ${i === 0 || a.status === 'Approved' ? 'done' : ''}"><span class="box">${i === 0 || a.status === 'Approved' ? UI.icon('check', 'ic-sm') : ''}</span><span class="t">${esc(s)}</span></div>`).join('')}${chain.note ? `<div class="small muted mt-s">${esc(chain.note)}</div>` : ''}</div>` : ''}` });
    },
    'home-receipt'() { UI.toast('Opened receipt preview (simulated)', 'file-image'); },
    'home-new-request'() {
      const items = [['palmtree', 'Leave', 'Full day, half day or multiple days', 'leave'], ['wallet', 'Reimbursement claim', 'Upload a receipt, pick a category', 'claims'], ['map-pin-check', 'Attendance fix', 'Forgot to check in or out', 'attendance'], ['file-text', 'Letter or travel', 'Salary certificate, experience letter, travel', 'requests']];
      UI.modal({ title: 'New request', body: items.map(i => `<a class="home-li" href="#${i[3]}" data-close style="color:inherit;text-decoration:none;border:1px solid var(--line);border-radius:10px;margin-bottom:8px"><span class="home-ic">${UI.icon(i[0])}</span><div class="grow"><div class="strong">${i[1]}</div><div class="small muted">${i[2]}</div></div>${UI.icon('chevron-right')}</a>`).join('') });
    },
    'home-nudge'(el) { UI.toast(`Reminder sent to ${DB.emp(el.dataset.code)?.name} by email`, 'bell-ring'); },
    'home-doc-view'(el) { const d = DOC_CHECKS.find(x => x.id === el.dataset.id); UI.toast(`Opened ${d.doc} for ${DB.emp(d.code).name}. Access is logged`, 'eye'); },
    'home-doc-verify'(el) { const d = DOC_CHECKS.find(x => x.id === el.dataset.id); d.status = 'Verified'; UI.toast(`${d.doc} verified for ${DB.emp(d.code).name}`); App.refresh(); },
    'home-doc-reject'(el) {
      const d = DOC_CHECKS.find(x => x.id === el.dataset.id);
      UI.modal({ title: `Reject ${d.doc}`, body: `<form id="f-home-doc" data-action="home-doc-reject-submit" data-id="${d.id}">${UI.field('What should they fix?', '<textarea id="home-doc-note" required placeholder="For example: photo is blurred, please upload a clear scan"></textarea>', `${DB.emp(d.code).name} will be asked to upload again.`)}</form>`, foot: `<button class="btn" data-close>Cancel</button><button class="btn danger" type="submit" form="f-home-doc">Reject document</button>` });
    },
    'home-doc-reject-submit'(form) { const d = DOC_CHECKS.find(x => x.id === form.dataset.id); d.status = 'Rejected'; UI.simulate(`${d.doc} sent back to ${DB.emp(d.code).name}`, App.refresh); },
    'home-claim-fin'(el) {
      const c = DB.claims.find(x => x.id === el.dataset.id); c.status = 'Approved'; c.payWith = 'December 2026 payroll';
      const a = DB.approvals.find(x => x.ref === c.id && x.status === 'Pending'); if (a) { a.status = 'Approved'; a.decided = DB.today; }
      UI.toast(`Approved ${UI.money(c.amount)} for ${DB.emp(c.code).name}. Added to December payroll`); App.refresh();
    },
    'home-claim-paid'(el) { const c = DB.claims.find(x => x.id === el.dataset.id); c.status = 'Paid'; UI.toast(`Marked paid: ${UI.money(c.amount)} to ${DB.emp(c.code).name}`); App.refresh(); },
    'home-mob-tab'(el) { S.mobTab = el.dataset.tab; App.refresh(); },
    'home-mob-notif'() { App.showNotifications(); },
    'home-mob-leave'() {
      UI.modal({ title: 'Apply for leave', body: `<form id="f-home-mleave" data-action="home-mob-leave-submit">
        ${UI.field('Leave type', UI.select('home-ml-type', DB.leaveTypes.filter(t => !t.special).map(t => ({ value: t.id, label: t.name })), 'CL'))}
        <div class="grid g2">${UI.field('From', `<input type="date" id="home-ml-from" value="${UI.addDays(DB.today, 10)}" required>`)}${UI.field('To', `<input type="date" id="home-ml-to" value="${UI.addDays(DB.today, 10)}" required>`)}</div>
        <label class="row small mb"><input type="checkbox" id="home-ml-half"> Half day</label>
        ${UI.field('Reason', '<textarea id="home-ml-reason" required placeholder="A short note for your manager"></textarea>')}</form>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-home-mleave">Send request</button>` });
    },
    'home-mob-leave-submit'(form) {
      const g = id => form.querySelector('#' + id);
      const type = g('home-ml-type').value, from = g('home-ml-from').value, to = g('home-ml-to').value || from, half = g('home-ml-half').checked;
      const days = half ? 0.5 : Math.max(1, UI.daysBetween(from, to) + 1);
      const id = 'LV-' + (2300 + DB.leaveRequests.length);
      const mgr = App.me.manager || 'S1';
      DB.leaveRequests.unshift({ id, code: App.me.code, type, from, to, days, half, reason: g('home-ml-reason').value, status: 'Pending', approver: mgr, applied: DB.today });
      DB.approvals.unshift({ id: 'AP-' + (DB.approvals.length + 200), type: 'Leave', ref: id, from: App.me.code, approver: mgr, title: `${DB.leaveType(type).name}, ${UI.dateShort(from)}${to !== from ? ` to ${UI.dateShort(to)}` : ''} (${half ? 'half day' : days + (days === 1 ? ' day' : ' days')})`, detail: g('home-ml-reason').value, date: DB.today, status: 'Pending' });
      UI.simulate(`Leave request sent to ${DB.emp(mgr).name}`, App.refresh);
    },
    'home-mob-claim'() { UI.toast('Camera opens on the phone to snap the receipt (simulated)', 'camera'); },
    'home-send-link'() { UI.toast(`Install link sent to ${App.me.email}`, 'mail'); },
  });
})();
