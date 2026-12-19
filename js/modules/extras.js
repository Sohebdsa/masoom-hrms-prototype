/* extras module: letters and travel requests, documents and policies, announcements */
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
    .extras-doc{display:flex;gap:12px;align-items:center;padding:12px 16px;border-bottom:1px solid var(--line)}
    .extras-doc:last-child{border-bottom:0}
    .extras-doc .ic{width:38px;height:38px;border-radius:8px;display:grid;place-items:center;background:var(--plum-soft);color:var(--primary);flex:none}
    .extras-doc .ic.lock{background:var(--red-soft);color:var(--red)}
    .extras-ann{padding:18px}
    .extras-ann + .extras-ann{margin-top:14px}
    .extras-ann h3{font-size:16px;margin:10px 0 6px}
    .extras-ann.pinned{border-color:var(--gold);box-shadow:inset 3px 0 0 var(--gold)}
    .extras-drop{border:2px dashed var(--line);border-radius:10px;padding:22px;text-align:center;color:var(--muted);cursor:pointer}
    .extras-drop:hover{border-color:var(--primary);color:var(--primary)}
    .extras-policy{max-height:320px;overflow:auto;padding:14px;background:var(--panel-2);border:1px solid var(--line);border-radius:8px;line-height:1.6}
    .extras-policy h4{margin:12px 0 4px}
    .extras-actions{display:flex;gap:6px;flex-wrap:wrap}
  </style>`);

  const esc = UI.esc;
  const isHR = () => App.can('hr', 'admin');
  const labelTables = root => root.querySelectorAll('table.stack').forEach(t => {
    const hs = [...t.querySelectorAll('thead th')].map(th => th.textContent);
    t.querySelectorAll('tbody tr').forEach(tr => [...tr.children].forEach((td, i) => td.setAttribute('data-l', hs[i] || '')));
  });
  const LETTERS = [
    { type: 'Salary certificate', icon: 'badge-indian-rupee', desc: 'Monthly salary breakup on letterhead, for loans and visas', days: '1 working day' },
    { type: 'Experience letter', icon: 'award', desc: 'Role, dates of service and responsibilities', days: '2 working days' },
    { type: 'Address proof letter', icon: 'home', desc: 'Confirms your address on record, for bank KYC or rent', days: '1 working day' },
  ];

  /* extra demo data for personas without documents */
  ['S8', 'S4', 'S5', 'S12', 'S1', 'S6'].forEach((c, i) => {
    if (DB.documents[c]) return;
    const e = DB.emp(c);
    DB.documents[c] = [
      { name: 'Aadhaar card', type: 'ID proof', uploaded: e.joinDate, verified: 'S18', restricted: true },
      { name: 'PAN card', type: 'Tax', uploaded: e.joinDate, verified: 'S18', restricted: true },
      { name: ['MA Education certificate', 'MBA degree certificate', 'CA certificate', 'MSW degree certificate', 'MA Economics certificate', 'BTech degree certificate'][i], type: 'Education', uploaded: e.joinDate, verified: 'S4', restricted: false },
      { name: 'Offer letter', type: 'HR letter', uploaded: e.joinDate, verified: 'S4', restricted: false },
    ];
  });
  if (!DB.policyAcks) DB.policyAcks = { S21: ['Employee handbook 2026', 'Leave policy', 'Child safeguarding policy', 'POSH policy'] };
  const POLICY_TEXT = {
    'Leave policy': ['Who this applies to', 'All full time and contract staff. Interns follow their internship letter.', 'Leave types', 'Casual leave 8 days, sick leave 8 days and earned leave 15 days per year. Earned leave carries forward up to 30 days.', 'How to apply', 'Apply in the HRMS at least 3 days in advance for casual and earned leave. Sick leave can be applied on the same day. Leave over 5 days also needs HR approval.'],
    'Child safeguarding policy': ['Our commitment', 'Every child in a Masoom night school has the right to be safe. All staff and volunteers follow this policy without exception.', 'Code of conduct', 'Never be alone with a learner in a closed room. Do not share personal phone numbers with learners. Report any concern to the safeguarding officer within 24 hours.'],
  };
  const policyBody = name => {
    const t = POLICY_TEXT[name] || ['Purpose', `This ${name.toLowerCase()} sets out what Masoom expects from staff and what staff can expect from Masoom.`, 'Scope', 'Applies to all staff, interns and volunteers in Mumbai, Pune and Nashik, including field staff at night schools.', 'Responsibilities', 'Managers make sure their team has read this policy. HR reviews it every year and records each acknowledgement in the HRMS.'];
    let h = ''; for (let i = 0; i < t.length; i += 2) h += `<h4>${esc(t[i])}</h4><p>${esc(t[i + 1])}</p>`;
    return h;
  };

  /* ================= requests ================= */
  App.route('requests', {
    title: 'Letters and travel',
    render(params) {
      const tab = params[0] === 'travel' ? 'travel' : params[0] === 'all' && isHR() ? 'all' : 'letters';
      const me = App.me.code;
      const myLetters = DB.letterRequests.filter(l => l.code === me);
      const myTravel = DB.travelRequests.filter(t => t.code === me);
      const pendingLetters = DB.letterRequests.filter(l => l.status === 'Pending HR');
      const tabs = [
        { id: 'letters', label: 'Letters', href: '#requests--letters', count: myLetters.length || null },
        { id: 'travel', label: 'Travel', href: '#requests--travel', count: myTravel.length || null },
      ];
      if (isHR()) tabs.push({ id: 'all', label: 'All requests (HR)', href: '#requests--all', count: pendingLetters.length || null });

      let body = '';
      if (tab === 'letters') {
        body = `<div class="grid g3 mb">${LETTERS.map(l => `<div class="card stat"><div class="row">${UI.icon(l.icon)}<span class="strong">${esc(l.type)}</span></div><div class="small muted mt-s">${esc(l.desc)}</div><div class="row between mt"><span class="small muted">${esc(l.days)}</span><button class="btn sm primary" data-action="ex-letter-new" data-type="${esc(l.type)}">Request</button></div></div>`).join('')}</div>` +
          UI.card({ title: 'My letter requests', flush: true, body: UI.table([
            { label: 'Letter', render: l => `<div class="strong">${esc(l.type)}</div><div class="small muted">${esc(l.id)}</div>` },
            { label: 'Purpose', render: l => esc(l.purpose) },
            { label: 'Requested', render: l => UI.date(l.date) },
            { label: 'Status', render: l => UI.badge(l.status) },
            { label: '', render: l => l.status === 'Ready' ? `<button class="btn sm" data-action="ex-letter-dl" data-id="${l.id}">${UI.icon('download')} Download</button>` : '<span class="small muted">HR will email you when ready</span>' },
          ], myLetters, { empty: 'No letter requests yet. Pick a letter above to request one.' }) });
      } else if (tab === 'travel') {
        body = UI.card({ title: 'My travel requests', flush: true, actions: `<button class="btn sm primary" data-action="ex-travel-new">${UI.icon('plus')} New travel request</button>`,
          body: UI.table([
            { label: 'Trip', render: t => `<div class="strong">${esc(t.from)} to ${esc(t.to)}</div><div class="small muted">${esc(t.id)}, ${esc(t.mode)}</div>` },
            { label: 'Dates', render: t => { const [a, b] = t.dates.split(' to '); return `${UI.dateShort(a)} to ${UI.date(b)}`; } },
            { label: 'Purpose', render: t => esc(t.purpose) },
            { label: 'Project', render: t => t.project ? esc(DB.project(t.project)?.name || t.project) : '<span class="muted">None</span>' },
            { label: 'Advance', cls: 'num', render: t => t.advance ? UI.money(t.advance) : '<span class="muted">None</span>' },
            { label: 'Status', render: t => UI.badge(t.status) },
          ], myTravel, { empty: 'No travel requests yet' }),
          foot: `<span class="small muted grow">Approval chain: ${esc((DB.approvalChains.find(c => c.type === 'Travel request') || { steps: [] }).steps.join(', then '))}. Advances are paid with the next payroll or by bank transfer.</span>` });
      } else {
        const others = DB.letterRequests.slice().sort((a, b) => (a.status === 'Pending HR' ? 0 : 1) - (b.status === 'Pending HR' ? 0 : 1) || b.date.localeCompare(a.date));
        body = `<div class="grid g3 keep mb">
            ${UI.stat({ label: 'Letters waiting for HR', value: pendingLetters.length, hl: !!pendingLetters.length })}
            ${UI.stat({ label: 'Travel pending approval', value: DB.travelRequests.filter(t => /Pending/.test(t.status)).length })}
            ${UI.stat({ label: 'Letters ready this month', value: DB.letterRequests.filter(l => l.status === 'Ready').length })}
          </div>` +
          UI.card({ title: 'Letter requests', flush: true, body: UI.table([
            { label: 'Employee', render: l => UI.person(l.code, `${l.code}, ${DB.emp(l.code).designation}`) },
            { label: 'Letter', render: l => `<div class="strong">${esc(l.type)}</div><div class="small muted">${esc(l.purpose)}</div>` },
            { label: 'Requested', render: l => UI.date(l.date) },
            { label: 'Status', render: l => UI.badge(l.status) },
            { label: '', render: l => l.status === 'Pending HR' ? `<button class="btn sm primary" data-action="ex-letter-gen" data-id="${l.id}">${UI.icon('file-check-2')} Generate</button>` : `<button class="btn sm" data-action="ex-letter-dl" data-id="${l.id}">${UI.icon('download')} Download</button>` },
          ], others) }) + '<div class="mt"></div>' +
          UI.card({ title: 'Travel requests', flush: true, body: UI.table([
            { label: 'Employee', render: t => UI.person(t.code) },
            { label: 'Trip', render: t => `<div class="strong">${esc(t.from)} to ${esc(t.to)}</div><div class="small muted">${esc(t.dates.replace(/(\d{4}-\d{2}-\d{2})/g, m => UI.dateShort(m)))}</div>` },
            { label: 'Purpose', render: t => esc(t.purpose) },
            { label: 'Advance', cls: 'num', render: t => t.advance ? UI.money(t.advance) : '<span class="muted">None</span>' },
            { label: 'Status', render: t => UI.badge(t.status) },
          ], DB.travelRequests) });
      }
      return UI.pageHead({ title: 'Letters and travel', sub: isHR() ? `${pendingLetters.length} letter ${pendingLetters.length === 1 ? 'request is' : 'requests are'} waiting for HR` : 'Request HR letters and plan work travel' }) + UI.tabs(tabs, tab) + body;
    },
    after: labelTables,
  });

  App.action('ex-letter-new', el => {
    const type = el.dataset.type || LETTERS[0].type;
    UI.modal({
      title: 'Request a letter',
      body: `<form id="f-letter" data-submit="ex-letter-submit">
        ${UI.field('Letter type', UI.select('lt-type', LETTERS.map(l => l.type), type))}
        ${UI.field('Purpose', '<input id="lt-purpose" required placeholder="e.g. Home loan application with SBI">')}
        ${UI.field('Addressed to', '<input id="lt-to" placeholder="To whomsoever it may concern">', 'Leave blank for a general letter')}
        ${UI.field('Copies', UI.select('lt-copies', ['Digital (PDF with signature)', 'Digital and 1 printed copy']))}
        <div class="banner info small">${UI.icon('info')}<div>Your letter uses details from your profile. Address proof letters show your address on record, which HR verifies first.</div></div></form>`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-letter">Send to HR</button>`,
    });
  });
  App.action('ex-letter-submit', form => {
    const type = form.querySelector('#lt-type').value, purpose = form.querySelector('#lt-purpose').value.trim();
    const id = 'LR-' + (47 + DB.letterRequests.length);
    DB.letterRequests.unshift({ id, code: App.me.code, type, purpose, status: 'Pending HR', date: DB.today });
    DB.approvals.push({ id: 'AP-' + (DB.approvals.length + 100), type: 'Letter', ref: id, from: App.me.code, approver: 'S4', title: `${type} for ${App.me.name}`, detail: purpose, date: DB.today, status: 'Pending' });
    UI.simulate(`${type} requested. Anjali Kulkarni (HR) will prepare it.`, () => App.go('requests', 'letters'));
  });
  App.action('ex-letter-dl', el => {
    const l = DB.letterRequests.find(x => x.id === el.dataset.id);
    UI.toast(`Downloading ${l.type.toLowerCase().replace(/ /g, '_')}_${l.id}.pdf (simulated)`, 'download');
  });
  App.action('ex-letter-gen', el => {
    const l = DB.letterRequests.find(x => x.id === el.dataset.id);
    const e = DB.emp(l.code);
    UI.modal({
      title: `Generate ${l.type.toLowerCase()}`, wide: true,
      body: `<div class="extras-policy"><div class="row between"><strong>Masoom</strong><span class="small muted">${UI.date(DB.today)}</span></div>
        <h4 style="margin-top:16px">${esc(l.type)}</h4>
        <p>This is to certify that <b>${esc(e.name)}</b> (${e.code}) is working with Masoom as ${esc(e.designation)} in the ${esc(DB.dept(e.dept).name)} team since ${UI.date(e.joinDate)}.</p>
        ${l.type === 'Salary certificate' ? `<p class="mt-s">Monthly gross salary: <b>${UI.money(e.ctc / 12)}</b>. Annual CTC: <b>${UI.money(e.ctc)}</b>.</p>` : ''}
        ${l.type === 'Address proof letter' ? `<p class="mt-s">Address on record: <b>verified by HR</b> (shown on the signed PDF only, access is logged).</p>` : ''}
        <p class="mt-s">This letter is issued on request for: ${esc(l.purpose)}.</p>
        <p class="mt">Anjali Kulkarni<br><span class="muted">HR Manager</span></p></div>
        ${UI.field('Signed by', UI.select('lg-sign', ['Anjali Kulkarni, HR Manager', 'Meera Iyer, Chief Executive Officer']))}`,
      foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" data-action="ex-letter-issue" data-id="${l.id}">${UI.icon('send')} Sign and send</button>`,
    });
  });
  App.action('ex-letter-issue', el => {
    const l = DB.letterRequests.find(x => x.id === el.dataset.id);
    l.status = 'Ready';
    DB.approvals.filter(a => a.ref === l.id).forEach(a => { a.status = 'Approved'; });
    UI.simulate(`${l.type} sent to ${DB.emp(l.code).name}`, App.refresh);
  });

  App.action('ex-travel-new', () => UI.modal({
    title: 'New travel request',
    body: `<form id="f-travel" data-submit="ex-travel-submit">
      <div class="grid g2">${UI.field('From', UI.select('tv-from', ['Pune', 'Mumbai', 'Nashik'], DB.loc(App.me.location).city.split(' ')[0]))}${UI.field('To', '<input id="tv-to" required placeholder="e.g. Nashik">')}</div>
      <div class="grid g2">${UI.field('Start date', `<input type="date" id="tv-start" value="${UI.addDays(DB.today, 10)}" required>`)}${UI.field('End date', `<input type="date" id="tv-end" value="${UI.addDays(DB.today, 11)}" required>`)}</div>
      ${UI.field('Purpose', '<textarea id="tv-purpose" required placeholder="Why is this trip needed?"></textarea>')}
      <div class="grid g2">${UI.field('Mode', UI.select('tv-mode', ['Bus', 'Train', 'Shared cab', 'Flight']))}${UI.field('Advance needed (INR)', '<input id="tv-adv" type="number" min="0" step="100" value="0">')}</div>
      ${UI.field('Charge to project', UI.select('tv-project', [{ value: '', label: 'No project' }, ...DB.projects.filter(p => p.status !== 'Completed').map(p => ({ value: p.id, label: p.name }))]))}
      <div class="small muted">Flights need Leadership approval as per the travel policy.</div></form>`,
    foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-travel">Submit</button>`,
  }));
  App.action('ex-travel-submit', form => {
    const v = id => form.querySelector('#' + id).value;
    const id = 'TR-' + (19 + DB.travelRequests.length);
    const t = { id, code: App.me.code, from: v('tv-from'), to: v('tv-to').trim(), dates: `${v('tv-start')} to ${v('tv-end')}`, purpose: v('tv-purpose').trim(), mode: v('tv-mode'), advance: +v('tv-adv') || 0, project: v('tv-project') || null, status: 'Pending manager' };
    DB.travelRequests.unshift(t);
    const mgr = DB.emp(App.me.manager);
    if (mgr) DB.approvals.push({ id: 'AP-' + (DB.approvals.length + 100), type: 'Travel', ref: id, from: App.me.code, approver: mgr.code, title: `Travel request ${t.from} to ${t.to}`, detail: t.purpose, date: DB.today, status: 'Pending' });
    UI.simulate(`Travel request sent to ${mgr ? mgr.name : 'your approver'}`, () => App.go('requests', 'travel'));
  });

  /* ================= documents ================= */
  App.route('documents', {
    title: 'Documents and policies',
    render(params) {
      const tab = params[0] === 'policies' ? 'policies' : 'mine';
      const me = App.me.code;
      const docs = DB.documents[me] || [];
      const acks = DB.policyAcks[me] || [];
      const total = DB.active().length;
      const pendingAck = DB.policies.filter(p => !acks.includes(p.name)).length;
      const head = UI.pageHead({ title: 'Documents and policies', sub: pendingAck ? `${pendingAck} ${pendingAck === 1 ? 'policy needs' : 'policies need'} your acknowledgement` : 'You have acknowledged every policy',
        actions: tab === 'mine' ? `<button class="btn primary" data-action="ex-doc-upload">${UI.icon('upload')} Upload document</button>` : isHR() ? `<button class="btn primary" data-action="ex-policy-new">${UI.icon('plus')} Add policy</button>` : '' }) +
        UI.tabs([{ id: 'mine', label: 'My documents', href: '#documents--mine', count: docs.length }, { id: 'policies', label: 'Policy library', href: '#documents--policies', count: pendingAck || null }], tab);
      if (tab === 'mine') {
        return head + `<div class="grid g-side">` + UI.card({ title: 'My documents', flush: true,
          body: docs.length ? docs.map((d, i) => `<div class="extras-doc"><span class="ic ${d.restricted ? 'lock' : ''}">${UI.icon(d.restricted ? 'file-lock-2' : 'file-text')}</span>
            <div class="grow"><div class="strong">${esc(d.name)}</div><div class="small muted">${esc(d.type)}, uploaded ${UI.date(d.uploaded)}${d.restricted ? ', restricted' : ''}</div></div>
            ${d.verified ? UI.badge('Verified', 'green') : UI.badge('Pending review')}
            <button class="btn sm ghost" data-action="ex-doc-view" data-i="${i}" aria-label="View ${esc(d.name)}">${UI.icon('eye')}</button></div>`).join('') : UI.empty('No documents uploaded yet', 'folder-open') }) +
          UI.card({ title: 'About your documents', body: `<div class="small">
            <p>${UI.icon('lock', 'ic-sm')} ID and tax documents are <b>restricted</b>. Only you and HR can open them, and every view is logged.</p>
            <p class="mt-s">${UI.icon('badge-check', 'ic-sm')} HR verifies new uploads within 2 working days.</p>
            <p class="mt-s">${UI.icon('file-text', 'ic-sm')} Need a salary certificate or experience letter? <a href="#requests--letters">Request a letter</a>.</p></div>` }) + `</div>`;
      }
      return head + (isHR() ? `<div class="banner plum mb small">${UI.icon('users')}<div>Acknowledgement is tracked across ${total} active staff. Send reminders to people who have not acknowledged yet.</div></div>` : '') +
        UI.card({ title: 'Policy library', flush: true, body: UI.table([
          { label: 'Policy', render: p => `<div class="strong">${esc(p.name)}</div><div class="small muted">${esc(p.category)}, updated ${UI.date(p.updated)}</div>` },
          isHR()
            ? { label: 'Acknowledged', render: p => `<div class="small"><b>${p.ack}</b> of ${total} (${Math.round(p.ack / total * 100)}%)</div><div style="max-width:200px" class="mt-s">${UI.progress(p.ack / total * 100, p.ack >= total * 0.9 ? 'green' : 'gold')}</div>` }
            : { label: 'Your status', render: p => acks.includes(p.name) ? UI.badge('Acknowledged', 'green') : UI.badge('Pending') },
          { label: '', render: p => `<div class="extras-actions"><button class="btn sm" data-action="ex-policy-read" data-name="${esc(p.name)}">${UI.icon('book-open')} Read</button>${acks.includes(p.name) ? '' : `<button class="btn sm primary" data-action="ex-policy-ack" data-name="${esc(p.name)}">Acknowledge</button>`}${isHR() && p.ack < total ? `<button class="btn sm ghost" data-action="ex-policy-remind" data-name="${esc(p.name)}">${UI.icon('mail')} Remind ${total - p.ack}</button>` : ''}</div>` },
        ], DB.policies) });
    },
    after: labelTables,
  });

  App.action('ex-doc-upload', () => UI.modal({
    title: 'Upload a document',
    body: `<form id="f-doc" data-submit="ex-doc-save">
      ${UI.field('Document type', UI.select('dc-type', ['ID proof', 'Tax', 'Education', 'Previous employment', 'Address proof', 'Other']))}
      ${UI.field('Document name', '<input id="dc-name" required placeholder="e.g. Passport">')}
      <label class="extras-drop" for="dc-file">${UI.icon('upload-cloud')}<div class="mt-s">Drop a PDF or photo here, or <b>browse</b></div><div class="small" id="dc-fname">Max 5 MB</div></label>
      <input type="file" id="dc-file" accept=".pdf,.jpg,.jpeg,.png" style="display:none">
      <div class="small muted mt">ID proof, tax and address proof documents are stored as restricted.</div></form>`,
    foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-doc">Upload</button>`,
    onOpen: m => m.querySelector('#dc-file').addEventListener('change', ev => { const f = ev.target.files[0]; if (f) m.querySelector('#dc-fname').textContent = f.name; }),
  }));
  App.action('ex-doc-save', form => {
    const type = form.querySelector('#dc-type').value, name = form.querySelector('#dc-name').value.trim();
    (DB.documents[App.me.code] = DB.documents[App.me.code] || []).unshift({ name, type, uploaded: DB.today, verified: null, restricted: ['ID proof', 'Tax', 'Address proof'].includes(type) });
    UI.simulate(`${name} uploaded. HR will verify it.`, App.refresh);
  });
  App.action('ex-doc-view', el => {
    const d = (DB.documents[App.me.code] || [])[+el.dataset.i];
    if (d.restricted) DB.auditLog.unshift({ time: DB.today + ' 11:20', who: App.me.code, action: 'Viewed own document', record: `${d.name} (restricted)`, ip: '10.0.7.30' });
    UI.modal({ title: d.name, body: `<div class="extras-drop" style="cursor:default">${UI.icon(d.restricted ? 'file-lock-2' : 'file-text')}<div class="mt-s">Preview of ${esc(d.name)}</div></div>
      <dl class="kv mt"><dt>Type</dt><dd>${esc(d.type)}</dd><dt>Uploaded</dt><dd>${UI.date(d.uploaded)}</dd><dt>Verified by</dt><dd>${d.verified ? esc(DB.emp(d.verified).name) : 'Not yet'}</dd><dt>Access</dt><dd>${d.restricted ? 'Restricted. This view was logged.' : 'You and HR'}</dd></dl>`,
      foot: `<button class="btn" data-close>Close</button><button class="btn primary" data-action="ex-doc-dl" data-name="${esc(d.name)}">${UI.icon('download')} Download</button>` });
  });
  App.action('ex-doc-dl', el => UI.simulate(`Downloading ${el.dataset.name} (simulated)`));

  App.action('ex-policy-read', el => {
    const p = DB.policies.find(x => x.name === el.dataset.name);
    const done = (DB.policyAcks[App.me.code] || []).includes(p.name);
    UI.modal({ title: p.name, wide: true,
      body: `<div class="row small muted mb">${UI.badge(p.category, 'plum')} Updated ${UI.date(p.updated)}, version ${p.updated.slice(0, 4)}.${p.updated.slice(5, 7)}</div><div class="extras-policy">${policyBody(p.name)}</div>`,
      foot: `<button class="btn" data-close>Close</button>${done ? UI.badge('You acknowledged this', 'green') : `<button class="btn primary" data-action="ex-policy-ack" data-name="${esc(p.name)}">I have read and acknowledge</button>`}` });
  });
  App.action('ex-policy-ack', el => {
    const p = DB.policies.find(x => x.name === el.dataset.name);
    const list = DB.policyAcks[App.me.code] = DB.policyAcks[App.me.code] || [];
    if (!list.includes(p.name)) { list.push(p.name); p.ack = Math.min(DB.active().length, p.ack + 1); }
    UI.simulate(`You acknowledged the ${p.name}`, App.refresh);
  });
  App.action('ex-policy-remind', el => {
    const p = DB.policies.find(x => x.name === el.dataset.name);
    UI.toast(`Reminder emailed to ${DB.active().length - p.ack} people for the ${p.name}`, 'mail');
  });
  App.action('ex-policy-new', () => UI.modal({ title: 'Add policy',
    body: `<form id="f-pol" data-submit="ex-policy-save">${UI.field('Policy name', '<input id="pl-name" required>')}${UI.field('Category', UI.select('pl-cat', ['General', 'Time off', 'Finance', 'Safeguarding', 'Compliance']))}<label class="extras-drop">${UI.icon('upload-cloud')}<div class="mt-s">Upload policy PDF</div></label><label class="row small mt"><input type="checkbox" id="pl-ack" checked> Ask everyone to acknowledge</label></form>`,
    foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-pol">Publish</button>` }));
  App.action('ex-policy-save', form => {
    const name = form.querySelector('#pl-name').value.trim();
    DB.policies.unshift({ name, category: form.querySelector('#pl-cat').value, updated: DB.today, ack: 0 });
    UI.simulate(`${name} published to ${DB.active().length} staff`, App.refresh);
  });

  /* ================= announcements ================= */
  const AUDIENCES = () => ['Everyone', ...DB.locations.map(l => l.name), ...DB.departments.map(d => d.name + ' team'), 'Managers only'];
  App.route('announcements', {
    title: 'Announcements',
    render(params) {
      const f = params[0] || 'all';
      const me = App.me;
      const mine = a => a.audience === 'Everyone' || a.audience === DB.loc(me.location).name || a.audience === DB.dept(me.dept).name + ' team' || (a.audience === 'Managers only' && DB.reports(me.code).length) || isHR() || a.by === me.code;
      let list = DB.announcements.filter(mine).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.date.localeCompare(a.date));
      if (f === 'week') list = list.filter(a => UI.daysBetween(a.date, DB.today) <= 7);
      return UI.pageHead({ title: 'Announcements', sub: `${list.length} ${list.length === 1 ? 'update' : 'updates'} for you`, actions: isHR() ? `<button class="btn primary" data-action="ex-ann-new">${UI.icon('megaphone')} Post announcement</button>` : '' }) +
        `<div class="toolbar">${UI.seg('ann-seg', [{ id: 'all', label: 'All' }, { id: 'week', label: 'This week' }], f)}</div>` +
        `<div style="max-width:760px">` + (list.length ? list.map(a => `<article class="card extras-ann ${a.pinned ? 'pinned' : ''}">
          <div class="row between">${UI.person(a.by, `${UI.date(a.date)}`)}<div class="row">${a.pinned ? UI.badge('Pinned', 'amber') : ''}${UI.badge(a.audience, 'plum')}</div></div>
          <h3>${esc(a.title)}</h3><p>${esc(a.body)}</p>
          <div class="row mt small muted">${UI.icon('mail', 'ic-sm')} Also sent by email${isHR() ? `<span class="grow"></span><span>Seen by ${a.seen != null ? a.seen : Math.min(DB.active().length, 20 + (a.title.length % 18))}</span>` : ''}</div></article>`).join('') : UI.card({ body: UI.empty('No announcements this week', 'megaphone') })) + `</div>`;
    },
    after(root) {
      root.querySelectorAll('#ann-seg [data-seg]').forEach(b => b.addEventListener('click', () => App.go('announcements', b.dataset.seg)));
    },
  });
  App.action('ex-ann-new', () => UI.modal({
    title: 'Post announcement',
    body: `<form id="f-ann" data-submit="ex-ann-post">
      ${UI.field('Title', '<input id="an-title" required maxlength="90" placeholder="e.g. Pune office closed on Monday">')}
      ${UI.field('Message', '<textarea id="an-body" required rows="5"></textarea>')}
      ${UI.field('Audience', UI.select('an-aud', AUDIENCES()))}
      <label class="row small"><input type="checkbox" id="an-pin"> Pin to the top for 7 days</label>
      <label class="row small mt-s"><input type="checkbox" id="an-mail" checked> Also send by email</label>
      <label class="row small mt-s muted"><input type="checkbox" disabled> Send on WhatsApp ${UI.badge('Later', 'plum')}</label></form>`,
    foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-ann">Post</button>`,
  }));
  App.action('ex-ann-post', form => {
    const aud = form.querySelector('#an-aud').value;
    DB.announcements.unshift({ id: 'AN-' + (10 + DB.announcements.length), title: form.querySelector('#an-title').value.trim(), body: form.querySelector('#an-body').value.trim(), by: App.me.code, date: DB.today, audience: aud, pinned: form.querySelector('#an-pin').checked, seen: 0 });
    UI.simulate(`Announcement posted to ${aud}`, () => App.go('announcements'));
  });
})();
