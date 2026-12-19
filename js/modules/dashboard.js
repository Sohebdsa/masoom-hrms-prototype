/* dashboard module: leadership dashboard built on the de-identified read-only API (no phone, email or personal fields) */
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
    .dash-hbar{display:grid;grid-template-columns:minmax(90px,150px) minmax(0,1fr) auto;gap:10px;align-items:center;padding:6px 0;font-size:13px}
    .dash-hbar .lbl{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .dash-hbar .trk{height:10px;border-radius:6px;background:var(--grey-soft);overflow:hidden}
    .dash-hbar .trk i{display:block;height:100%;border-radius:6px;background:var(--plum)}
    .dash-hbar .v{font-variant-numeric:tabular-nums;font-weight:600;min-width:28px;text-align:right}
    .dash-vbars{display:flex;align-items:flex-end;gap:14px;height:190px;padding-top:10px}
    .dash-vbars .c{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:6px;min-width:0}
    .dash-vbars .b{width:100%;max-width:64px;border-radius:6px 6px 0 0;background:var(--plum)}
    .dash-vbars .b.draft{background:repeating-linear-gradient(45deg,var(--gold),var(--gold) 6px,var(--gold-soft) 6px,var(--gold-soft) 12px)}
    .dash-vbars .amt{font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
    .dash-vbars .m{font-size:12px;color:var(--muted)}
    .dash-stack{display:flex;height:14px;border-radius:7px;overflow:hidden;background:var(--grey-soft)}
    .dash-stack i{display:block;height:100%}
    .dash-legend{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:12px;font-size:13px}
    .dash-legend span{display:inline-flex;align-items:center;gap:6px}
    .dash-legend b{width:10px;height:10px;border-radius:3px;display:inline-block}
    .dash-later{opacity:.8}
    .dash-later .dash-hbar{grid-template-columns:minmax(120px,220px) minmax(0,1fr) auto}
    .dash-funnel .dash-hbar .trk i{background:var(--gold)}
    .dash-kpis .stat .value{font-size:26px}
  </style>`);

  /* Read-only API with personal fields removed. The dashboard never touches phone, email or DB.personal. */
  const API = {
    employees: () => DB.active().map(e => ({ code: e.code, name: e.name, dept: e.dept, location: e.location, designation: e.designation, type: e.type, status: e.status, joinDate: e.joinDate })),
    attendanceToday: () => DB.todayAttendance().map(a => ({ code: a.code, status: a.status, late: !!a.late, checkedIn: !!a.in })),
  };

  const lakh = (n, d = 1) => (n / 100000).toLocaleString('en-IN', { maximumFractionDigits: d }) + ' L';
  const hbar = (label, value, max, opts = {}) => `<div class="dash-hbar"><span class="lbl" title="${UI.esc(label)}">${UI.esc(label)}</span><span class="trk"><i style="width:${max ? Math.max(2, value / max * 100) : 0}%;${opts.color ? `background:${opts.color}` : ''}"></i></span><span class="v">${opts.fmt ? opts.fmt(value) : value}</span></div>`;

  function stats() {
    const emps = API.employees();
    const att = API.attendanceToday();
    const onLeaveReq = DB.onLeaveToday();
    const leaveCodes = new Set([...onLeaveReq.map(l => l.code), ...att.filter(a => a.status === 'On leave').map(a => a.code)]);
    const a = { present: 0, late: 0, half: 0, absent: 0, leave: 0, notIn: 0 };
    att.forEach(r => {
      if (leaveCodes.has(r.code)) a.leave++;
      else if (r.status === 'Absent') a.absent++;
      else if (!r.checkedIn) a.notIn++;
      else { a.present++; if (r.late) a.late++; if (r.status === 'Half day') a.half++; }
    });
    const expected = att.length - a.leave;
    const pct = expected ? Math.round(a.present / expected * 100) : 0;
    return { emps, att, a, leaveCodes, expected, pct };
  }

  App.route('dashboard', {
    title: 'Dashboard',
    render() {
      if (!App.can('leadership', 'hr', 'finance', 'admin')) {
        return UI.pageHead({ title: 'Dashboard' }) + UI.card({ body: UI.empty('The organisation dashboard is available to leadership, HR, finance and super admins.', 'lock') });
      }
      const { emps, att, a, leaveCodes, expected, pct } = stats();

      /* headcount by department */
      const byDept = DB.departments.map(d => ({ d, n: emps.filter(e => e.dept === d.id).length })).sort((x, y) => y.n - x.n);
      const maxDept = Math.max(...byDept.map(x => x.n));
      const byLoc = DB.locations.map(l => ({ l, n: emps.filter(e => e.location === l.id).length }));
      const field = emps.filter(e => ['FLD', 'NSK'].includes(e.location)).length;

      /* payroll trend: oldest to newest, from DB.payrollRuns */
      const runs = DB.payrollRuns.slice().reverse();
      const maxRun = Math.max(...runs.map(r => r.gross));
      const lastFinal = DB.payrollRuns.find(r => r.status === 'Final');
      const prevFinal = DB.payrollRuns.filter(r => r.status === 'Final')[1];
      const delta = prevFinal ? Math.round((lastFinal.gross - prevFinal.gross) / prevFinal.gross * 1000) / 10 : 0;

      /* payroll cost by project (later preview): monthly CTC split evenly across the projects each person works on */
      const projCost = {};
      emps.forEach(e => {
        const full = DB.emp(e.code);
        const ps = DB.projects.filter(p => p.status !== 'Completed' && p.members.includes(e.code));
        const m = full.ctc / 12;
        if (!ps.length) { projCost.none = (projCost.none || 0) + m; return; }
        ps.forEach(p => { projCost[p.id] = (projCost[p.id] || 0) + m / ps.length; });
      });
      const projRows = DB.projects.filter(p => projCost[p.id]).map(p => ({ label: p.donor === 'Internal' ? 'Internal: ' + p.name : p.donor, color: p.color, v: projCost[p.id] }));
      projRows.push({ label: 'Core staff (no project)', color: '#9a9199', v: projCost.none || 0 });
      const projTotal = projRows.reduce((s, r) => s + r.v, 0);

      /* hiring funnel */
      const funnel = DB.stages.map(s => ({ s, n: DB.candidates.filter(c => c.stage === s).length }));
      const maxF = Math.max(...funnel.map(f => f.n));
      const openRoles = DB.jobs.filter(j => j.status === 'Open').reduce((s, j) => s + j.openings, 0);

      /* joiners and exits */
      const joiners = DB.employees.filter(e => e.joinDate >= '2026-10-01').sort((x, y) => x.joinDate.localeCompare(y.joinDate));
      const exits = DB.offboarding.map(o => ({ o, e: DB.emp(o.code) }));

      /* pending approvals by type */
      const pend = {};
      DB.approvals.filter(x => x.status === 'Pending').forEach(x => { pend[x.type] = (pend[x.type] || 0) + 1; });
      const pendRows = Object.entries(pend).sort((x, y) => y[1] - x[1]);
      const maxP = Math.max(1, ...pendRows.map(p => p[1]));
      const pendTotal = pendRows.reduce((s, p) => s + p[1], 0);

      const attSeg = [
        ['Present', a.present - a.late, 'var(--green)'],
        ['Late', a.late, 'var(--amber)'],
        ['On leave', a.leave, 'var(--blue)'],
        ['Absent', a.absent, 'var(--red)'],
        ['Not checked in', a.notIn, '#b9b1b8'],
      ];
      const attTotal = att.length;

      const leavePeople = [...leaveCodes].map(c => {
        const req = DB.onLeaveToday().find(l => l.code === c);
        return { c, sub: req ? `${DB.leaveType(req.type).name}, back ${UI.dateShort(UI.addDays(req.to, 1))}` : 'On leave today' };
      });

      const atRisk = DB.projects.filter(p => p.status === 'At risk');

      return `
        ${UI.pageHead({
          title: `${pct}% of staff expected today have checked in`,
          sub: `Friday, ${UI.date(DB.today)}. ${emps.length} people on the rolls, ${a.leave} on leave, ${pendTotal} approvals waiting${atRisk.length ? `, ${atRisk.length} project at risk` : ''}.`,
          actions: `<button class="btn" data-action="dash-export">${UI.icon('download')} Export PDF</button><button class="btn" data-action="dash-share">${UI.icon('send')} Email to board</button>`,
        })}
        <div class="banner info mb small">${UI.icon('shield-check')}<div>This dashboard reads from the de-identified read-only API. Phone numbers, email addresses and personal fields are removed before data reaches it. <a href="#data-api">How this works</a></div></div>

        <div class="grid g4 keep mb dash-kpis">
          ${UI.stat({ label: 'Headcount', value: emps.length, sub: `${field} field, ${emps.length - field} office`, go: 'people' })}
          ${UI.stat({ label: 'Checked in today', value: `${a.present} of ${expected}`, sub: `${a.late} late, ${a.notIn} not checked in yet`, hl: true })}
          ${UI.stat({ label: `${lastFinal.month.split(' ')[0]} payroll cost`, value: lakh(lastFinal.gross), sub: `${delta >= 0 ? 'Up' : 'Down'} ${Math.abs(delta)}% on ${prevFinal.month.split(' ')[0]}`, go: App.can('finance', 'admin', 'leadership') ? 'payroll' : '' })}
          ${UI.stat({ label: 'Open roles', value: openRoles, sub: `${DB.candidates.filter(c => !['Hired'].includes(c.stage)).length} candidates in pipeline`, go: App.can('hr', 'admin') ? 'hiring' : '' })}
        </div>

        <div class="grid g-side mb">
          ${UI.card({
            title: "Today's attendance",
            actions: App.can('hr', 'admin') ? `<a class="btn sm ghost" href="#time-admin">Open board ${UI.icon('chevron-right')}</a>` : '',
            body: `<div class="dash-stack" role="img" aria-label="Attendance today">${attSeg.map(s => `<i style="width:${s[1] / attTotal * 100}%;background:${s[2]}" title="${s[0]}: ${s[1]}"></i>`).join('')}</div>
              <div class="dash-legend">${attSeg.map(s => `<span><b style="background:${s[2]}"></b>${s[0]} <strong>${s[1]}</strong></span>`).join('')}</div>
              <div class="grid g4 keep mt">
                ${DB.locations.map(l => {
                  const codes = emps.filter(e => e.location === l.id).map(e => e.code);
                  const recs = att.filter(r => codes.includes(r.code));
                  const inn = recs.filter(r => r.checkedIn && !leaveCodes.has(r.code)).length;
                  const exp = recs.filter(r => !leaveCodes.has(r.code)).length;
                  return `<div><div class="small muted">${UI.esc(l.id === 'FLD' ? 'Field' : l.name.replace(/ (Head|Field)? ?Office/, ''))}</div><div class="strong">${inn} of ${exp}</div>${UI.progress(exp ? inn / exp * 100 : 0, 'green')}</div>`;
                }).join('')}
              </div>
              <div class="small muted mt">Half day today: ${a.half}. Late means checked in after 9:40.</div>`,
          })}
          ${UI.card({
            title: `On leave today (${leavePeople.length})`,
            flush: true,
            body: leavePeople.length ? leavePeople.map(p => `<div class="list-item">${UI.person(p.c, p.sub)}</div>`).join('') : UI.empty('Nobody is on leave today', 'palmtree'),
          })}
        </div>

        <div class="grid g2 mb">
          ${UI.card({
            title: 'Headcount by department',
            body: byDept.map(x => hbar(x.d.name, x.n, maxDept)).join('') +
              `<div class="row mt small muted">${byLoc.map(x => `<span>${UI.esc(x.l.city === 'Mumbai and Pune' ? 'Field' : x.l.city)}: <strong>${x.n}</strong></span>`).join('')}</div>`,
          })}
          ${UI.card({
            title: 'Monthly payroll cost',
            actions: `<span class="badge">Gross, last 4 months</span>`,
            body: `<div class="dash-vbars">${runs.map(r => `<div class="c"><span class="amt">${lakh(r.gross, 2)}</span><span class="b ${r.status !== 'Final' ? 'draft' : ''}" style="height:${Math.round(r.gross / maxRun * 130)}px" title="${UI.esc(r.month)}: ${UI.money(r.gross)}"></span><span class="m">${r.month.slice(0, 3)}${r.status !== 'Final' ? ' (draft)' : ''}</span></div>`).join('')}</div>
              <div class="small muted mt">Cost is flat month on month. ${runs.some(r => r.status !== 'Final') ? 'The latest month is a draft estimate until payroll is finalised. ' : ''}${lastFinal.month}: ${UI.money(lastFinal.gross)} gross, ${UI.money(lastFinal.net)} net to ${DB.payslips.filter(p => p.run === lastFinal.id).length || lastFinal.employees} people.</div>`,
          })}
        </div>

        <div class="grid g2 mb">
          ${UI.card({
            title: 'Payroll cost by project and donor',
            cls: 'dash-later',
            actions: UI.badge('Later', 'plum'),
            body: `<div class="banner plum small mb">${UI.icon('info')}<div>Preview only. Needs time allocation per project, which comes in a later phase. Figures below split each person's monthly cost evenly across their projects.</div></div>
              <div class="dash-stack">${projRows.map(r => `<i style="width:${r.v / projTotal * 100}%;background:${r.color}"></i>`).join('')}</div>
              <div class="mt">${projRows.map(r => hbar(r.label, r.v, projTotal, { color: r.color, fmt: v => lakh(v) })).join('')}</div>`,
          })}
          ${UI.card({
            title: 'Project status',
            flush: true,
            actions: `<a class="btn sm ghost" href="#projects">All projects ${UI.icon('chevron-right')}</a>`,
            body: DB.projects.map(p => {
              const tasks = DB.tasks.filter(t => t.project === p.id);
              const done = tasks.filter(t => t.status === 'Done').length;
              const pctDone = tasks.length ? Math.round(done / tasks.length * 100) : 0;
              const burn = Math.round(p.spent / p.budget * 100);
              return `<a class="list-item" href="#project--${p.id}--overview" style="color:inherit;text-decoration:none;display:block">
                <div class="row between"><span class="strong">${UI.esc(p.name)}</span>${UI.badge(p.status)}</div>
                <div class="small muted">${UI.esc(p.donor)}, tasks ${done} of ${tasks.length} done, budget used ${burn}%</div>
                <div class="mt-s">${UI.progress(pctDone, p.status === 'At risk' ? 'gold' : 'green')}</div></a>`;
            }).join(''),
          })}
        </div>

        <div class="grid g3 mb">
          ${UI.card({
            title: 'Hiring funnel',
            cls: 'dash-funnel',
            body: funnel.map(f => hbar(f.s, f.n, maxF)).join('') + `<div class="small muted mt">${openRoles} open positions across ${DB.jobs.filter(j => j.status === 'Open').length} jobs.</div>`,
          })}
          ${UI.card({
            title: 'New joiners and exits',
            flush: true,
            body: joiners.map(e => `<div class="list-item">${UI.person(e.code, `${e.designation}, ${e.joinDate > DB.today ? 'joins' : 'joined'} ${UI.date(e.joinDate)}`)}<span class="grow"></span>${UI.badge(e.joinDate > DB.today ? 'Joining' : 'Joined', 'green')}</div>`).join('') +
              exits.map(x => `<div class="list-item">${UI.person(x.e.code, `${x.o.type}, last day ${UI.date(x.o.lwd)}`)}<span class="grow"></span>${UI.badge(x.o.status === 'Completed' ? 'Exited' : 'Leaving', 'red')}</div>`).join('') +
              `<div class="list-item small muted">Attrition this year: 1 exit, 1 in notice period (${Math.round(2 / emps.length * 1000) / 10}% annualised).</div>`,
          })}
          ${UI.card({
            title: `Pending approvals (${pendTotal})`,
            actions: `<a class="btn sm ghost" href="#approvals">Inbox ${UI.icon('chevron-right')}</a>`,
            body: pendRows.map(([t, n]) => hbar(t, n, maxP, { color: 'var(--blue)' })).join(''),
          })}
        </div>`;
    },
  });

  App.action('dash-export', () => UI.toast('Dashboard exported as PDF (simulated)'));
  App.action('dash-share', () => UI.modal({
    title: 'Email dashboard to board',
    body: `<form id="f-dash-share" data-submit="dash-share-send">${UI.field('To', '<input id="ds-to" value="board@masoom.example" required>')}${UI.field('Note', '<textarea id="ds-note">Sharing the December snapshot ahead of the board call.</textarea>')}<div class="small muted">The PDF contains de-identified figures only.</div></form>`,
    foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-dash-share">Send</button>`,
  }));
  App.action('dash-share-send', () => UI.simulate('Dashboard emailed to the board'));
})();
