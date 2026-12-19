/* Claims module: employee reimbursements, manager approval, finance payout. All simulated. */
(function () {
  if (!document.getElementById('claims-css')) {
    document.head.insertAdjacentHTML('beforeend', `<style id="claims-css">
      .claims-item{padding:14px 16px;border-bottom:1px solid var(--line);cursor:pointer}
      .claims-item:last-child{border-bottom:0}
      .claims-item:hover{background:var(--panel-2)}
      .claims-tl{display:flex;align-items:flex-start;margin-top:12px}
      .claims-tl .s{flex:1;display:flex;flex-direction:column;align-items:center;text-align:center;position:relative;font-size:12px;color:var(--muted);gap:4px}
      .claims-tl .s::before{content:"";position:absolute;top:9px;right:50%;width:100%;height:2px;background:var(--line);z-index:0}
      .claims-tl .s:first-child::before{display:none}
      .claims-tl .s .dot{width:20px;height:20px;border-radius:50%;border:2px solid var(--line);background:var(--panel);display:grid;place-items:center;position:relative;z-index:1}
      .claims-tl .s.done{color:var(--ink)}
      .claims-tl .s.done .dot{background:var(--green);border-color:var(--green);color:#fff}
      .claims-tl .s.done::before,.claims-tl .s.cur::before{background:var(--green)}
      .claims-tl .s.cur{color:var(--amber);font-weight:600}
      .claims-tl .s.cur .dot{border-color:var(--amber);background:var(--amber-soft)}
      .claims-tl .s.bad{color:var(--red);font-weight:600}
      .claims-tl .s.bad .dot{border-color:var(--red);background:var(--red);color:#fff}
      .claims-tl .s .dot svg{width:12px;height:12px}
      .claims-bulk{position:sticky;bottom:12px;z-index:5;margin-top:14px;background:var(--plum);color:#fff;border-radius:12px;padding:12px 16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;box-shadow:0 8px 24px rgba(0,0,0,.2)}
      .claims-bulk .btn{border-color:rgba(255,255,255,.3)}
      .claims-tabs .tabs a{flex:none}
      @media (max-width:600px){.claims-bulk{padding:10px 12px}.claims-bulk .grow{flex-basis:100%}}
      .claims-file{border:2px dashed var(--line);border-radius:10px;padding:14px;text-align:center;color:var(--muted)}
      .claims-file input{margin-top:8px;max-width:100%}
    </style>`);
  }
  const esc = UI.esc;
  const STEPS = ['Submitted', 'Manager', 'Finance', 'Paid'];

  function labelTables(root) {
    root.querySelectorAll('table.stack').forEach(t => {
      const hs = [...t.querySelectorAll('thead th')].map(th => th.textContent.trim());
      t.querySelectorAll('tbody tr, tfoot tr').forEach(tr => [...tr.children].forEach((td, i) => { if (!td.dataset.l) td.dataset.l = hs[i] || ''; }));
    });
  }

  /* where a claim is in the flow: index of current step, and whether it was rejected */
  function stage(c) {
    if (c.status === 'Paid') return { cur: 4 };
    if (c.status === 'Approved') return { cur: 3 };
    if (c.status === 'Pending finance') return { cur: 2 };
    if (c.status === 'Rejected') return { cur: c.rejectedAt != null ? c.rejectedAt : (c.approver === 'S5' ? 2 : 1), bad: true };
    return { cur: 1 };
  }
  function timeline(c) {
    const g = stage(c);
    return `<div class="claims-tl">${STEPS.map((l, i) => {
      const cls = i < g.cur ? 'done' : i === g.cur ? (g.bad ? 'bad' : 'cur') : '';
      const ic = cls === 'done' ? UI.icon('check') : cls === 'bad' ? UI.icon('x') : '';
      const label = cls === 'bad' ? 'Rejected' : l;
      return `<div class="s ${cls}"><span class="dot">${ic}</span><span>${label}</span></div>`;
    }).join('')}</div>`;
  }
  const statusText = c => c.status === 'Approved' ? 'Approved, to be paid' : c.status;
  const badge = c => UI.badge(statusText(c), c.status === 'Pending manager' || c.status === 'Pending finance' ? 'amber' : c.status === 'Approved' ? 'blue' : undefined);
  const projName = id => id ? (DB.project(id) || {}).name : '';

  function claimRow(c, showPerson) {
    return `<div class="claims-item" data-action="cl-view" data-id="${c.id}" role="button" tabindex="0">
      <div class="row between" style="align-items:flex-start">
        <div class="grow">${showPerson ? UI.person(c.code, `${c.id}, ${c.category}`, { nolink: true }) : `<div class="strong">${esc(c.category)}</div><div class="small muted">${esc(c.id)}, ${UI.date(c.date)}${c.project ? ', ' + esc(projName(c.project)) : ''}</div>`}</div>
        <div class="right"><div class="strong">${UI.money(c.amount)}</div>${badge(c)}</div>
      </div>
      <div class="small mt-s">${esc(c.desc)}</div>
      ${timeline(c)}
      ${c.status === 'Rejected' && c.note ? `<div class="small mt-s" style="color:var(--red)">${UI.icon('message-square', 'ic-sm')} ${esc(c.note)}</div>` : ''}
      ${c.payWith ? `<div class="small muted mt-s">${UI.icon('banknote', 'ic-sm')} ${c.status === 'Paid' ? 'Paid with' : 'Will be paid with'} ${esc(c.payWith)}</div>` : ''}
    </div>`;
  }

  const teamOf = code => DB.reports(code).map(e => e.code);
  const hasTeam = () => teamOf(App.me.code).length > 0;

  /* ================= claims (employee and manager) ================= */
  App.route('claims', {
    title: 'Reimbursements',
    render(params) {
      const me = App.me;
      const tab = params[0] === 'team' && hasTeam() ? 'team' : 'mine';
      const mine = DB.claims.filter(c => c.code === me.code);
      const team = teamOf(me.code);
      const teamClaims = DB.claims.filter(c => team.includes(c.code));
      const toAct = teamClaims.filter(c => c.status === 'Pending manager');
      const pend = mine.filter(c => /Pending/.test(c.status));
      const toPay = mine.filter(c => c.status === 'Approved');
      const paid = mine.filter(c => c.status === 'Paid');
      const sum = a => a.reduce((s, c) => s + c.amount, 0);
      const tabs = hasTeam() ? UI.tabs([{ id: 'mine', label: 'My claims', href: '#claims', count: mine.length }, { id: 'team', label: 'Team claims', href: '#claims--team', count: toAct.length || null }], tab) : '';
      const head = UI.pageHead({
        title: 'Reimbursements', sub: 'Claim money you spent on work. Approved claims are paid with your next salary.',
        actions: `${App.role === 'finance' || App.role === 'admin' ? `<a class="btn" href="#claims-payout">${UI.icon('hand-coins')} Claims payout</a>` : ''}<button class="btn primary" data-action="cl-new">${UI.icon('plus')} New claim</button>`,
      });
      if (tab === 'team') {
        const filterSeg = UI.seg('cl-team-seg', [{ id: 'act', label: `Needs my approval (${toAct.length})` }, { id: 'all', label: 'All team claims' }], 'act');
        const actList = toAct.map(c => `<div class="claims-item" style="cursor:default">
            <div class="row between" style="align-items:flex-start"><div class="grow">${UI.person(c.code, `${c.id}, ${c.category}, ${UI.date(c.date)}`)}</div><div class="right"><div class="strong">${UI.money(c.amount)}</div>${badge(c)}</div></div>
            <div class="small mt-s">${esc(c.desc)}</div>
            <div class="row small muted mt-s">${UI.icon('paperclip', 'ic-sm')} <a href="#" data-action="cl-receipt" data-id="${c.id}">${esc(c.receipt)}</a>${c.project ? `<span>${UI.icon('folder-kanban', 'ic-sm')} ${esc(projName(c.project))}</span>` : ''}</div>
            <div class="row mt-s"><button class="btn sm primary" data-action="cl-approve" data-id="${c.id}">${UI.icon('check', 'ic-sm')} Approve</button><button class="btn sm danger" data-action="cl-reject" data-id="${c.id}">${UI.icon('x', 'ic-sm')} Reject</button><button class="btn sm ghost" data-action="cl-view" data-id="${c.id}">Details</button></div>
          </div>`).join('');
        const allTable = UI.table([
          { label: 'Employee', render: c => UI.person(c.code, c.id) },
          { label: 'Category', key: 'category' },
          { label: 'Date', render: c => UI.date(c.date) },
          { label: 'Amount', cls: 'num', render: c => UI.money(c.amount) },
          { label: 'Status', render: c => badge(c) },
        ], teamClaims, { empty: 'No claims from your team yet' });
        return head + `<div class="claims-tabs">${tabs}</div>` +
          `<div class="grid g3 mb">
            ${UI.stat({ label: 'Waiting for you', value: toAct.length, sub: UI.money(sum(toAct)), hl: toAct.length > 0 })}
            ${UI.stat({ label: 'With finance', value: teamClaims.filter(c => c.status === 'Pending finance').length, sub: 'Approved by you' })}
            ${UI.stat({ label: 'Team claims this month', value: UI.money(sum(teamClaims.filter(c => c.date >= '2026-12-01'))) })}
          </div>
          <div class="toolbar">${filterSeg}</div>
          <div id="cl-team-act">${UI.card({ title: 'Needs my approval', flush: true, body: actList || UI.empty('All caught up. No claims waiting for you.', 'check-circle-2') })}</div>
          <div id="cl-team-all" style="display:none">${UI.card({ title: 'All team claims', flush: true, body: allTable })}</div>`;
      }
      return head + `<div class="claims-tabs">${tabs}</div>` +
        `<div class="grid g3 mb">
          ${UI.stat({ label: 'Pending approval', value: UI.money(sum(pend)), sub: `${pend.length} claim${pend.length === 1 ? '' : 's'}`, hl: pend.length > 0 })}
          ${UI.stat({ label: 'Approved, to be paid', value: UI.money(sum(toPay)), sub: toPay.length ? 'With December salary' : 'Nothing due' })}
          ${UI.stat({ label: 'Paid this year', value: UI.money(sum(paid)), sub: `${paid.length} claim${paid.length === 1 ? '' : 's'}` })}
        </div>
        <div class="grid g-side">
          ${UI.card({ title: 'My claims', flush: true, actions: `<button class="btn sm" data-action="cl-new">${UI.icon('plus', 'ic-sm')} New</button>`, body: mine.length ? mine.map(c => claimRow(c, false)).join('') : UI.empty('No claims yet. Spent money on work travel or supplies? Add a claim.', 'wallet') })}
          <div>
            ${UI.card({ title: 'How it works', body: `<div class="check"><span class="box">1</span><div class="t">Add a claim with the bill or receipt photo</div></div><div class="check"><span class="box">2</span><div class="t">Your manager approves it</div></div><div class="check"><span class="box">3</span><div class="t">Finance checks the bill</div></div><div class="check"><span class="box">4</span><div class="t">Paid with your next salary, or by bank transfer</div></div>` })}
            <div class="mt">${UI.card({ title: 'Policy limits', body: `<div class="dl-line"><span>Local conveyance</span><span class="small muted">Actuals, auto or bus</span></div><div class="dl-line"><span>Food during field visit</span><span class="small muted">Up to ${UI.money(300)} a day</span></div><div class="dl-line"><span>Internet and phone</span><span class="small muted">Up to ${UI.money(1000)} a month</span></div><div class="dl-line"><span>Over ${UI.money(10000)}</span><span class="small muted">Also needs Leadership</span></div>`, foot: `<a class="btn sm ghost" href="#documents">${UI.icon('library', 'ic-sm')} Travel and reimbursement policy</a>` })}</div>
          </div>
        </div>`;
    },
    after(root) {
      labelTables(root);
      const seg = root.querySelector('#cl-team-seg');
      if (seg) seg.addEventListener('click', ev => {
        const b = ev.target.closest('[data-seg]'); if (!b) return;
        root.querySelector('#cl-team-act').style.display = b.dataset.seg === 'act' ? '' : 'none';
        root.querySelector('#cl-team-all').style.display = b.dataset.seg === 'all' ? '' : 'none';
      });
      root.querySelectorAll('.claims-item[data-action]').forEach(el => el.addEventListener('keydown', ev => { if (ev.key === 'Enter') el.click(); }));
    },
  });

  function nextId() { const n = Math.max(...DB.claims.map(c => Number(c.id.split('-')[1]))) + 1; return 'CL-' + n; }
  function syncApproval(c, status) { DB.approvals.filter(a => a.type === 'Claim' && a.ref === c.id && a.status === 'Pending').forEach(a => { a.status = status; }); }

  App.actionsFrom({
    'cl-new': () => UI.modal({
      title: 'New reimbursement claim',
      body: `<form id="cl-form" data-action="cl-submit">
        <div class="grid g2">
          ${UI.field('Category', UI.select('cl-cat', DB.claimCategories, 'Local conveyance'))}
          ${UI.field('Amount (INR)', '<input id="cl-amt" type="number" min="1" step="1" required placeholder="0" inputmode="numeric">')}
          ${UI.field('Date of expense', `<input id="cl-date" type="date" required value="${DB.today}" max="${DB.today}">`)}
          ${UI.field('Project (optional)', UI.select('cl-proj', [{ value: '', label: 'No project' }].concat(DB.projects.filter(p => p.status !== 'Completed').map(p => ({ value: p.id, label: p.name }))), ''), 'Helps finance charge the cost to the right donor')}
        </div>
        ${UI.field('Description', '<textarea id="cl-desc" required placeholder="For example: auto fares to 3 night schools in Yerawada"></textarea>')}
        <div class="field"><label for="cl-file">Receipt or bill</label><div class="claims-file">${UI.icon('upload')}<div class="small">Photo or PDF, up to 5 MB</div><input id="cl-file" type="file" accept="image/*,.pdf"></div></div>
        <div class="small muted">Goes to ${esc((DB.emp(App.me.manager) || DB.emp('S1')).name)} for approval, then to finance.</div>
      </form>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="cl-form">${UI.icon('send')} Submit claim</button>`,
    }),
    'cl-submit': form => {
      const amt = Number(form.querySelector('#cl-amt').value);
      if (!amt || amt <= 0) { UI.toast('Enter an amount', 'alert-triangle'); return; }
      const file = form.querySelector('#cl-file').files[0];
      const approver = App.me.manager || 'S1';
      const c = {
        id: nextId(), code: App.me.code, category: form.querySelector('#cl-cat').value, amount: amt,
        date: form.querySelector('#cl-date').value || DB.today, project: form.querySelector('#cl-proj').value || null,
        desc: form.querySelector('#cl-desc').value.trim() || 'Work expense', receipt: file ? file.name : 'receipt_photo.jpg',
        status: 'Pending manager', approver, submitted: DB.today,
      };
      DB.claims.unshift(c);
      DB.approvals.unshift({ id: 'AP-' + (DB.approvals.length + 100), type: 'Claim', ref: c.id, from: c.code, approver, title: `${c.category} claim, ${UI.money(amt)}`, detail: c.desc, date: DB.today, status: 'Pending' });
      UI.simulate(`Claim ${c.id} sent to ${DB.emp(approver).name}`, () => App.go('claims'));
    },
    'cl-view': el => {
      const c = DB.claims.find(x => x.id === el.dataset.id);
      const appr = DB.emp(DB.emp(c.code).manager) || DB.emp('S1');
      const g = stage(c);
      const hist = [
        { t: 'Submitted', who: c.code, d: c.submitted || c.date, done: true },
        { t: 'Manager approval', who: appr.code, d: g.cur > 1 ? 'Approved' : g.bad && g.cur === 1 ? 'Rejected' : 'Waiting', done: g.cur > 1 },
        { t: 'Finance check', who: 'S5', d: g.cur > 2 ? 'Approved' : g.bad && g.cur === 2 ? 'Rejected' : g.cur === 2 ? 'Waiting' : 'Not yet', done: g.cur > 2 },
        { t: 'Paid', who: null, d: c.status === 'Paid' ? (c.payWith || 'Paid') : c.payWith ? 'With ' + c.payWith : 'Not yet', done: c.status === 'Paid' },
      ];
      UI.drawer({
        title: `Claim ${c.id}`,
        body: `${UI.person(c.code)}
          <div class="row between mt"><div style="font-size:26px;font-weight:800">${UI.money(c.amount)}</div>${badge(c)}</div>
          ${timeline(c)}
          <dl class="kv mt"><dt>Category</dt><dd>${esc(c.category)}</dd><dt>Date</dt><dd>${UI.date(c.date)}</dd><dt>Project</dt><dd>${c.project ? `<a href="#project--${c.project}">${esc(projName(c.project))}</a>` : '<span class="muted">None</span>'}</dd><dt>Description</dt><dd>${esc(c.desc)}</dd><dt>Receipt</dt><dd><a href="#" data-action="cl-receipt" data-id="${c.id}">${UI.icon('paperclip', 'ic-sm')} ${esc(c.receipt)}</a></dd></dl>
          ${c.note ? `<div class="banner mt" style="background:var(--red-soft)">${UI.icon('message-square')}<div class="small">${esc(c.note)}</div></div>` : ''}
          <h4 class="mt">History</h4>
          ${hist.map(h => `<div class="check ${h.done ? 'done' : ''}"><span class="box">${h.done ? UI.icon('check', 'ic-sm') : ''}</span><div class="grow"><div>${h.t}</div><div class="small muted">${h.who ? esc(DB.emp(h.who).name) + ', ' : ''}${/^\d{4}-/.test(h.d) ? UI.date(h.d) : esc(h.d)}</div></div></div>`).join('')}
          ${c.code === App.me.code && c.status === 'Pending manager' ? `<div class="row mt"><button class="btn danger" data-action="cl-withdraw" data-id="${c.id}">Withdraw claim</button></div>` : ''}
          ${c.status === 'Rejected' && c.code === App.me.code ? `<div class="row mt"><button class="btn primary" data-action="cl-new">Submit a new claim</button></div>` : ''}`,
      });
    },
    'cl-receipt': el => {
      const c = DB.claims.find(x => x.id === el.dataset.id);
      UI.modal({ title: c.receipt, body: `<div class="claims-file" style="padding:40px">${UI.icon(/\.pdf$/.test(c.receipt) ? 'file-text' : 'image')}<div class="mt-s strong">${esc(c.receipt)}</div><div class="small">Receipt preview (dummy file). Amount on bill: ${UI.money(c.amount)}, dated ${UI.date(c.date)}.</div></div>`, foot: `<button class="btn" data-close>Close</button><button class="btn" data-action="cl-dl">${UI.icon('download')} Download</button>` });
    },
    'cl-dl': () => UI.toast('Receipt downloaded (simulated)', 'download'),
    'cl-withdraw': el => {
      const i = DB.claims.findIndex(x => x.id === el.dataset.id);
      const c = DB.claims[i];
      syncApproval(c, 'Withdrawn');
      DB.claims.splice(i, 1);
      UI.closeDrawer();
      UI.simulate(`Claim ${c.id} withdrawn`, () => App.refresh());
    },
    'cl-approve': el => {
      const c = DB.claims.find(x => x.id === el.dataset.id);
      UI.simulate(`${c.id} approved, sent to finance`, () => {
        c.status = 'Pending finance'; c.approver = 'S5'; syncApproval(c, 'Approved');
        DB.approvals.unshift({ id: 'AP-' + (DB.approvals.length + 100), type: 'Claim', ref: c.id, from: c.code, approver: 'S5', title: `${c.category} claim, ${UI.money(c.amount)}`, detail: 'Manager approved, finance check', date: DB.today, status: 'Pending' });
        App.refresh();
      });
    },
    'cl-reject': el => {
      const c = DB.claims.find(x => x.id === el.dataset.id);
      UI.modal({
        title: `Reject ${c.id}`,
        body: `${UI.person(c.code, `${c.category}, ${UI.money(c.amount)}`)}<div class="mt"></div>${UI.field('Reason (shared with the employee)', '<textarea id="cl-reason" placeholder="For example: bill is not readable, please upload a clearer photo"></textarea>')}`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn danger" data-action="cl-reject-ok" data-id="${c.id}">Reject claim</button>`,
      });
    },
    'cl-reject-ok': el => {
      const c = DB.claims.find(x => x.id === el.dataset.id);
      const reason = (document.getElementById('cl-reason') || {}).value || 'Rejected';
      const at = c.status === 'Pending finance' ? 2 : 1;
      UI.simulate(`${c.id} rejected. ${DB.emp(c.code).name} has been told why.`, () => {
        c.rejectedAt = at; c.status = 'Rejected'; c.note = reason.trim() || 'Rejected'; syncApproval(c, 'Rejected');
        App.refresh();
      });
    },
  });

  /* ================= claims-payout (finance) ================= */
  const selected = new Set();
  App.route('claims-payout', {
    title: 'Claims payout',
    render(params) {
      if (!['finance', 'admin'].includes(App.role)) {
        return UI.pageHead({ title: 'Claims payout' }) + UI.card({ body: `<div class="empty">${UI.icon('lock')}<div class="mt-s strong">Restricted</div><div class="small mt-s">Claims payout is only available to the payroll team.</div><div class="mt"><a class="btn" href="#claims">Go to my claims</a></div></div>` });
      }
      const filter = ['finance', 'unpaid', 'paid'].includes(params[0]) ? params[0] : 'queue';
      const pf = DB.claims.filter(c => c.status === 'Pending finance');
      const un = DB.claims.filter(c => c.status === 'Approved');
      const paid = DB.claims.filter(c => c.status === 'Paid');
      const sum = a => a.reduce((s, c) => s + c.amount, 0);
      const list = filter === 'finance' ? pf : filter === 'unpaid' ? un : filter === 'paid' ? paid : pf.concat(un);
      [...selected].forEach(id => { if (!list.some(c => c.id === id)) selected.delete(id); });
      const allOn = list.length && list.every(c => selected.has(c.id));
      const tabs = UI.tabs([
        { id: 'queue', label: 'Queue', href: '#claims-payout', count: pf.length + un.length },
        { id: 'finance', label: 'Pending finance', href: '#claims-payout--finance', count: pf.length },
        { id: 'unpaid', label: 'Approved, unpaid', href: '#claims-payout--unpaid', count: un.length },
        { id: 'paid', label: 'Paid', href: '#claims-payout--paid', count: paid.length },
      ], filter);
      const selectable = filter !== 'paid';
      const table = list.length ? `<div class="table-wrap"><table class="stack" id="cl-pay-table"><thead><tr>${selectable ? `<th><input type="checkbox" id="cl-all" aria-label="Select all" ${allOn ? 'checked' : ''}></th>` : ''}<th>Employee</th><th>Claim</th><th>Project</th><th>Receipt</th><th class="num">Amount</th><th>Status</th><th class="num">Action</th></tr></thead><tbody>
        ${list.map(c => `<tr>${selectable ? `<td data-l="Select"><input type="checkbox" class="cl-sel" value="${c.id}" aria-label="Select ${c.id}" ${selected.has(c.id) ? 'checked' : ''}></td>` : ''}
          <td>${UI.person(c.code, DB.dept(DB.emp(c.code).dept).name)}</td>
          <td><div class="strong">${esc(c.category)}</div><div class="small muted">${esc(c.id)}, ${UI.date(c.date)}</div><div class="small">${esc(c.desc)}</div></td>
          <td>${c.project ? `<span class="small">${esc(projName(c.project))}</span><div class="small muted">${esc(DB.project(c.project).donor)}</div>` : '<span class="muted small">None</span>'}</td>
          <td><a href="#" class="small" data-action="cl-receipt" data-id="${c.id}">${UI.icon('paperclip', 'ic-sm')} View</a></td>
          <td class="num strong">${UI.money(c.amount)}</td>
          <td>${badge(c)}${c.payWith ? `<div class="small muted">${esc(c.payWith)}</div>` : ''}</td>
          <td class="num">${c.status === 'Pending finance' ? `<div class="row" style="justify-content:flex-end"><button class="btn sm" data-action="cl-fin-approve" data-id="${c.id}">${UI.icon('check', 'ic-sm')} Approve</button><button class="btn sm danger" data-action="cl-reject" data-id="${c.id}" aria-label="Reject ${c.id}">${UI.icon('x', 'ic-sm')}</button></div>` : c.status === 'Approved' ? `<button class="btn sm" data-action="cl-mark-paid" data-id="${c.id}">Mark paid</button>` : `<button class="btn sm ghost" data-action="cl-view" data-id="${c.id}">Details</button>`}</td>
        </tr>`).join('')}
        </tbody><tfoot><tr class="payroll-total" style="font-weight:700">${selectable ? '<td></td>' : ''}<td data-l="Claims">Total, ${list.length}</td><td></td><td></td><td></td><td class="num" data-l="Total amount">${UI.money(sum(list))}</td><td></td><td></td></tr></tfoot></table></div>`
        : UI.empty(filter === 'paid' ? 'No paid claims yet' : 'Queue is clear. Nothing waiting for finance.', 'check-circle-2');
      const sel = list.filter(c => selected.has(c.id));
      const bulk = selectable && list.length ? `<div class="claims-bulk" id="cl-bulk"><div class="grow"><b id="cl-sel-count">${sel.length}</b> selected, <b id="cl-sel-total">${UI.money(sum(sel))}</b></div>
          <button class="btn gold sm" data-action="cl-bulk-payroll" ${sel.length ? '' : 'disabled'}>${UI.icon('banknote', 'ic-sm')} Add to December payroll</button>
          <button class="btn sm" data-action="cl-bulk-paid" ${sel.length ? '' : 'disabled'}>${UI.icon('check-check', 'ic-sm')} Mark paid</button></div>` : '';
      return UI.pageHead({
        title: 'Claims payout', sub: 'Check bills, approve claims and pay them with salary or by bank transfer.',
        actions: `<button class="btn" data-action="cl-export">${UI.icon('file-spreadsheet')} Export</button><a class="btn" href="#payroll-run--PR-2026-12--0">${UI.icon('banknote')} December payroll</a>`,
      }) +
        `<div class="grid g4 keep mb">
          ${UI.stat({ label: 'Pending finance check', value: UI.money(sum(pf)), sub: `${pf.length} claims`, hl: pf.length > 0, go: 'claims-payout--finance' })}
          ${UI.stat({ label: 'Approved, unpaid', value: UI.money(sum(un)), sub: `${un.length} claims`, go: 'claims-payout--unpaid' })}
          ${UI.stat({ label: 'In December payroll', value: UI.money(sum(un.filter(c => c.payWith === 'December 2026 payroll'))), sub: 'Paid on 31 Dec' })}
          ${UI.stat({ label: 'Paid so far', value: UI.money(sum(paid)), sub: `${paid.length} claim${paid.length === 1 ? '' : 's'}`, go: 'claims-payout--paid' })}
        </div>` + `<div class="claims-tabs">${tabs}</div>` + UI.card({ flush: true, body: table }) + bulk;
    },
    after(root) {
      labelTables(root);
      const upd = () => {
        const list = [...root.querySelectorAll('.cl-sel')];
        const on = list.filter(i => i.checked);
        const tot = on.reduce((s, i) => s + DB.claims.find(c => c.id === i.value).amount, 0);
        const cnt = root.querySelector('#cl-sel-count'); if (cnt) cnt.textContent = on.length;
        const t = root.querySelector('#cl-sel-total'); if (t) t.textContent = UI.money(tot);
        root.querySelectorAll('#cl-bulk button').forEach(b => { b.disabled = !on.length; });
        const all = root.querySelector('#cl-all'); if (all) all.checked = list.length && on.length === list.length;
      };
      root.querySelectorAll('.cl-sel').forEach(i => i.addEventListener('change', () => { i.checked ? selected.add(i.value) : selected.delete(i.value); upd(); }));
      const all = root.querySelector('#cl-all');
      if (all) all.addEventListener('change', () => { root.querySelectorAll('.cl-sel').forEach(i => { i.checked = all.checked; all.checked ? selected.add(i.value) : selected.delete(i.value); }); upd(); });
    },
  });

  App.actionsFrom({
    'cl-export': () => UI.toast('Claims exported to Excel (simulated)', 'download'),
    'cl-fin-approve': el => {
      const c = DB.claims.find(x => x.id === el.dataset.id);
      UI.simulate(`${c.id} approved, added to December payroll`, () => { c.status = 'Approved'; c.payWith = 'December 2026 payroll'; syncApproval(c, 'Approved'); App.refresh(); });
    },
    'cl-mark-paid': el => {
      const c = DB.claims.find(x => x.id === el.dataset.id);
      UI.simulate(`${c.id} marked paid by bank transfer`, () => { c.status = 'Paid'; c.payWith = `Bank transfer on ${UI.date(DB.today)}`; selected.delete(c.id); App.refresh(); });
    },
    'cl-bulk-payroll': () => {
      const list = DB.claims.filter(c => selected.has(c.id));
      if (!list.length) return UI.toast('Select at least one claim', 'alert-triangle');
      const tot = list.reduce((s, c) => s + c.amount, 0);
      UI.modal({
        title: 'Add to December payroll',
        body: `<p>${list.length} claim${list.length === 1 ? '' : 's'} totalling <b>${UI.money(tot)}</b> will be approved and paid as reimbursements with December salary on ${UI.date('2026-12-31')}.</p><div class="mt">${list.map(c => `<div class="dl-line"><span>${esc(DB.emp(c.code).name)}, ${esc(c.id)}</span><span>${UI.money(c.amount)}</span></div>`).join('')}</div>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn gold" data-action="cl-bulk-payroll-ok">${UI.icon('banknote')} Add to payroll</button>`,
      });
    },
    'cl-bulk-payroll-ok': () => {
      const list = DB.claims.filter(c => selected.has(c.id));
      UI.simulate(`${list.length} claim${list.length === 1 ? "" : "s"} added to December payroll`, () => {
        list.forEach(c => { c.status = 'Approved'; c.payWith = 'December 2026 payroll'; syncApproval(c, 'Approved'); });
        selected.clear(); App.refresh();
      });
    },
    'cl-bulk-paid': () => {
      const list = DB.claims.filter(c => selected.has(c.id));
      if (!list.length) return UI.toast('Select at least one claim', 'alert-triangle');
      const tot = list.reduce((s, c) => s + c.amount, 0);
      UI.modal({
        title: 'Mark as paid',
        body: `<p>Mark ${list.length} claim${list.length === 1 ? '' : 's'} (${UI.money(tot)}) as paid outside payroll.</p>${UI.field('Payment reference', '<input id="cl-ref" value="NEFT batch 18-12-A">')}${UI.field('Paid on', `<input id="cl-paid-on" type="date" value="${DB.today}">`)}`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" data-action="cl-bulk-paid-ok">${UI.icon('check-check')} Mark paid</button>`,
      });
    },
    'cl-bulk-paid-ok': () => {
      const list = DB.claims.filter(c => selected.has(c.id));
      const on = (document.getElementById('cl-paid-on') || {}).value || DB.today;
      UI.simulate(`${list.length} claim${list.length === 1 ? "" : "s"} marked paid. Employees notified by email.`, () => {
        list.forEach(c => { c.status = 'Paid'; c.payWith = `Bank transfer on ${UI.date(on)}`; syncApproval(c, 'Approved'); });
        selected.clear(); App.refresh();
      });
    },
  });
})();
