/* hiring module: job openings, candidate pipeline, job detail, candidate detail (routes: hiring, job, candidate) */
(function () {
  const esc = UI.esc;

  if (!DB.emp._live) {
    const base = DB.emp;
    DB.emp = c => base(c) || DB.employees.find(e => e.code === c);
    DB.emp._live = true;
  }

  document.head.insertAdjacentHTML('beforeend', `<style>
    .hir-board{grid-auto-columns:minmax(230px,1fr)}
    .hir-board .col{min-height:260px}
    .hir-kc .nm{font-weight:600}
    .hir-kc .meta{font-size:12px;color:var(--muted);margin-top:2px}
    .hir-kc .foot{display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:6px}
    .hir-stars{display:inline-flex;gap:1px;align-items:center;color:var(--line)}
    .hir-stars svg{width:14px;height:14px}
    .hir-stars .on svg{fill:var(--gold);color:var(--gold)}
    .hir-stars.big svg{width:24px;height:24px}
    .hir-stars button{background:none;border:0;padding:2px;cursor:pointer;color:var(--line);display:inline-grid}
    .hir-stars button.on svg{fill:var(--gold);color:var(--gold)}
    .hir-stars button:hover svg{color:var(--gold)}
    .hir-cav{width:32px;height:32px;border-radius:50%;display:inline-grid;place-items:center;font-weight:700;font-size:12px;color:var(--primary);background:var(--plum-soft);flex:none}
    .hir-cav.lg{width:64px;height:64px;font-size:22px}
    .hir-note{padding:12px 0;border-bottom:1px solid var(--line)}
    .hir-note:last-child{border-bottom:0}
    .hir-funnel{display:grid;grid-template-columns:minmax(80px,110px) minmax(0,1fr) 28px;gap:8px 10px;align-items:center}
    .hir-stage-pick{display:grid;gap:8px}
    .hir-stage-pick button{justify-content:flex-start}
    .hir-tl{border-left:2px solid var(--line);margin-left:6px;padding-left:14px}
    .hir-tl > div{position:relative;padding-bottom:12px}
    .hir-tl > div::before{content:"";position:absolute;left:-20px;top:5px;width:10px;height:10px;border-radius:50%;background:var(--panel);border:2px solid var(--primary)}
    .hir-kv dd{overflow-wrap:anywhere}
    .hir-toolbar select{max-width:100%}
    .hir-toolbar .input-search{flex:1 1 180px}
    .hir-chip{display:inline-block;font-size:12px;padding:2px 8px;border-radius:6px;background:var(--panel-2);border:1px solid var(--line);margin:0 4px 4px 0}
  </style>`);

  /* ---------- extra demo data ---------- */
  const jobExtra = {
    'J-21': { type: 'Full time', range: [340000, 420000], desc: 'Run day to day operations for 6 to 8 night schools in Mumbai and Pune: attendance of learners, teacher support visits, community meetings and monthly data collection.', reqs: ['Graduate in any field, social work preferred', 'Fluent in Marathi and Hindi', 'Comfortable with evening field work until 10 pm', 'Two wheeler and licence'] },
    'J-22': { type: 'Full time', range: [400000, 480000], desc: 'Train and coach night school teachers in Marathi medium classrooms on foundational literacy and numeracy.', reqs: ['B.Ed or D.Ed', '2 or more years of classroom teaching', 'Strong Marathi, working English', 'Willing to travel within Pune district'] },
    'J-23': { type: 'Full time', range: [450000, 540000], desc: 'Handle vouchers, Tally entries, vendor payments, donor utilisation reports and audit support.', reqs: ['B.Com or M.Com', 'Tally Prime and GST basics', '2 or more years in an NGO or CA firm'] },
    'J-19': { type: 'Full time', range: [700000, 850000], desc: 'Build and maintain the M&E app and internal tools.', reqs: ['JavaScript and Python', 'Comfort with SQL', 'Interest in education data'] },
    'J-24': { type: 'Intern', range: [120000, 144000], desc: 'Six month internship supporting baseline assessments in Pune night schools.', reqs: ['Pursuing masters in social sciences or statistics', 'Excel or Google Sheets'] },
  };
  DB.jobs.forEach(j => Object.assign(j, jobExtra[j.id] || { type: 'Full time', range: [300000, 400000], desc: '', reqs: [] }, { channels: j.channels || ['Masoom careers page', 'Naukri', 'LinkedIn', 'Referrals'] }));
  const towns = ['Dharavi, Mumbai', 'Hadapsar, Pune', 'Kothrud, Pune', 'Nashik Road', 'Kurla, Mumbai', 'Pimpri, Pune', 'Thane'];
  const edu = ['BA, Savitribai Phule Pune University', 'MSW, TISS Mumbai', 'B.Com, Mumbai University', 'B.Ed, SNDT', 'BSc, Fergusson College', 'MA Education, Pune University'];
  DB.candidates.forEach((c, i) => {
    const [f, ...rest] = c.name.toLowerCase().split(' ');
    Object.assign(c, {
      email: c.email || `${f}.${rest.join('')}${10 + i}@gmail.com`,
      location: c.location || towns[i % towns.length],
      education: c.education || edu[i % edu.length],
      experience: c.experience ?? [1, 3, 4, 2, 2, 5, 6, 3, 2, 4, 3][i % 11],
      currentCtc: c.currentCtc ?? [0, 300000, 320000, 310000, 290000, 360000, 380000, 340000, 420000, 400000, 650000][i % 11],
      noticeDays: c.noticeDays ?? [0, 30, 15, 30, 30, 60, 30, 30, 60, 30, 60][i % 11],
      skills: c.skills || ['Marathi', 'Hindi', 'Community mobilisation', 'MS Excel', 'Classroom teaching', 'Tally'].filter((s, k) => (i + k) % 3 !== 0).slice(0, 4),
      notes: c.notes || [],
      status: c.status || 'Active',
      history: c.history || [{ date: c.applied, text: `Applied through ${c.source}` }],
    });
  });
  const iv = { 'C-103': { date: '2026-12-21', time: '11:00', mode: 'In person, Pune office', panel: ['S8', 'S17'] }, 'C-107': { date: '2026-12-22', time: '15:30', mode: 'Demo lesson, Kasba Peth night school', panel: ['S3', 'S14'] }, 'C-110': { date: '2026-12-18', time: '16:00', mode: 'Video call', panel: ['S5', 'S19'] } };
  Object.entries(iv).forEach(([id, v]) => { const c = DB.candidates.find(x => x.id === id); if (c && !c.interview) c.interview = v; });
  const c104 = DB.candidates.find(c => c.id === 'C-104'); if (c104?.offer) Object.assign(c104.offer, { sent: c104.offer.sent || '2026-12-16', designation: 'Field Coordinator' });
  const c110 = DB.candidates.find(c => c.id === 'C-110'); if (c110 && !c110.notes.length) c110.notes.push({ by: 'S19', text: 'Good Tally knowledge, handled GST filings at a CA firm. Needs exposure to donor fund accounting.', date: '2026-12-13', rating: 4, rec: 'Move ahead' });
  if (c104 && !c104.notes.length) { c104.notes.push({ by: 'S8', text: 'Final round: ran a mock parent meeting in Marathi very well. Knows the Dharavi lanes and two of our partner schools.', date: '2026-12-08', rating: 5, rec: 'Move ahead' }); c104.history.unshift({ date: '2026-12-16', text: 'Offer of \u20B93,80,000 sent by Anjali Kulkarni' }, { date: '2026-12-08', text: 'Moved to Offer by Rahul Deshmukh' }); }
  const c102 = DB.candidates.find(c => c.id === 'C-102'); if (c102 && !c102.notes.length) c102.notes.push({ by: 'S18', text: 'Phone screen done. Lives in Hadapsar, has 3 years with a livelihood NGO. Expected CTC within range.', date: '2026-12-11', rating: 3, rec: 'Move ahead' });

  /* ---------- helpers ---------- */
  /* UI.table stacks on phones using data-l labels; fill them in from the header cells. */
  const labelTables = root => root.querySelectorAll('table.stack').forEach(t => { const hs = [...t.querySelectorAll('thead th')].map(th => th.textContent); t.querySelectorAll('tbody tr').forEach(tr => [...tr.children].forEach((td, i) => { if (!td.dataset.l) td.dataset.l = hs[i] || ''; })); });
  const canHR = () => App.can('hr', 'admin');
  const job = id => DB.jobs.find(j => j.id === id);
  const cand = id => DB.candidates.find(c => c.id === id);
  const jobCands = id => DB.candidates.filter(c => c.job === id);
  const initials = n => n.split(' ').map(s => s[0]).join('').slice(0, 2).toUpperCase();
  const cav = (c, lg) => `<span class="hir-cav ${lg ? 'lg' : ''}">${esc(initials(c.name))}</span>`;
  const lakh = n => (n / 100000).toFixed(n % 100000 ? 1 : 0) + ' L';
  const stars = (n, big) => `<span class="hir-stars ${big ? 'big' : ''}" aria-label="${n || 0} of 5">${[1, 2, 3, 4, 5].map(i => `<span class="${n >= i ? 'on' : ''}">${UI.icon('star')}</span>`).join('')}</span>`;
  const stageTone = s => ({ Applied: '', Screening: 'blue', Interview: 'amber', Offer: 'plum', Hired: 'green', Rejected: 'red' })[s];
  const stageBadge = c => c.status === 'Rejected' ? UI.badge('Rejected', 'red') : UI.badge(c.stage, stageTone(c.stage));
  const myJobs = () => App.role === 'manager' ? DB.jobs.filter(j => j.hiringManager === App.me.code) : DB.jobs;
  const visibleJobs = () => (App.role === 'manager' && jobScope === 'mine') ? myJobs() : DB.jobs;
  const log = (c, text) => c.history.unshift({ date: DB.today, text: `${text} by ${App.me.name}` });
  const weekEnd = UI.addDays(DB.today, 7);

  let jobScope = 'mine';
  let jobStatus = 'Open';
  let pipeJob = 'all';
  let showRejected = false;

  /* =====================================================================
     HIRING: openings and pipeline
     ===================================================================== */
  App.route('hiring', {
    title: 'Hiring',
    render([view = 'openings']) {
      const jobs = visibleJobs();
      const ids = jobs.map(j => j.id);
      const cs = DB.candidates.filter(c => ids.includes(c.job));
      const active = cs.filter(c => c.status !== 'Rejected' && c.stage !== 'Hired');
      const interviews = cs.filter(c => c.interview && c.stage === 'Interview' && c.interview.date >= DB.today && c.interview.date <= weekEnd);
      const offers = cs.filter(c => c.offer && c.offer.status === 'Sent');
      const managerNote = App.role === 'manager' ? `<div class="banner plum mb">${UI.icon('info')}<div class="grow small">You are the hiring manager for ${myJobs().length} opening${myJobs().length === 1 ? '' : 's'}. You can review candidates, add interview notes and move stages. HR creates offers and converts hires.</div>${UI.seg('hir-scope', [{ id: 'mine', label: 'My openings' }, { id: 'all', label: 'All openings' }], jobScope)}</div>` : '';

      const head = UI.pageHead({
        title: 'Hiring',
        sub: 'Job openings, candidates and offers. Hired candidates convert straight into onboarding.',
        actions: canHR() ? `<button class="btn" data-action="hir-add-cand">${UI.icon('user-plus')} Add candidate</button><button class="btn primary" data-action="hir-new-job">${UI.icon('plus')} Create job</button>` : `<button class="btn primary" data-action="hir-new-job">${UI.icon('plus')} Request new position</button>`,
      });
      const stats = `<div class="grid g4 keep mb">
        ${UI.stat({ label: 'Open positions', value: jobs.filter(j => j.status === 'Open').reduce((s, j) => s + j.openings, 0), sub: `${jobs.filter(j => j.status === 'Open').length} job openings` })}
        ${UI.stat({ label: 'Active candidates', value: active.length, go: 'hiring--pipeline' })}
        ${UI.stat({ label: 'Interviews in next 7 days', value: interviews.length, sub: interviews.map(c => c.name.split(' ')[0]).join(', ') })}
        ${UI.stat({ label: 'Offers out', value: offers.length, hl: offers.length > 0, sub: offers.length ? 'Waiting for acceptance' : '' })}
      </div>`;
      const tabs = UI.tabs([{ id: 'openings', label: 'Job openings', href: '#hiring', count: jobs.length }, { id: 'pipeline', label: 'Candidate pipeline', href: '#hiring--pipeline', count: active.length }], view);
      return head + managerNote + stats + tabs + (view === 'pipeline' ? pipeline(jobs) : openings(jobs));
    },
    after(root) {
      labelTables(root);
      root.querySelector('#hir-scope')?.addEventListener('click', ev => { const b = ev.target.closest('[data-seg]'); if (b) { jobScope = b.dataset.seg; pipeJob = 'all'; App.refresh(); } });
      root.querySelector('#hir-status')?.addEventListener('click', ev => { const b = ev.target.closest('[data-seg]'); if (b) { jobStatus = b.dataset.seg; App.refresh(); } });
      root.querySelector('#hir-pjob')?.addEventListener('change', ev => { pipeJob = ev.target.value; App.refresh(); });
      root.querySelector('#hir-rej')?.addEventListener('change', ev => { showRejected = ev.target.checked; App.refresh(); });
      const filterText = (inputSel, itemSel) => {
        const inp = root.querySelector(inputSel); if (!inp) return;
        inp.addEventListener('input', () => { const q = inp.value.trim().toLowerCase(); root.querySelectorAll(itemSel).forEach(el => { el.style.display = el.textContent.toLowerCase().includes(q) ? '' : 'none'; }); });
      };
      filterText('#hir-jq', '.hir-jobs tbody tr');
      filterText('#hir-cq', '.hir-kc');
    },
  });

  function openings(jobs) {
    const list = jobs.filter(j => jobStatus === 'All' || j.status === jobStatus);
    const table = UI.table([
      { label: 'Job', render: j => `<a class="strong" href="#job--${j.id}">${esc(j.title)}</a><div class="small muted">${esc(j.id)}, ${esc(j.type)}</div>` },
      { label: 'Department', render: j => esc(DB.dept(j.dept).name) },
      { label: 'Location', render: j => esc(DB.loc(j.location).name) },
      { label: 'Openings', render: j => `${jobCands(j.id).filter(c => c.stage === 'Hired').length} of ${j.openings} filled` },
      { label: 'Candidates', render: j => { const c = jobCands(j.id).filter(x => x.status !== 'Rejected'); return c.length ? `${c.length} <span class="small muted">(${c.filter(x => x.stage === 'Interview').length} in interview)</span>` : '<span class="muted">None yet</span>'; } },
      { label: 'Hiring manager', render: j => UI.person(j.hiringManager, '', { size: 'sm', nolink: true }) },
      { label: 'Posted', render: j => j.posted ? UI.date(j.posted) : '<span class="muted">Not posted</span>' },
      { label: 'Status', render: j => UI.badge(j.status, j.status === 'Filled' ? 'blue' : undefined) },
    ], list, { go: j => 'job--' + j.id, empty: 'No job openings with this status' });
    return `<div class="toolbar">
        <div class="input-search grow" style="max-width:320px">${UI.icon('search')}<input id="hir-jq" placeholder="Search jobs" aria-label="Search jobs"></div>
        ${UI.seg('hir-status', ['Open', 'Draft', 'Filled', 'All'].map(s => ({ id: s, label: s })), jobStatus)}
      </div>
      ${UI.card({ body: `<div class="hir-jobs">${table}</div>`, flush: true })}`;
  }

  function pipeline(jobs) {
    const ids = jobs.map(j => j.id);
    if (pipeJob !== 'all' && !ids.includes(pipeJob)) pipeJob = 'all';
    const cs = DB.candidates.filter(c => ids.includes(c.job) && (pipeJob === 'all' || c.job === pipeJob));
    const rejected = cs.filter(c => c.status === 'Rejected');
    const live = cs.filter(c => c.status !== 'Rejected');
    const cols = DB.stages.map((s, si) => {
      const items = live.filter(c => c.stage === s);
      return `<div class="col"><div class="col-h"><span>${esc(s)}</span>${UI.badge(String(items.length), stageTone(s))}</div>
        ${items.map(c => kcard(c, si)).join('') || `<div class="small muted" style="padding:8px 4px">No candidates</div>`}
      </div>`;
    }).join('');
    return `<div class="toolbar hir-toolbar">
        <label class="small strong" for="hir-pjob">Job</label>
        ${UI.select('hir-pjob', [{ value: 'all', label: 'All jobs' }, ...jobs.filter(j => j.status !== 'Draft').map(j => ({ value: j.id, label: `${j.title} (${j.id})` }))], pipeJob)}
        <div class="input-search" style="max-width:260px">${UI.icon('search')}<input id="hir-cq" placeholder="Search candidates" aria-label="Search candidates"></div>
        <label class="row small"><input type="checkbox" id="hir-rej" ${showRejected ? 'checked' : ''}> Show rejected (${rejected.length})</label>
      </div>
      <div class="board hir-board">${cols}</div>
      ${showRejected ? UI.card({ title: 'Rejected', body: rejected.length ? UI.table([
        { label: 'Candidate', render: c => `<a class="strong" href="#candidate--${c.id}">${esc(c.name)}</a>` },
        { label: 'Job', render: c => esc(job(c.job)?.title) },
        { label: 'Rejected at', render: c => esc(c.stage) },
        { label: 'Reason', render: c => esc(c.rejectReason || '') },
      ], rejected, { go: c => 'candidate--' + c.id }) : UI.empty('No rejected candidates', 'user-x'), flush: !!rejected.length, cls: 'mt' }) : ''}`;
  }

  function kcard(c, si) {
    const j = job(c.job);
    const next = DB.stages[si + 1];
    let extra = '';
    if (c.interview && c.stage === 'Interview') extra = `<div class="small mt-s" style="color:var(--amber)">${UI.icon('calendar', 'ic-sm')} ${UI.dateShort(c.interview.date)}, ${esc(c.interview.time)}</div>`;
    if (c.offer && c.stage === 'Offer') extra = `<div class="small mt-s">${UI.icon('file-signature', 'ic-sm')} Offer ${UI.money(c.offer.ctc)} ${UI.badge(c.offer.status, c.offer.status === 'Sent' ? 'blue' : undefined)}</div>`;
    if (c.converted) extra = `<div class="small mt-s">${UI.icon('user-check', 'ic-sm')} Employee ${esc(c.converted)}</div>`;
    return `<div class="kcard hir-kc" data-go="candidate--${c.id}">
      <div class="row between" style="flex-wrap:nowrap"><div class="row" style="flex-wrap:nowrap">${cav(c)}<div><div class="nm">${esc(c.name)}</div><div class="meta">${esc(j?.title || '')}</div></div></div></div>
      ${extra}
      <div class="foot"><span>${c.rating ? stars(c.rating) : '<span class="small muted">Not rated</span>'}</span><span class="small muted">${esc(c.source)}, ${UI.dateShort(c.applied)}</span></div>
      <div class="foot">
        <button class="btn sm" data-action="hir-move" data-id="${c.id}">${UI.icon('arrow-right-left')} Move</button>
        ${next && c.stage !== 'Offer' ? `<button class="btn sm ghost" data-action="hir-move-to" data-id="${c.id}" data-stage="${next}" title="Move to ${next}">${esc(next)} ${UI.icon('chevron-right')}</button>` : ''}
      </div>
    </div>`;
  }

  /* =====================================================================
     JOB DETAIL
     ===================================================================== */
  App.route('job', {
    title: p => 'Job ' + (p[0] || ''),
    after: root => labelTables(root),
    render([id]) {
      const j = job(id);
      if (!j) return UI.pageHead({ title: 'Job not found', crumbs: '<a href="#hiring">Hiring</a>' }) + UI.card({ body: UI.empty('This job does not exist in the demo data.', 'search-x') });
      const cs = jobCands(j.id);
      const live = cs.filter(c => c.status !== 'Rejected');
      const hired = cs.filter(c => c.stage === 'Hired').length;
      const max = Math.max(1, ...DB.stages.map(s => live.filter(c => c.stage === s).length));
      const funnel = `<div class="hir-funnel">${DB.stages.map(s => { const n = live.filter(c => c.stage === s).length; return `<div class="small">${esc(s)}</div>${UI.progress(n / max * 100, s === 'Hired' ? 'green' : s === 'Offer' ? 'gold' : '')}<div class="small strong right">${n}</div>`; }).join('')}</div>`;
      const table = UI.table([
        { label: 'Candidate', render: c => `<div class="person">${cav(c)}<div><a class="nm" href="#candidate--${c.id}">${esc(c.name)}</a><div class="meta">${esc(c.location)}, ${c.experience} yrs</div></div></div>` },
        { label: 'Stage', render: c => stageBadge(c) },
        { label: 'Rating', render: c => c.rating ? stars(c.rating) : '<span class="small muted">Not rated</span>' },
        { label: 'Source', key: 'source' },
        { label: 'Applied', render: c => UI.date(c.applied) },
      ], cs, { go: c => 'candidate--' + c.id, empty: 'No candidates yet. Share the job link or add a candidate.' });
      const hm = DB.emp(j.hiringManager);
      const canEdit = canHR() || j.hiringManager === App.me.code;
      const actions = [];
      if (canHR()) {
        if (j.status === 'Draft') actions.push(`<button class="btn primary" data-action="hir-job-status" data-id="${j.id}" data-status="Open">${UI.icon('send')} Publish job</button>`);
        if (j.status === 'Open') actions.push(`<button class="btn" data-action="hir-job-status" data-id="${j.id}" data-status="Filled">Close job</button>`);
        if (j.status === 'Filled') actions.push(`<button class="btn" data-action="hir-job-status" data-id="${j.id}" data-status="Open">Reopen</button>`);
        actions.push(`<button class="btn" data-action="hir-add-cand" data-job="${j.id}">${UI.icon('user-plus')} Add candidate</button>`);
      }
      if (canEdit) actions.push(`<button class="btn" data-action="hir-new-job" data-id="${j.id}">${UI.icon('pencil')} Edit</button>`);
      actions.push(`<a class="btn ${canHR() ? '' : 'primary'}" href="#hiring--pipeline" data-action="hir-open-pipe" data-job="${j.id}">${UI.icon('kanban')} Pipeline</a>`);
      return UI.pageHead({
        title: j.title,
        crumbs: `<a href="#hiring">Hiring</a> / ${esc(j.id)}`,
        sub: `${esc(DB.dept(j.dept).name)}, ${esc(DB.loc(j.location).name)}, ${esc(j.type)}. ${UI.badge(j.status, j.status === 'Filled' ? 'blue' : undefined)}`,
        actions: actions.join(''),
      }) + `<div class="grid g4 keep mb">
        ${UI.stat({ label: 'Openings', value: j.openings, sub: `${hired} filled` })}
        ${UI.stat({ label: 'Candidates', value: live.length, sub: `${cs.length - live.length} rejected` })}
        ${UI.stat({ label: 'In interview', value: live.filter(c => c.stage === 'Interview').length })}
        ${UI.stat({ label: 'Days open', value: j.posted ? UI.daysBetween(j.posted, DB.today) : 'Not posted' })}
      </div>
      <div class="grid g-side">
        <div class="grid" style="align-content:start">
          ${UI.card({ title: 'Candidates', body: table, flush: !!cs.length })}
          ${UI.card({ title: 'About the role', body: `<p>${esc(j.desc || 'No description yet.')}</p>${j.reqs.length ? `<h4 class="mt mb">Requirements</h4><ul style="margin:0;padding-left:18px">${j.reqs.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}` })}
        </div>
        <div class="grid" style="align-content:start">
          ${UI.card({ title: 'Pipeline', body: funnel })}
          ${UI.card({ title: 'Details', body: `<dl class="kv hir-kv">
            <dt>Hiring manager</dt><dd>${hm ? `<a href="#employee--${hm.code}">${esc(hm.name)}</a>` : ''}</dd>
            <dt>Salary range</dt><dd>${UI.money(j.range[0])} to ${UI.money(j.range[1])} a year</dd>
            <dt>Posted</dt><dd>${j.posted ? UI.date(j.posted) : 'Not posted'}</dd>
            <dt>Posted on</dt><dd>${j.channels.map(c => `<span class="hir-chip">${esc(c)}</span>`).join('')}</dd>
          </dl>` })}
          ${UI.card({ title: 'Hiring team', body: [j.hiringManager, 'S4', 'S18'].filter((v, i, a) => a.indexOf(v) === i).map((c, i) => `<div class="mb">${UI.person(c, i === 0 ? 'Hiring manager' : 'HR, recruiter')}</div>`).join('') })}
        </div>
      </div>`;
    },
  });

  /* =====================================================================
     CANDIDATE DETAIL
     ===================================================================== */
  App.route('candidate', {
    title: p => 'Candidate ' + (p[0] || ''),
    render([id]) {
      const c = cand(id);
      if (!c) return UI.pageHead({ title: 'Candidate not found', crumbs: '<a href="#hiring--pipeline">Hiring</a>' }) + UI.card({ body: UI.empty('This candidate does not exist in the demo data.', 'search-x') });
      const j = job(c.job);
      const si = DB.stages.indexOf(c.stage);
      const rejected = c.status === 'Rejected';
      const acts = [];
      if (!rejected && !c.converted) {
        acts.push(`<button class="btn" data-action="hir-move" data-id="${c.id}">${UI.icon('arrow-right-left')} Move stage</button>`);
        acts.push(`<button class="btn danger" data-action="hir-reject" data-id="${c.id}">Reject</button>`);
        if (canHR() && !c.offer && ['Interview', 'Offer'].includes(c.stage)) acts.push(`<button class="btn" data-action="hir-offer" data-id="${c.id}">${UI.icon('file-signature')} Create offer</button>`);
        if (canHR()) acts.push(`<button class="btn primary" data-action="hir-convert" data-id="${c.id}" ${c.offer || c.stage === 'Hired' ? '' : 'disabled title="Create an offer first"'}>${UI.icon('user-check')} Convert to employee</button>`);
      }
      if (rejected && canHR()) acts.push(`<button class="btn" data-action="hir-restore" data-id="${c.id}">Move back to pipeline</button>`);
      if (c.converted) {
        const ob = DB.onboarding.find(o => o.code === c.converted);
        acts.push(`<a class="btn" href="#employee--${c.converted}">${UI.icon('user-round')} Employee ${esc(c.converted)}</a>`);
        if (ob) acts.push(`<a class="btn primary" href="#onboarding-case--${ob.id}">${UI.icon('user-plus')} Onboarding</a>`);
      }

      const profile = `<div class="row mb" style="flex-wrap:nowrap">${cav(c, true)}<div><div class="strong" style="font-size:16px">${esc(c.name)}</div><div class="small muted">${esc(c.location)}</div><div class="mt-s">${stars(c.rating)}</div></div></div>
        <dl class="kv hir-kv">
          <dt>Phone</dt><dd>${esc(c.phone)}</dd>
          <dt>Email</dt><dd>${esc(c.email)}</dd>
          <dt>Education</dt><dd>${esc(c.education)}</dd>
          <dt>Experience</dt><dd>${c.experience} years</dd>
          <dt>Current CTC</dt><dd>${c.currentCtc ? UI.money(c.currentCtc) : 'Fresher'}</dd>
          <dt>Notice period</dt><dd>${c.noticeDays ? c.noticeDays + ' days' : 'Immediate'}</dd>
          <dt>Source</dt><dd>${esc(c.source)}</dd>
          <dt>Applied</dt><dd>${UI.date(c.applied)}</dd>
          <dt>Skills</dt><dd>${c.skills.map(s => `<span class="hir-chip">${esc(s)}</span>`).join('')}</dd>
        </dl>
        <div class="lc-doc" style="display:flex;gap:10px;align-items:center;margin-top:14px;padding:10px;border:1px solid var(--line);border-radius:8px">${UI.icon('file-text')}<div class="grow small"><div class="strong">Resume_${esc(c.name.replace(/ /g, '_'))}.pdf</div><div class="muted">Uploaded ${UI.date(c.applied)}</div></div><button class="btn sm" data-action="hir-resume">View</button></div>`;

      const rating = `<div class="hir-stars big" role="radiogroup" aria-label="Rating">${[1, 2, 3, 4, 5].map(i => `<button type="button" class="${c.rating >= i ? 'on' : ''}" data-action="hir-rate" data-id="${c.id}" data-n="${i}" aria-label="${i} star${i > 1 ? 's' : ''}">${UI.icon('star')}</button>`).join('')}</div>
        <div class="small muted mt-s">${c.rating ? `Overall ${c.rating} of 5. ${c.notes.filter(n => n.rating).length} interviewer score${c.notes.filter(n => n.rating).length === 1 ? '' : 's'}.` : 'Not rated yet. Click a star to rate.'}</div>`;

      const notes = c.notes.length ? c.notes.slice().reverse().map(n => `<div class="hir-note">
          <div class="row between">${UI.person(n.by, UI.date(n.date), { size: 'sm' })}<div class="row">${n.rating ? stars(n.rating) : ''}${n.rec ? UI.badge(n.rec, n.rec === 'Move ahead' ? 'green' : n.rec === 'Reject' ? 'red' : 'amber') : ''}</div></div>
          <p class="mt-s">${esc(n.text)}</p></div>`).join('') : UI.empty('No interview notes yet', 'message-square');

      const interview = c.interview ? `<div class="row" style="flex-wrap:nowrap;align-items:flex-start">${UI.icon('calendar')}<div class="grow"><div class="strong">${UI.weekday(c.interview.date)}, ${UI.date(c.interview.date)} at ${esc(c.interview.time)}</div><div class="small muted">${esc(c.interview.mode)}</div><div class="mt-s">${UI.avatars(c.interview.panel)}</div></div></div>` : `<p class="small muted">No interview scheduled.</p>`;

      let offer;
      if (c.offer) {
        const o = c.offer;
        offer = `<dl class="kv hir-kv"><dt>Designation</dt><dd>${esc(o.designation || j?.title)}</dd><dt>Annual CTC</dt><dd class="strong">${UI.money(o.ctc)}</dd><dt>Monthly gross</dt><dd>${UI.money(o.ctc / 12)}</dd><dt>Joining date</dt><dd>${UI.date(o.joining)}</dd><dt>Sent on</dt><dd>${o.sent ? UI.date(o.sent) : 'Not sent'}</dd><dt>Status</dt><dd>${UI.badge(o.status, o.status === 'Sent' ? 'blue' : undefined)}</dd></dl>`;
      } else offer = UI.empty(['Interview', 'Offer'].includes(c.stage) ? 'No offer yet' : 'Offers open once the candidate reaches interview', 'file-signature');
      const offerActs = c.offer && canHR() && !c.converted ? `${c.offer.status === 'Sent' ? `<button class="btn sm" data-action="hir-offer-status" data-id="${c.id}" data-status="Declined">Mark declined</button><button class="btn sm primary" data-action="hir-offer-status" data-id="${c.id}" data-status="Accepted">Mark accepted</button>` : ''}<button class="btn sm" data-action="hir-offer-letter">${UI.icon('download')} Offer letter</button>` : (!c.offer && canHR() && !rejected && ['Interview', 'Offer'].includes(c.stage) ? `<button class="btn sm primary" data-action="hir-offer" data-id="${c.id}">Create offer</button>` : '');

      return UI.pageHead({
        title: c.name,
        crumbs: `<a href="#hiring--pipeline">Hiring</a> / <a href="#job--${c.job}">${esc(j?.title || c.job)}</a> / ${esc(c.id)}`,
        sub: `Candidate for ${esc(j?.title || '')}, ${esc(DB.loc(j?.location).name)}. ${stageBadge(c)}`,
        actions: acts.join(''),
      }) + (rejected ? `<div class="banner mb" style="background:var(--red-soft)">${UI.icon('user-x')}<div>Rejected at ${esc(c.stage)}${c.rejectReason ? `: ${esc(c.rejectReason)}` : ''}.</div></div>` : '')
        + (c.converted ? `<div class="banner info mb">${UI.icon('user-check')}<div>Converted to employee ${esc(c.converted)}. Onboarding is tracked by HR.</div></div>` : '')
        + `<div class="card mb" style="padding:14px 16px 0;overflow-x:auto">${UI.steps(DB.stages, c.stage === 'Hired' ? 5 : si)}</div>
      <div class="grid g-side">
        <div class="grid" style="align-content:start">
          ${UI.card({ title: 'Interview notes', actions: !rejected ? `<button class="btn sm primary" data-action="hir-note" data-id="${c.id}">${UI.icon('plus')} Add note</button>` : '', body: notes })}
          ${UI.card({ title: 'Offer', actions: offerActs, body: offer })}
          ${UI.card({ title: 'Activity', body: `<div class="hir-tl">${c.history.map(h => `<div><div class="small">${esc(h.text)}</div><div class="small muted">${UI.date(h.date)}</div></div>`).join('')}</div>` })}
        </div>
        <div class="grid" style="align-content:start">
          ${UI.card({ title: 'Profile', body: profile })}
          ${UI.card({ title: 'Rating', body: rating })}
          ${UI.card({ title: 'Interview', actions: !rejected && !c.converted ? `<button class="btn ghost sm" data-action="hir-schedule" data-id="${c.id}">${c.interview ? 'Reschedule' : 'Schedule'}</button>` : '', body: interview })}
        </div>
      </div>`;
    },
  });

  /* =====================================================================
     ACTIONS
     ===================================================================== */
  function moveTo(c, stage, quiet) {
    if (stage === c.stage) { UI.closeModal(); return; }
    if (stage === 'Hired' && !c.offer) { UI.toast('Create and send an offer before marking hired', 'alert-triangle'); return; }
    c.stage = stage; c.status = 'Active'; log(c, `Moved to ${stage}`);
    if (!quiet) UI.simulate(`${c.name} moved to ${stage}`, App.refresh);
  }

  App.actionsFrom({
    'hir-open-pipe'(el) { pipeJob = el.dataset.job; App.go('hiring', 'pipeline'); },
    'hir-resume'() { UI.toast('Resume opened in a new tab (simulated)', 'file-text'); },
    'hir-offer-letter'() { UI.toast('Offer letter PDF generated (simulated)', 'download'); },

    'hir-move'(el) {
      const c = cand(el.dataset.id);
      UI.modal({ title: `Move ${c.name}`, body: `<p class="small muted mb">Currently in ${esc(c.stage)}. Pick the new stage.</p><div class="hir-stage-pick">${DB.stages.map(s => `<button type="button" class="btn ${s === c.stage ? 'primary' : ''}" data-action="hir-move-to" data-id="${c.id}" data-stage="${s}">${UI.badge(String(DB.stages.indexOf(s) + 1), stageTone(s))} ${esc(s)}${s === c.stage ? ' (current)' : ''}</button>`).join('')}</div>
        <div class="mt">${UI.field('Note for the activity log', '<textarea id="mv-note" placeholder="Optional"></textarea>')}</div>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn danger" data-action="hir-reject" data-id="${c.id}">Reject instead</button>` });
    },
    'hir-move-to'(el) { moveTo(cand(el.dataset.id), el.dataset.stage); },

    'hir-reject'(el) {
      const c = cand(el.dataset.id);
      UI.modal({ title: 'Reject ' + c.name, body: `<form id="f-hir-rej" data-action="hir-reject-submit" data-id="${c.id}">${UI.field('Reason', UI.select('rj-reason', ['Not enough experience', 'Salary expectation too high', 'Location does not work', 'Did not clear interview', 'Candidate withdrew', 'Position filled', 'Other']))}<label class="row small"><input type="checkbox" checked id="rj-mail"> Send a polite regret email</label></form>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn danger" type="submit" form="f-hir-rej">Reject</button>` });
    },
    'hir-reject-submit'(form) {
      const c = cand(form.dataset.id); c.status = 'Rejected'; c.rejectReason = form.querySelector('#rj-reason').value; log(c, `Rejected (${c.rejectReason})`);
      UI.simulate(`${c.name} rejected${form.querySelector('#rj-mail').checked ? ', regret email sent' : ''}`, App.refresh);
    },
    'hir-restore'(el) { const c = cand(el.dataset.id); c.status = 'Active'; c.rejectReason = ''; log(c, 'Moved back to pipeline'); UI.toast(`${c.name} is back in ${c.stage}`); App.refresh(); },

    'hir-rate'(el) { const c = cand(el.dataset.id); c.rating = Number(el.dataset.n); log(c, `Rated ${c.rating} of 5`); UI.toast(`Rated ${c.rating} of 5`); App.refresh(); },

    'hir-note'(el) {
      const c = cand(el.dataset.id);
      UI.modal({ title: 'Add interview note', body: `<form id="f-hir-note" data-action="hir-note-submit" data-id="${c.id}">
          <div class="grid g2" style="gap:0 16px">
            ${UI.field('Round', UI.select('nt-round', ['Phone screen', 'Interview round 1', 'Demo lesson', 'Final round with manager', 'HR discussion']))}
            ${UI.field('Score', UI.select('nt-score', [{ value: 5, label: '5, excellent' }, { value: 4, label: '4, strong' }, { value: 3, label: '3, average' }, { value: 2, label: '2, weak' }, { value: 1, label: '1, poor' }], 4))}
          </div>
          ${UI.field('Recommendation', UI.select('nt-rec', ['Move ahead', 'Hold', 'Reject']))}
          ${UI.field('Notes', '<textarea id="nt-text" required placeholder="Strengths, concerns, fit with night school work"></textarea>')}
        </form>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-hir-note">Save note</button>` });
    },
    'hir-note-submit'(form) {
      const c = cand(form.dataset.id); const v = id => form.querySelector('#' + id).value;
      if (!v('nt-text').trim()) { UI.toast('Write a short note first', 'alert-triangle'); return; }
      c.notes.push({ by: App.me.code, text: `${v('nt-round')}: ${v('nt-text').trim()}`, date: DB.today, rating: Number(v('nt-score')), rec: v('nt-rec') });
      const scores = c.notes.filter(n => n.rating).map(n => n.rating);
      c.rating = Math.round(scores.reduce((s, x) => s + x, 0) / scores.length);
      log(c, 'Interview note added');
      UI.simulate('Interview note saved', App.refresh);
    },

    'hir-schedule'(el) {
      const c = cand(el.dataset.id); const j = job(c.job); const cur = c.interview || {};
      UI.modal({ title: 'Schedule interview', body: `<form id="f-hir-iv" data-action="hir-schedule-submit" data-id="${c.id}">
          <div class="grid g2" style="gap:0 16px">${UI.field('Date', UI.input('iv-date', cur.date || UI.addDays(DB.today, 3), 'type="date" required'))}${UI.field('Time', UI.input('iv-time', cur.time || '11:00', 'type="time" required'))}</div>
          ${UI.field('Mode', UI.select('iv-mode', ['In person, Pune office', 'In person, Mumbai Head Office', 'Video call', 'Demo lesson at a night school'], cur.mode))}
          ${UI.field('Panel', UI.select('iv-panel', UI.empOptions(), j.hiringManager), 'The hiring manager plus one more person is suggested')}
          <label class="row small"><input type="checkbox" checked> Send calendar invite and SMS to the candidate</label>
        </form>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-hir-iv">Schedule</button>` });
    },
    'hir-schedule-submit'(form) {
      const c = cand(form.dataset.id); const v = id => form.querySelector('#' + id).value;
      const panel = [v('iv-panel'), job(c.job).hiringManager].filter((x, i, a) => a.indexOf(x) === i);
      c.interview = { date: v('iv-date'), time: v('iv-time'), mode: v('iv-mode'), panel };
      if (DB.stages.indexOf(c.stage) < 2) c.stage = 'Interview';
      log(c, `Interview scheduled for ${UI.date(c.interview.date)}`);
      UI.simulate(`Interview on ${UI.date(c.interview.date)} at ${c.interview.time}. Invites sent`, App.refresh);
    },

    'hir-offer'(el) {
      const c = cand(el.dataset.id); const j = job(c.job);
      UI.modal({ title: 'Create offer for ' + c.name, body: `<form id="f-hir-offer" data-action="hir-offer-submit" data-id="${c.id}">
          <div class="grid g2" style="gap:0 16px">
            ${UI.field('Designation', UI.select('of-desig', DB.designations, DB.designations.includes(j.title) ? j.title : 'Field Coordinator'))}
            ${UI.field('Employment type', UI.select('of-type', ['Full time', 'Contract', 'Intern'], j.type))}
            ${UI.field('Annual CTC', UI.input('of-ctc', Math.round((j.range[0] + j.range[1]) / 2 / 1000) * 1000, 'type="number" min="0" required'), `Range ${lakh(j.range[0])} to ${lakh(j.range[1])}`)}
            ${UI.field('Joining date', UI.input('of-join', UI.addDays(DB.today, Math.max(14, c.noticeDays || 0)), 'type="date" required'))}
            ${UI.field('Salary structure', UI.select('of-ss', DB.salaryStructures.map(s => ({ value: s.id, label: s.name }))))}
            ${UI.field('Offer valid till', UI.input('of-valid', UI.addDays(DB.today, 7), 'type="date"'))}
          </div>
          <label class="row small"><input type="checkbox" checked id="of-send"> Email the offer letter to ${esc(c.email)}</label>
        </form>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-hir-offer">${UI.icon('send')} Create offer</button>`, wide: true });
    },
    'hir-offer-submit'(form) {
      const c = cand(form.dataset.id); const v = id => form.querySelector('#' + id).value;
      const send = form.querySelector('#of-send').checked;
      c.offer = { ctc: Number(v('of-ctc')) || 0, joining: v('of-join'), designation: v('of-desig'), type: v('of-type'), status: send ? 'Sent' : 'Draft', sent: send ? DB.today : null };
      c.stage = 'Offer'; log(c, `Offer of ${UI.money(c.offer.ctc)} ${send ? 'sent' : 'drafted'}`);
      UI.simulate(send ? `Offer sent to ${c.name}` : 'Offer saved as draft', App.refresh);
    },
    'hir-offer-status'(el) {
      const c = cand(el.dataset.id); c.offer.status = el.dataset.status; log(c, `Offer ${el.dataset.status.toLowerCase()}`);
      UI.toast(`Offer marked ${el.dataset.status.toLowerCase()}`); App.refresh();
    },

    'hir-convert'(el) {
      const c = cand(el.dataset.id); const j = job(c.job); const o = c.offer || {};
      const code = window.Lifecycle ? Lifecycle.nextEmpCode() : 'S' + (DB.employees.length + 1);
      UI.modal({ title: 'Convert to employee', body: `<form id="f-hir-conv" data-action="hir-convert-submit" data-id="${c.id}">
          <div class="banner info mb">${UI.icon('info')}<div class="small">Creates an Invited employee profile from the candidate and offer, then starts onboarding. ${esc(c.name.split(' ')[0])} gets an invite link to fill personal, bank and document details.</div></div>
          ${o.status && o.status !== 'Accepted' ? `<div class="banner mb">${UI.icon('alert-triangle')}<div class="small">The offer is ${esc(o.status.toLowerCase())}, not accepted yet. You can still convert.</div></div>` : ''}
          <div class="grid g2" style="gap:0 16px">
            ${UI.field('Employee code', UI.input('cv-code', code, 'required'))}
            ${UI.field('Designation', UI.select('cv-desig', DB.designations, o.designation || j.title))}
            ${UI.field('Department', UI.select('cv-dept', DB.departments.map(d => ({ value: d.id, label: d.name })), j.dept))}
            ${UI.field('Location', UI.select('cv-loc', DB.locations.map(l => ({ value: l.id, label: l.name })), j.location))}
            ${UI.field('Reporting manager', UI.select('cv-mgr', UI.empOptions(), j.hiringManager))}
            ${UI.field('Joining date', UI.input('cv-join', o.joining || UI.addDays(DB.today, 14), 'type="date" required'))}
          </div>
          <dl class="kv hir-kv"><dt>Annual CTC</dt><dd>${o.ctc ? UI.money(o.ctc) : 'Not set'}</dd><dt>Invite goes to</dt><dd>${esc(c.email)}</dd></dl>
        </form>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-hir-conv">${UI.icon('user-check')} Convert and start onboarding</button>`, wide: true });
    },
    'hir-convert-submit'(form) {
      const c = cand(form.dataset.id); const j = job(c.job); const v = id => form.querySelector('#' + id).value;
      const code = v('cv-code').trim();
      if (DB.emp(code)) { UI.toast(`${code} is already taken`, 'alert-triangle'); return; }
      if (!window.Lifecycle) { UI.toast('Onboarding module is not loaded', 'alert-triangle'); return; }
      const caseId = Lifecycle.createJoiner({ code, name: c.name, email: c.email, phone: c.phone, designation: v('cv-desig'), dept: v('cv-dept'), location: v('cv-loc'), manager: v('cv-mgr'), type: c.offer?.type || j.type, joinDate: v('cv-join'), ctc: c.offer?.ctc || 0, buddy: null, candidate: c.id });
      c.stage = 'Hired'; c.status = 'Active'; c.converted = code; if (c.offer) c.offer.status = 'Accepted';
      log(c, `Converted to employee ${code}`);
      const filled = jobCands(j.id).filter(x => x.stage === 'Hired').length;
      if (filled >= j.openings && j.status === 'Open') j.status = 'Filled';
      UI.simulate(`${c.name} is now ${code}. Onboarding started and invite sent`, () => App.go('onboarding-case', caseId));
    },

    'hir-new-job'(el) {
      const j = el.dataset.id ? job(el.dataset.id) : null;
      const request = !canHR();
      UI.modal({ title: j ? 'Edit job' : request ? 'Request a new position' : 'Create job', wide: true, body: `<form id="f-hir-job" data-action="hir-job-submit" data-id="${j ? j.id : ''}">
          ${request && !j ? `<div class="banner info mb">${UI.icon('info')}<div class="small">Your request goes to HR. They publish the job once the budget is confirmed.</div></div>` : ''}
          ${UI.field('Job title', UI.input('jb-title', j?.title || '', 'required placeholder="e.g. Field Coordinator"'))}
          <div class="grid g2" style="gap:0 16px">
            ${UI.field('Department', UI.select('jb-dept', DB.departments.map(d => ({ value: d.id, label: d.name })), j?.dept || (request ? App.me.dept : 'PROG')))}
            ${UI.field('Location', UI.select('jb-loc', DB.locations.map(l => ({ value: l.id, label: l.name })), j?.location || 'PUN'))}
            ${UI.field('Number of openings', UI.input('jb-open', j?.openings || 1, 'type="number" min="1" required'))}
            ${UI.field('Employment type', UI.select('jb-type', ['Full time', 'Contract', 'Intern'], j?.type || 'Full time'))}
            ${UI.field('Salary from (yearly)', UI.input('jb-min', j?.range[0] || 300000, 'type="number" min="0"'))}
            ${UI.field('Salary to (yearly)', UI.input('jb-max', j?.range[1] || 400000, 'type="number" min="0"'))}
            ${UI.field('Hiring manager', UI.select('jb-hm', UI.empOptions(), j?.hiringManager || App.me.code))}
            ${UI.field('Funded by project', UI.select('jb-proj', [{ value: '', label: 'Core budget' }, ...DB.projects.map(p => ({ value: p.id, label: p.name }))]))}
          </div>
          ${UI.field('Description', `<textarea id="jb-desc" placeholder="What the person will do day to day">${esc(j?.desc || '')}</textarea>`)}
          ${!j && !request ? `${UI.field('Post on', `<div class="row">${['Masoom careers page', 'Naukri', 'LinkedIn', 'Referrals', 'Idealist'].map((c, i) => `<label class="row small"><input type="checkbox" name="jb-ch" value="${esc(c)}" ${i < 4 ? 'checked' : ''}> ${esc(c)}</label>`).join('')}</div>`)}` : ''}
          <input type="hidden" id="jb-mode" value="Open">
        </form>`,
        foot: j ? `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-hir-job">Save changes</button>`
          : request ? `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-hir-job">Send request to HR</button>`
            : `<button class="btn" data-close>Cancel</button><button class="btn" data-action="hir-job-draft">Save as draft</button><button class="btn primary" type="submit" form="f-hir-job">${UI.icon('send')} Publish job</button>` });
    },
    'hir-job-draft'() { const f = document.getElementById('f-hir-job'); f.querySelector('#jb-mode').value = 'Draft'; App.actions['hir-job-submit'](f); },
    'hir-job-submit'(form) {
      const v = id => form.querySelector('#' + id)?.value;
      const title = (v('jb-title') || '').trim();
      if (!title) { UI.toast('Enter a job title', 'alert-triangle'); return; }
      const fields = { title, dept: v('jb-dept'), location: v('jb-loc'), openings: Number(v('jb-open')) || 1, type: v('jb-type'), range: [Number(v('jb-min')) || 0, Number(v('jb-max')) || 0], hiringManager: v('jb-hm'), desc: v('jb-desc') };
      if (form.dataset.id) { Object.assign(job(form.dataset.id), fields); UI.simulate('Job updated', App.refresh); return; }
      const id = 'J-' + (Math.max(...DB.jobs.map(j => Number(j.id.split('-')[1]) || 0)) + 1);
      const request = !canHR();
      const status = request ? 'Draft' : v('jb-mode');
      const channels = [...form.querySelectorAll('[name="jb-ch"]:checked')].map(x => x.value);
      DB.jobs.unshift(Object.assign({ id, status, posted: status === 'Open' ? DB.today : null, reqs: [], channels: channels.length ? channels : ['Masoom careers page'] }, fields));
      if (request) { UI.simulate(`Request for ${title} sent to Anjali Kulkarni (HR)`, App.refresh); return; }
      UI.simulate(status === 'Open' ? `${title} published on ${channels.length} channels` : `${title} saved as draft`, () => App.go('job', id));
    },
    'hir-job-status'(el) {
      const j = job(el.dataset.id); j.status = el.dataset.status; if (j.status === 'Open' && !j.posted) j.posted = DB.today;
      UI.toast(j.status === 'Open' ? `${j.title} is live` : `${j.title} closed`); App.refresh();
    },

    'hir-add-cand'(el) {
      const open = DB.jobs.filter(j => j.status === 'Open');
      UI.modal({ title: 'Add candidate', body: `<form id="f-hir-cand" data-action="hir-cand-submit">
          ${UI.field('Job', UI.select('cd-job', open.map(j => ({ value: j.id, label: `${j.title} (${j.id})` })), el.dataset.job || open[0]?.id))}
          <div class="grid g2" style="gap:0 16px">
            ${UI.field('Full name', UI.input('cd-name', '', 'required'))}
            ${UI.field('Phone', UI.input('cd-phone', '', 'placeholder="+91"'))}
            ${UI.field('Email', UI.input('cd-email', '', 'type="email"'))}
            ${UI.field('Source', UI.select('cd-src', ['Referral', 'Naukri', 'LinkedIn', 'Website', 'Walk-in', 'Campus']))}
            ${UI.field('Current location', UI.input('cd-loc', '', 'placeholder="e.g. Hadapsar, Pune"'))}
            ${UI.field('Experience (years)', UI.input('cd-exp', 1, 'type="number" min="0"'))}
          </div>
          ${UI.field('Resume', '<div class="lc-drop" style="border:2px dashed var(--line);border-radius:10px;padding:12px;display:flex;gap:10px;align-items:center"><span>Drop a PDF here or</span><button type="button" class="btn sm" data-action="hir-noop-upload">Choose file</button></div>')}
        </form>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-hir-cand">Add to pipeline</button>` });
    },
    'hir-noop-upload'() { UI.toast('Resume attached (simulated)', 'paperclip'); },
    'hir-cand-submit'(form) {
      const v = id => form.querySelector('#' + id).value.trim();
      if (!v('cd-name')) { UI.toast('Enter the candidate name', 'alert-triangle'); return; }
      const id = 'C-' + (Math.max(...DB.candidates.map(c => Number(c.id.split('-')[1]) || 0)) + 1);
      const name = v('cd-name');
      DB.candidates.unshift({ id, name, job: v('cd-job'), stage: 'Applied', source: v('cd-src'), applied: DB.today, phone: v('cd-phone') || '+91 90000 00000', rating: null,
        email: v('cd-email') || name.toLowerCase().replace(/ /g, '.') + '@gmail.com', location: v('cd-loc') || 'Pune', education: 'Not added', experience: Number(v('cd-exp')) || 0, currentCtc: 0, noticeDays: 30, skills: [], notes: [], status: 'Active', history: [{ date: DB.today, text: `Added by ${App.me.name} (${v('cd-src')})` }] });
      UI.simulate(`${name} added to Applied`, () => App.go('candidate', id));
    },
  });
  /* Hiring is for HR, super admin, hiring managers and leadership. Candidate data is personal, so other roles see a notice. */
  ['hiring', 'job', 'candidate'].forEach(n => {
    const d = App.routes[n]; if (!d) return;
    const ok = () => ['hr', 'admin', 'manager', 'leadership'].includes(App.role);
    const r = d.render, a = d.after;
    d.render = params => ok() ? r.call(d, params) : UI.pageHead({ title: 'Hiring' }) + UI.card({ body: `<div class="banner info">${UI.icon('lock')}<div>Job openings and candidate profiles are visible to HR admins, hiring managers and leadership. To request a new position, ask your reporting manager.</div></div>` });
    if (a) d.after = (root, params) => { if (ok()) a.call(d, root, params); };
  });
})();
