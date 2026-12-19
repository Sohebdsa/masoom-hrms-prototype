/* performance module: performance (my KRAs and KPIs, self review, my team reviews), review--CODE (manager rating), review-cycles (HR cycles). Simulated. */
(function () {
  document.head.insertAdjacentHTML('beforeend', `<style>
    .perf-kpi{display:grid;grid-template-columns:minmax(0,2.2fr) minmax(0,.8fr) minmax(0,1fr) auto minmax(0,1.8fr);gap:8px 14px;align-items:center;padding:12px 16px;border-bottom:1px solid var(--line)}
    .perf-kpi:last-child{border-bottom:0}
    .perf-kpi.head{background:var(--panel-2);font-size:12px;color:var(--muted);font-weight:600;padding-block:8px}
    .perf-kpi input,.perf-kpi textarea{width:100%}
    .perf-kpi textarea{min-height:38px;height:38px}
    .perf-rv{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1.2fr) minmax(0,1.6fr);gap:10px 16px;padding:14px 16px;border-bottom:1px solid var(--line)}
    .perf-rv:last-child{border-bottom:0}
    .perf-rv.head{background:var(--panel-2);font-size:12px;color:var(--muted);font-weight:600;padding-block:8px}
    .perf-rv textarea{width:100%;min-height:38px;height:38px}
    .perf-lbl{display:none;font-size:12px;color:var(--muted)}
    .perf-pills{display:inline-flex;gap:4px}
    .perf-pills button{width:32px;height:32px;border-radius:50%;border:1px solid var(--line);background:var(--panel);color:var(--ink);font:inherit;font-weight:600;cursor:pointer}
    .perf-pills button:hover{border-color:var(--primary)}
    .perf-pills button.on{background:var(--primary);border-color:var(--primary);color:var(--primary-ink)}
    .perf-pills.ro button{cursor:default;width:26px;height:26px;font-size:12px}
    .perf-pills.ro button.on{background:var(--gold);border-color:var(--gold);color:#2b1a00}
    .perf-score{font-size:34px;font-weight:700;line-height:1}
    .perf-legend{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:var(--muted)}
    .perf-cyc{padding:16px;border-bottom:1px solid var(--line)}
    .perf-cyc:last-child{border-bottom:0}
    .perf-prog{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 24px;margin-top:12px}
    .perf-wt{display:inline-block;min-width:44px;text-align:center}
    .perf-hero .row{row-gap:6px}
    @media (max-width:760px){
      .perf-kpi,.perf-rv{grid-template-columns:minmax(0,1fr)}
      .perf-kpi.head,.perf-rv.head{display:none}
      .perf-lbl{display:block}
      .perf-prog{grid-template-columns:minmax(0,1fr)}
    }
  </style>`);

  const esc = UI.esc;
  const RATING = ['', 'Below expectations', 'Needs improvement', 'Meets expectations', 'Exceeds expectations', 'Outstanding'];
  const CUR = () => DB.reviewCycles.find(c => c.status !== 'Closed' && c.status !== 'Scheduled') || DB.reviewCycles[0];

  /* label stacked table cells on phones */
  function labelTables(root) {
    root.querySelectorAll('table.stack').forEach(t => {
      const hs = [...t.querySelectorAll('thead th')].map(th => th.textContent.trim());
      t.querySelectorAll('tbody tr').forEach(tr => [...tr.children].forEach((td, i) => td.setAttribute('data-l', hs[i] || '')));
    });
  }

  /* ---------- KRA templates for people without seeded KRAs ---------- */
  const TPL = {
    PROG: [['Program delivery', 40, [['Night schools visited per month', '10', '9'], ['Learner attendance in assigned schools', '80%', '78%']]], ['Community engagement', 25, [['Parent meetings held', '8', '9'], ['New learners enrolled', '40', '36']]], ['Data and reporting', 25, [['Monthly reports on time', '6 of 6', '6 of 6']]], ['Learning and growth', 10, [['Complete FLN certification course', 'Done', 'Done']]]],
    TT: [['Teacher training delivery', 40, [['Workshops delivered', '8', '8'], ['Teachers trained', '30', '27']]], ['Classroom observation', 30, [['Observations with feedback', '40', '44']]], ['Content', 20, [['Worksheets created or revised', '12', '10']]], ['Learning and growth', 10, [['Peer learning sessions attended', '4', '4']]]],
    ME: [['Data quality', 35, [['Assessment data cleaned within 7 days', '95%', '92%']]], ['Analysis and reports', 35, [['Dashboards and reports delivered', '6', '6'], ['Donor report annexures on time', '100%', '100%']]], ['Tools', 20, [['Survey forms built and tested', '5', '4']]], ['Learning and growth', 10, [['Training course completed', '1', '1']]]],
    HR: [['People operations', 40, [['Onboarding completed within 7 days', '90%', '94%'], ['Payroll inputs on time', '6 of 6', '6 of 6']]], ['Hiring', 25, [['Positions closed within 45 days', '80%', '70%']]], ['Compliance', 25, [['Policy acknowledgements collected', '100%', '92%']]], ['Learning and growth', 10, [['POSH refresher completed', 'Done', 'Done']]]],
    FIN: [['Accounts', 40, [['Month end close within 5 days', '6 of 6', '5 of 6'], ['Vendor payments on time', '95%', '97%']]], ['Payroll', 30, [['Payroll errors', '0', '1']]], ['Donor compliance', 20, [['Utilisation certificates on time', '100%', '100%']]], ['Learning and growth', 10, [['GST update training', 'Done', 'Done']]]],
    TECH: [['Product delivery', 40, [['Planned features shipped', '10', '9'], ['Bugs fixed within SLA', '90%', '93%']]], ['Reliability', 30, [['App uptime', '99%', '99.4%']]], ['Support', 20, [['Field staff tickets resolved in 2 days', '85%', '88%']]], ['Learning and growth', 10, [['Security training', 'Done', 'Done']]]],
    PART: [['Donor relations', 40, [['Donor visits hosted', '6', '7'], ['Renewals secured', '3', '3']]], ['Reporting', 30, [['Donor reports submitted on time', '100%', '100%']]], ['New partnerships', 20, [['Proposals submitted', '8', '6']]], ['Learning and growth', 10, [['CSR law refresher', 'Done', 'Done']]]],
    COMM: [['Storytelling', 40, [['Stories published', '24', '26'], ['Newsletter issues', '6', '6']]], ['Reach', 30, [['Social media followers growth', '15%', '12%']]], ['Events', 20, [['Annual day support delivered', 'Done', 'Done']]], ['Learning and growth', 10, [['Design course completed', 'Done', 'In progress']]]],
    LEAD: [['Strategy', 30, [['Annual plan milestones met', '90%', '85%']]], ['Fundraising', 30, [['Funds raised vs plan', '100%', '94%']]], ['People', 25, [['Staff attrition below', '12%', '9%']]], ['Governance', 15, [['Board meetings held', '4', '4']]]],
  };
  const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7);

  function krasFor(code) {
    if (DB.kras[code]) return DB.kras[code];
    const e = DB.emp(code); if (!e) return [];
    const tpl = TPL[e.dept === 'TT' ? 'TT' : e.dept] || TPL.PROG;
    const row = DB.reviews.find(r => r.code === code && r.cycle === CUR().id);
    const hasSelf = row && ['Submitted', 'In progress'].includes(row.self);
    const mgrDone = row && row.mgr === 'Done';
    let n = hash(code);
    const rate = () => { n = (n * 17 + 11) % 101; return 3 + (n % 3 === 0 ? 1 : 0) + (n % 7 === 0 ? 1 : 0) - (n % 11 === 0 ? 1 : 0); };
    let kras = tpl.map(([kra, weight, kpis]) => ({ kra, weight, kpis: kpis.map(([kpi, target, actual]) => { const s = hasSelf ? rate() : null; return { kpi, target, actual, self: s, mgr: mgrDone ? Math.max(1, Math.min(5, s + (n % 2 ? 0 : -1))) : null }; }) }));
    if (DB.reports(code).length) {
      kras = kras.map(k => ({ ...k, weight: Math.round(k.weight * 0.8 / 5) * 5 }));
      const sum = kras.reduce((s, k) => s + k.weight, 0);
      kras.splice(1, 0, { kra: 'Team leadership', weight: 100 - sum, kpis: [{ kpi: 'Team members with monthly check ins', target: '100%', actual: '90%', self: hasSelf ? 4 : null, mgr: mgrDone ? 4 : null }] });
    }
    if (row && row.self === 'In progress') kras.forEach((k, i) => { if (i >= 2) k.kpis.forEach(p => { p.self = null; }); });
    DB.kras[code] = kras;
    return kras;
  }
  function score(kras, key) {
    let w = 0, s = 0;
    kras.forEach(k => { const r = k.kpis.map(p => p[key]).filter(Boolean); if (r.length) { w += k.weight; s += k.weight * r.reduce((a, b) => a + b, 0) / r.length; } });
    return w ? Math.round(s / w * 10) / 10 : null;
  }
  const missing = (kras, key) => kras.reduce((m, k) => m + k.kpis.filter(p => !p[key]).length, 0);
  const totalKpis = kras => kras.reduce((m, k) => m + k.kpis.length, 0);

  /* ---------- participants for the current cycle (fill rows so the cycle numbers add up) ---------- */
  (function seedReviews() {
    const cyc = DB.reviewCycles[0];
    const have = new Set(DB.reviews.filter(r => r.cycle === cyc.id).map(r => r.code));
    const eligible = DB.employees.filter(e => ['Active', 'Notice period'].includes(e.status) && e.code !== 'S1' && e.type !== 'Intern');
    let submitted = DB.reviews.filter(r => r.cycle === cyc.id && r.self === 'Submitted').length;
    let done = DB.reviews.filter(r => r.cycle === cyc.id && r.mgr === 'Done').length;
    const fixed = { S8: 'In progress', S4: 'Not started', S5: 'Submitted', S6: 'In progress', S12: 'Submitted', S2: 'Submitted' };
    eligible.filter(e => !have.has(e.code)).forEach((e, i) => {
      let self = fixed[e.code] || (submitted < cyc.selfDone ? 'Submitted' : i % 2 ? 'In progress' : 'Not started');
      if (self === 'Submitted') submitted++;
      const md = self === 'Submitted' && done < cyc.managerDone && !fixed[e.code];
      if (md) done++;
      const sr = self === 'Submitted' ? Math.round((3.4 + (hash(e.code) % 11) / 10) * 10) / 10 : null;
      DB.reviews.push({ code: e.code, cycle: cyc.id, self, mgr: md ? 'Done' : 'Pending', selfRating: sr, mgrRating: md ? Math.round((sr - 0.1) * 10) / 10 : null });
    });
  })();

  function cycleRows(c) {
    const rows = DB.reviews.filter(r => r.cycle === c.id);
    if (rows.length) return rows;
    const elig = DB.employees.filter(e => ['Active', 'Notice period'].includes(e.status) && e.code !== 'S1' && e.type !== 'Intern' && (c.status !== 'Closed' || e.joinDate < '2026-01-01'));
    return elig.slice(0, c.participants).map(e => c.status === 'Closed'
      ? { code: e.code, cycle: c.id, self: 'Submitted', mgr: 'Done', selfRating: Math.round((3.3 + (hash(e.code + 'h1') % 13) / 10) * 10) / 10, mgrRating: Math.round((3.2 + (hash(e.code + 'm1') % 13) / 10) * 10) / 10 }
      : { code: e.code, cycle: c.id, self: 'Not started', mgr: 'Pending', selfRating: null, mgrRating: null });
  }
  function cycleStats(c) {
    const rows = cycleRows(c);
    return { n: rows.length, self: rows.filter(r => r.self === 'Submitted').length, mgr: rows.filter(r => r.mgr === 'Done').length, rows };
  }

  const pills = (key, ki, pi, val, ro = false) => `<div class="perf-pills ${ro ? 'ro' : ''}" role="radiogroup" aria-label="Rating 1 to 5">${[1, 2, 3, 4, 5].map(v => `<button type="button" ${ro ? 'tabindex="-1" disabled' : ''} class="${val === v ? 'on' : ''}" data-rate="${key}" data-k="${ki}" data-p="${pi}" data-v="${v}" title="${RATING[v]}" aria-pressed="${val === v}">${v}</button>`).join('')}</div>`;
  const legend = `<div class="perf-legend">${[1, 2, 3, 4, 5].map(v => `<span><b>${v}</b> ${RATING[v]}</span>`).join('')}</div>`;
  const SELF_NOTES = ['Details shared in the monthly report.', 'Two schools were closed for local elections in November.', 'Went above target with support from the field team.', 'On track, will close the gap next quarter.', 'Evidence uploaded in the shared drive.'];
  const later = `<div class="banner info small">${UI.icon('info')}<span>360 degree feedback from peers and linking final ratings to salary revisions come in a later phase. ${UI.badge('Later')}</span></div>`;
  const missText = (kras, who, tail) => { const m = missing(kras, who), t = totalKpis(kras); return m ? `${m} of ${t} KPIs ${tail}` : `All ${t} KPIs rated`; };
  const ratingText = r => r ? `${r.toFixed(1)} <span class="small muted">${RATING[Math.round(r)]}</span>` : '<span class="muted">Not rated</span>';

  /* ================= My performance ================= */
  App.route('performance', {
    title: 'Goals and review',
    render() {
      const me = App.me; const c = CUR();
      const kras = krasFor(me.code);
      const row = DB.reviews.find(r => r.code === me.code && r.cycle === c.id);
      const mgr = DB.emp(me.manager);
      const sc = score(kras, 'self');
      const wsum = kras.reduce((s, k) => s + k.weight, 0);
      const daysLeft = UI.daysBetween(DB.today, c.selfDue);
      const submitted = row && row.self === 'Submitted';
      const mgrDone = row && row.mgr === 'Done';

      const hero = `<div class="hero perf-hero mb"><div class="row between" style="align-items:flex-start">
          <div><div class="small muted">Current review cycle</div><h2 style="margin-top:4px">${esc(c.name)}</h2><div class="muted small mt-s">${esc(c.period)}</div></div>
          <div class="row">${UI.badge(c.status, 'amber')}${row ? UI.badge(submitted ? 'Self review submitted' : 'Self review ' + row.self.toLowerCase(), submitted ? 'green' : 'amber') : UI.badge('Not a participant', '')}</div></div>
        <div class="row mt" style="gap:24px">
          <div><div class="small muted">Self review due</div><div class="strong">${UI.date(c.selfDue)}${daysLeft >= 0 ? ` <span class="small muted">(${daysLeft} days left)</span>` : ''}</div></div>
          <div><div class="small muted">Manager review due</div><div class="strong">${UI.date(c.managerDue)}</div></div>
          <div><div class="small muted">Reviewer</div><div class="strong">${mgr ? esc(mgr.name) : 'Board of trustees'}</div></div>
        </div></div>`;

      const kraCards = kras.map((k, ki) => UI.card({ flush: true,
        title: `${esc(k.kra)} <span class="badge plum perf-wt">${k.weight}%</span>`,
        actions: `<span class="small muted" id="perf-kra-${ki}">${(() => { const r = k.kpis.map(p => p.self).filter(Boolean); return r.length ? 'Avg ' + (r.reduce((a, b) => a + b, 0) / r.length).toFixed(1) : 'Not rated'; })()}</span>`,
        body: `<div class="perf-kpi head"><span>KPI</span><span>Target</span><span>Actual</span><span>Self rating</span><span>Comments</span></div>` + k.kpis.map((p, pi) => `<div class="perf-kpi">
            <div class="strong">${esc(p.kpi)}</div>
            <div><span class="perf-lbl">Target</span>${esc(p.target)}</div>
            <div><span class="perf-lbl">Actual</span><input data-actual data-k="${ki}" data-p="${pi}" value="${esc(p.actual)}" aria-label="Actual for ${esc(p.kpi)}"></div>
            <div><span class="perf-lbl">Self rating</span>${pills('self', ki, pi, p.self)}</div>
            <div><span class="perf-lbl">Comments</span><textarea data-comment data-k="${ki}" data-p="${pi}" placeholder="Add a note" aria-label="Comment for ${esc(p.kpi)}">${esc(p.comment || '')}</textarea></div>
          </div>`).join(''),
      })).join('');

      const left = `<div class="grid" style="align-content:start">
          ${submitted ? `<div class="banner small">${UI.icon('circle-check')}<span>Your self review is submitted to ${mgr ? esc(mgr.name) : 'your reviewer'}. You can still edit and resubmit until ${UI.date(c.selfDue)}.${mgrDone ? ' Your manager has completed their rating.' : ''}</span></div>` : ''}
          ${kraCards}
          ${legend}
        </div>`;
      const side = `<div class="grid" style="align-content:start">
          ${UI.card({ title: 'Weighted score', body: `<div class="row" style="align-items:flex-end"><span class="perf-score" id="perf-score">${sc ? sc.toFixed(1) : 'Not rated'}</span><span class="muted">of 5</span></div>
              <div class="small muted mt-s" id="perf-score-t">${sc ? RATING[Math.round(sc)] : 'Rate your KPIs to see your score'}</div>
              <div class="mt" id="perf-bar">${UI.progress(sc ? sc / 5 * 100 : 0, 'gold')}</div>
              <div class="small muted mt-s" id="perf-miss">${missText(kras, 'self', 'not rated yet')}</div>
              <div class="mt small">${kras.map(k => `<div class="dl-line"><span>${esc(k.kra)}</span><span>${k.weight}%</span></div>`).join('')}<div class="dl-line strong"><span>Total weight</span><span>${wsum}%</span></div></div>
              ${mgrDone ? `<div class="banner plum small mt">${UI.icon('user-check')}<span>Manager score ${score(kras, 'mgr')?.toFixed(1) || row.mgrRating}. Final rating is shared after HR calibration.</span></div>` : ''}`,
            foot: `<button class="btn" data-action="perf-save">${UI.icon('save')} Save draft</button><button class="btn primary" data-action="perf-submit">${submitted ? 'Resubmit' : 'Submit self review'}</button>` })}
          ${UI.card({ title: 'Past reviews', body: `<div class="dl-line"><span>H1 2026 review</span><span class="strong">${(3.4 + hash(me.code + 'p') % 12 / 10).toFixed(1)}</span></div><div class="dl-line"><span>H2 2025 review</span><span class="strong">${(3.3 + hash(me.code + "prev") % 9 / 10).toFixed(1)}</span></div>` })}
          ${later}
        </div>`;

      const team = DB.reviews.filter(r => r.cycle === c.id && DB.emp(r.code)?.manager === me.code);
      const teamHtml = team.length ? `<h2 class="mt mb" id="team-reviews" style="margin-top:28px">My team reviews</h2>` + UI.card({ flush: true,
        title: `${team.filter(r => r.mgr === 'Done').length} of ${team.length} rated by you`, actions: `<span class="small muted">Due ${UI.date(c.managerDue)}</span>`,
        body: UI.table([
          { label: 'Team member', render: r => UI.person(r.code) },
          { label: 'Self review', render: r => UI.badge(r.self) },
          { label: 'Self score', render: r => r.selfRating ? r.selfRating.toFixed(1) : '<span class="muted">None</span>' },
          { label: 'Your rating', render: r => r.mgr === 'Done' ? `${UI.badge('Done')} ${r.mgrRating?.toFixed(1) || ''}` : UI.badge('Pending') },
          { label: 'Action', render: r => `<a class="btn sm ${r.mgr !== 'Done' && r.self === 'Submitted' ? 'primary' : ''}" href="#review--${r.code}">${r.mgr === 'Done' ? 'View' : 'Rate'}</a>` },
        ], team, { go: r => 'review--' + r.code }) }) : '';

      return UI.pageHead({ title: 'Goals and review', sub: 'Your key result areas (KRAs), KPIs and self review',
          actions: `${team.length ? `<a class="btn" href="#performance" data-action="perf-jump">${UI.icon('users-round')} Team reviews</a>` : ''}${App.can('hr', 'admin', 'manager') ? `<a class="btn" href="#review-cycles">${UI.icon('chart-no-axes-combined')} Cycles</a>` : ''}` })
        + hero + (me.code === 'S1' ? `<div class="banner info mb small">${UI.icon('info')}<span>The CEO review is run by the board of trustees outside this cycle. You can still track your KRAs here.</span></div>` : '')
        + `<div class="grid g-side">${left}${side}</div>` + teamHtml;
    },
    after(root) {
      const kras = krasFor(App.me.code);
      bindRating(root, kras, 'self', () => {
        const sc = score(kras, 'self');
        root.querySelector('#perf-score').textContent = sc ? sc.toFixed(1) : 'Not rated';
        root.querySelector('#perf-score-t').textContent = sc ? RATING[Math.round(sc)] : 'Rate your KPIs to see your score';
        root.querySelector('#perf-bar .bar > i').style.width = (sc ? sc / 5 * 100 : 0) + '%';
        root.querySelector('#perf-miss').textContent = `${missText(kras, 'self', 'not rated yet')}`;
        kras.forEach((k, ki) => { const r = k.kpis.map(p => p.self).filter(Boolean); const el = root.querySelector('#perf-kra-' + ki); if (el) el.textContent = r.length ? 'Avg ' + (r.reduce((a, b) => a + b, 0) / r.length).toFixed(1) : 'Not rated'; });
      });
      root.querySelectorAll('[data-actual]').forEach(i => i.addEventListener('input', () => { kras[i.dataset.k].kpis[i.dataset.p].actual = i.value; }));
      root.querySelectorAll('[data-comment]').forEach(i => i.addEventListener('input', () => { kras[i.dataset.k].kpis[i.dataset.p].comment = i.value; }));
      labelTables(root);
    },
  });

  function bindRating(root, kras, key, onChange) {
    (root.firstElementChild || root).addEventListener('click', ev => {
      const b = ev.target.closest(`[data-rate="${key}"]`); if (!b || b.disabled) return;
      const p = kras[b.dataset.k].kpis[b.dataset.p]; p[key] = +b.dataset.v;
      b.parentElement.querySelectorAll('button').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      onChange && onChange();
    });
  }

  App.action('perf-jump', () => document.getElementById('team-reviews')?.scrollIntoView({ behavior: 'smooth' }));
  App.action('perf-save', () => {
    const row = DB.reviews.find(r => r.code === App.me.code && r.cycle === CUR().id);
    if (row && row.self === 'Not started') row.self = 'In progress';
    UI.toast('Draft saved. Only you can see it until you submit.', 'save');
  });
  App.action('perf-submit', () => {
    const kras = krasFor(App.me.code); const miss = missing(kras, 'self'); const sc = score(kras, 'self');
    const mgr = DB.emp(App.me.manager);
    if (miss) { UI.modal({ title: 'Some KPIs are not rated', body: `<p>Please rate all KPIs before submitting. ${miss} of ${totalKpis(kras)} still need a rating:</p><ul class="small">${kras.flatMap(k => k.kpis.filter(p => !p.self).map(p => `<li>${esc(k.kra)}: ${esc(p.kpi)}</li>`)).join('')}</ul>`, foot: '<button class="btn primary" data-close>OK, go back</button>' }); return; }
    UI.modal({ title: 'Submit self review', body: `<p>Your weighted self score is <b>${sc.toFixed(1)} of 5</b> (${RATING[Math.round(sc)]}).</p><p class="mt-s small muted">It goes to ${mgr ? esc(mgr.name) : 'your reviewer'} for rating. You can edit until ${UI.date(CUR().selfDue)}.</p>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" data-action="perf-submit-ok">Submit</button>` });
  });
  App.action('perf-submit-ok', () => {
    const c = CUR(); const kras = krasFor(App.me.code); const sc = score(kras, 'self');
    let row = DB.reviews.find(r => r.code === App.me.code && r.cycle === c.id);
    if (!row) { row = { code: App.me.code, cycle: c.id, mgr: 'Pending', mgrRating: null }; DB.reviews.push(row); }
    Object.assign(row, { self: 'Submitted', selfRating: sc });
    const mgr = DB.emp(App.me.manager);
    UI.simulate(`Self review submitted${mgr ? ` to ${mgr.name}` : ''}`, App.refresh);
  });

  /* ================= Manager rating for one employee ================= */
  App.route('review', {
    title: p => 'Review ' + (DB.emp(p[0])?.name || ''),
    render([code]) {
      const e = DB.emp(code); const c = CUR();
      const crumbs = `<a href="#performance">Goals and review</a> / Team review`;
      if (!e) return UI.pageHead({ title: 'Review not found', crumbs }) + UI.card({ body: UI.empty('No such employee', 'user-x') });
      const isMgr = e.manager === App.me.code;
      const canSee = isMgr || App.can('hr', 'admin');
      if (!canSee) return UI.pageHead({ title: 'Review', crumbs }) + UI.card({ body: `<div class="banner plum">${UI.icon('lock')}<span>Only ${esc(DB.emp(e.manager)?.name || 'the reporting manager')} and HR can see this review.</span></div>` });
      const row = DB.reviews.find(r => r.code === code && r.cycle === c.id);
      const kras = krasFor(code);
      const ro = !isMgr || (row && row.mgr === 'Done' && !reviewEdit[code]);
      const selfSc = score(kras, 'self'); const mgrSc = score(kras, 'mgr');
      const selfDone = row && row.self === 'Submitted';
      const blocks = kras.map((k, ki) => UI.card({ flush: true, title: `${esc(k.kra)} <span class="badge plum perf-wt">${k.weight}%</span>`,
        body: `<div class="perf-rv head"><span>KPI and result</span><span>Self rating</span><span>Manager rating and comment</span></div>` + k.kpis.map((p, pi) => `<div class="perf-rv">
          <div><div class="strong">${esc(p.kpi)}</div><div class="small muted">Target ${esc(p.target)}, actual <b>${esc(p.actual)}</b></div></div>
          <div><span class="perf-lbl">Self rating</span>${p.self ? pills('x', ki, pi, p.self, true) : '<span class="small muted">Not rated</span>'}<div class="small muted mt-s">${esc(p.comment || (p.self ? SELF_NOTES[(ki * 3 + pi) % SELF_NOTES.length] : ''))}</div></div>
          <div><span class="perf-lbl">Manager rating</span>${pills('mgr', ki, pi, p.mgr, ro)}<textarea class="mt-s" data-mcomment data-k="${ki}" data-p="${pi}" ${ro ? 'disabled' : ''} placeholder="Your comment" aria-label="Manager comment">${esc(p.mgrComment || '')}</textarea></div>
        </div>`).join('') })).join('');
      const head = `<div class="card mb" style="padding:16px"><div class="row between">${UI.person(e, `${e.designation}, ${DB.dept(e.dept).name}`, { size: 'md' })}
          <div class="row">${UI.badge('Self: ' + (row?.self || 'Not started'), row?.self === 'Submitted' ? 'green' : 'amber')}${UI.badge('Manager: ' + (row?.mgr || 'Pending'), row?.mgr === 'Done' ? 'green' : 'amber')}</div></div>
          <div class="small muted mt-s">${esc(c.name)}, ${esc(c.period)}. Manager rating due ${UI.date(c.managerDue)}.</div></div>`;
      const side = UI.card({ title: 'Summary', body: `
          <div class="grid g2" style="gap:12px"><div><div class="small muted">Self score</div><div class="perf-score" style="font-size:28px">${selfSc ? selfSc.toFixed(1) : 'None'}</div></div>
          <div><div class="small muted">Manager score</div><div class="perf-score" style="font-size:28px" id="rv-score">${mgrSc ? mgrSc.toFixed(1) : 'None'}</div></div></div>
          <div class="small muted mt-s mb" id="rv-miss">${missText(kras, 'mgr', 'still to rate')}</div>
          ${UI.field('Overall comments', `<textarea id="rv-overall" ${ro ? 'disabled' : ''} placeholder="Strengths, areas to grow, support needed">${esc(reviewNotes[code] || '')}</textarea>`)}
          ${UI.field('Recommendation', UI.select('rv-rec', ['Continue in role', 'Ready for more responsibility', 'Development plan needed'], 'Continue in role'))}`,
        foot: isMgr ? (ro ? `<button class="btn" data-action="rv-edit" data-code="${code}">${UI.icon('pencil')} Edit rating</button>` : `<button class="btn" data-action="rv-save">Save draft</button><button class="btn primary" data-action="rv-submit" data-code="${code}">Submit</button>`) : '<span class="small muted">View only. Ratings are given by the reporting manager.</span>' });
      return UI.pageHead({ title: `Review: ${e.name}`, crumbs, actions: `<a class="btn" href="#employee--${code}--reviews">${UI.icon('circle-user-round')} Profile</a>` })
        + head
        + (!selfDone ? `<div class="banner mb small">${UI.icon('clock')}<span class="grow">${esc(e.name.split(' ')[0])} has not submitted a self review yet (${esc((row?.self || 'Not started').toLowerCase())}). You can rate now or send a reminder.</span><button class="btn sm" data-action="rv-nudge" data-code="${code}">Send reminder</button></div>` : '')
        + `<div class="grid g-side"><div class="grid" style="align-content:start">${blocks}${legend}</div><div class="grid" style="align-content:start">${side}${later}</div></div>`;
    },
    after(root, [code]) {
      if (!DB.emp(code)) return;
      const kras = krasFor(code);
      bindRating(root, kras, 'mgr', () => { const s = score(kras, 'mgr'); root.querySelector('#rv-score').textContent = s ? s.toFixed(1) : 'None'; root.querySelector('#rv-miss').textContent = `${missText(kras, 'mgr', 'still to rate')}`; });
      root.querySelectorAll('[data-mcomment]').forEach(i => i.addEventListener('input', () => { kras[i.dataset.k].kpis[i.dataset.p].mgrComment = i.value; }));
      root.querySelector('#rv-overall')?.addEventListener('input', ev => { reviewNotes[code] = ev.target.value; });
    },
  });
  const reviewNotes = {}; const reviewEdit = {};
  App.action('rv-save', () => UI.toast('Draft rating saved', 'save'));
  App.action('rv-edit', el => { reviewEdit[el.dataset.code] = true; App.refresh(); });
  App.action('rv-nudge', el => UI.toast(`Reminder sent to ${DB.emp(el.dataset.code).name} by email`, 'mail'));
  App.action('rv-submit', el => {
    const code = el.dataset.code; const kras = krasFor(code); const miss = missing(kras, 'mgr');
    if (miss) { UI.toast(`Rate all KPIs first, ${miss} left`, 'info'); return; }
    const sc = score(kras, 'mgr');
    UI.modal({ title: 'Submit manager rating', body: `<p>Your weighted rating for <b>${esc(DB.emp(code).name)}</b> is <b>${sc.toFixed(1)} of 5</b> (${RATING[Math.round(sc)]}).</p><p class="small muted mt-s">After submission it goes to HR admin for calibration, then the employee can see it.</p>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" data-action="rv-submit-ok" data-code="${code}">Submit</button>` });
  });
  App.action('rv-submit-ok', el => {
    const code = el.dataset.code; const c = CUR(); const sc = score(krasFor(code), 'mgr');
    let row = DB.reviews.find(r => r.code === code && r.cycle === c.id);
    if (!row) { row = { code, cycle: c.id, self: 'Not started', selfRating: null }; DB.reviews.push(row); }
    Object.assign(row, { mgr: 'Done', mgrRating: sc }); delete reviewEdit[code];
    const ap = DB.approvals.find(a => a.type === 'Review' && a.from === code && a.status === 'Pending'); if (ap) ap.status = 'Approved';
    UI.simulate(`Rating for ${DB.emp(code).name} submitted to HR`, App.refresh);
  });

  /* ================= Review cycles ================= */
  const cycFilter = { seg: 'all', q: '' };
  App.route('review-cycles', {
    title: 'Performance cycles',
    render([id]) {
      if (!App.can('hr', 'admin', 'manager', 'leadership')) return UI.pageHead({ title: 'Performance cycles' }) + UI.card({ body: `<div class="banner plum">${UI.icon('lock')}<span>Performance cycles are managed by HR. See your own review in <a href="#performance">Goals and review</a>.</span></div>` });
      const hrish = App.can('hr', 'admin');
      if (id) return cycleDetail(DB.reviewCycles.find(c => c.id === id), hrish);
      const list = [...DB.reviewCycles].sort((a, b) => (b.status === 'Scheduled') - (a.status === 'Scheduled')).map(c => { const s = cycleStats(c); const teamNote = !hrish ? (() => { const t = s.rows.filter(r => DB.emp(r.code)?.manager === App.me.code); return t.length ? `<div class="small muted mt-s">Your team: ${t.filter(r => r.self === 'Submitted').length} of ${t.length} self reviews in, ${t.filter(r => r.mgr === 'Done').length} rated by you</div>` : ''; })() : '';
        return `<div class="perf-cyc"><div class="row between"><div><a class="strong" href="#review-cycles--${c.id}">${esc(c.name)}</a> ${UI.badge(c.status, c.status === 'Closed' ? '' : c.status === 'Scheduled' ? 'blue' : 'amber')}<div class="small muted">${esc(c.period)}, self review due ${UI.date(c.selfDue)}, manager review due ${UI.date(c.managerDue)}${c.template ? `, template: ${esc(c.template)}` : ''}</div></div><a class="btn sm" href="#review-cycles--${c.id}">Open</a></div>
          <div class="perf-prog"><div><div class="row between small"><span>Self reviews done</span><span class="strong">${s.self} of ${s.n}</span></div>${UI.progress(s.n ? s.self / s.n * 100 : 0, 'gold')}</div>
          <div><div class="row between small"><span>Manager reviews done</span><span class="strong">${s.mgr} of ${s.n}</span></div>${UI.progress(s.n ? s.mgr / s.n * 100 : 0, 'green')}</div></div>${teamNote}</div>`; }).join('');
      const cur = cycleStats(CUR());
      return UI.pageHead({ title: 'Performance cycles', sub: 'KRA and KPI based reviews: self review, then manager rating, then HR calibration',
          actions: hrish ? `<button class="btn" data-action="cyc-remind" data-id="${CUR().id}">${UI.icon('bell-ring')} Send reminders</button><button class="btn primary" data-action="cyc-launch">${UI.icon('rocket')} Launch new cycle</button>` : '' })
        + `<div class="grid g4 keep mb">${UI.stat({ label: 'Active cycle', value: esc(CUR().name.replace(' review', '')), sub: esc(CUR().status) })}${UI.stat({ label: 'Participants', value: cur.n })}${UI.stat({ label: 'Self reviews pending', value: cur.n - cur.self, sub: `Due ${UI.date(CUR().selfDue)}`, hl: true })}${UI.stat({ label: 'Manager reviews pending', value: cur.n - cur.mgr, sub: `Due ${UI.date(CUR().managerDue)}` })}</div>`
        + UI.card({ title: 'Cycles', body: list, flush: true })
        + `<div class="grid g2 mt">${UI.card({ title: 'How a cycle works', body: UI.steps(['KRAs set', 'Self review', 'Manager rating', 'HR calibration', 'Shared'], 1) + '<div class="small muted">Each KRA has a weight. KPI ratings from 1 to 5 are averaged per KRA and weighted to give the final score.</div>' })}<div>${later}</div></div>`;
    },
    after(root, [id]) {
      if (!id) return;
      const c = DB.reviewCycles.find(x => x.id === id); if (!c) return;
      const redraw = () => { const box = root.querySelector('#cyc-table'); box.innerHTML = participantsTable(c); labelTables(box); App.icons(); };
      root.querySelector('#cyc-seg')?.addEventListener('click', e => { const b = e.target.closest('[data-seg]'); if (b) { cycFilter.seg = b.dataset.seg; redraw(); } });
      root.querySelector('#cyc-q')?.addEventListener('input', e => { cycFilter.q = e.target.value; redraw(); });
      root.querySelector('#cyc-dept')?.addEventListener('change', e => { cycFilter.dept = e.target.value; redraw(); });
      labelTables(root);
    },
  });

  function participantsTable(c) {
    let rows = cycleStats(c).rows;
    if (!App.can('hr', 'admin')) rows = rows.filter(r => DB.emp(r.code)?.manager === App.me.code);
    const q = (cycFilter.q || '').toLowerCase();
    rows = rows.filter(r => { const e = DB.emp(r.code); return e && (!q || e.name.toLowerCase().includes(q)) && (!cycFilter.dept || e.dept === cycFilter.dept)
      && (cycFilter.seg === 'all' || (cycFilter.seg === 'self' && r.self !== 'Submitted') || (cycFilter.seg === 'mgr' && r.self === 'Submitted' && r.mgr !== 'Done') || (cycFilter.seg === 'done' && r.mgr === 'Done')); });
    return UI.table([
      { label: 'Employee', render: r => UI.person(r.code) },
      { label: 'Department', render: r => esc(DB.dept(DB.emp(r.code).dept).name) },
      { label: 'Manager', render: r => esc(DB.emp(DB.emp(r.code).manager)?.name || 'Board') },
      { label: 'Self review', render: r => UI.badge(r.self) },
      { label: 'Manager review', render: r => UI.badge(r.mgr) },
      { label: 'Self', cls: 'num', render: r => r.selfRating ? r.selfRating.toFixed(1) : '' },
      { label: 'Manager', cls: 'num', render: r => r.mgrRating ? r.mgrRating.toFixed(1) : '' },
    ], rows, { go: r => c.id === CUR().id ? 'review--' + r.code : '', empty: 'No participants match these filters' });
  }

  function cycleDetail(c, hrish) {
    if (!c) return UI.pageHead({ title: 'Cycle not found', crumbs: '<a href="#review-cycles">Performance cycles</a>' }) + UI.card({ body: UI.empty('No such cycle', 'calendar-x') });
    const s = cycleStats(c);
    return UI.pageHead({ title: c.name, crumbs: '<a href="#review-cycles">Performance cycles</a> / ' + esc(c.name), sub: `${esc(c.period)} ${UI.badge(c.status, c.status === 'Closed' ? '' : c.status === 'Scheduled' ? 'blue' : 'amber')}`,
        actions: hrish && c.status !== 'Closed' ? `<button class="btn" data-action="cyc-export">${UI.icon('download')} Export</button><button class="btn primary" data-action="cyc-remind" data-id="${c.id}">${UI.icon('bell-ring')} Send reminders</button>` : (hrish ? `<button class="btn" data-action="cyc-export">${UI.icon('download')} Export</button>` : '') })
      + `<div class="grid g4 keep mb">${UI.stat({ label: 'Participants', value: s.n })}${UI.stat({ label: 'Self reviews done', value: `${s.self}`, sub: `${s.n ? Math.round(s.self / s.n * 100) : 0}%, due ${UI.date(c.selfDue)}`, hl: c.status !== 'Closed' })}${UI.stat({ label: 'Manager reviews done', value: `${s.mgr}`, sub: `${s.n ? Math.round(s.mgr / s.n * 100) : 0}%, due ${UI.date(c.managerDue)}` })}${UI.stat({ label: 'Average manager score', value: (() => { const r = s.rows.filter(x => x.mgrRating); return r.length ? (r.reduce((a, b) => a + b.mgrRating, 0) / r.length).toFixed(1) : 'None'; })() })}</div>`
      + `<section class="card"><div class="toolbar" style="padding:12px 14px 0">
          <div class="input-search" style="flex:1;min-width:180px">${UI.icon('search')}<input id="cyc-q" placeholder="Search people" value="${esc(cycFilter.q || '')}"></div>
          ${UI.select('cyc-dept', [{ value: '', label: 'All departments' }, ...DB.departments.map(d => ({ value: d.id, label: d.name }))], cycFilter.dept || '')}
          <div style="overflow-x:auto;max-width:100%">${UI.seg('cyc-seg', [{ id: 'all', label: 'All' }, { id: 'self', label: 'Self pending' }, { id: 'mgr', label: 'Manager pending' }, { id: 'done', label: 'Completed' }], cycFilter.seg)}</div>
        </div><div id="cyc-table">${participantsTable(c)}</div></section>`
      + `<div class="mt">${later}</div>`;
  }

  App.action('cyc-export', () => UI.toast('Cycle report exported to CSV (simulated)', 'download'));
  App.action('cyc-remind', el => {
    const c = DB.reviewCycles.find(x => x.id === el.dataset.id) || CUR(); const rows = cycleStats(c).rows;
    const selfP = rows.filter(r => r.self !== 'Submitted').length;
    const mgrs = new Set(rows.filter(r => r.self === 'Submitted' && r.mgr !== 'Done').map(r => DB.emp(r.code)?.manager).filter(Boolean)).size;
    UI.modal({ title: 'Send reminders', body: `<form id="f-remind" data-action="cyc-remind-ok">
        <label class="check"><input type="checkbox" id="rm-self" checked><span class="t">${selfP} employees with self review pending (due ${UI.date(c.selfDue)})</span></label>
        <label class="check"><input type="checkbox" id="rm-mgr" checked><span class="t">${mgrs} managers with ratings pending (due ${UI.date(c.managerDue)})</span></label>
        ${UI.field('Channel', UI.select('rm-ch', ['Email and in-app', 'In-app only']), 'WhatsApp reminders come later')}
        ${UI.field('Message', `<textarea id="rm-msg">Hello, a gentle reminder that your ${esc(c.name)} is due on ${UI.date(c.selfDue)}. It takes about 15 minutes. Thank you, HR team</textarea>`)}
      </form>`, foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-remind">Send reminders</button>` });
    document.getElementById('f-remind').dataset.n = selfP; document.getElementById('f-remind').dataset.m = mgrs;
  });
  App.action('cyc-remind-ok', f => {
    const n = (f.querySelector('#rm-self').checked ? +f.dataset.n : 0) + (f.querySelector('#rm-mgr').checked ? +f.dataset.m : 0);
    if (!n) { UI.toast('Pick at least one group', 'info'); return; }
    UI.simulate(`Reminders sent to ${n} people`);
  });
  App.action('cyc-launch', () => UI.modal({ title: 'Launch new cycle', wide: true, body: `<form id="f-cycle" data-action="cyc-launch-ok">
      <div class="grid g2" style="gap:0 16px">
        ${UI.field('Cycle name', UI.input('cy-name', 'H1 2027 review', 'required'))}
        ${UI.field('KRA template', UI.select('cy-tpl', ['Department defaults', 'Copy KRAs from H2 2026', 'Program and field staff', 'Teacher trainers', 'Support functions (HR, finance, tech)']))}
        ${UI.field('Period from', UI.input('cy-from', '2027-01-01', 'type="date"'))}
        ${UI.field('Period to', UI.input('cy-to', '2027-06-30', 'type="date"'))}
        ${UI.field('Self review due', UI.input('cy-self', '2027-06-26', 'type="date"'))}
        ${UI.field('Manager review due', UI.input('cy-mgr', '2027-07-10', 'type="date"'))}
      </div>
      ${UI.field('Participants', UI.select('cy-who', ['All active staff except interns', 'Selected departments', 'Confirmed staff only (joined before period start)']))}
      <div class="row small mb">${DB.departments.map(d => `<label class="row" style="gap:6px"><input type="checkbox" checked data-dept="${d.id}"> ${esc(d.name)}</label>`).join('')}</div>
      <label class="row small"><input type="checkbox" checked id="cy-goals"> Ask employees to confirm KRAs with their manager in the first 2 weeks</label>
      <label class="row small mt-s"><input type="checkbox" disabled> Include 360 degree peer feedback ${UI.badge('Later')}</label>
    </form>`, foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-cycle">${UI.icon('rocket')} Launch</button>` }));
  App.action('cyc-launch-ok', f => {
    const v = id => f.querySelector('#' + id).value;
    const name = v('cy-name').trim(); if (!name) { UI.toast('Name the cycle', 'info'); return; }
    const depts = [...f.querySelectorAll('[data-dept]:checked')].map(i => i.dataset.dept);
    if (!depts.length) { UI.toast('Pick at least one department', 'info'); return; }
    const n = DB.employees.filter(e => ['Active', 'Notice period'].includes(e.status) && e.code !== 'S1' && e.type !== 'Intern' && depts.includes(e.dept)).length;
    const fmt = s => { const d = UI.parse(s); return `${UI.MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
    DB.reviewCycles.push({ id: 'RC-NEW-' + DB.reviewCycles.length, name, period: `${fmt(v('cy-from'))} to ${fmt(v('cy-to'))}`, status: 'Scheduled', selfDue: v('cy-self'), managerDue: v('cy-mgr'), participants: n, selfDone: 0, managerDone: 0, template: v('cy-tpl') });
    UI.simulate(`${name} scheduled for ${n} people. KRA setting opens on ${UI.date(v('cy-from'))}.`, App.refresh);
  });
})();
