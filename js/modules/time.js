/* time module: attendance (check in and out, history, fixes), leave (balances, apply, team calendar, holidays), time-admin (HR board, policies, leave types, holidays, fix requests). */
(function () {
  const T = DB.today;
  const esc = UI.esc;
  const pad = n => String(n).padStart(2, '0');
  const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
  const dow = d => UI.parse(d).getDay();
  const isWeekend = d => dow(d) === 0 || dow(d) === 6;
  const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  document.head.insertAdjacentHTML('beforeend', `<style>
  .tm-hero{background:var(--plum);color:#fff;border-radius:14px;padding:22px;position:relative;overflow:hidden}
  .tm-hero::after{content:"";position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;background:rgba(245,179,36,.12)}
  .tm-hero .muted{color:rgba(255,255,255,.75)}
  .tm-clock{font-size:60px;font-weight:750;letter-spacing:-1px;font-variant-numeric:tabular-nums;line-height:1;margin:6px 0 4px}
  .tm-clock .tm-colon{animation:tmblink 1s steps(1) infinite}
  .tm-clock small{font-size:18px;font-weight:600;margin-left:6px;opacity:.8}
  @keyframes tmblink{50%{opacity:.25}}
  .tm-big{width:100%;height:56px;font-size:17px;justify-content:center;border-radius:12px;position:relative;z-index:1}
  .tm-hero .btn:not(.gold){background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.25)}
  .tm-pill{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:20px;background:rgba(255,255,255,.14);font-size:13px;font-weight:600}
  .tm-pill .tm-live{width:8px;height:8px;border-radius:50%;background:#4fd18f}
  .tm-timeline{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:18px;position:relative;z-index:1}
  .tm-timeline div{background:rgba(255,255,255,.08);border-radius:10px;padding:10px}
  .tm-timeline b{display:block;font-size:18px}
  .tm-map-wrap{position:relative}
  .tm-map-label{position:absolute;left:10px;right:10px;bottom:10px;background:var(--panel);border-radius:8px;padding:8px 10px;box-shadow:var(--shadow);font-size:13px;display:flex;gap:8px;align-items:center}
  .tm-map .tm-road{position:absolute;background:rgba(255,255,255,.7);}
  .tm-map .tm-pulse{position:absolute;left:50%;top:45%;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;background:rgba(29,95,209,.15);border:1px solid rgba(29,95,209,.35)}
  .tm-cal .d{cursor:default}
  .tm-cal .d .tm-n{font-weight:600}
  .tm-cal .d .tm-s{display:block;font-size:11px;margin-top:4px;line-height:1.2}
  .tm-present{background:var(--green-soft)!important;color:var(--green)}
  .tm-late{background:var(--green-soft)!important;color:var(--green);box-shadow:inset 0 -3px 0 var(--amber)}
  .tm-half{background:var(--amber-soft)!important;color:var(--amber)}
  .tm-absent{background:var(--red-soft)!important;color:var(--red)}
  .tm-leave{background:var(--blue-soft)!important;color:var(--blue)}
  .tm-holiday{background:var(--plum-soft)!important;color:var(--primary)}
  .tm-weekend{background:var(--panel-2)!important;color:var(--muted)}
  .tm-future{color:var(--muted)}
  .tm-pendingleave{background:repeating-linear-gradient(45deg,var(--blue-soft),var(--blue-soft) 6px,transparent 6px,transparent 12px)!important;color:var(--blue)}
  .tm-blank{visibility:hidden}
  .tm-legend{display:flex;flex-wrap:wrap;gap:10px 16px;font-size:12px;color:var(--muted);margin-top:12px}
  .tm-legend span{display:inline-flex;align-items:center;gap:6px}
  .tm-legend i{width:12px;height:12px;border-radius:3px;display:inline-block;border:1px solid var(--line)}
  .tm-week{overflow-x:auto}
  .tm-week table{min-width:620px}
  .tm-week td.tm-c{text-align:center;padding:8px 4px}
  .tm-week th.tm-c{text-align:center}
  .tm-cell{display:inline-grid;place-items:center;width:30px;height:26px;border-radius:6px;font-size:11px;font-weight:700}
  .tm-stackbar{display:flex;height:10px;border-radius:6px;overflow:hidden;background:var(--grey-soft);margin:10px 0}
  .tm-stackbar i{display:block;height:100%}
  .tm-loc{cursor:pointer}
  .tm-loc.on{border-color:var(--primary);box-shadow:inset 0 0 0 1px var(--primary)}
  .tm-loc-counts{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;text-align:center;font-size:11px;color:var(--muted)}
  .tm-loc-counts b{display:block;font-size:16px;color:var(--ink)}
  .tm-bal .value small{font-size:14px;color:var(--muted);font-weight:500}
  .tm-chip{display:block;font-size:11px;padding:1px 6px;border-radius:4px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}
  .tm-chip.tm-pend{background:transparent!important;border:1px dashed currentColor}
  .tm-sum{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:6px 0 14px}
  .tm-sum div{background:var(--panel-2);border:1px solid var(--line);border-radius:10px;padding:10px;text-align:center}
  .tm-sum b{display:block;font-size:20px}
  .tm-consent li{margin-bottom:8px}
  .tm-hol-past{opacity:.6}
  .tm-datebox{width:52px;flex:none;text-align:center;border-radius:10px;background:var(--plum-soft);color:var(--primary);padding:6px 0;line-height:1.1}
  .tm-datebox b{display:block;font-size:20px}
  .tm-datebox span{font-size:11px;font-weight:600;text-transform:uppercase}
  .tm-mode{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-bottom:1px solid var(--line)}
  .tm-mode:last-child{border-bottom:0}
  .tm-ico{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:var(--plum-soft);color:var(--primary);flex:none}
  .tm-mob{display:none}
  .tm-tabs .tabs a{flex:none}
  .card-h:has(.seg[id^="tm-"]){flex-wrap:wrap}
  .card-h .row:has(> .seg[id^="tm-"]){max-width:100%}
  .seg[id^="tm-"]{max-width:100%;overflow-x:auto}
  .seg[id^="tm-"] button{white-space:nowrap;flex:none}
  @media (max-width:600px){
    .tm-mob{display:block}
    .tm-desk{display:none}
    .tm-clock{font-size:48px}
    .tm-cal .d .tm-s{display:none}
    .tm-cal .d{min-height:44px;padding:3px 4px}
    .tm-chip{font-size:10px;padding:0 3px}
    .tm-loc-counts{grid-template-columns:repeat(5,minmax(0,1fr))}
  }
  </style>`);

  /* ---------- extra demo data (module owned) ---------- */
  // a few more December leave entries so the team calendar looks lived in
  const extraLeave = [
    { id: 'LV-2279', code: 'S20', type: 'EL', from: '2026-12-28', to: '2026-12-31', days: 4, half: false, reason: 'Year-end trip to Goa', status: 'Approved', approver: 'S6', applied: '2026-12-02' },
    { id: 'LV-2278', code: 'S30', type: 'CL', from: '2026-12-24', to: '2026-12-24', days: 1, half: false, reason: 'Personal work', status: 'Approved', approver: 'S6', applied: '2026-12-10' },
    { id: 'LV-2277', code: 'S16', type: 'SL', from: '2026-12-14', to: '2026-12-15', days: 2, half: false, reason: 'Viral fever', status: 'Approved', approver: 'S9', applied: '2026-12-14' },
    { id: 'LV-2276', code: 'S25', type: 'CL', from: '2026-12-31', to: '2026-12-31', days: 1, half: false, reason: 'Family event', status: 'Pending', approver: 'S10', applied: '2026-12-16' },
    { id: 'LV-2274', code: 'S22', type: 'EL', from: '2026-12-21', to: '2026-12-23', days: 3, half: false, reason: 'Village festival', status: 'Approved', approver: 'S11', applied: '2026-12-03' },
    { id: 'LV-2273', code: 'S35', type: 'CL', from: '2026-12-07', to: '2026-12-07', days: 1, half: false, reason: 'Sister wedding preparation', status: 'Approved', approver: 'S8', applied: '2026-12-01' },
    { id: 'LV-2272', code: 'S13', type: 'SL', from: '2026-12-03', to: '2026-12-03', days: 0.5, half: true, reason: 'Doctor appointment', status: 'Approved', approver: 'S8', applied: '2026-12-03' },
    { id: 'LV-2271', code: 'S19', type: 'EL', from: '2026-12-29', to: '2026-12-31', days: 3, half: false, reason: 'Travel to Kerala', status: 'Pending', approver: 'S5', applied: '2026-12-15' },
  ];
  extraLeave.forEach(l => { if (!DB.leaveRequests.some(x => x.id === l.id)) DB.leaveRequests.push(l); });
  DB.leaveTypes.forEach(t => { if (t.carry === undefined) { t.carry = t.id === 'EL' ? 'Up to 30 days' : 'No'; t.accrual = t.id === 'EL' ? 'Monthly, 1.25 days' : t.special ? 'On event' : 'Yearly, 1 Jan'; } });

  // demo personas (other than the employee persona) should be in office today, not absent
  Object.values(DB.personas).map(p => p.code).filter(c => c !== 'S21').forEach((c, i) => {
    const r = DB.attendance.find(a => a.code === c && a.date === T);
    if (r && !r.in && !DB.leaveRequests.some(l => l.code === c && l.status === 'Approved' && l.from <= T && l.to >= T)) {
      const e = DB.emp(c);
      Object.assign(r, { status: 'Present', in: `09:${pad(11 + i * 3)}`, out: null, place: DB.loc(e.location).name, late: false });
    }
  });

  // attendance before 13 Nov is not in DB; synthesise a quiet, deterministic history for the calendar (local only)
  const extraAtt = {};
  (function () {
    let s = 7;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    DB.active().forEach(e => {
      for (let d = 2; d <= 12; d++) {
        const ds = iso(2026, 11, d);
        if (isWeekend(ds) || DB.holidays.some(h => h.date === ds)) continue;
        const x = r();
        const status = x < 0.04 ? 'Absent' : x < 0.08 ? 'Half day' : 'Present';
        const m = Math.floor(r() * 45);
        const inT = status === 'Absent' ? null : `09:${pad(m)}`;
        extraAtt[e.code + ds] = { code: e.code, date: ds, status, in: inT, out: status === 'Absent' ? null : status === 'Half day' ? `13:${pad(Math.floor(r() * 50))}` : `18:${pad(Math.floor(r() * 50))}`, place: inT ? DB.loc(e.location).name : null, late: inT && inT > '09:40' };
      }
    });
  })();

  // give stacked tables their mobile labels (td::before reads data-l)
  function labelTables(root) {
    root.querySelectorAll('table.stack').forEach(t => {
      const heads = [...t.querySelectorAll('thead th')].map(th => th.textContent.trim());
      t.querySelectorAll('tbody tr').forEach(tr => [...tr.children].forEach((td, i) => { if (heads[i]) td.setAttribute('data-l', heads[i]); }));
    });
  }

  // core treats a click anywhere inside an element with data-action as that action (and prevents default),
  // so forms use data-tm instead and are submitted through this wrapper
  function modal(opts) {
    const user = opts.onOpen;
    return UI.modal(Object.assign({}, opts, {
      onOpen(el) {
        el.querySelectorAll('form[data-tm]').forEach(f => f.addEventListener('submit', ev => {
          ev.preventDefault(); ev.stopPropagation();
          try { App.actions[f.dataset.tm](f, ev); } catch (err) { console.error(err); UI.toast('Error: ' + err.message, 'alert-triangle'); }
        }));
        user && user(el);
      },
    }));
  }

  /* ---------- module state (in memory, resets on reload) ---------- */
  const st = {
    consent: {},          // code -> true
    today: {},            // code -> { in, out, place, lat, lng, locating }
    month: '2026-12',
    leaveView: 'cal',
    adminLoc: '',
    adminStatus: 'all',
    fixFilter: 'Pending',
    teamFilter: 'all',
  };

  const PLACES = {
    MUM: { place: 'Masoom Head Office, Dadar West, Mumbai', lat: 19.0178, lng: 72.8478 },
    PUN: { place: 'Masoom Pune Office, Shivaji Nagar, Pune', lat: 18.5308, lng: 73.8475 },
    NSK: { place: 'Masoom Field Office, Nashik Road, Nashik', lat: 19.9483, lng: 73.8418 },
    FLD: { place: 'Night school, Kasba Peth, Pune', lat: 18.5196, lng: 73.8604 },
  };

  /* ---------- helpers ---------- */
  const emp = c => DB.emp(c);
  const firstName = c => (emp(c)?.name || '').split(' ')[0];
  const rec = (code, d) => DB.attendance.find(a => a.code === code && a.date === d) || extraAtt[code + d];
  const holidayOn = (d, e) => DB.holidays.find(h => h.date === d && (h.location === 'All' || !e || h.location === DB.loc(e.location).name));
  const leaveOn = (code, d, statuses = ['Approved']) => DB.leaveRequests.find(l => l.code === code && statuses.includes(l.status) && l.from <= d && l.to >= d);
  const policyFor = e => {
    if (!e) return DB.attendancePolicies[0];
    if (e.dept === 'LEAD') return DB.attendancePolicies.find(p => p.id === 'AP3') || DB.attendancePolicies[0];
    if (['FLD', 'NSK'].includes(e.location)) return DB.attendancePolicies.find(p => p.id === 'AP2') || DB.attendancePolicies[0];
    return DB.attendancePolicies.find(p => p.id === 'AP1') || DB.attendancePolicies[0];
  };
  const mins = t => { if (!t) return 0; const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const dur = (a, b) => { const m = Math.max(0, mins(b) - mins(a)); return `${Math.floor(m / 60)}h ${pad(m % 60)}m`; };
  const fmt12 = t => { if (!t) return ''; let [h, m] = t.split(':').map(Number); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${pad(h)}:${pad(m)} ${ap}`; };
  const canTeam = () => ['manager', 'hr', 'admin', 'leadership', 'pm'].includes(App.role);
  const isHRish = () => ['hr', 'admin'].includes(App.role);
  const teamCodes = () => {
    if (['hr', 'admin', 'leadership'].includes(App.role)) return DB.active().map(e => e.code);
    return DB.reports(App.me.code).filter(e => !['Invited'].includes(e.status)).map(e => e.code);
  };
  const nextId = (prefix, list) => { const n = list.map(x => parseInt(String(x.id).replace(/\D/g, ''), 10) || 0); return `${prefix}${Math.max(0, ...n) + 1}`; };

  // today's state for a person, merging module state and DB
  function todayOf(code) {
    if (st.today[code]) return st.today[code];
    const r = DB.attendance.find(a => a.code === code && a.date === T);
    const e = emp(code);
    const p = PLACES[e?.location] || PLACES.MUM;
    if (r && r.in) return (st.today[code] = { in: r.in, out: r.out, place: r.place || p.place, lat: p.lat, lng: p.lng });
    return (st.today[code] = { in: null, out: null, place: null });
  }
  const clockNow = code => { const t = todayOf(code); return t.out ? t.out : t.in ? '10:05' : '09:26'; };

  // status of a person on a date: { key, label }
  function dayInfo(code, d) {
    const e = emp(code);
    const hol = holidayOn(d, e);
    if (d > T) {
      if (hol) return { key: 'holiday', label: hol.name };
      if (isWeekend(d)) return { key: 'weekend', label: 'Weekend' };
      if (leaveOn(code, d)) return { key: 'leave', label: 'Leave planned' };
      if (leaveOn(code, d, ['Pending'])) return { key: 'pendingleave', label: 'Leave pending' };
      return { key: 'future', label: '' };
    }
    if (d === T) {
      const t = todayOf(code);
      if (leaveOn(code, d)) return { key: 'leave', label: 'On leave' };
      if (t.in) { const late = mins(t.in) > mins('09:40'); return { key: late ? 'late' : 'present', label: t.out ? `${t.in} to ${t.out}` : `In ${t.in}` }; }
      return { key: 'today', label: 'Not checked in' };
    }
    if (hol) return { key: 'holiday', label: hol.name };
    if (isWeekend(d)) return { key: 'weekend', label: 'Weekend' };
    if (leaveOn(code, d)) return { key: 'leave', label: 'On leave' };
    const r = rec(code, d);
    if (!r) return { key: 'none', label: '' };
    if (r.status === 'Present') return { key: r.late ? 'late' : 'present', label: r.late ? `Late ${r.in}` : 'Present' };
    if (r.status === 'Half day') return { key: 'half', label: 'Half day' };
    if (r.status === 'Absent') return { key: 'absent', label: 'Absent' };
    if (r.status === 'On leave') return { key: 'leave', label: 'On leave' };
    return { key: 'none', label: r.status };
  }

  // today's board status for a person
  function boardStatus(code) {
    if (leaveOn(code, T)) return 'On leave';
    const r = DB.attendance.find(a => a.code === code && a.date === T);
    if (r && r.status === 'On leave') return 'On leave';
    const t = todayOf(code);
    if (t.in) return mins(t.in) > mins('09:40') ? 'Late' : 'Present';
    if (r && r.status === 'Absent') return 'Absent';
    return 'Not checked in';
  }
  const BOARD_TONE = { Present: 'green', Late: 'amber', Absent: 'red', 'On leave': 'blue', 'Not checked in': '' };

  const legend = () => `<div class="tm-legend">${[['present', 'Present'], ['late', 'Late'], ['half', 'Half day'], ['absent', 'Absent'], ['leave', 'On leave'], ['holiday', 'Holiday'], ['weekend', 'Weekend']].map(([k, l]) => `<span><i class="tm-${k}"></i>${l}</span>`).join('')}</div>`;

  /* ================= Attendance ================= */
  function checkCard(code) {
    const e = emp(code);
    const t = todayOf(code);
    const pol = policyFor(e);
    const now = clockNow(code);
    const [hh, mm] = fmt12(now).split(/[: ]/);
    const ap = fmt12(now).slice(-2);
    let state, btn;
    if (leaveOn(code, T)) {
      state = `<span class="tm-pill">${UI.icon('palmtree', 'ic-sm')} On leave today</span>`;
      btn = `<button class="btn tm-big" disabled>${UI.icon('palmtree')} You are on leave today</button>`;
    } else if (t.locating) {
      state = `<span class="tm-pill">${UI.icon('loader', 'ic-sm')} Capturing location</span>`;
      btn = `<button class="btn gold tm-big" disabled>${UI.icon('crosshair')} Getting your location...</button>`;
    } else if (!t.in) {
      state = `<span class="tm-pill"><span class="tm-live" style="background:var(--gold)"></span> Not checked in</span>`;
      btn = `<button class="btn gold tm-big" data-action="tm-check-in" data-code="${code}">${UI.icon('log-in')} Check in</button>`;
    } else if (!t.out) {
      state = `<span class="tm-pill"><span class="tm-live"></span> Checked in at ${fmt12(t.in)}</span>`;
      btn = `<button class="btn tm-big" data-action="tm-check-out" data-code="${code}">${UI.icon('log-out')} Check out</button>`;
    } else {
      state = `<span class="tm-pill">${UI.icon('check-circle-2', 'ic-sm')} Day complete</span>`;
      btn = `<button class="btn tm-big" disabled>${UI.icon('check')} Checked out at ${fmt12(t.out)}</button>`;
    }
    return `<div class="tm-hero">
      <div class="row between" style="position:relative;z-index:1"><span class="muted small">${UI.weekday(T)}, ${UI.date(T)}</span>${state}</div>
      <div class="tm-clock" style="position:relative;z-index:1" aria-label="Current time ${fmt12(now)}">${hh}<span class="tm-colon">:</span>${mm}<small>${ap}</small></div>
      <div class="muted small mb" style="position:relative;z-index:1">${esc(pol.name)} policy, ${esc(pol.hours)}${pol.graceMins ? `, ${pol.graceMins} min grace` : ''}</div>
      ${btn}
      <div class="tm-timeline">
        <div><span class="muted small">Check in</span><b>${t.in ? fmt12(t.in) : '--:--'}</b></div>
        <div><span class="muted small">Check out</span><b>${t.out ? fmt12(t.out) : '--:--'}</b></div>
        <div><span class="muted small">Worked</span><b>${t.in ? dur(t.in, t.out || now) : '0h 00m'}</b></div>
      </div>
    </div>`;
  }

  function mapCard(code) {
    const t = todayOf(code);
    const e = emp(code);
    const p = PLACES[e.location] || PLACES.MUM;
    const consent = st.consent[code];
    const hasLoc = t.in && t.place;
    const map = `<div class="tm-map-wrap"><div class="map tm-map" style="height:180px">
        <span class="tm-road" style="left:0;right:0;top:62%;height:8px"></span><span class="tm-road" style="top:0;bottom:0;left:30%;width:8px"></span><span class="tm-road" style="top:0;bottom:0;left:72%;width:6px;transform:skewX(-12deg)"></span>
        ${hasLoc ? `<span class="tm-pulse"></span><span class="pin">${UI.icon('map-pin')}</span>` : ''}
      </div>
      <div class="tm-map-label">${hasLoc ? `${UI.icon('map-pin', 'ic-sm')}<div class="grow"><div class="strong">${esc(t.place)}</div><div class="muted small">${(t.lat || p.lat).toFixed(4)}, ${(t.lng || p.lng).toFixed(4)}, accurate to 12 m</div></div>` : `${UI.icon('map-pin-off', 'ic-sm')}<div class="grow muted">Location is captured when you check in</div>`}</div></div>`;
    const foot = consent
      ? `<div class="row between small"><span class="muted">${UI.icon('shield-check', 'ic-sm')} Location consent given on ${UI.date(T)}</span><button class="btn ghost sm" data-action="tm-withdraw" data-code="${code}">Withdraw</button></div>`
      : `<div class="small muted">${UI.icon('shield', 'ic-sm')} We ask for consent before the first location capture. Location is stored only at check in and check out.</div>`;
    return UI.card({ title: 'Location', actions: hasLoc ? UI.badge('Captured', 'green') : UI.badge('Not captured'), body: map + `<div class="mt">${foot}</div>` });
  }

  function todaySummary(code) {
    const e = emp(code);
    const t = todayOf(code);
    const pol = policyFor(e);
    const late = t.in && mins(t.in) > mins('09:40');
    const lines = [
      ['Status', UI.badge(boardStatus(code), BOARD_TONE[boardStatus(code)])],
      ['Shift', esc(pol.hours)],
      ['Check in', t.in ? `${fmt12(t.in)} ${late ? UI.badge('Late', 'amber') : UI.badge('On time', 'green')}` : '<span class="muted">Not yet</span>'],
      ['Check out', t.out ? fmt12(t.out) : '<span class="muted">Not yet</span>'],
      ['Mode', esc(pol.mode)],
      ['Reporting to', e.manager ? esc(emp(e.manager).name) : 'None'],
    ];
    const mine = DB.attendanceFixes.filter(f => f.code === code).slice(0, 3);
    return UI.card({ title: 'Today', body: lines.map(([k, v]) => `<div class="dl-line"><span class="muted">${k}</span><span class="row" style="gap:6px">${v}</span></div>`).join(''),
      foot: `<button class="btn sm" data-action="tm-fix" data-code="${code}">${UI.icon('wrench', 'ic-sm')} Request attendance fix</button>` }) +
      UI.card({ cls: 'mt', title: 'My fix requests', flush: true, body: mine.length ? mine.map(f => `<div class="list-item"><div class="grow"><div class="strong">${UI.date(f.date)}: ${esc(f.requested)}</div><div class="small muted">${esc(f.reason)}</div></div>${UI.badge(f.status)}</div>`).join('') : UI.empty('No fix requests', 'wrench') });
  }

  function monthDays(ym) {
    const [y, m] = ym.split('-').map(Number);
    const n = new Date(y, m, 0).getDate();
    return Array.from({ length: n }, (_, i) => iso(y, m, i + 1));
  }

  function monthCal(code, ym) {
    const days = monthDays(ym);
    const lead = (dow(days[0]) + 6) % 7; // Monday first
    const head = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<div class="h">${d}</div>`).join('');
    const blanks = Array.from({ length: lead }, () => '<div class="d tm-blank"></div>').join('');
    const cells = days.map(d => {
      const info = dayInfo(code, d);
      const cls = info.key === 'today' ? 'today' : info.key === 'none' ? '' : `tm-${info.key}`;
      return `<div class="d ${cls} ${d === T ? 'today' : ''}" title="${esc(UI.date(d) + (info.label ? ': ' + info.label : ''))}"><span class="tm-n">${UI.parse(d).getDate()}</span><span class="tm-s">${esc(info.label)}</span></div>`;
    }).join('');
    return `<div class="cal tm-cal">${head}${blanks}${cells}</div>${legend()}`;
  }

  function monthStats(code, ym) {
    const s = { present: 0, late: 0, half: 0, absent: 0, leave: 0 };
    monthDays(ym).filter(d => d <= T).forEach(d => {
      const k = dayInfo(code, d).key;
      if (k === 'present') s.present++;
      if (k === 'late') { s.present++; s.late++; }
      if (k === 'half') s.half++;
      if (k === 'absent') s.absent++;
      if (k === 'leave') s.leave++;
    });
    return s;
  }

  function recordsTable(code, ym) {
    const rows = monthDays(ym).filter(d => d <= T && !isWeekend(d)).reverse().map(d => {
      const info = dayInfo(code, d);
      const r = d === T ? Object.assign({}, todayOf(code)) : (rec(code, d) || {});
      return { d, info, r };
    }).filter(x => x.info.key !== 'none' || x.d === T);
    const statusLabelM = x => ({ present: 'Present', late: 'Late', half: 'Half day', absent: 'Absent', leave: 'On leave', holiday: 'Holiday', today: 'Not checked in' })[x.info.key] || x.info.label;
    const mobile = `<div class="tm-mob">${rows.map(x => `<div class="list-item"><div class="tm-datebox"><b>${UI.parse(x.d).getDate()}</b><span>${UI.weekday(x.d)}</span></div><div class="grow"><div class="row" style="gap:6px">${UI.badge(statusLabelM(x), x.info.key === 'holiday' ? 'plum' : x.info.key === 'late' ? 'amber' : undefined)}</div><div class="small muted mt-s">${x.r.in ? `${fmt12(x.r.in)} to ${x.r.out ? fmt12(x.r.out) : 'no check out'}${x.r.in && x.r.out ? `, ${dur(x.r.in, x.r.out)}` : ''}` : x.info.key === 'holiday' ? esc(x.info.label) : 'No check in'}</div></div>${code === App.me.code && x.d < T && !['holiday', 'leave'].includes(x.info.key) ? `<button class="btn ghost sm" data-action="tm-fix" data-code="${code}" data-date="${x.d}">Fix</button>` : ''}</div>`).join('')}</div>`;
    const statusLabel = x => ({ present: 'Present', late: 'Present', half: 'Half day', absent: 'Absent', leave: 'On leave', holiday: 'Holiday', today: 'Not checked in' })[x.info.key] || x.info.label;
    return UI.table([
      { label: 'Date', render: x => `<span class="strong">${UI.dateShort(x.d)}</span> <span class="muted small">${UI.weekday(x.d)}</span>` },
      { label: 'Status', render: x => `${UI.badge(statusLabel(x), x.info.key === 'holiday' ? 'plum' : undefined)} ${x.info.key === 'late' ? UI.badge('Late', 'amber') : ''}` },
      { label: 'Check in', render: x => x.r.in ? fmt12(x.r.in) : '<span class="muted">--</span>' },
      { label: 'Check out', render: x => x.r.out ? fmt12(x.r.out) : x.r.in && x.d !== T ? UI.badge('Missing', 'red') : '<span class="muted">--</span>' },
      { label: 'Hours', render: x => x.r.in && x.r.out ? dur(x.r.in, x.r.out) : '<span class="muted">--</span>' },
      { label: 'Location', render: x => x.r.place ? `<span class="small">${esc(x.r.place)}</span>` : x.info.key === 'holiday' ? `<span class="small muted">${esc(x.info.label)}</span>` : '<span class="muted">--</span>' },
      { label: '', cls: 'right', render: x => code === App.me.code && x.d < T && !['holiday', 'leave'].includes(x.info.key) ? `<button class="btn ghost sm" data-action="tm-fix" data-code="${code}" data-date="${x.d}">Fix</button>` : '' },
    ], rows, { empty: 'No records this month' }).replace('<div class="table-wrap">', '<div class="table-wrap tm-desk">') + mobile;
  }

  function myAttendance() {
    const code = App.me.code;
    const s = monthStats(code, st.month);
    const [y, m] = st.month.split('-').map(Number);
    return `<div class="grid g-side">
        <div class="grid">${checkCard(code)}${mapCard(code)}</div>
        <div>${todaySummary(code)}</div>
      </div>
      <div class="grid g4 keep mt">
        ${UI.stat({ label: 'Present days', value: s.present, sub: `${MONTH_NAMES[m - 1]} ${y}`, hl: true })}
        ${UI.stat({ label: 'Late arrivals', value: s.late, sub: 'After 09:40' })}
        ${UI.stat({ label: 'Half days', value: s.half, sub: 'Counted as 0.5' })}
        ${UI.stat({ label: 'Absent', value: s.absent, sub: s.leave ? `${s.leave} on leave` : 'No leave taken' })}
      </div>
      <div class="mt">${UI.card({ title: `${MONTH_NAMES[m - 1]} ${y}`, actions: UI.seg('tm-month', [{ id: '2026-11', label: 'Nov' }, { id: '2026-12', label: 'Dec' }], st.month), body: monthCal(code, st.month) })}</div>
      <div class="mt">${UI.card({ title: 'Records', actions: `<button class="btn sm" data-action="tm-export">${UI.icon('download', 'ic-sm')} Export</button>`, flush: true, body: recordsTable(code, st.month) })}</div>`;
  }

  function teamAttendance() {
    const codes = teamCodes();
    const scope = ['hr', 'admin', 'leadership'].includes(App.role) ? 'Everyone' : 'Your team';
    const counts = { Present: 0, Late: 0, Absent: 0, 'On leave': 0, 'Not checked in': 0 };
    codes.forEach(c => counts[boardStatus(c)]++);
    const days = []; for (let d = T; days.length < 7; d = UI.addDays(d, -1)) if (!isWeekend(d)) days.unshift(d);
    const filtered = codes.filter(c => st.teamFilter === 'all' || boardStatus(c) === st.teamFilter);
    const CELL = { present: ['P', 'tm-present'], late: ['L', 'tm-late'], half: ['H', 'tm-half'], absent: ['A', 'tm-absent'], leave: ['OL', 'tm-leave'], holiday: ['HO', 'tm-holiday'], today: ['--', ''], none: ['', ''] };
    const week = `<div class="tm-week"><table><thead><tr><th>Person</th>${days.map(d => `<th class="tm-c">${UI.weekday(d)} ${UI.parse(d).getDate()}</th>`).join('')}<th>Today</th></tr></thead><tbody>${filtered.map(c => `<tr><td>${UI.person(c, DB.loc(emp(c).location).city)}</td>${days.map(d => { const k = dayInfo(c, d).key; const [t, cl] = CELL[k] || ['', '']; return `<td class="tm-c"><span class="tm-cell ${cl}" title="${esc(dayInfo(c, d).label)}">${t}</span></td>`; }).join('')}<td>${UI.badge(boardStatus(c), BOARD_TONE[boardStatus(c)])}</td></tr>`).join('') || `<tr><td colspan="9">${UI.empty('Nobody matches this filter')}</td></tr>`}</tbody></table></div>`;
    const fixes = DB.attendanceFixes.filter(f => f.status === 'Pending' && (isHRish() || f.approver === App.me.code));
    return `<div class="grid g4 keep">
        ${UI.stat({ label: 'Present', value: counts.Present + counts.Late, sub: `${counts.Late} late`, hl: true })}
        ${UI.stat({ label: 'On leave', value: counts['On leave'] })}
        ${UI.stat({ label: 'Absent', value: counts.Absent })}
        ${UI.stat({ label: 'Not checked in', value: counts['Not checked in'], sub: `of ${codes.length} people` })}
      </div>
      <div class="mt">${UI.card({ title: `${scope}: last 7 working days`, actions: UI.seg('tm-team-f', [{ id: 'all', label: 'All' }, { id: 'Present', label: 'Present' }, { id: 'Late', label: 'Late' }, { id: 'On leave', label: 'On leave' }, { id: 'Not checked in', label: 'Not in' }], st.teamFilter), flush: true, body: week,
        foot: `<span class="muted small grow">P present, L late, H half day, A absent, OL on leave, HO holiday</span>${counts['Not checked in'] ? `<button class="btn sm" data-action="tm-remind" data-n="${counts['Not checked in']}">${UI.icon('bell-ring', 'ic-sm')} Remind ${counts['Not checked in']} not checked in</button>` : ''}` })}</div>
      <div class="mt">${UI.card({ title: 'Fix requests waiting for you', actions: `<a class="btn sm ghost" href="#time-admin--fixes">Open all</a>`, flush: true, body: fixTable(fixes, true) })}</div>`;
  }

  App.route('attendance', {
    title: 'Attendance',
    render(params) {
      const team = params[0] === 'team' && canTeam();
      const tabs = canTeam() ? UI.tabs([{ id: 'me', label: 'My attendance', href: '#attendance' }, { id: 'team', label: ['hr', 'admin', 'leadership'].includes(App.role) ? 'Everyone' : 'My team', href: '#attendance--team' }], team ? 'team' : 'me') : '';
      const actions = (App.can('hr', 'admin', 'manager') ? `<a class="btn" href="#time-admin">${UI.icon('calendar-clock')} Attendance admin</a>` : '') + `<a class="btn" href="#leave">${UI.icon('palmtree')} Time off</a>`;
      return UI.pageHead({ title: 'Attendance', sub: team ? `Who is in today, ${UI.date(T)}` : `${esc(App.me.name)}, ${esc(policyFor(App.me).mode.toLowerCase())}`, actions }) + `<div class="tm-tabs">${tabs}</div>` + (team ? teamAttendance() : myAttendance());
    },
    after(root) {
      labelTables(root);
      root.querySelector('#tm-month')?.addEventListener('click', ev => { const b = ev.target.closest('[data-seg]'); if (b) { st.month = b.dataset.seg; App.refresh(); } });
      root.querySelector('#tm-team-f')?.addEventListener('click', ev => { const b = ev.target.closest('[data-seg]'); if (b) { st.teamFilter = b.dataset.seg; App.refresh(); } });
    },
  });

  function doCheckIn(code) {
    const e = emp(code);
    const p = PLACES[e.location] || PLACES.MUM;
    const t = todayOf(code);
    t.locating = true; App.refresh();
    setTimeout(() => {
      t.locating = false;
      t.in = clockNow(code) === '10:05' ? '10:05' : '09:26';
      t.place = p.place; t.lat = p.lat; t.lng = p.lng;
      const r = DB.attendance.find(a => a.code === code && a.date === T);
      if (r) Object.assign(r, { status: 'Present', in: t.in, out: null, place: p.place, late: mins(t.in) > mins('09:40') });
      else DB.attendance.push({ code, date: T, status: 'Present', in: t.in, out: null, place: p.place, late: mins(t.in) > mins('09:40') });
      if (App.current.name === 'attendance') App.refresh();
      UI.toast(`Checked in at ${fmt12(t.in)}, ${p.place}`);
    }, 700);
  }

  App.actionsFrom({
    'tm-check-in'(el) {
      const code = el.dataset.code || App.me.code;
      if (st.consent[code]) return doCheckIn(code);
      modal({
        title: 'Allow location for attendance',
        body: `<form id="f-tm-consent" data-tm="tm-consent" data-code="${code}">
          <div class="banner info mb">${UI.icon('map-pin')}<div>Masoom HRMS needs your location to record where you checked in. This is required by your attendance policy.</div></div>
          <ul class="tm-consent small" style="padding-left:18px;margin:0 0 14px">
            <li><b>Only at two moments:</b> your location is stored only when you tap check in and when you tap check out. It is never tracked in between or after work.</li>
            <li><b>Who sees it:</b> you, your reporting manager and HR. It is not shared outside Masoom.</li>
            <li><b>How long:</b> kept with your attendance record for 12 months, then deleted.</li>
            <li><b>Your rights:</b> you can withdraw consent at any time from this page. You will then need to ask HR to mark attendance for you.</li>
          </ul>
          <label class="row" style="gap:8px;align-items:flex-start"><input type="checkbox" id="tm-agree" required> <span>I have read this and agree to share my location at check in and check out.</span></label>
        </form>`,
        foot: `<button class="btn" data-close>Not now</button><button class="btn primary" type="submit" form="f-tm-consent">${UI.icon('check', 'ic-sm')} Agree and check in</button>`,
      });
    },
    'tm-consent'(form) {
      if (!form.querySelector('#tm-agree').checked) { UI.toast('Please tick the consent box to continue', 'alert-triangle'); return; }
      const code = form.dataset.code;
      st.consent[code] = true;
      UI.closeModal();
      doCheckIn(code);
    },
    'tm-withdraw'(el) {
      st.consent[el.dataset.code] = false;
      UI.toast('Location consent withdrawn. HR has been informed.');
      App.refresh();
    },
    'tm-check-out'(el) {
      const code = el.dataset.code || App.me.code;
      const t = todayOf(code);
      const out = '18:06';
      modal({
        title: 'Check out for today',
        body: `<div class="tm-sum"><div><span class="muted small">Check in</span><b>${fmt12(t.in)}</b></div><div><span class="muted small">Check out</span><b>${fmt12(out)}</b></div><div><span class="muted small">Worked</span><b>${dur(t.in, out)}</b></div></div>
          <div class="small muted mb">${UI.icon('map-pin', 'ic-sm')} Your location will be captured once more, now.</div>
          ${UI.field('Note for today (optional)', '<textarea id="tm-out-note" placeholder="For example: visited 3 night schools in Kasba Peth"></textarea>')}`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" data-action="tm-do-out" data-code="${code}">${UI.icon('log-out', 'ic-sm')} Check out</button>`,
      });
    },
    'tm-do-out'(el) {
      const code = el.dataset.code;
      const t = todayOf(code);
      t.out = '18:06';
      const r = DB.attendance.find(a => a.code === code && a.date === T);
      if (r) r.out = t.out;
      UI.simulate(`Checked out at ${fmt12(t.out)}. You worked ${dur(t.in, t.out)} today.`, () => App.refresh());
    },
    'tm-fix'(el) {
      const code = el.dataset.code || App.me.code;
      const date = el.dataset.date || UI.addDays(T, -1);
      const r = rec(code, date) || {};
      const mgr = emp(emp(code).manager || 'S4');
      modal({
        title: 'Request attendance fix',
        body: `<form id="f-tm-fix" data-tm="tm-fix-submit" data-code="${code}">
          <div class="grid g2" style="gap:0 14px">
            ${UI.field('Date', `<input type="date" id="tm-fix-date" value="${date}" max="${T}" min="2026-11-01" required>`)}
            ${UI.field('What needs fixing', UI.select('tm-fix-kind', ['Missed check out', 'Missed check in', 'Mark present', 'Mark half day', 'Wrong location']))}
            ${UI.field('Correct check in', `<input type="time" id="tm-fix-in" value="${r.in || '09:30'}">`)}
            ${UI.field('Correct check out', `<input type="time" id="tm-fix-out" value="${r.out || '18:00'}">`)}
          </div>
          ${UI.field('Reason', '<textarea id="tm-fix-reason" required placeholder="For example: phone battery died at the night school"></textarea>', 'Attach proof in the comment thread later if your manager asks for it.')}
          <div class="banner plum small">${UI.icon('user-check')}<div>Goes to <b>${esc(mgr.name)}</b> for approval. Payroll uses the fixed record once approved.</div></div>
        </form>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-tm-fix">Send request</button>`,
      });
    },
    'tm-fix-submit'(form) {
      const code = form.dataset.code;
      const date = form.querySelector('#tm-fix-date').value;
      const kind = form.querySelector('#tm-fix-kind').value;
      const reason = form.querySelector('#tm-fix-reason').value.trim();
      if (!date || !reason) { UI.toast('Add a date and a reason', 'alert-triangle'); return; }
      if (date > T) { UI.toast('You can only fix past days', 'alert-triangle'); return; }
      const inT = form.querySelector('#tm-fix-in').value, outT = form.querySelector('#tm-fix-out').value;
      const requested = kind === 'Missed check out' ? `${outT} check out` : kind === 'Missed check in' ? `${inT} check in` : kind;
      const approver = emp(code).manager || 'S4';
      const id = nextId('AF-', DB.attendanceFixes);
      DB.attendanceFixes.unshift({ id, code, date, reason, requested, status: 'Pending', approver });
      DB.approvals.unshift({ id: nextId('AP-', DB.approvals), type: 'Attendance fix', ref: id, from: code, approver, title: `Attendance fix for ${UI.dateShort(date)}`, detail: reason, date: T, status: 'Pending' });
      UI.simulate(`Fix request sent to ${emp(approver).name}`, () => App.refresh());
    },
    'tm-export'() { UI.toast('Attendance exported to attendance_dec_2026.xlsx (simulated)', 'download'); },
    'tm-remind'(el) { UI.toast(`Reminder sent by email to ${el.dataset.n} people`, 'bell-ring'); },
  });

  /* ================= Fix requests (shared) ================= */
  function fixTable(list, compact) {
    return UI.table([
      { label: 'Employee', render: f => UI.person(f.code) },
      { label: 'Date', render: f => UI.date(f.date) },
      { label: 'Request', render: f => `<div class="strong small">${esc(f.requested)}</div><div class="small muted">${esc(f.reason)}</div>` },
      ...(compact ? [] : [{ label: 'Approver', render: f => esc(emp(f.approver)?.name || '') }]),
      { label: 'Status', render: f => UI.badge(f.status) },
      { label: '', cls: 'right', render: f => f.status === 'Pending' && (isHRish() || f.approver === App.me.code) ? `<div class="row" style="justify-content:flex-end;gap:6px"><button class="btn sm danger" data-action="tm-fix-reject" data-id="${f.id}">Reject</button><button class="btn sm primary" data-action="tm-fix-approve" data-id="${f.id}">Approve</button></div>` : '' },
    ], list, { empty: 'No fix requests here' });
  }
  const syncApproval = (ref, status) => DB.approvals.filter(a => a.ref === ref).forEach(a => a.status = status);
  App.actionsFrom({
    'tm-fix-approve'(el) {
      const f = DB.attendanceFixes.find(x => x.id === el.dataset.id); if (!f) return;
      f.status = 'Approved'; syncApproval(f.id, 'Approved');
      const r = DB.attendance.find(a => a.code === f.code && a.date === f.date);
      if (r && /present/i.test(f.requested)) Object.assign(r, { status: 'Present', in: r.in || '09:30', out: r.out || '18:00' });
      if (r && /check out/.test(f.requested)) r.out = f.requested.slice(0, 5);
      UI.simulate(`Approved. ${emp(f.code).name}'s record for ${UI.dateShort(f.date)} is updated.`, () => App.refresh());
    },
    'tm-fix-reject'(el) {
      const f = DB.attendanceFixes.find(x => x.id === el.dataset.id); if (!f) return;
      modal({
        title: `Reject fix for ${emp(f.code).name}`,
        body: `<form id="f-tm-rej" data-tm="tm-fix-reject-do" data-id="${f.id}">${UI.field('Reason for rejecting', '<textarea id="tm-rej-note" required placeholder="This is shared with the employee"></textarea>')}</form>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn danger" type="submit" form="f-tm-rej">Reject request</button>`,
      });
    },
    'tm-fix-reject-do'(form) {
      const f = DB.attendanceFixes.find(x => x.id === form.dataset.id);
      f.status = 'Rejected'; f.note = form.querySelector('#tm-rej-note').value; syncApproval(f.id, 'Rejected');
      UI.simulate(`Rejected. ${emp(f.code).name} has been notified.`, () => App.refresh());
    },
  });

  /* ================= Leave ================= */
  const workingDays = (from, to, e) => {
    let n = 0;
    for (let d = from; d <= to; d = UI.addDays(d, 1)) if (!isWeekend(d) && !holidayOn(d, e)) n++;
    return n;
  };
  const leaveTitle = l => `${DB.leaveType(l.type).name}, ${l.from === l.to ? UI.dateShort(l.from) : `${UI.dateShort(l.from)} to ${UI.dateShort(l.to)}`} (${l.half ? 'half day' : `${l.days} day${l.days === 1 ? '' : 's'}`})`;
  const balanceOf = (code, type) => { const b = (DB.leaveBalances[code] || {})[type]; return b ? { quota: b.quota, used: b.used, left: b.quota - b.used } : null; };

  function balanceCards(code) {
    const bal = DB.leaveBalances[code] || {};
    const pending = t => DB.leaveRequests.filter(l => l.code === code && l.type === t && l.status === 'Pending').reduce((s, l) => s + l.days, 0);
    return `<div class="grid g4 keep">${Object.keys(bal).map(id => {
      const t = DB.leaveType(id); const b = bal[id]; const left = b.quota - b.used; const p = pending(id);
      if (id === 'LWP') return `<div class="card stat tm-bal"><div class="label">${esc(t.name)}</div><div class="value">${b.used} <small>taken</small></div><div class="delta muted">Unpaid, deducted in payroll</div></div>`;
      return `<div class="card stat tm-bal"><div class="row between"><div class="label">${esc(t.name)}</div><span style="width:10px;height:10px;border-radius:50%;background:${t.color}"></span></div><div class="value">${left} <small>of ${b.quota} left</small></div><div class="bar mt-s"><i style="width:${b.quota ? (b.used / b.quota) * 100 : 0}%;background:${t.color}"></i></div><div class="delta muted">${b.used} used${p ? `, ${p} pending` : ''}</div></div>`;
    }).join('')}</div>`;
  }

  function leaveScope() {
    if (['hr', 'admin', 'leadership'].includes(App.role)) return { label: 'Everyone', codes: null };
    const reps = DB.reports(App.me.code).map(e => e.code);
    if (reps.length) return { label: 'Your team', codes: [App.me.code, ...reps] };
    const peers = DB.active().filter(e => e.manager === App.me.manager).map(e => e.code);
    return { label: 'Your team', codes: peers };
  }

  function teamLeaveCal() {
    const sc = leaveScope();
    const list = DB.leaveRequests.filter(l => ['Approved', 'Pending'].includes(l.status) && l.to >= '2026-12-01' && l.from <= '2026-12-31' && (!sc.codes || sc.codes.includes(l.code)));
    const days = monthDays('2026-12');
    const lead = (dow(days[0]) + 6) % 7;
    const head = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<div class="h">${d}</div>`).join('');
    const blanks = Array.from({ length: lead }, () => '<div class="d tm-blank"></div>').join('');
    const cells = days.map(d => {
      const hol = holidayOn(d);
      const on = isWeekend(d) || hol ? [] : list.filter(l => l.from <= d && l.to >= d);
      const chips = on.slice(0, 3).map(l => { const c = DB.leaveType(l.type).color; return `<span class="tm-chip ${l.status === 'Pending' ? 'tm-pend' : ''}" style="background:color-mix(in srgb, ${c} 16%, transparent);color:${c}" title="${esc(emp(l.code).name)}: ${esc(DB.leaveType(l.type).name)} (${l.status})">${esc(firstName(l.code))}</span>`; }).join('');
      const more = on.length > 3 ? `<span class="tm-chip muted">+${on.length - 3} more</span>` : '';
      return `<div class="d ${isWeekend(d) ? 'off' : ''} ${hol ? 'tm-holiday' : ''} ${d === T ? 'today' : ''}"><span class="tm-n">${UI.parse(d).getDate()}</span>${hol ? `<span class="tm-chip" style="padding:0">${esc(hol.name)}</span>` : ''}${chips}${more}</div>`;
    }).join('');
    const legendTypes = DB.leaveTypes.filter(t => list.some(l => l.type === t.id)).map(t => `<span><i style="background:${t.color};border-color:${t.color}"></i>${esc(t.name)}</span>`).join('') + '<span><i style="border:1px dashed var(--muted)"></i>Pending</span>';
    const calHtml = `<div class="cal tm-cal">${head}${blanks}${cells}</div><div class="tm-legend">${legendTypes}</div>`;
    const sorted = list.slice().sort((a, b) => a.from.localeCompare(b.from));
    const listHtml = UI.table([
      { label: 'Person', render: l => UI.person(l.code) },
      { label: 'Type', render: l => `<span class="row" style="gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:${DB.leaveType(l.type).color}"></span>${esc(DB.leaveType(l.type).name)}</span>` },
      { label: 'Dates', render: l => l.from === l.to ? UI.dateShort(l.from) + (l.half ? ' (half)' : '') : `${UI.dateShort(l.from)} to ${UI.dateShort(l.to)}` },
      { label: 'Days', cls: 'num', render: l => l.days },
      { label: 'Status', render: l => UI.badge(l.status) },
    ], sorted, { empty: 'Nobody is on leave in December' });
    return UI.card({ title: `Team leave calendar, December 2026`, actions: `<span class="badge plum">${esc(sc.label)}</span>${UI.seg('tm-lv-view', [{ id: 'cal', label: 'Calendar' }, { id: 'list', label: 'List' }], st.leaveView)}`, flush: st.leaveView === 'list', body: st.leaveView === 'cal' ? calHtml : listHtml });
  }

  function holidaysCard(compact) {
    const e = App.me;
    const list = DB.holidays.filter(h => h.date >= '2026-10-01').sort((a, b) => a.date.localeCompare(b.date));
    const next = list.find(h => h.date >= T);
    return UI.card({ title: 'Holidays', actions: next ? `<span class="small muted">Next: ${esc(next.name)}, ${UI.dateShort(next.date)}</span>` : '', flush: true, body: list.map(h => {
      const d = UI.parse(h.date);
      const applies = h.location === 'All' || h.location === DB.loc(e.location).name;
      return `<div class="list-item ${h.date < T ? 'tm-hol-past' : ''}"><div class="tm-datebox"><b>${d.getDate()}</b><span>${UI.MONTHS[d.getMonth()]}</span></div><div class="grow"><div class="strong">${esc(h.name)}</div><div class="small muted">${UI.weekday(h.date)}, ${UI.date(h.date)}${h.location !== 'All' ? `, ${esc(h.location)} only` : ''}</div></div>${h.date < T ? '<span class="small muted">Past</span>' : applies ? UI.badge('Holiday', 'plum') : UI.badge('Not your location')}</div>`;
    }).join('') });
  }

  App.route('leave', {
    title: 'Time off',
    render() {
      const code = App.me.code;
      const mine = DB.leaveRequests.filter(l => l.code === code).sort((a, b) => b.applied.localeCompare(a.applied));
      const mgr = App.me.manager ? emp(App.me.manager) : null;
      const teamPending = DB.leaveRequests.filter(l => l.approver === code && l.status === 'Pending').length;
      const reqTable = UI.table([
        { label: 'Leave', render: l => `<div class="strong">${esc(DB.leaveType(l.type).name)}</div><div class="small muted">${esc(l.reason)}</div>` },
        { label: 'Dates', render: l => l.from === l.to ? UI.date(l.from) + (l.half ? ', half day' : '') : `${UI.dateShort(l.from)} to ${UI.date(l.to)}` },
        { label: 'Days', cls: 'num', render: l => l.days },
        { label: 'Approver', render: l => esc(emp(l.approver)?.name || '') },
        { label: 'Status', render: l => UI.badge(l.status) + (l.note ? `<div class="small muted mt-s">${esc(l.note)}</div>` : '') },
        { label: '', cls: 'right', render: l => l.status === 'Pending' ? `<button class="btn sm danger" data-action="tm-cancel-leave" data-id="${l.id}">Cancel</button>` : '' },
      ], mine, { empty: 'You have not applied for leave yet' });
      return UI.pageHead({ title: 'Time off', sub: `Leave year Jan to Dec 2026${mgr ? `. Requests go to ${esc(mgr.name)}.` : ''}`, actions: `${teamPending ? `<a class="btn" href="#approvals">${UI.icon('inbox')} ${teamPending} to approve</a>` : ''}<button class="btn primary" data-action="tm-apply">${UI.icon('plus')} Apply for leave</button>` })
        + balanceCards(code)
        + `<div class="small muted mt-s">Maternity (26 weeks) and paternity (7 days) leave are available on request, HR adds them to your balance.</div>`
        + `<div class="mt">${UI.card({ title: 'My requests', flush: true, body: reqTable })}</div>`
        + `<div class="grid g-side mt"><div>${teamLeaveCal()}</div><div>${holidaysCard()}</div></div>`;
    },
    after(root) {
      labelTables(root);
      root.querySelector('#tm-lv-view')?.addEventListener('click', ev => { const b = ev.target.closest('[data-seg]'); if (b) { st.leaveView = b.dataset.seg; App.refresh(); } });
    },
  });

  App.actionsFrom({
    'tm-apply'() {
      const me = App.me;
      const approver = emp(me.manager || 'S4');
      const bal = DB.leaveBalances[me.code] || {};
      const types = DB.leaveTypes.filter(t => bal[t.id] || t.special).map(t => {
        const b = balanceOf(me.code, t.id);
        return { value: t.id, label: t.id === 'LWP' ? t.name : b ? `${t.name} (${b.left} left)` : `${t.name} (on request)` };
      });
      modal({
        title: 'Apply for leave',
        body: `<form id="f-tm-leave" data-tm="tm-apply-submit">
          ${UI.field('Leave type', UI.select('tm-lv-type', types, 'CL'))}
          <div class="grid g2" style="gap:0 14px">
            ${UI.field('From', `<input type="date" id="tm-lv-from" value="2026-12-21" min="${T}" required>`)}
            ${UI.field('To', `<input type="date" id="tm-lv-to" value="2026-12-21" min="${T}" required>`)}
          </div>
          <div class="field"><label class="row" style="gap:8px;font-weight:600"><input type="checkbox" id="tm-lv-half"> Half day</label>
            <div id="tm-lv-halfwrap" style="display:none">${UI.select('tm-lv-session', ['First half (morning)', 'Second half (afternoon)'])}</div>
            <div class="hint">Half day works for a single date only.</div></div>
          ${UI.field('Reason', '<textarea id="tm-lv-reason" required placeholder="For example: family function in Satara"></textarea>')}
          <div class="tm-sum" id="tm-lv-sum"></div>
          <div class="list-item" style="padding:10px 0;border:0">${UI.avatar(approver, 'md')}<div class="grow"><div class="small muted">Approver</div><div class="strong">${esc(approver.name)}</div><div class="small muted">${esc(approver.designation)}, notified by email</div></div></div>
          <div id="tm-lv-warn"></div>
        </form>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-tm-leave">${UI.icon('send', 'ic-sm')} Submit request</button>`,
        onOpen(el) {
          const $ = s => el.querySelector(s);
          const upd = () => {
            const from = $('#tm-lv-from').value, to = $('#tm-lv-to').value;
            if (to < from) $('#tm-lv-to').value = from;
            const single = $('#tm-lv-from').value === $('#tm-lv-to').value;
            if (!single) $('#tm-lv-half').checked = false;
            $('#tm-lv-half').disabled = !single;
            $('#tm-lv-halfwrap').style.display = $('#tm-lv-half').checked ? 'block' : 'none';
            let days = from && to ? workingDays(from, $('#tm-lv-to').value, me) : 0;
            if ($('#tm-lv-half').checked && days) days = 0.5;
            const type = $('#tm-lv-type').value;
            const b = balanceOf(me.code, type);
            const after = b && type !== 'LWP' ? b.left - days : null;
            $('#tm-lv-sum').innerHTML = `<div><span class="muted small">Working days</span><b>${days}</b></div><div><span class="muted small">Balance now</span><b>${b && type !== 'LWP' ? b.left : '--'}</b></div><div><span class="muted small">After this</span><b style="color:${after !== null && after < 0 ? 'var(--red)' : 'inherit'}">${after !== null ? after : '--'}</b></div>`;
            $('#tm-lv-warn').innerHTML = days === 0 && from ? `<div class="banner small">${UI.icon('info')}<div>These dates fall on a weekend or holiday, so no leave is needed.</div></div>`
              : after !== null && after < 0 ? `<div class="banner small" style="background:var(--red-soft)">${UI.icon('alert-triangle')}<div>Not enough balance. The extra ${-after} day(s) will be leave without pay.</div></div>` : '';
            $('#tm-lv-sum').dataset.days = days;
          };
          el.addEventListener('input', upd); el.addEventListener('change', upd); upd();
        },
      });
    },
    'tm-apply-submit'(form) {
      const me = App.me;
      const $ = s => form.querySelector(s);
      const type = $('#tm-lv-type').value, from = $('#tm-lv-from').value, to = $('#tm-lv-to').value, reason = $('#tm-lv-reason').value.trim();
      const half = $('#tm-lv-half').checked;
      const days = Number($('#tm-lv-sum').dataset.days || 0);
      if (!from || !to || !reason) { UI.toast('Fill in the dates and a reason', 'alert-triangle'); return; }
      if (!days) { UI.toast('No working days in this range', 'alert-triangle'); return; }
      const approver = me.manager || 'S4';
      const l = { id: nextId('LV-', DB.leaveRequests), code: me.code, type, from, to, days, half, reason, status: 'Pending', approver, applied: T };
      DB.leaveRequests.unshift(l);
      DB.approvals.unshift({ id: nextId('AP-', DB.approvals), type: 'Leave', ref: l.id, from: me.code, approver, title: leaveTitle(l), detail: reason, date: T, status: 'Pending' });
      UI.simulate(`Leave request sent to ${emp(approver).name}`, () => App.refresh());
    },
    'tm-cancel-leave'(el) {
      const l = DB.leaveRequests.find(x => x.id === el.dataset.id); if (!l) return;
      modal({
        title: 'Cancel leave request',
        body: `<p>Cancel your <b>${esc(leaveTitle(l))}</b> request? ${esc(emp(l.approver).name)} will be told it is withdrawn.</p>`,
        foot: `<button class="btn" data-close>Keep it</button><button class="btn danger" data-action="tm-cancel-leave-do" data-id="${l.id}">Cancel request</button>`,
      });
    },
    'tm-cancel-leave-do'(el) {
      const l = DB.leaveRequests.find(x => x.id === el.dataset.id);
      l.status = 'Cancelled'; syncApproval(l.id, 'Cancelled');
      UI.simulate('Leave request cancelled', () => App.refresh());
    },
  });

  /* ================= Time admin ================= */
  const ADMIN_TABS = [
    { id: 'today', label: 'Today' },
    { id: 'policies', label: 'Policies' },
    { id: 'types', label: 'Leave types' },
    { id: 'holidays', label: 'Holidays' },
    { id: 'fixes', label: 'Fix requests' },
  ];

  function adminToday() {
    const codes = isHRish() ? DB.active().map(e => e.code) : teamCodes();
    const all = codes.map(c => ({ code: c, e: emp(c), s: boardStatus(c), t: todayOf(c) }));
    const KEYS = ['Present', 'Late', 'Absent', 'On leave', 'Not checked in'];
    const COLORS = { Present: 'var(--green)', Late: 'var(--amber)', Absent: 'var(--red)', 'On leave': 'var(--blue)', 'Not checked in': 'var(--grey-soft)' };
    const count = (list, k) => list.filter(x => x.s === k).length;
    const locCards = DB.locations.map(l => {
      const list = all.filter(x => x.e.location === l.id);
      if (!list.length) return '';
      const bar = KEYS.map(k => { const n = count(list, k); return n ? `<i style="width:${(n / list.length) * 100}%;background:${COLORS[k]}"></i>` : ''; }).join('');
      return `<div class="card card-b tm-loc ${st.adminLoc === l.id ? 'on' : ''}" data-action="tm-loc" data-loc="${l.id}" role="button" tabindex="0">
        <div class="row between"><div><div class="strong">${esc(l.name)}</div><div class="small muted">${list.length} people</div></div>${UI.icon('map-pin')}</div>
        <div class="tm-stackbar">${bar}</div>
        <div class="tm-loc-counts">${[['Present', 'In'], ['Late', 'Late'], ['Absent', 'Absent'], ['On leave', 'Leave'], ['Not checked in', 'Not in']].map(([k, lb]) => `<div><b>${count(list, k)}</b>${lb}</div>`).join('')}</div>
      </div>`;
    }).join('');
    const shown = all.filter(x => (!st.adminLoc || x.e.location === st.adminLoc) && (st.adminStatus === 'all' || x.s === st.adminStatus));
    const notIn = count(all, 'Not checked in');
    return `<div class="banner info mb">${UI.icon('radio')}<div class="grow">Live board for ${UI.date(T)}, updated at 10:05 AM. ${isHRish() ? 'Showing the whole organisation.' : 'Showing your team.'}</div>${notIn ? `<button class="btn sm" data-action="tm-remind" data-n="${notIn}">${UI.icon('bell-ring', 'ic-sm')} Remind ${notIn}</button>` : ''}</div>
      <div class="grid g4 keep">
        ${UI.stat({ label: 'Present', value: count(all, 'Present') + count(all, 'Late'), sub: `of ${all.length} expected`, hl: true })}
        ${UI.stat({ label: 'Late', value: count(all, 'Late'), sub: 'After 09:40' })}
        ${UI.stat({ label: 'On leave', value: count(all, 'On leave') })}
        ${UI.stat({ label: 'Absent or not in', value: count(all, 'Absent') + notIn, sub: `${count(all, 'Absent')} absent, ${notIn} not checked in` })}
      </div>
      <div class="grid g4 mt">${locCards}</div>
      <div class="mt">${UI.card({ title: st.adminLoc ? `${esc(DB.loc(st.adminLoc).name)}` : 'All locations', actions: `${st.adminLoc ? `<button class="btn sm ghost" data-action="tm-loc" data-loc="">Clear location</button>` : ''}${UI.seg('tm-adm-f', [{ id: 'all', label: 'All' }, ...KEYS.map(k => ({ id: k, label: k === 'Not checked in' ? 'Not in' : k }))], st.adminStatus)}`, flush: true,
        body: UI.table([
          { label: 'Person', render: x => UI.person(x.code) },
          { label: 'Location', render: x => esc(DB.loc(x.e.location).city) },
          { label: 'Status', render: x => UI.badge(x.s, BOARD_TONE[x.s]) },
          { label: 'Check in', render: x => x.t.in && x.s !== 'On leave' ? fmt12(x.t.in) : '<span class="muted">--</span>' },
          { label: 'Captured at', render: x => x.t.in && x.t.place && x.s !== 'On leave' ? `<span class="small">${esc(x.t.place)}</span>` : '<span class="muted">--</span>' },
          { label: 'Policy', render: x => `<span class="small muted">${esc(policyFor(x.e).name)}</span>` },
        ], shown, { empty: 'Nobody matches this filter' }) })}</div>`;
  }

  function adminPolicies() {
    const edit = isHRish();
    const cards = DB.attendancePolicies.map(p => UI.card({
      title: `${esc(p.name)} ${p.later ? UI.badge('Later', 'amber') : UI.badge('Active', 'green')}`,
      actions: edit ? `<button class="btn sm" data-action="tm-policy" data-id="${p.id}">Edit</button>` : '',
      body: `<dl class="kv small"><dt>Mode</dt><dd>${esc(p.mode)}</dd><dt>Working hours</dt><dd>${esc(p.hours)}</dd><dt>Applies to</dt><dd>${esc(p.appliesTo)}</dd><dt>Location capture</dt><dd>${esc(p.location)}</dd><dt>Grace period</dt><dd>${p.graceMins ? `${p.graceMins} minutes` : 'None'}</dd><dt>Employees</dt><dd>${p.employees}</dd></dl>${p.later ? '<div class="small muted mt">Planned for phase 2. Senior staff are on the office policy until then.</div>' : ''}`,
    })).join('');
    const modes = [
      ['log-in', 'Check in and out', 'Tap to check in and out from phone or laptop. Late after the grace period.', false],
      ['map-pin-check', 'Check in and out with location', 'Location captured only at check in and check out, with one-time consent.', false],
      ['calendar-check', 'Full or half day self marking', 'Staff mark full or half day at the end of the day, manager confirms.', true],
      ['fingerprint', 'Biometric device sync', 'Pull punches from office biometric devices.', true],
      ['radar', 'Geo-fence auto check in', 'Check in automatically on reaching a night school.', true],
    ];
    return `<div class="grid g-side"><div class="grid">${cards}</div><div>${UI.card({ title: 'Attendance modes', body: modes.map(([ic, n, d, later]) => `<div class="tm-mode"><span class="tm-ico">${UI.icon(ic)}</span><div class="grow"><div class="row between"><span class="strong">${n}</span>${later ? UI.badge('Later', 'amber') : UI.badge('Available', 'green')}</div><div class="small muted">${d}</div></div></div>`).join('') })}
      <div class="mt">${UI.card({ title: 'Location and privacy', body: `<div class="small"><p class="mb">Location is stored only at check in and check out. Consent is collected once per employee and can be withdrawn.</p><div class="dl-line"><span class="muted">Consent given</span><span class="strong">13 of 14 field staff</span></div><div class="dl-line"><span class="muted">Retention</span><span class="strong">12 months</span></div><div class="dl-line"><span class="muted">Visible to</span><span class="strong">Employee, manager, HR</span></div></div>` })}</div></div></div>`;
  }

  function adminTypes() {
    const edit = isHRish();
    return UI.card({ title: 'Leave types and quotas', actions: edit ? `<button class="btn sm primary" data-action="tm-type" data-id="">${UI.icon('plus', 'ic-sm')} Add leave type</button>` : '', flush: true, body: UI.table([
      { label: 'Leave type', render: t => `<span class="row" style="gap:8px"><span style="width:10px;height:10px;border-radius:50%;background:${t.color}"></span><span class="strong">${esc(t.name)}</span></span>` },
      { label: 'Code', key: 'id' },
      { label: 'Yearly quota', cls: 'num', render: t => t.id === 'LWP' ? 'Unlimited' : t.id === 'ML' ? `${t.quota} days (26 weeks)` : `${t.quota} days` },
      { label: 'Accrual', render: t => esc(t.accrual) },
      { label: 'Carry forward', render: t => esc(t.carry) },
      { label: 'Paid', render: t => t.paid ? UI.badge('Paid', 'green') : UI.badge('Unpaid', 'red') },
      { label: '', cls: 'right', render: t => edit ? `<button class="btn sm" data-action="tm-type" data-id="${t.id}">Edit</button>` : '' },
    ], DB.leaveTypes) }) + `<div class="small muted mt-s">Leave year runs January to December. Changes apply from the next accrual.</div>`;
  }

  function adminHolidays() {
    const edit = isHRish();
    const byMonth = {};
    DB.holidays.slice().sort((a, b) => a.date.localeCompare(b.date)).forEach(h => { const k = h.date.slice(0, 7); (byMonth[k] = byMonth[k] || []).push(h); });
    const blocks = Object.entries(byMonth).map(([k, list]) => {
      const [y, m] = k.split('-').map(Number);
      return `<div class="card"><div class="card-h"><h3>${MONTH_NAMES[m - 1]} ${y}</h3><span class="small muted">${list.length}</span></div>${list.map(h => { const d = UI.parse(h.date); return `<div class="list-item ${h.date < T ? 'tm-hol-past' : ''}"><div class="tm-datebox"><b>${d.getDate()}</b><span>${UI.weekday(h.date)}</span></div><div class="grow"><div class="strong">${esc(h.name)}</div><div class="small muted">${h.location === 'All' ? 'All locations' : esc(h.location)}${h.optional ? ', optional' : ''}</div></div>${edit && h.date >= T ? `<button class="btn ghost sm" data-action="tm-hol-del" data-date="${h.date}" data-name="${esc(h.name)}" aria-label="Remove">${UI.icon('trash-2', 'ic-sm')}</button>` : ''}</div>`; }).join('')}</div>`;
    }).join('');
    return `<div class="row between mb"><span class="muted">${DB.holidays.filter(h => h.date.startsWith('2026')).length} holidays in 2026, ${DB.holidays.filter(h => h.date.startsWith('2027')).length} published for 2027</span>${edit ? `<div class="row"><button class="btn" data-action="tm-hol-import">${UI.icon('upload', 'ic-sm')} Import list</button><button class="btn primary" data-action="tm-hol-add">${UI.icon('plus', 'ic-sm')} Add holiday</button></div>` : UI.badge('View only')}</div><div class="grid g3">${blocks}</div>`;
  }

  function adminFixes() {
    const scope = DB.attendanceFixes.filter(f => isHRish() || f.approver === App.me.code || teamCodes().includes(f.code));
    const list = scope.filter(f => st.fixFilter === 'all' || f.status === st.fixFilter);
    return UI.card({ title: 'Attendance fix requests', actions: UI.seg('tm-fix-f', [{ id: 'Pending', label: `Pending (${scope.filter(f => f.status === 'Pending').length})` }, { id: 'Approved', label: 'Approved' }, { id: 'Rejected', label: 'Rejected' }, { id: 'all', label: 'All' }], st.fixFilter), flush: true, body: fixTable(list, false) });
  }

  App.route('time-admin', {
    title: 'Attendance and leave admin',
    render(params) {
      if (!App.can('hr', 'admin', 'manager')) return UI.pageHead({ title: 'Attendance and leave admin' }) + UI.card({ body: UI.empty('This area is for HR, admins and managers.', 'lock') });
      const tab = ADMIN_TABS.some(t => t.id === params[0]) ? params[0] : 'today';
      const pend = DB.attendanceFixes.filter(f => f.status === 'Pending' && (isHRish() || f.approver === App.me.code)).length;
      const tabs = UI.tabs(ADMIN_TABS.map(t => ({ id: t.id, label: t.label, href: `#time-admin--${t.id}`, count: t.id === 'fixes' && pend ? pend : null })), tab);
      const body = { today: adminToday, policies: adminPolicies, types: adminTypes, holidays: adminHolidays, fixes: adminFixes }[tab]();
      return UI.pageHead({ title: 'Attendance and leave', sub: isHRish() ? 'Organisation-wide attendance, policies, leave and holidays' : 'Your team. Policies and holidays are managed by HR.', actions: `<a class="btn" href="#attendance">${UI.icon('map-pin-check')} My attendance</a><a class="btn" href="#leave">${UI.icon('palmtree')} Time off</a>` }) + `<div class="tm-tabs">${tabs}</div>` + body;
    },
    after(root) {
      labelTables(root);
      const bind = (id, fn) => root.querySelector(id)?.addEventListener('click', ev => { const b = ev.target.closest('[data-seg]'); if (b) { fn(b.dataset.seg); App.refresh(); } });
      bind('#tm-adm-f', v => st.adminStatus = v);
      bind('#tm-fix-f', v => st.fixFilter = v);
      root.querySelectorAll('.tm-loc').forEach(c => c.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); c.click(); } }));
    },
  });

  App.actionsFrom({
    'tm-loc'(el) { st.adminLoc = st.adminLoc === el.dataset.loc ? '' : el.dataset.loc; App.refresh(); },
    'tm-policy'(el) {
      const p = DB.attendancePolicies.find(x => x.id === el.dataset.id);
      modal({
        title: `Edit policy: ${p.name}`,
        body: `<form id="f-tm-pol" data-tm="tm-policy-save" data-id="${p.id}">
          ${UI.field('Policy name', UI.input('tm-pol-name', p.name, 'required'))}
          ${UI.field('Mode', UI.select('tm-pol-mode', [{ value: 'Check in and out', label: 'Check in and out' }, { value: 'Check in and out with location', label: 'Check in and out with location' }, { value: 'Full or half day self marking', label: 'Full or half day self marking (later)' }], p.mode))}
          <div class="grid g2" style="gap:0 14px">
            ${UI.field('Working hours', UI.input('tm-pol-hours', p.hours))}
            ${UI.field('Grace period (minutes)', `<input type="number" id="tm-pol-grace" min="0" max="120" value="${p.graceMins}">`)}
          </div>
          ${UI.field('Location capture', UI.select('tm-pol-loc', ['Off', 'Optional', 'Mandatory, with consent'], p.location), 'Location is stored only at check in and check out.')}
          ${UI.field('Applies to', UI.input('tm-pol-applies', p.appliesTo))}
        </form>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-tm-pol">Save policy</button>`,
      });
    },
    'tm-policy-save'(form) {
      const p = DB.attendancePolicies.find(x => x.id === form.dataset.id);
      const $ = s => form.querySelector(s);
      Object.assign(p, { name: $('#tm-pol-name').value, mode: $('#tm-pol-mode').value, hours: $('#tm-pol-hours').value, graceMins: Number($('#tm-pol-grace').value) || 0, location: $('#tm-pol-loc').value, appliesTo: $('#tm-pol-applies').value });
      UI.simulate(`Policy "${p.name}" saved. Applies from tomorrow.`, () => App.refresh());
    },
    'tm-type'(el) {
      const t = DB.leaveTypes.find(x => x.id === el.dataset.id);
      modal({
        title: t ? `Edit ${t.name}` : 'Add leave type',
        body: `<form id="f-tm-type" data-tm="tm-type-save" data-id="${t ? t.id : ''}">
          <div class="grid g2" style="gap:0 14px">
            ${UI.field('Name', UI.input('tm-ty-name', t ? t.name : '', 'required placeholder="For example: Bereavement leave"'))}
            ${UI.field('Code', UI.input('tm-ty-code', t ? t.id : '', `required maxlength="4" ${t ? 'readonly' : ''}`))}
            ${UI.field('Yearly quota (days)', `<input type="number" id="tm-ty-quota" min="0" max="365" step="0.5" value="${t ? t.quota : 3}">`)}
            ${UI.field('Accrual', UI.select('tm-ty-acc', ['Yearly, 1 Jan', 'Monthly, 1.25 days', 'Monthly, 0.5 days', 'On event'], t ? t.accrual : 'Yearly, 1 Jan'))}
            ${UI.field('Carry forward', UI.select('tm-ty-carry', ['No', 'Up to 5 days', 'Up to 15 days', 'Up to 30 days'], t ? t.carry : 'No'))}
            ${UI.field('Pay', UI.select('tm-ty-paid', [{ value: '1', label: 'Paid' }, { value: '0', label: 'Unpaid' }], t ? (t.paid ? '1' : '0') : '1'))}
          </div>
          <label class="row small" style="gap:8px"><input type="checkbox" id="tm-ty-half" checked> Allow half day</label>
        </form>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-tm-type">Save</button>`,
      });
    },
    'tm-type-save'(form) {
      const $ = s => form.querySelector(s);
      const vals = { name: $('#tm-ty-name').value.trim(), quota: Number($('#tm-ty-quota').value) || 0, accrual: $('#tm-ty-acc').value, carry: $('#tm-ty-carry').value, paid: $('#tm-ty-paid').value === '1' };
      if (!vals.name) { UI.toast('Add a name', 'alert-triangle'); return; }
      let t = DB.leaveTypes.find(x => x.id === form.dataset.id);
      if (t) Object.assign(t, vals);
      else { const id = ($('#tm-ty-code').value || vals.name.slice(0, 3)).toUpperCase().replace(/[^A-Z]/g, ''); DB.leaveTypes.push(t = Object.assign({ id, color: '#0f7c8a', special: true }, vals)); }
      UI.simulate(`${t.name} saved. Balances update at the next accrual.`, () => App.refresh());
    },
    'tm-hol-add'() {
      modal({
        title: 'Add holiday',
        body: `<form id="f-tm-hol" data-tm="tm-hol-save">
          ${UI.field('Holiday name', UI.input('tm-hol-name', '', 'required placeholder="For example: Makar Sankranti"'))}
          ${UI.field('Date', `<input type="date" id="tm-hol-date" value="2027-01-14" min="${T}" required>`)}
          ${UI.field('Applies to', UI.select('tm-hol-loc', [{ value: 'All', label: 'All locations' }, ...DB.locations.map(l => ({ value: l.name, label: l.name }))]))}
          <label class="row small" style="gap:8px"><input type="checkbox" id="tm-hol-opt"> Optional holiday (staff can choose)</label>
          <label class="row small mt-s" style="gap:8px"><input type="checkbox" id="tm-hol-notify" checked> Announce to staff by email</label>
        </form>`,
        foot: `<button class="btn" data-close>Cancel</button><button class="btn primary" type="submit" form="f-tm-hol">Add holiday</button>`,
      });
    },
    'tm-hol-save'(form) {
      const $ = s => form.querySelector(s);
      const name = $('#tm-hol-name').value.trim(), date = $('#tm-hol-date').value;
      if (!name || !date) { UI.toast('Add a name and a date', 'alert-triangle'); return; }
      DB.holidays.push({ date, name, location: $('#tm-hol-loc').value, optional: $('#tm-hol-opt').checked });
      DB.holidays.sort((a, b) => a.date.localeCompare(b.date));
      UI.simulate(`${name} added for ${UI.date(date)}${$('#tm-hol-notify').checked ? ', staff notified' : ''}`, () => App.refresh());
    },
    'tm-hol-del'(el) {
      const i = DB.holidays.findIndex(h => h.date === el.dataset.date && h.name === el.dataset.name);
      if (i >= 0) DB.holidays.splice(i, 1);
      UI.toast(`${el.dataset.name} removed from the calendar`);
      App.refresh();
    },
    'tm-hol-import'() { UI.toast('Upload a CSV with date, name and location (simulated)', 'upload'); },
  });
})();
