/* Payroll module: payroll runs, run stepper, payslips, salary structures. All numbers are simulated. */
(function () {
  if (!document.getElementById('payroll-css')) {
    document.head.insertAdjacentHTML('beforeend', `<style id="payroll-css">
      .payroll-bars{display:flex;align-items:flex-end;gap:12px;height:190px;padding:8px 4px 0}
      .payroll-bars .b{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:6px;min-width:0}
      .payroll-bars .b i{display:block;width:100%;max-width:46px;border-radius:6px 6px 2px 2px;background:var(--primary)}
      .payroll-bars .b.cur i{background:var(--gold)}
      .payroll-bars .b .v{font-size:11px;color:var(--muted);white-space:nowrap}
      .payroll-bars .b .m{font-size:12px;font-weight:600}
      .payroll-steps .step{cursor:pointer;border-radius:8px}
      .payroll-steps .step.view{color:var(--primary)}
      .payroll-steps .step.view .n{box-shadow:0 0 0 3px var(--plum-soft)}
      .payroll-total td{font-weight:700;background:var(--panel-2)}
      .payroll-slip{max-width:860px;margin:0 auto}
      .payroll-slip .paper{background:var(--panel);border:1px solid var(--line);border-radius:12px;box-shadow:var(--shadow);padding:28px}
      .payroll-slip .org{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;border-bottom:2px solid var(--primary);padding-bottom:16px;margin-bottom:18px}
      .payroll-slip .org .logo{width:44px;height:44px;border-radius:10px;background:var(--gold);color:var(--plum);display:grid;place-items:center;font-weight:800;font-size:20px}
      .payroll-slip h4{margin-bottom:8px}
      .payroll-slip .lines{border:1px solid var(--line);border-radius:8px;overflow:hidden}
      .payroll-slip .lines .dl-line{padding:9px 12px}
      .payroll-slip .lines .dl-line.t{background:var(--panel-2);font-weight:700;border-bottom:0}
      .payroll-slip .net{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;background:var(--plum-soft);border-radius:10px;padding:16px 18px;margin-top:18px}
      .payroll-slip .net .amt{font-size:28px;font-weight:800;color:var(--primary)}
      .payroll-calc .dl-line span:last-child{font-variant-numeric:tabular-nums}
      .payroll-comp{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)}
      .payroll-comp:last-child{border-bottom:0}
      @media (max-width:600px){.payroll-slip .paper{padding:16px}.payroll-bars{gap:6px}.payroll-bars .b .v{font-size:9px}}
    </style>`);
  }

  const MONEY_ROLES = ['finance', 'admin'];
  const canRun = () => MONEY_ROLES.includes(App.role);
  const canSeePayroll = () => ['finance', 'admin', 'leadership'].includes(App.role);
  const runOf = id => DB.payrollRuns.find(r => r.id === id);
  const runIndex = id => DB.payrollRuns.findIndex(r => r.id === id);
  const prevRunOf = run => DB.payrollRuns[runIndex(run.id) + 1];
  const slipsOf = runId => DB.payslips.filter(p => p.run === runId);
  const LABELS = ['Inputs', 'Review', 'Finalise', 'Payslips'];
  const DEC = 'PR-2026-12';

  /* December starts as a draft, so its Leadership approval item and notification only appear once the payroll team sends it */
  const decApIdx = DB.approvals.findIndex(a => a.type === 'Payroll' && a.ref === DEC && a.status === 'Pending');
  const decAp = decApIdx >= 0 ? DB.approvals.splice(decApIdx, 1)[0] : null;
  const decNoteIdx = DB.notifications.findIndex(n => n.to === 'S1' && /December payroll is waiting/.test(n.text));
  const decNote = decNoteIdx >= 0 ? DB.notifications.splice(decNoteIdx, 1)[0] : null;
  function raiseApproval(run, count) {
    let ap = DB.approvals.find(a => a.type === 'Payroll' && a.ref === run.id);
    if (!ap) {
      ap = decAp && run.id === DEC ? decAp : { id: 'AP-PR-' + run.id, type: 'Payroll', ref: run.id, from: 'S5', approver: 'S1', title: `Approve ${run.month} payroll` };
      DB.approvals.unshift(ap);
    }
    Object.assign(ap, { status: 'Pending', date: DB.today, detail: `${count} employees, inputs locked and register reviewed` });
    delete ap.decided; delete ap.note;
    const n = decNote && run.id === DEC ? decNote : { id: 'N-PR-' + run.id, to: 'S1', text: `${run.month.split(' ')[0]} payroll is waiting for your approval`, go: 'approvals' };
    Object.assign(n, { time: DB.today + ' 12:00', read: false, go: `payroll-run--${run.id}--2` });
    if (!DB.notifications.includes(n)) DB.notifications.unshift(n);
  }

  /* in-memory run state */
  function st(run) {
    if (!run._s) {
      const fin = run.status === 'Final';
      run._s = { progress: fin ? 3 : 0, approval: fin ? 'Approved' : 'Not sent', published: fin, notified: fin, excluded: [], lockedOn: null, comment: '' };
    }
    const ap = DB.approvals.find(a => a.type === 'Payroll' && a.ref === run.id);
    if (run._s.approval === 'Pending' && ap && ap.status === 'Approved') { run._s.approval = 'Approved'; run.status = 'Approved'; }
    else if (run._s.approval === 'Pending' && ap && ap.status === 'Rejected') { run._s.approval = 'Sent back'; run._s.comment = ap.note || 'Rejected from the Inbox'; run.status = 'Draft'; }
    else if (run._s.approval === 'Pending' && (!ap || ap.status !== 'Pending')) { run._s.approval = 'Not sent'; run.status = 'Draft'; }
    return run._s;
  }

  /* label stacked table cells on phones */
  function labelTables(root) {
    root.querySelectorAll('table.stack').forEach(t => {
      const hs = [...t.querySelectorAll('thead th')].map(th => th.textContent.trim());
      t.querySelectorAll('tbody tr, tfoot tr').forEach(tr => [...tr.children].forEach((td, i) => { if (!td.dataset.l) td.dataset.l = hs[i] || ''; }));
    });
  }

  const lock = (what) => UI.card({ body: `<div class="empty">${UI.icon('lock')}<div class="mt-s strong">Restricted</div><div class="small mt-s">${esc(what)} is only visible to the payroll team. Access is limited by role.</div><div class="mt"><a class="btn" href="#payslips">Go to my payslips</a></div></div>` });
  const esc = UI.esc;

  /* ---------- number to words (Indian system) ---------- */
  const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  function two(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : ''); }
  function three(n) { const h = Math.floor(n / 100), r = n % 100; return (h ? ONES[h] + ' Hundred' + (r ? ' ' : '') : '') + (r ? two(r) : ''); }
  function words(num) {
    num = Math.round(num);
    if (!num) return 'Zero';
    const parts = [];
    const cr = Math.floor(num / 10000000); num %= 10000000;
    const lk = Math.floor(num / 100000); num %= 100000;
    const th = Math.floor(num / 1000); num %= 1000;
    if (cr) parts.push(two(cr) + ' Crore');
    if (lk) parts.push(two(lk) + ' Lakh');
    if (th) parts.push(two(th) + ' Thousand');
    if (num) parts.push(three(num));
    return parts.join(' ');
  }

  /* ---------- register rows ---------- */
  function includedClaims(run) {
    if (run.id !== DEC) return [];
    const s = st(run);
    return DB.claims.filter(c => c.status === 'Approved' && c.payWith === 'December 2026 payroll' && !s.excluded.includes(c.id));
  }
  function joinerRow() {
    const e = DB.emp('S41');
    const b = DB.salaryBreakup(e.ctc, e.type);
    const ratio = 13 / 22;
    const gross = Math.round(b.gross * ratio);
    const basic = Math.round(b.earnings[0][1] * ratio);
    const ded = 200 + Math.min(1800, Math.round(basic * 0.12));
    return { code: 'S41', workDays: 22, paidDays: 13, lop: 0, gross, ded, net: gross - ded, prevNet: null, joiner: true, reimb: 0 };
  }
  function register(run) {
    const prev = prevRunOf(run);
    const claims = includedClaims(run);
    const rows = slipsOf(run.id).map(p => {
      const reimb = claims.filter(c => c.code === p.code).reduce((s, c) => s + c.amount, 0);
      const pp = prev && DB.payslips.find(x => x.run === prev.id && x.code === p.code);
      return { code: p.code, workDays: p.workDays, paidDays: p.paidDays, lop: p.lop, gross: p.gross + reimb, ded: p.deductionsTotal, net: p.net + reimb, prevNet: pp ? pp.net : null, reimb };
    });
    if (run.id === DEC) rows.push(joinerRow());
    return rows;
  }
  const totals = rows => rows.reduce((t, r) => ({ gross: t.gross + r.gross, ded: t.ded + r.ded, net: t.net + r.net, lop: t.lop + r.lop }), { gross: 0, ded: 0, net: 0, lop: 0 });

  /* keep run headline numbers in step with the register so Home and Dashboard match this module */
  function syncRuns() {
    DB.payrollRuns.forEach(r => {
      if (r.status === 'Final' && r.id !== DEC) { r.employees = slipsOf(r.id).length || r.employees; return; }
      if (r.id === DEC && r.status !== 'Final') { const t = totals(register(r)); r.gross = t.gross; r.net = t.net; r.employees = register(r).length; }
    });
  }
  syncRuns();
  window.addEventListener('hashchange', () => { try { syncRuns(); } catch (e) { /* ignore */ } });

  /* ================= payroll (runs list) ================= */
  App.route('payroll', {
    title: 'Payroll',
    render() {
      if (!canSeePayroll()) return UI.pageHead({ title: 'Payroll' }) + lock('Payroll');
      const dec = runOf(DEC);
      const decRows = register(dec);
      const decT = totals(decRows);
      const nov = runOf('PR-2026-11');
      const diff = decT.gross - nov.gross;
      const s = st(dec);
      const days = UI.daysBetween(DB.today, dec.payDate);
      const actions = canRun()
        ? `<button class="btn" data-action="pr-export">${UI.icon('download')} Export summary</button><button class="btn primary" data-go="payroll-run--${DEC}--${s.progress}">${UI.icon('play')} ${s.progress === 0 ? 'Run December payroll' : 'Continue December payroll'}</button>`
        : `<button class="btn primary" data-go="payroll-run--${DEC}--2">${UI.icon('eye')} Review December payroll</button>`;

      // trend: two earlier months are simulated for context
      const trend = [
        { m: 'Jul', v: Math.round(DB.payrollRuns[3].gross * 0.96) },
        { m: 'Aug', v: Math.round(DB.payrollRuns[3].gross * 0.98) },
        ...DB.payrollRuns.slice().reverse().map(r => ({ m: r.month.slice(0, 3), v: r.id === DEC ? decT.gross : r.gross, cur: r.id === DEC })),
      ];
      const max = Math.max(...trend.map(t => t.v));
      const bars = `<div class="payroll-bars">${trend.map(t => `<div class="b ${t.cur ? 'cur' : ''}"><span class="v">${(t.v / 100000).toFixed(1)} L</span><i style="height:${Math.round(t.v / max * 140)}px" title="${UI.money(t.v)}"></i><span class="m">${t.m}</span></div>`).join('')}</div>
        <div class="row small muted mt-s"><span class="row" style="gap:6px"><i style="width:10px;height:10px;border-radius:3px;background:var(--primary);display:inline-block"></i> Final</span><span class="row" style="gap:6px"><i style="width:10px;height:10px;border-radius:3px;background:var(--gold);display:inline-block"></i> December (draft estimate)</span></div>`;

      const statusOf = r => r.id === DEC ? (r.status === 'Final' ? 'Final' : s.approval === 'Pending' ? 'Pending approval' : s.approval === 'Approved' ? 'Approved' : s.progress >= 1 ? 'In review' : 'Draft') : r.status;
      const runsTable = UI.table([
        { label: 'Month', render: r => `<div class="strong">${esc(r.month)}</div><div class="small muted">${UI.dateShort(r.period.slice(0, 10))} to ${UI.date(r.period.slice(-10))}</div>` },
        { label: 'Employees', cls: 'num', render: r => r.id === DEC ? decRows.length : slipsOf(r.id).length },
        { label: 'Gross', cls: 'num', render: r => UI.money(r.id === DEC ? decT.gross : r.gross) },
        { label: 'Net pay', cls: 'num', render: r => UI.money(r.id === DEC ? decT.net : r.net) },
        { label: 'Pay date', render: r => UI.date(r.payDate) },
        { label: 'Status', render: r => UI.badge(statusOf(r)) },
        { label: '', cls: 'num', render: r => `<span class="small strong" style="color:var(--primary)">${r.status === 'Final' ? 'View' : canRun() ? 'Open' : 'Review'} ${UI.icon('chevron-right', 'ic-sm')}</span>` },
      ], DB.payrollRuns, { go: r => `payroll-run--${r.id}--${r.status === 'Final' ? 3 : st(r).progress}` });

      const byDept = {};
      decRows.forEach(r => { const d = DB.dept(DB.emp(r.code).dept).name; byDept[d] = (byDept[d] || 0) + r.gross; });
      const deptList = Object.entries(byDept).sort((a, b) => b[1] - a[1]);
      const dmax = deptList[0][1];

      return UI.pageHead({ title: 'Payroll', sub: 'Monthly payroll runs for all staff. Attendance and leave feed loss of pay automatically.', actions }) +
        (App.role === 'leadership' ? `<div class="banner plum mb">${UI.icon('info')}<div class="grow">You have read-only access. December payroll needs your approval once the payroll team sends it.</div><a class="btn sm" href="#payroll-run--${DEC}--2">Open approval</a></div>` : '') +
        `<div class="grid g4 keep mb">
          ${UI.stat({ label: 'December cost (gross)', value: UI.money(decT.gross), sub: `${diff >= 0 ? 'Up' : 'Down'} ${UI.money(Math.abs(diff))} vs November`, hl: true })}
          ${UI.stat({ label: 'Headcount in run', value: decRows.length, sub: '1 new joiner, 1 exit this month' })}
          ${UI.stat({ label: 'Next pay date', value: UI.dateShort(dec.payDate), sub: `${UI.weekday(dec.payDate)}, in ${days} days` })}
          ${UI.stat({ label: 'Net pay to staff', value: UI.money(decT.net), sub: `Deductions ${UI.money(decT.ded)}` })}
        </div>
        <div class="grid g-side mb">
          ${UI.card({ title: 'Payroll cost trend', actions: '<span class="small muted">Gross, INR lakh</span>', body: bars })}
          ${UI.card({ title: 'December by department', body: deptList.map(([d, v]) => `<div class="mb"><div class="row between small"><span>${esc(d)}</span><span class="strong">${UI.money(v)}</span></div>${UI.progress(v / dmax * 100)}</div>`).join('') })}
        </div>` +
        UI.card({ title: 'Payroll runs', flush: true, body: runsTable, actions: canRun() ? `<a class="btn sm ghost" href="#salary-structures">${UI.icon('layers')} Salary structures</a><a class="btn sm ghost" href="#claims-payout">${UI.icon('hand-coins')} Claims payout</a>` : '' }) +
        `<div class="banner info mt">${UI.icon('landmark')}<div class="grow small">Statutory filings (PF, ESI, professional tax returns, Form 16) and bank transfer files are planned for a later phase.</div>${UI.badge('Later', 'plum')}</div>`;
    },
    after: labelTables,
  });

  /* ================= payroll-run stepper ================= */
  App.route('payroll-run', {
    title: p => { const r = runOf(p[0]); return r ? r.month + ' payroll' : 'Payroll run'; },
    render(params) {
      if (!canSeePayroll()) return UI.pageHead({ title: 'Payroll run' }) + lock('Payroll');
      const run = runOf(params[0]);
      if (!run) return UI.pageHead({ title: 'Payroll run not found' }) + UI.card({ body: UI.empty('No payroll run with that id', 'search-x') });
      const s = st(run);
      const final = run.status === 'Final';
      const editable = canRun() && !final;
      let view = params[1] === undefined ? s.progress : Math.max(0, Math.min(3, Number(params[1]) || 0));
      const rows = register(run);
      const t = totals(rows);
      const statusText = final ? 'Final' : s.approval === 'Pending' ? 'Pending approval' : s.approval === 'Approved' ? 'Approved' : s.progress >= 1 ? 'In review' : 'Draft';
      const head = UI.pageHead({
        title: `${run.month} payroll`,
        crumbs: `<a href="#payroll">Payroll</a> / ${esc(run.id)}`,
        sub: `${UI.date(run.period.slice(0, 10))} to ${UI.date(run.period.slice(-10))}, pay date ${UI.date(run.payDate)} &nbsp; ${UI.badge(statusText)}`,
        actions: `<button class="btn" data-action="pr-export">${UI.icon('file-spreadsheet')} Export register</button>`,
      });
      const banner = final ? `<div class="banner info mb">${UI.icon('lock')}<div class="grow">This run is final and read only. Payslips were published on ${UI.date(run.payDate)}.</div></div>`
        : !canRun() ? `<div class="banner plum mb">${UI.icon('eye')}<div class="grow">Read-only view. The payroll team prepares this run${App.role === 'leadership' ? ', you approve it in the Finalise step' : ''}.</div></div>` : '';
      const steps = `<div class="payroll-steps" data-view="${view}">${UI.steps(LABELS, final ? 4 : s.progress)}</div>`;
      const body = [stepInputs, stepReview, stepFinalise, stepPayslips][view](run, s, rows, t, editable);
      return head + banner + steps + body;
    },
    after(root, params) {
      const run = runOf(params[0]);
      labelTables(root);
      const wrap = root.querySelector('.payroll-steps');
      if (wrap && run) {
        wrap.querySelectorAll('.step').forEach((el, i) => {
          el.setAttribute('data-go', `payroll-run--${run.id}--${i}`);
          el.setAttribute('role', 'link'); el.tabIndex = 0;
          if (String(i) === wrap.dataset.view) el.classList.add('view');
        });
      }
      const q = root.querySelector('#pr-reg-search');
      if (q) q.addEventListener('input', () => {
        const v = q.value.trim().toLowerCase();
        root.querySelectorAll('#pr-register tbody tr').forEach(tr => { tr.style.display = !v || tr.dataset.name.includes(v) ? '' : 'none'; });
      });
      root.querySelectorAll('[data-pr-claim]').forEach(cb => cb.addEventListener('change', () => {
        const s = st(run); const id = cb.dataset.prClaim;
        s.excluded = cb.checked ? s.excluded.filter(x => x !== id) : s.excluded.concat(id);
        UI.toast(cb.checked ? `${id} will be paid in this run` : `${id} moved out of this run`);
        App.refresh();
      }));
    },
  });

  function navFoot(run, view, nextLabel, nextAction) {
    const back = view > 0 ? `<button class="btn" data-go="payroll-run--${run.id}--${view - 1}">${UI.icon('arrow-left')} ${LABELS[view - 1]}</button>` : '<span></span>';
    return `<div class="row between mt">${back}${nextAction || (view < 3 ? `<button class="btn" data-go="payroll-run--${run.id}--${view + 1}">${nextLabel || LABELS[view + 1]} ${UI.icon('arrow-right')}</button>` : '')}</div>`;
  }

  function stepInputs(run, s, rows, t, editable) {
    const slips = slipsOf(run.id);
    const lopRows = slips.filter(p => p.lop > 0);
    const claims = run.id === DEC ? DB.claims.filter(c => c.status === 'Approved' && c.payWith === 'December 2026 payroll') : [];
    const inc = includedClaims(run);
    const locked = s.progress >= 1 || run.status === 'Final';
    const lopTable = UI.table([
      { label: 'Employee', render: p => UI.person(p.code, DB.dept(DB.emp(p.code).dept).name) },
      { label: 'Working days', cls: 'num', key: 'workDays' },
      { label: 'Paid days', cls: 'num', key: 'paidDays' },
      { label: 'LOP days', cls: 'num', render: p => `<span class="strong" style="color:var(--red)">${p.lop}</span>` },
      { label: 'LOP amount', cls: 'num', render: p => UI.money((p.deductions.find(d => d[0] === 'Loss of pay') || [0, 0])[1]) },
      { label: 'Source', render: p => `<span class="small">${p.lop % 1 ? 'Half day absent on attendance' : p.code === 'S36' ? 'Leave without pay, approved' : 'Absent, no leave applied'}</span>` },
      { label: '', cls: 'num', render: p => editable && !locked ? `<button class="btn sm" data-action="pr-edit-lop" data-run="${run.id}" data-code="${p.code}">${UI.icon('pencil', 'ic-sm')} Adjust</button>` : '' },
    ], lopRows, { empty: 'No loss of pay this month' });

    const joiners = run.id === DEC ? [
      { code: 'S41', note: 'Joined 14 Dec, paid 13 of 22 days (pro rata)', badge: 'Onboarding' },
      { code: 'S42', note: 'Joins 4 Jan 2027, goes into January payroll', badge: 'Next month' },
    ] : run.id === 'PR-2026-10' ? [{ code: 'S40', note: 'Joined 5 Oct, intern stipend structure', badge: 'Added' }] : [];
    const exits = run.id === DEC ? [
      { code: 'S38', note: 'Last working day 31 Dec. Full and final settlement placeholder.', link: '#offboarding-case--OFF-12', badge: 'Notice period' },
    ] : run.id === 'PR-2026-11' ? [{ code: 'S43', note: 'Exited 14 Nov. Full and final settled in this run.', link: '#offboarding-case--OFF-11', badge: 'Exited' }] : [];

    const claimsBody = run.id !== DEC ? UI.empty('Claims for this month were included in the final payslips', 'wallet')
      : UI.table([
        { label: 'Include', render: c => `<input type="checkbox" aria-label="Include ${c.id}" data-pr-claim="${c.id}" ${s.excluded.includes(c.id) ? '' : 'checked'} ${editable && !locked ? '' : 'disabled'}>` },
        { label: 'Employee', render: c => UI.person(c.code, c.id) },
        { label: 'Category', key: 'category' },
        { label: 'Project', render: c => c.project ? esc(DB.project(c.project).name) : '<span class="muted">None</span>' },
        { label: 'Amount', cls: 'num', render: c => UI.money(c.amount) },
      ], claims, { empty: 'No approved claims waiting for payroll' });

    return `<div class="grid g4 keep mb">
        ${UI.stat({ label: 'Working days', value: slips[0] ? slips[0].workDays : 22, sub: run.id === DEC ? '25 Dec is a holiday' : '' })}
        ${UI.stat({ label: 'Employees in run', value: rows.length })}
        ${UI.stat({ label: 'Employees with LOP', value: lopRows.length, sub: `${lopRows.reduce((a, p) => a + p.lop, 0)} days in total` })}
        ${UI.stat({ label: 'Claims to include', value: UI.money(inc.reduce((a, c) => a + c.amount, 0)), sub: `${inc.length} approved claims` })}
      </div>
      ${UI.card({ title: 'Attendance and loss of pay', actions: `<a class="btn sm ghost" href="#time-admin">${UI.icon('calendar-clock')} Attendance board</a>`, flush: true, body: `<div class="small muted" style="padding:12px 16px 0">Pulled from attendance and approved leave up to ${UI.date(DB.today)}. Leave without pay and unexplained absence count as loss of pay.</div>${lopTable}` })}
      <div class="grid g2 mt">
        ${UI.card({ title: 'New joiners', body: joiners.length ? joiners.map(j => `<div class="list-item" style="padding:10px 0">${UI.person(j.code, j.note)}<span class="grow"></span>${UI.badge(j.badge)}</div>`).join('') : UI.empty('No new joiners', 'user-plus') })}
        ${UI.card({ title: 'Exits', body: exits.length ? exits.map(x => `<div class="list-item" style="padding:10px 0">${UI.person(x.code, x.note)}<span class="grow"></span><a class="btn sm" href="${x.link}">Open</a></div>`).join('') : UI.empty('No exits', 'user-minus') })}
      </div>
      <div class="mt">${UI.card({ title: 'Approved claims to include', actions: `<a class="btn sm ghost" href="#claims-payout">${UI.icon('hand-coins')} Claims payout</a>`, flush: true, body: claimsBody })}</div>
      ${locked ? `<div class="banner info mt">${UI.icon('lock')}<div class="grow">Inputs are locked${s.lockedOn ? ` on ${UI.date(s.lockedOn)} by ${esc(DB.emp('S5').name)}` : ''}. Changes after this need the run to be reopened.</div></div>` : ''}
      ${navFoot(run, 0, 'Review', editable && !locked ? `<button class="btn primary" data-action="pr-lock" data-run="${run.id}">${UI.icon('lock')} Lock inputs and continue</button>` : '')}`;
  }

  function stepReview(run, s, rows, t, editable) {
    const varianceCell = r => {
      if (r.joiner) return UI.badge('New joiner', 'blue');
      if (r.prevNet == null) return '<span class="muted">No previous</span>';
      const d = r.net - r.prevNet; const pct = r.prevNet ? d / r.prevNet * 100 : 0;
      const txt = `${d >= 0 ? '+' : '-'}${UI.money(Math.abs(d))}`;
      return Math.abs(pct) >= 5 ? `<span class="badge amber" title="${pct.toFixed(1)}%">${txt}</span>` : `<span class="small ${d ? '' : 'muted'}">${d ? txt : 'No change'}</span>`;
    };
    const flagged = rows.filter(r => r.prevNet && Math.abs((r.net - r.prevNet) / r.prevNet) >= 0.05).length;
    const body = `<div class="table-wrap"><table class="stack" id="pr-register"><thead><tr><th>Employee</th><th class="num">Paid days</th><th class="num">LOP</th><th class="num">Gross</th><th class="num">Deductions</th><th class="num">Net pay</th><th class="num">Variance vs last month</th></tr></thead><tbody>
      ${rows.map(r => { const e = DB.emp(r.code); return `<tr ${r.joiner ? '' : `class="click" data-go="payslip--${run.id}--${r.code}"`} data-name="${esc((e.name + ' ' + e.code + ' ' + e.designation).toLowerCase())}"><td>${UI.person(r.code, `${e.code}, ${e.designation}`)}</td><td class="num">${r.paidDays} / ${r.workDays}</td><td class="num">${r.lop ? `<span style="color:var(--red)">${r.lop}</span>` : '0'}</td><td class="num">${UI.money(r.gross)}${r.reimb ? `<div class="small muted">incl. claims ${UI.money(r.reimb)}</div>` : ''}</td><td class="num">${UI.money(r.ded)}</td><td class="num strong">${UI.money(r.net)}</td><td class="num">${varianceCell(r)}</td></tr>`; }).join('')}
      </tbody><tfoot><tr class="payroll-total"><td>Total, ${rows.length} employees</td><td class="num"></td><td class="num">${t.lop} days</td><td class="num">${UI.money(t.gross)}</td><td class="num">${UI.money(t.ded)}</td><td class="num">${UI.money(t.net)}</td><td class="num"></td></tr></tfoot></table></div>`;
    return `<div class="grid g4 keep mb">
        ${UI.stat({ label: 'Gross pay', value: UI.money(t.gross) })}
        ${UI.stat({ label: 'Deductions', value: UI.money(t.ded), sub: 'PF, PT, TDS and loss of pay' })}
        ${UI.stat({ label: 'Net pay', value: UI.money(t.net), hl: true })}
        ${UI.stat({ label: 'Variance flags', value: flagged, sub: 'Net pay changed by 5% or more' })}
      </div>
      ${UI.card({ title: 'Payroll register', flush: true, actions: `<div class="input-search">${UI.icon('search')}<input id="pr-reg-search" placeholder="Search employee" aria-label="Search employee"></div>`, body })}
      ${navFoot(run, 1, 'Finalise', editable && s.progress < 2 ? `<button class="btn primary" data-action="pr-review-ok" data-run="${run.id}">${UI.icon('check')} Register looks right, continue</button>` : '')}`;
  }

  function stepFinalise(run, s, rows, t, editable) {
    const final = run.status === 'Final';
    const lead = DB.emp('S1');
    const claimsTotal = rows.reduce((a, r) => a + r.reimb, 0);
    const lopAmt = slipsOf(run.id).reduce((a, p) => a + ((p.deductions.find(d => d[0] === 'Loss of pay') || [0, 0])[1]), 0);
    const summary = `<dl class="kv">
        <dt>Pay period</dt><dd>${UI.date(run.period.slice(0, 10))} to ${UI.date(run.period.slice(-10))}</dd>
        <dt>Employees</dt><dd>${rows.length}</dd>
        <dt>Gross pay</dt><dd class="strong">${UI.money(t.gross)}</dd>
        <dt>Reimbursements</dt><dd>${UI.money(claimsTotal)}</dd>
        <dt>Loss of pay</dt><dd>${UI.money(lopAmt)} (${t.lop} days)</dd>
        <dt>Total deductions</dt><dd>${UI.money(t.ded)}</dd>
        <dt>Net pay to bank</dt><dd class="strong" style="font-size:18px">${UI.money(t.net)}</dd>
        <dt>Pay date</dt><dd>${UI.date(run.payDate)}</dd>
      </dl>`;
    const apTone = { 'Not sent': '', Pending: 'amber', Approved: 'green', 'Sent back': 'red' }[s.approval];
    const chain = `<div class="check done"><span class="box">${UI.icon('check', 'ic-sm')}</span><div class="grow"><div class="t" style="text-decoration:none;color:inherit"><b>Prepared</b> by ${esc(DB.emp('S5').name)}, Payroll admin</div><div class="small muted">Inputs locked and register reviewed</div></div></div>
      <div class="check ${s.approval === 'Approved' ? 'done' : ''}"><span class="box">${s.approval === 'Approved' ? UI.icon('check', 'ic-sm') : ''}</span><div class="grow"><div><b>Leadership approval</b> by ${esc(lead.name)}</div><div class="small muted">${s.approval === 'Pending' ? 'Waiting since ' + UI.date(DB.today) : s.approval === 'Approved' ? 'Approved' : s.approval === 'Sent back' ? 'Sent back: ' + esc(s.comment) : 'Not sent yet'}</div></div>${UI.badge(s.approval === 'Not sent' ? 'Not sent' : s.approval, apTone)}</div>
      <div class="check ${final ? 'done' : ''}"><span class="box">${final ? UI.icon('check', 'ic-sm') : ''}</span><div class="grow"><div><b>Publish payslips</b></div><div class="small muted">Employees see payslips in the app and get an email</div></div></div>`;
    let acts = '';
    if (!final) {
      if (canRun()) {
        if (s.progress < 2) acts = `<div class="small muted">Finish the review step first.</div>`;
        else if (s.approval === 'Not sent' || s.approval === 'Sent back') acts = `<button class="btn primary" data-action="pr-send-approval" data-run="${run.id}">${UI.icon('send')} Send for Leadership approval</button>`;
        else if (s.approval === 'Pending') acts = `<button class="btn" data-action="pr-remind" data-run="${run.id}">${UI.icon('bell-ring')} Send reminder</button><span class="small muted">Tip: switch to the Leadership view to approve.</span>`;
        else acts = `<button class="btn gold" data-action="pr-publish" data-run="${run.id}">${UI.icon('badge-check')} Finalise and publish payslips</button>`;
      } else if (App.role === 'leadership') {
        if (s.approval === 'Pending') acts = `<button class="btn primary" data-action="pr-approve" data-run="${run.id}">${UI.icon('check')} Approve payroll</button><button class="btn danger" data-action="pr-sendback" data-run="${run.id}">${UI.icon('undo-2')} Send back</button>`;
        else if (s.approval === 'Approved') acts = `<span class="small muted">You approved this run. The payroll team will publish payslips.</span>`;
        else acts = `<span class="small muted">The payroll team has not sent this run for approval yet.</span>`;
      }
    }
    return `<div class="grid g2">
        ${UI.card({ title: 'Summary', body: summary })}
        ${UI.card({ title: 'Approval', body: chain, foot: acts ? `<div class="row" style="width:100%">${acts}</div>` : '' })}
      </div>
      ${navFoot(run, 2, 'Payslips')}`;
  }

  function stepPayslips(run, s, rows, t, editable) {
    if (!s.published) {
      return UI.card({ body: `<div class="empty">${UI.icon('file-clock')}<div class="mt-s strong">Payslips are not published yet</div><div class="small mt-s">They are generated once Leadership approves and the payroll team finalises the run.</div><div class="mt"><a class="btn" href="#payroll-run--${run.id}--2">Go to Finalise</a></div></div>` }) + navFoot(run, 3);
    }
    const list = UI.table([
      { label: 'Employee', render: r => UI.person(r.code, DB.emp(r.code).designation) },
      { label: 'Paid days', cls: 'num', render: r => `${r.paidDays} / ${r.workDays}` },
      { label: 'Net pay', cls: 'num', render: r => `<span class="strong">${UI.money(r.net)}</span>` },
      { label: 'Email', render: () => UI.badge(s.notified ? 'Sent' : 'Not sent', s.notified ? 'blue' : '') },
      { label: '', cls: 'num', render: r => r.joiner ? '<span class="small muted">Pro rata, sent by email</span>' : `<span class="small strong" style="color:var(--primary)">View ${UI.icon('chevron-right', 'ic-sm')}</span>` },
    ], rows, { go: r => r.joiner ? '' : `payslip--${run.id}--${r.code}` });
    return `<div class="banner mb" style="background:var(--green-soft)">${UI.icon('badge-check')}<div class="grow"><b>${rows.length} payslips published.</b> Employees can see them under Payslips.</div></div>
      <div class="grid g3 mb">
        ${UI.card({ title: 'Notify employees', body: `<p class="small muted">Send an email to every employee in this run with a link to their payslip.</p>`, foot: canRun() ? `<button class="btn ${s.notified ? '' : 'primary'}" data-action="pr-notify" data-run="${run.id}">${UI.icon('mail')} ${s.notified ? 'Resend email' : 'Notify by email'}</button>` : UI.badge(s.notified ? 'Emails sent' : 'Not sent') })}
        ${UI.card({ title: 'Bank transfer file', body: `<p class="small muted">Bank upload file for salary transfer. For now, the payroll team transfers salaries from net banking.</p>`, foot: `${UI.badge('Later', 'plum')}<button class="btn" disabled>${UI.icon('download')} Download file</button>` })}
        ${UI.card({ title: 'Payroll register', body: `<p class="small muted">Excel register with every component, for accounts and donor reporting.</p>`, foot: `<button class="btn" data-action="pr-export">${UI.icon('file-spreadsheet')} Download</button>` })}
      </div>
      ${UI.card({ title: 'Published payslips', flush: true, body: list })}
      ${navFoot(run, 3)}`;
  }

  /* ---------- run actions ---------- */
  App.actionsFrom({
    'pr-export': () => UI.toast('Payroll register exported to Excel (simulated)', 'download'),
    'pr-lock': el => {
      const run = runOf(el.dataset.run); const s = st(run);
      UI.modal({
        title: 'Lock payroll inputs', body: `<p>Attendance, leave and claims up to ${UI.date(DB.today)} will be frozen for ${esc(run.month)}. Late changes will roll into next month.</p><div class="banner info mt">${UI.icon('info')}<div class="small">Managers are reminded to approve pending leave and attendance fixes before locking.</div></div>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" data-action="pr-lock-confirm" data-run="${run.id}">${UI.icon('lock')} Lock inputs</button>`,
      });
      void s;
    },
    'pr-lock-confirm': el => {
      const run = runOf(el.dataset.run); const s = st(run);
      UI.simulate('Inputs locked. Payroll register calculated.', () => { s.progress = Math.max(s.progress, 1); s.lockedOn = DB.today; App.go('payroll-run', run.id, 1); });
    },
    'pr-review-ok': el => {
      const run = runOf(el.dataset.run); const s = st(run);
      UI.simulate('Register reviewed', () => { s.progress = Math.max(s.progress, 2); App.go('payroll-run', run.id, 2); });
    },
    'pr-send-approval': el => {
      const run = runOf(el.dataset.run);
      UI.modal({
        title: 'Send for Leadership approval',
        body: `<p>${esc(DB.emp('S1').name)} will get an email and an Inbox item to approve ${esc(run.month)} payroll.</p>${UI.field('Note for the approver', '<textarea id="pr-note">Net pay is in line with November. One new joiner (Rakesh Yadav, pro rata) and reimbursements for 2 claims are included.</textarea>')}`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" data-action="pr-send-confirm" data-run="${run.id}">${UI.icon('send')} Send</button>`,
      });
    },
    'pr-send-confirm': el => {
      const run = runOf(el.dataset.run); const s = st(run);
      UI.simulate(`Sent to ${DB.emp('S1').name} for approval`, () => {
        raiseApproval(run, register(run).length);
        s.approval = 'Pending'; run.status = 'Pending approval';
        App.refresh();
      });
    },
    'pr-remind': () => UI.toast(`Reminder sent to ${DB.emp('S1').name}`, 'bell-ring'),
    'pr-approve': el => {
      const run = runOf(el.dataset.run); const s = st(run);
      UI.simulate('Payroll approved. The payroll team has been notified.', () => {
        s.approval = 'Approved'; run.status = 'Approved';
        const ap = DB.approvals.find(a => a.type === 'Payroll' && a.ref === run.id); if (ap) ap.status = 'Approved';
        App.refresh();
      });
    },
    'pr-sendback': el => {
      const run = runOf(el.dataset.run);
      UI.modal({
        title: 'Send back to payroll team', body: UI.field('What needs to change?', '<textarea id="pr-back-note" required placeholder="For example: please check the LOP for field staff"></textarea>'),
        foot: `<button class="btn" data-close>Cancel</button><button class="btn danger" data-action="pr-sendback-confirm" data-run="${run.id}">Send back</button>`,
      });
    },
    'pr-sendback-confirm': el => {
      const run = runOf(el.dataset.run); const s = st(run);
      const note = (document.getElementById('pr-back-note') || {}).value || 'Please recheck';
      UI.simulate('Sent back to Vikram Shah', () => {
        s.approval = 'Sent back'; s.comment = note; run.status = 'Draft';
        const ap = DB.approvals.find(a => a.type === 'Payroll' && a.ref === run.id); if (ap) { ap.status = 'Rejected'; ap.note = note; ap.decided = DB.today; }
        App.refresh();
      });
    },
    'pr-publish': el => {
      const run = runOf(el.dataset.run);
      UI.modal({
        title: 'Finalise and publish', body: `<p>This locks ${esc(run.month)} payroll for good and publishes payslips to ${register(run).length} employees.</p>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn gold" data-action="pr-publish-confirm" data-run="${run.id}">${UI.icon('badge-check')} Finalise</button>`,
      });
    },
    'pr-publish-confirm': el => {
      const run = runOf(el.dataset.run); const s = st(run);
      UI.simulate('Payroll finalised and payslips published', () => {
        const t = totals(register(run));
        run.gross = t.gross; run.net = t.net;
        // fold included claims into payslips and mark them paid
        includedClaims(run).forEach(c => {
          const p = DB.payslips.find(x => x.run === run.id && x.code === c.code);
          if (!p) return;
          const ex = p.earnings.find(e => e[0] === 'Reimbursements');
          if (ex) ex[1] += c.amount; else p.earnings.push(['Reimbursements', c.amount]);
          p.gross += c.amount; p.net += c.amount;
          c.status = 'Paid';
        });
        s.progress = 3; s.published = true; run.status = 'Final';
        App.go('payroll-run', run.id, 3);
      });
    },
    'pr-notify': el => {
      const run = runOf(el.dataset.run); const s = st(run);
      UI.simulate(`Email sent to ${register(run).length} employees`, () => { s.notified = true; App.refresh(); });
    },
    'pr-edit-lop': el => {
      const p = DB.payslips.find(x => x.run === el.dataset.run && x.code === el.dataset.code);
      UI.modal({
        title: 'Adjust loss of pay', body: `${UI.person(p.code, p.month)}<div class="mt"></div>${UI.field('LOP days', `<input id="pr-lop" type="number" min="0" max="${p.workDays}" step="0.5" value="${p.lop}">`, 'Use half days for half day absence')}${UI.field('Reason', '<input id="pr-lop-reason" placeholder="For example: attendance fix approved by manager">')}`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" data-action="pr-lop-save" data-run="${p.run}" data-code="${p.code}">Save</button>`,
      });
    },
    'pr-lop-save': el => {
      const p = DB.payslips.find(x => x.run === el.dataset.run && x.code === el.dataset.code);
      const lop = Math.max(0, Math.min(p.workDays, Number(document.getElementById('pr-lop').value) || 0));
      const baseGross = p.gross - (p.earnings.find(e => e[0] === 'Reimbursements') || [0, 0])[1];
      const amt = Math.round(baseGross / p.workDays * lop);
      p.deductions = p.deductions.filter(d => d[0] !== 'Loss of pay').concat(amt ? [['Loss of pay', amt]] : []);
      p.lop = lop; p.paidDays = p.workDays - lop;
      p.deductionsTotal = p.deductions.reduce((a, d) => a + d[1], 0);
      p.net = p.gross - p.deductionsTotal;
      UI.simulate(`Loss of pay for ${DB.emp(p.code).name} set to ${lop} days`, () => App.refresh());
    },
  });

  /* ================= payslips (list) ================= */
  App.route('payslips', {
    title: 'Payslips',
    render() {
      const me = App.me;
      const mine = DB.payslips.filter(p => p.code === me.code && runOf(p.run).status === 'Final');
      const dec = runOf(DEC);
      const latest = mine[0];
      const ytdGross = mine.reduce((a, p) => a + p.gross, 0);
      const ytdNet = mine.reduce((a, p) => a + p.net, 0);
      const ytdDed = mine.reduce((a, p) => a + p.deductionsTotal, 0);
      const hero = latest ? `<div class="hero mb"><div class="row between" style="align-items:flex-start"><div><div class="muted small">Latest payslip, ${esc(latest.month)}</div><div style="font-size:32px;font-weight:800;margin-top:4px">${UI.money(latest.net)}</div><div class="muted small">Net pay credited on ${UI.date(runOf(latest.run).payDate)}, ${latest.paidDays} of ${latest.workDays} days paid</div></div><div class="row"><a class="btn gold" href="#payslip--${latest.run}--${me.code}">${UI.icon('file-text')} View payslip</a><button class="btn" data-action="pr-download" data-label="${esc(latest.month)}">${UI.icon('download')} PDF</button></div></div></div>` : '';
      const decRow = dec.status !== 'Final' && DB.payslips.some(p => p.run === DEC && p.code === me.code)
        ? `<div class="list-item">${UI.icon('file-clock')}<div class="grow"><div class="strong">December 2026</div><div class="small muted">Will be published by ${UI.date(dec.payDate)}</div></div>${UI.badge('Processing', 'amber')}</div>` : '';
      const all = mine;
      const list = all.map(p => `<a class="list-item" href="#payslip--${p.run}--${p.code}" style="color:inherit;text-decoration:none">
          <span class="avatar" style="background:var(--plum-soft);color:var(--primary)">${UI.icon('receipt-indian-rupee', 'ic-sm')}</span>
          <div class="grow"><div class="strong">${esc(p.month)}</div><div class="small muted">Gross ${UI.money(p.gross)}, deductions ${UI.money(p.deductionsTotal)}${p.lop ? `, ${p.lop} LOP day${p.lop === 1 ? '' : 's'}` : ''}</div></div>
          <div class="right"><div class="strong">${UI.money(p.net)}</div><div class="small muted">Net pay</div></div>${UI.icon('chevron-right', 'ic-sm')}</a>`).join('');
      const others = canRun() ? UI.card({
        title: 'View an employee payslip', actions: UI.badge('Payroll team', 'plum'),
        body: `<div class="grid g3" style="align-items:end">${UI.field('Employee', UI.select('pr-pick-emp', UI.empOptions(DB.employees.filter(e => DB.payslips.some(p => p.code === e.code))), 'S21'))}${UI.field('Month', UI.select('pr-pick-run', DB.payrollRuns.map(r => ({ value: r.id, label: r.month + (r.status === 'Final' ? '' : ' (draft preview)') })), 'PR-2026-11'))}<div class="field"><button class="btn primary" data-action="pr-open-slip">${UI.icon('eye')} Open payslip</button></div></div>`,
      }) + '<div class="mt"></div>' : '';
      return UI.pageHead({ title: 'Payslips', sub: 'Your monthly salary slips. Download a PDF for loans, visas or tax filing.' }) +
        others + hero +
        `<div class="grid g-side">
          ${UI.card({ title: 'My payslips', flush: true, body: (decRow + list) || UI.empty('No payslips yet. Your first payslip appears after your first payroll run.', 'receipt-indian-rupee') })}
          <div>
            ${UI.card({ title: 'This financial year', body: `<div class="dl-line"><span class="muted">Gross earned</span><span class="strong">${UI.money(ytdGross)}</span></div><div class="dl-line"><span class="muted">Deductions</span><span>${UI.money(ytdDed)}</span></div><div class="dl-line"><span class="muted">Net received</span><span class="strong">${UI.money(ytdNet)}</span></div><div class="small muted mt-s">Based on ${mine.length} payslips in this prototype.</div>` })}
            <div class="mt">${UI.card({ title: 'Tax documents', body: `<div class="list-item" style="padding:8px 0">${UI.icon('file-text')}<div class="grow">Form 16 for FY 2025-26</div>${UI.badge('Later', 'plum')}</div><div class="list-item" style="padding:8px 0">${UI.icon('file-pen')}<div class="grow">Investment declaration</div>${UI.badge('Later', 'plum')}</div>` })}</div>
            <div class="mt">${UI.card({ title: 'Questions about pay?', body: `<p class="small">Write to the payroll team at payroll@masoom.example or raise a request.</p>`, foot: `<a class="btn sm" href="#requests">${UI.icon('file-text')} Request salary certificate</a>` })}</div>
          </div>
        </div>`;
    },
  });

  /* ================= payslip (single) ================= */
  App.route('payslip', {
    title: p => { const r = runOf(p[0]); return r ? `Payslip ${r.month}` : 'Payslip'; },
    render([runId, code]) {
      code = code || App.me.code;
      const run = runOf(runId);
      const e = DB.emp(code);
      const p = DB.payslips.find(x => x.run === runId && x.code === code);
      const crumbs = canRun() && code !== App.me.code ? `<a href="#payroll-run--${runId}--1">${esc(run ? run.month : '')} payroll</a> / Payslip` : `<a href="#payslips">Payslips</a> / ${esc(run ? run.month : '')}`;
      if (!run || !e || !p) return UI.pageHead({ title: 'Payslip', crumbs }) + UI.card({ body: UI.empty('No payslip found for this month', 'file-x') });
      const own = code === App.me.code;
      if (!own && !canRun()) return UI.pageHead({ title: 'Payslip', crumbs }) + lock("Another employee's payslip");
      if (run.status !== 'Final' && !canRun()) return UI.pageHead({ title: `Payslip, ${run.month}`, crumbs }) + UI.card({ body: UI.empty(`Your ${run.month} payslip will be published by ${UI.date(run.payDate)}`, 'file-clock') });
      const draft = run.status !== 'Final';
      const pers = DB.personal[code];
      const restricted = canRun()
        ? `<dt>PAN</dt><dd><span class="pr-mask">${esc(pers.pan.slice(0, 2))}XXXXX${esc(pers.pan.slice(-3))}</span> <button class="btn sm ghost" data-action="pr-reveal">${UI.icon('eye', 'ic-sm')} Reveal (access is logged)</button></dd><dt>Bank account</dt><dd>${esc(pers.bank)}</dd>`
        : `<dt>Bank and PAN</dt><dd class="small muted">${UI.icon('lock', 'ic-sm')} Hidden on screen, printed on the PDF</dd>`;
      const lines = (arr, total, label) => `<div class="lines">${arr.map(([n, v]) => `<div class="dl-line"><span>${esc(n)}</span><span>${UI.money(v)}</span></div>`).join('') || '<div class="dl-line"><span class="muted">None</span><span></span></div>'}<div class="dl-line t"><span>${label}</span><span>${UI.money(total)}</span></div></div>`;
      const mySlips = DB.payslips.filter(x => x.code === code && (canRun() || runOf(x.run).status === 'Final'));
      const i = mySlips.indexOf(p);
      const newer = mySlips[i - 1], older = mySlips[i + 1];
      const nav = `<div class="row">${older ? `<a class="btn sm" href="#payslip--${older.run}--${code}">${UI.icon('chevron-left', 'ic-sm')} ${esc(older.month.split(' ')[0])}</a>` : ''}${newer ? `<a class="btn sm" href="#payslip--${newer.run}--${code}">${esc(newer.month.split(' ')[0])} ${UI.icon('chevron-right', 'ic-sm')}</a>` : ''}</div>`;
      return `<div class="payroll-slip">` + UI.pageHead({
        title: `Payslip, ${run.month}`, crumbs,
        actions: `${nav}<button class="btn" data-action="pr-print">${UI.icon('printer')} Print</button><button class="btn primary" data-action="pr-download" data-label="${esc(run.month)}">${UI.icon('download')} Download PDF</button>`,
      }) + (draft ? `<div class="banner mb">${UI.icon('file-clock')}<div class="grow">Draft preview. This payslip is not published to the employee yet.</div></div>` : '') +
        `<div class="paper">
          <div class="org"><div class="row"><span class="logo">M</span><div><div class="strong" style="font-size:20px">Masoom</div><div class="small muted">Night schools for working youth. 2nd floor, Dadar West, Mumbai 400028</div></div></div>
            <div class="right"><div class="strong">Payslip for ${esc(run.month)}</div><div class="small muted">Pay date ${UI.date(run.payDate)}</div>${draft ? UI.badge('Draft') : UI.badge('Final')}</div></div>
          <div class="grid g2">
            <dl class="kv"><dt>Employee</dt><dd class="strong">${esc(e.name)}</dd><dt>Employee code</dt><dd>${esc(e.code)}</dd><dt>Designation</dt><dd>${esc(e.designation)}</dd><dt>Department</dt><dd>${esc(DB.dept(e.dept).name)}</dd><dt>Location</dt><dd>${esc(DB.loc(e.location).name)}</dd></dl>
            <dl class="kv"><dt>Date of joining</dt><dd>${UI.date(e.joinDate)}</dd><dt>Working days</dt><dd>${p.workDays}</dd><dt>Paid days</dt><dd class="strong">${p.paidDays}</dd><dt>Loss of pay days</dt><dd>${p.lop}</dd>${restricted}</dl>
          </div>
          <div class="grid g2 mt">
            <div><h4>Earnings</h4>${lines(p.earnings, p.gross, 'Gross earnings')}</div>
            <div><h4>Deductions</h4>${lines(p.deductions, p.deductionsTotal, 'Total deductions')}</div>
          </div>
          <div class="net"><div><div class="small muted">Net pay</div><div class="amt">${UI.money(p.net)}</div></div><div class="small" style="max-width:420px"><span class="muted">In words:</span> <b>Rupees ${words(p.net)} only</b></div></div>
          <div class="small muted mt">This is a system generated payslip and does not need a signature. Statutory deductions are shown as calculated; statutory filing is handled outside this system for now.</div>
        </div>
        ${own && !draft ? `<div class="row mt"><a class="btn ghost" href="#requests">${UI.icon('file-text')} Need a salary certificate?</a><a class="btn ghost" href="#claims">${UI.icon('wallet')} Reimbursements</a></div>` : ''}
      </div>`;
    },
  });
  App.actionsFrom({
    'pr-download': el => UI.toast(`Payslip_${(el.dataset.label || 'payslip').replace(/\s+/g, '_')}.pdf downloaded (simulated)`, 'download'),
    'pr-print': () => UI.toast('Print dialog opened (simulated)', 'printer'),
    'pr-reveal': el => { const m = el.parentElement.querySelector('.pr-mask'); if (m) { const code = App.current.params[1] || App.me.code; m.textContent = DB.personal[code].pan; } el.remove(); UI.toast('PAN revealed. This access is logged in the audit log.', 'shield-check'); },
    'pr-open-slip': () => App.go('payslip', document.getElementById('pr-pick-run').value, document.getElementById('pr-pick-emp').value),
  });

  /* ================= salary structures ================= */
  const comp = id => DB.salaryComponents.find(c => c.id === id);
  function calcPreview(ctc, type) {
    const b = DB.salaryBreakup(Number(ctc) || 0, type);
    const ded = b.deductions.reduce((a, d) => a + d[1], 0);
    return `<div class="payroll-calc"><h4 class="mb" style="margin-bottom:6px">Monthly earnings</h4>${b.earnings.map(([n, v]) => `<div class="dl-line"><span>${esc(n)}</span><span>${UI.money(v)}</span></div>`).join('')}<div class="dl-line strong"><span>Gross per month</span><span>${UI.money(b.gross)}</span></div>
      <h4 class="mt" style="margin-bottom:6px">Monthly deductions</h4>${b.deductions.map(([n, v]) => `<div class="dl-line"><span>${esc(n)} ${UI.badge('Later', 'plum')}</span><span>${UI.money(v)}</span></div>`).join('') || '<div class="dl-line"><span class="muted">None</span><span></span></div>'}
      <div class="net row between mt" style="background:var(--plum-soft);border-radius:10px;padding:12px 14px"><span class="strong">Take home per month</span><span class="strong" style="font-size:20px;color:var(--primary)">${UI.money(b.gross - ded)}</span></div>
      <div class="small muted mt-s">Yearly CTC ${UI.money(ctc)}. Statutory amounts are estimates until compliance setup is done.</div></div>`;
  }
  const TYPES = ['Full time', 'Contract', 'Intern'];
  const structFor = e => e.type === 'Intern' ? 'SS3' : e.type === 'Contract' ? 'SS2' : 'SS1';

  App.route('salary-structures', {
    title: 'Salary structures',
    render() {
      if (!canRun()) return UI.pageHead({ title: 'Salary structures' }) + lock('Salary structures');
      const compTable = UI.table([
        { label: 'Component', render: c => `<div class="strong">${esc(c.name)}</div><div class="small muted">${esc(c.id)}</div>` },
        { label: 'Type', render: c => UI.badge(c.kind, c.kind === 'Earning' ? 'green' : 'red') },
        { label: 'Calculation', key: 'calc' },
        { label: 'Taxable', render: c => c.taxable ? 'Yes' : 'No' },
        { label: 'Status', render: c => c.later ? `${UI.badge('Later', 'plum')} <span class="small muted">Statutory</span>` : UI.badge('Active') },
      ], DB.salaryComponents);
      const cards = DB.salaryStructures.map(s => {
        const earn = s.components.filter(id => comp(id).kind === 'Earning'), ded = s.components.filter(id => comp(id).kind === 'Deduction');
        const people = DB.active().filter(e => structFor(e) === s.id).map(e => e.code);
        return UI.card({
          title: esc(s.name), actions: `<span class="badge blue">${s.employees} employees</span>`,
          body: `<div class="small muted mb">Earnings</div><div class="row mb">${earn.map(id => `<span class="badge green">${esc(comp(id).name)}</span>`).join('')}</div>
            <div class="small muted mb">Deductions</div><div class="row mb">${ded.length ? ded.map(id => `<span class="badge ${comp(id).later ? 'plum' : 'red'}">${esc(comp(id).name)}${comp(id).later ? ', later' : ''}</span>`).join('') : '<span class="small muted">None</span>'}</div>
            ${UI.avatars(people, 6)}`,
          foot: `<button class="btn sm" data-action="pr-assign" data-struct="${s.id}">${UI.icon('user-plus', 'ic-sm')} Assign</button><button class="btn sm" data-action="pr-edit-struct" data-struct="${s.id}">${UI.icon('pencil', 'ic-sm')} Edit</button>`,
        });
      }).join('');
      return UI.pageHead({
        title: 'Salary structures', sub: 'Components and structures used to calculate monthly pay from yearly CTC.',
        actions: `<button class="btn" data-action="pr-new-struct">${UI.icon('plus')} New structure</button><button class="btn primary" data-action="pr-assign">${UI.icon('user-plus')} Assign to employee</button>`,
      }) +
        `<div class="banner plum mb">${UI.icon('landmark')}<div class="grow small">Statutory components (PF, professional tax, TDS) are shown for planning and calculated as estimates. Filing and challans come in a later phase.</div>${UI.badge('Later', 'plum')}</div>
        <div class="grid g3 mb">${cards}</div>
        <div class="grid g-side">
          ${UI.card({ title: 'Salary components', flush: true, body: compTable })}
          ${UI.card({ title: 'CTC calculator', body: `<div class="grid g2">${UI.field('Yearly CTC (INR)', '<input id="pr-calc-ctc" type="number" min="0" step="10000" value="480000">')}${UI.field('Employment type', UI.select('pr-calc-type', TYPES, 'Full time'))}</div><div id="pr-calc-out">${calcPreview(480000, 'Full time')}</div>` })}
        </div>`;
    },
    after(root) {
      labelTables(root);
      const ctc = root.querySelector('#pr-calc-ctc'), type = root.querySelector('#pr-calc-type'), out = root.querySelector('#pr-calc-out');
      if (ctc) { const upd = () => { out.innerHTML = calcPreview(ctc.value, type.value); App.icons(); }; ctc.addEventListener('input', upd); type.addEventListener('change', upd); }
    },
  });

  function structForm(s) {
    const isNew = !s;
    s = s || { id: 'SS' + (DB.salaryStructures.length + 1), name: '', components: ['BASIC'] };
    return `<form id="pr-struct-form" data-action="pr-save-struct" data-struct="${s.id}" data-new="${isNew ? 1 : ''}">
      ${UI.field('Structure name', `<input id="pr-struct-name" required value="${esc(s.name)}" placeholder="For example: Field staff">`)}
      <div class="field"><label>Components</label>${DB.salaryComponents.map(c => `<label class="payroll-comp"><input type="checkbox" name="comp" value="${c.id}" ${s.components.includes(c.id) ? 'checked' : ''}><span class="grow"><b>${esc(c.name)}</b> <span class="small muted">${esc(c.calc)}</span></span>${UI.badge(c.kind, c.kind === 'Earning' ? 'green' : 'red')}${c.later ? UI.badge('Later', 'plum') : ''}</label>`).join('')}</div>
    </form>`;
  }
  App.actionsFrom({
    'pr-edit-struct': el => { const s = DB.salaryStructures.find(x => x.id === el.dataset.struct); UI.modal({ title: `Edit ${s.name}`, body: structForm(s), foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="pr-struct-form">Save changes</button>` }); },
    'pr-new-struct': () => UI.modal({ title: 'New salary structure', body: structForm(null), foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="pr-struct-form">Create structure</button>` }),
    'pr-save-struct': form => {
      const comps = [...form.querySelectorAll('input[name=comp]:checked')].map(i => i.value);
      const name = form.querySelector('#pr-struct-name').value.trim() || 'Untitled structure';
      if (form.dataset.new) DB.salaryStructures.push({ id: form.dataset.struct, name, components: comps, employees: 0 });
      else Object.assign(DB.salaryStructures.find(x => x.id === form.dataset.struct), { name, components: comps });
      UI.simulate(form.dataset.new ? `Structure "${name}" created` : `Structure "${name}" updated`, () => App.refresh());
    },
    'pr-assign': el => {
      const e0 = DB.emp('S41');
      UI.modal({
        title: 'Assign salary structure', wide: true,
        body: `<form id="pr-assign-form" data-action="pr-save-assign"><div class="grid g2"><div>
            ${UI.field('Employee', UI.select('pr-as-emp', UI.empOptions(), e0.code))}
            ${UI.field('Salary structure', UI.select('pr-as-struct', DB.salaryStructures.map(s => ({ value: s.id, label: s.name })), el.dataset.struct || structFor(e0)))}
            ${UI.field('Yearly CTC (INR)', `<input id="pr-as-ctc" type="number" min="0" step="1000" value="${e0.ctc}">`)}
            ${UI.field('Effective from', `<input id="pr-as-from" type="date" value="2026-12-01">`, 'Arrears are added to the next payroll run if the date is in the past')}
          </div><div class="card" style="padding:14px;box-shadow:none"><div class="strong mb" style="margin-bottom:8px">Monthly preview</div><div id="pr-as-out">${calcPreview(e0.ctc, e0.type)}</div></div></div></form>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="pr-assign-form">Assign structure</button>`,
        onOpen(m) {
          const emp = m.querySelector('#pr-as-emp'), ctc = m.querySelector('#pr-as-ctc'), out = m.querySelector('#pr-as-out'), st2 = m.querySelector('#pr-as-struct');
          const type = () => ({ SS2: 'Contract', SS3: 'Intern' })[st2.value] || 'Full time';
          const upd = () => { out.innerHTML = calcPreview(ctc.value, type()); App.icons(); };
          emp.addEventListener('change', () => { const e = DB.emp(emp.value); ctc.value = e.ctc; if (!el.dataset.struct) st2.value = structFor(e); upd(); });
          ctc.addEventListener('input', upd); st2.addEventListener('change', upd);
        },
      });
    },
    'pr-save-assign': form => {
      const e = DB.emp(form.querySelector('#pr-as-emp').value);
      const s = DB.salaryStructures.find(x => x.id === form.querySelector('#pr-as-struct').value);
      if (structFor(e) !== s.id) { s.employees += 1; }
      e.ctc = Number(form.querySelector('#pr-as-ctc').value) || e.ctc;
      UI.simulate(`${s.name} assigned to ${e.name} from ${UI.date(form.querySelector('#pr-as-from').value || '2026-12-01')}`, () => App.refresh());
    },
  });
})();
