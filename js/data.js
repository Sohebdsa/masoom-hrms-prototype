/* Masoom HRMS prototype: hardcoded demo data. All people, numbers and donors are dummy. */
window.DB = (function () {
  const today = '2026-12-18'; // demo "today" (Friday)

  const departments = [
    { id: 'LEAD', name: 'Leadership', head: 'S1' },
    { id: 'PROG', name: 'Programs', head: 'S2' },
    { id: 'TT', name: 'Teacher Training', head: 'S3' },
    { id: 'ME', name: 'Monitoring and Evaluation', head: 'S9' },
    { id: 'HR', name: 'HR and Admin', head: 'S4' },
    { id: 'FIN', name: 'Finance', head: 'S5' },
    { id: 'PART', name: 'Partnerships', head: 'S7' },
    { id: 'TECH', name: 'Technology', head: 'S6' },
    { id: 'COMM', name: 'Communications', head: 'S10' },
  ];

  const locations = [
    { id: 'MUM', name: 'Mumbai Head Office', city: 'Mumbai', head: 'S1', lat: 19.076, lng: 72.8777 },
    { id: 'PUN', name: 'Pune Office', city: 'Pune', head: 'S2', lat: 18.5204, lng: 73.8567 },
    { id: 'NSK', name: 'Nashik Field Office', city: 'Nashik', head: 'S11', lat: 19.9975, lng: 73.7898 },
    { id: 'FLD', name: 'Field (night schools)', city: 'Mumbai and Pune', head: 'S3', lat: 19.0, lng: 73.0 },
  ];

  const designations = [
    'Chief Executive Officer', 'Director of Programs', 'Head of Teacher Training', 'HR Manager', 'Finance Manager',
    'Technology Lead', 'Partnerships Lead', 'Program Manager', 'M&E Lead', 'Communications Lead', 'Regional Coordinator',
    'Project Manager', 'Program Officer', 'Program Associate', 'Teacher Trainer', 'Field Coordinator', 'M&E Associate',
    'HR Executive', 'Accounts Executive', 'Software Developer', 'Data Analyst', 'Office Assistant', 'Communications Associate',
    'Partnerships Associate', 'Intern',
  ];

  // code, name, gender, dept, designation, location, manager, type, join, status, ctc (yearly INR), phone suffix
  const raw = [
    ['S1', 'Meera Iyer', 'F', 'LEAD', 'Chief Executive Officer', 'MUM', null, 'Full time', '2012-06-01', 'Active', 2400000],
    ['S2', 'Sanjay Patil', 'M', 'PROG', 'Director of Programs', 'PUN', 'S1', 'Full time', '2013-04-15', 'Active', 1800000],
    ['S3', 'Kavita Menon', 'F', 'TT', 'Head of Teacher Training', 'FLD', 'S2', 'Full time', '2014-07-01', 'Active', 1400000],
    ['S4', 'Anjali Kulkarni', 'F', 'HR', 'HR Manager', 'MUM', 'S1', 'Full time', '2015-01-12', 'Active', 1200000],
    ['S5', 'Vikram Shah', 'M', 'FIN', 'Finance Manager', 'MUM', 'S1', 'Full time', '2015-03-02', 'Active', 1300000],
    ['S6', 'Arjun Rao', 'M', 'TECH', 'Technology Lead', 'PUN', 'S1', 'Full time', '2017-08-21', 'Active', 1500000],
    ['S7', 'Farah Sheikh', 'F', 'PART', 'Partnerships Lead', 'MUM', 'S1', 'Full time', '2016-02-08', 'Active', 1250000],
    ['S8', 'Rahul Deshmukh', 'M', 'PROG', 'Program Manager', 'PUN', 'S2', 'Full time', '2016-11-14', 'Active', 1050000],
    ['S9', 'Pooja Bhatt', 'F', 'ME', 'M&E Lead', 'PUN', 'S2', 'Full time', '2017-05-03', 'Active', 1000000],
    ['S10', 'Rohan Mehta', 'M', 'COMM', 'Communications Lead', 'MUM', 'S7', 'Full time', '2018-01-15', 'Active', 900000],
    ['S11', 'Sunita Jadhav', 'F', 'PROG', 'Regional Coordinator', 'NSK', 'S2', 'Full time', '2018-06-11', 'Active', 780000],
    ['S12', 'Neha Joshi', 'F', 'PROG', 'Project Manager', 'MUM', 'S2', 'Full time', '2019-02-04', 'Active', 880000],
    ['S13', 'Amit Gaikwad', 'M', 'PROG', 'Program Officer', 'PUN', 'S8', 'Full time', '2019-07-22', 'Active', 600000],
    ['S14', 'Snehal Pawar', 'F', 'TT', 'Teacher Trainer', 'FLD', 'S3', 'Full time', '2019-09-09', 'Active', 480000],
    ['S15', 'Imran Khan', 'M', 'TT', 'Teacher Trainer', 'FLD', 'S3', 'Full time', '2020-01-06', 'Active', 480000],
    ['S16', 'Deepa Nair', 'F', 'ME', 'M&E Associate', 'PUN', 'S9', 'Full time', '2020-03-16', 'Active', 450000],
    ['S17', 'Kiran More', 'M', 'PROG', 'Field Coordinator', 'FLD', 'S8', 'Full time', '2020-08-03', 'Active', 420000],
    ['S18', 'Ritu Sharma', 'F', 'HR', 'HR Executive', 'MUM', 'S4', 'Full time', '2020-10-12', 'Active', 520000],
    ['S19', 'Manoj Pillai', 'M', 'FIN', 'Accounts Executive', 'MUM', 'S5', 'Full time', '2021-01-18', 'Active', 540000],
    ['S20', 'Aisha Qureshi', 'F', 'TECH', 'Software Developer', 'PUN', 'S6', 'Full time', '2021-04-05', 'Active', 900000],
    ['S21', 'Priya Nair', 'F', 'PROG', 'Program Associate', 'PUN', 'S8', 'Full time', '2021-06-14', 'Active', 480000],
    ['S22', 'Tushar Kale', 'M', 'PROG', 'Field Coordinator', 'NSK', 'S11', 'Full time', '2021-08-02', 'Active', 400000],
    ['S23', 'Shweta Rane', 'F', 'TT', 'Teacher Trainer', 'FLD', 'S3', 'Full time', '2021-11-15', 'Active', 460000],
    ['S24', 'Nikhil Sawant', 'M', 'ME', 'Data Analyst', 'PUN', 'S9', 'Full time', '2022-01-10', 'Active', 650000],
    ['S25', 'Gauri Deshpande', 'F', 'COMM', 'Communications Associate', 'MUM', 'S10', 'Full time', '2022-03-07', 'Active', 420000],
    ['S26', 'Yash Chavan', 'M', 'PROG', 'Program Associate', 'MUM', 'S12', 'Full time', '2022-05-16', 'Active', 460000],
    ['S27', 'Lata Shinde', 'F', 'HR', 'Office Assistant', 'MUM', 'S4', 'Full time', '2022-06-20', 'Active', 260000],
    ['S28', 'Harsh Vora', 'M', 'PART', 'Partnerships Associate', 'MUM', 'S7', 'Full time', '2022-08-01', 'Active', 520000],
    ['S29', 'Komal Thakur', 'F', 'PROG', 'Field Coordinator', 'FLD', 'S8', 'Full time', '2022-09-12', 'Active', 400000],
    ['S30', 'Sameer Joshi', 'M', 'TECH', 'Software Developer', 'PUN', 'S6', 'Full time', '2023-01-09', 'Active', 840000],
    ['S31', 'Ananya Ghosh', 'F', 'ME', 'M&E Associate', 'PUN', 'S9', 'Full time', '2023-03-13', 'Active', 440000],
    ['S32', 'Prakash Waghmare', 'M', 'PROG', 'Field Coordinator', 'NSK', 'S11', 'Full time', '2023-06-05', 'Active', 380000],
    ['S33', 'Rashmi Kadam', 'F', 'TT', 'Teacher Trainer', 'FLD', 'S3', 'Contract', '2023-07-17', 'Active', 420000],
    ['S34', 'Varun Agarwal', 'M', 'FIN', 'Accounts Executive', 'MUM', 'S5', 'Full time', '2023-09-04', 'Active', 500000],
    ['S35', 'Swati Lokhande', 'F', 'PROG', 'Program Associate', 'PUN', 'S8', 'Full time', '2024-01-15', 'Active', 440000],
    ['S36', 'Omkar Bhosale', 'M', 'PROG', 'Field Coordinator', 'FLD', 'S12', 'Contract', '2024-04-08', 'Active', 360000],
    ['S37', 'Fatima Ansari', 'F', 'TT', 'Teacher Trainer', 'FLD', 'S3', 'Full time', '2024-06-17', 'Active', 420000],
    ['S38', 'Aditya Kulkarni', 'M', 'ME', 'Data Analyst', 'PUN', 'S9', 'Full time', '2024-09-02', 'Notice period', 600000],
    ['S39', 'Bhavna Salunkhe', 'F', 'PROG', 'Program Associate', 'NSK', 'S11', 'Full time', '2025-02-10', 'Active', 420000],
    ['S40', 'Zoya Merchant', 'F', 'COMM', 'Intern', 'MUM', 'S10', 'Intern', '2026-10-05', 'Active', 180000],
    ['S41', 'Rakesh Yadav', 'M', 'PROG', 'Field Coordinator', 'FLD', 'S8', 'Full time', '2026-12-14', 'Onboarding', 380000],
    ['S42', 'Tanvi Patil', 'F', 'TECH', 'Software Developer', 'PUN', 'S6', 'Full time', '2027-01-04', 'Invited', 780000],
    ['S43', 'Sachin Mane', 'M', 'PROG', 'Program Officer', 'MUM', 'S12', 'Full time', '2018-03-12', 'Exited', 560000],
  ];

  const palette = ['#7a3b69', '#1d5fd1', '#137a48', '#a86200', '#c2352b', '#5a4fcf', '#0f7c8a', '#8a5a00', '#b03a7a', '#3c6e2f'];
  const employees = raw.map((r, i) => {
    const [code, name, gender, dept, designation, location, manager, type, joinDate, status, ctc] = r;
    const first = name.split(' ')[0].toLowerCase();
    const last = name.split(' ').slice(-1)[0].toLowerCase();
    return {
      code, name, gender, dept, designation, location, manager, type, joinDate, status, ctc,
      email: `${first}.${last}@masoom.example`,
      phone: `+91 98${String(20000000 + i * 137911).slice(0, 8)}`,
      initials: name.split(' ').map(s => s[0]).join('').slice(0, 2),
      color: palette[i % palette.length],
      role: ({ S1: 'Leadership', S4: 'HR admin', S18: 'HR admin', S5: 'Payroll admin', S19: 'Payroll admin', S6: 'Super admin', S12: 'Project manager', S8: 'Reporting manager', S2: 'Leadership' })[code] || 'Employee',
      workMode: ['FLD', 'NSK'].includes(location) ? 'Check in and out with location' : 'Check in and out',
    };
  });

  // Restricted personal data (only payroll/finance and HR see these in the UI; access is logged)
  const personal = {};
  employees.forEach((e, i) => {
    personal[e.code] = {
      dob: `19${85 + (i % 14)}-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 27) + 1).padStart(2, '0')}`,
      address: `${12 + i}, ${['Shivaji Nagar', 'Kothrud', 'Andheri East', 'Dadar West', 'Nashik Road', 'Hadapsar', 'Ghatkopar'][i % 7]}, ${({ MUM: 'Mumbai', PUN: 'Pune', NSK: 'Nashik', FLD: 'Mumbai' })[e.location]}`,
      emergency: `${['Spouse', 'Father', 'Mother', 'Sibling'][i % 4]}: +91 99${String(30000000 + i * 91237).slice(0, 8)}`,
      bank: `${['HDFC Bank', 'State Bank of India', 'ICICI Bank', 'Bank of Maharashtra'][i % 4]} ****${String(4100 + i * 37).slice(-4)}`,
      ifsc: `${['HDFC', 'SBIN', 'ICIC', 'MAHB'][i % 4]}000${1200 + i}`,
      pan: `ABCPN${String(1000 + i * 7).slice(-4)}K`,
      aadhaar: `XXXX XXXX ${String(2200 + i * 53).slice(-4)}`,
      blood: ['O+', 'B+', 'A+', 'AB+', 'O-'][i % 5],
    };
  });

  // Demo personas for the role switcher
  const personas = {
    employee: { code: 'S21', label: 'Employee' },
    manager: { code: 'S8', label: 'Reporting manager' },
    hr: { code: 'S4', label: 'HR admin' },
    finance: { code: 'S5', label: 'Payroll / finance admin' },
    pm: { code: 'S12', label: 'Project manager' },
    leadership: { code: 'S1', label: 'Leadership' },
    admin: { code: 'S6', label: 'Super admin' },
  };

  // ---------- seeded random ----------
  let seed = 42;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // ---------- holidays ----------
  const holidays = [
    { date: '2026-01-26', name: 'Republic Day', location: 'All' },
    { date: '2026-03-04', name: 'Holi', location: 'All' },
    { date: '2026-03-19', name: 'Gudi Padwa', location: 'All' },
    { date: '2026-04-03', name: 'Good Friday', location: 'All' },
    { date: '2026-05-01', name: 'Maharashtra Day', location: 'All' },
    { date: '2026-08-15', name: 'Independence Day', location: 'All' },
    { date: '2026-09-14', name: 'Ganesh Chaturthi', location: 'All' },
    { date: '2026-10-02', name: 'Gandhi Jayanti', location: 'All' },
    { date: '2026-10-20', name: 'Dussehra', location: 'All' },
    { date: '2026-11-09', name: 'Diwali (Lakshmi Puja)', location: 'All' },
    { date: '2026-11-10', name: 'Diwali (Balipratipada)', location: 'All' },
    { date: '2026-12-25', name: 'Christmas', location: 'All' },
    { date: '2027-01-01', name: 'New Year', location: 'Mumbai Head Office' },
    { date: '2027-01-26', name: 'Republic Day', location: 'All' },
  ];

  // ---------- attendance (last ~35 days, weekdays) ----------
  const attendance = [];
  const isHoliday = d => holidays.some(h => h.date === d);
  const fmt = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const start = new Date(2026, 10, 13); // Nov 13
  const end = new Date(2026, 11, 18);   // Dec 18
  const activeForAtt = employees.filter(e => ['Active', 'Notice period'].includes(e.status));
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const ds = fmt(d);
    const dow = d.getDay();
    if (dow === 0 || dow === 6 || isHoliday(ds)) continue;
    activeForAtt.forEach(e => {
      const r = rnd();
      let status = 'Present', inT = null, outT = null;
      if (r < 0.05) status = 'Absent';
      else if (r < 0.10) status = 'On leave';
      else if (r < 0.14) status = 'Half day';
      if (status === 'Present' || status === 'Half day') {
        const m = Math.floor(rnd() * 50);
        inT = `09:${String(m).padStart(2, '0')}`;
        outT = status === 'Half day' ? `13:${String(Math.floor(rnd() * 50)).padStart(2, '0')}` : `18:${String(Math.floor(rnd() * 55)).padStart(2, '0')}`;
      }
      const loc = locations.find(l => l.id === e.location);
      attendance.push({ code: e.code, date: ds, status, in: inT, out: outT, place: inT ? (e.location === 'FLD' ? ['Night school, Kasba Peth', 'Night school, Dharavi', 'Night school, Yerawada'][Math.floor(rnd() * 3)] : loc.name) : null, late: inT && inT > '09:40' });
    });
  }
  // today overrides: some not yet checked out, a few not in
  attendance.filter(a => a.date === today).forEach(a => {
    if (a.in) a.out = null;
  });
  const todayRec = attendance.find(a => a.date === today && a.code === 'S21');
  if (todayRec) { todayRec.status = 'Not checked in'; todayRec.in = null; todayRec.out = null; todayRec.place = null; }

  const attendanceFixes = [
    { id: 'AF-104', code: 'S21', date: '2026-12-11', reason: 'Forgot to check out after the teacher training session at Kasba Peth.', requested: '18:30 check out', status: 'Pending', approver: 'S8' },
    { id: 'AF-103', code: 'S29', date: '2026-12-15', reason: 'Phone battery died at the night school, was present full day.', requested: 'Mark present', status: 'Pending', approver: 'S8' },
    { id: 'AF-101', code: 'S14', date: '2026-12-02', reason: 'Location did not capture in the field.', requested: 'Mark present', status: 'Approved', approver: 'S3' },
  ];

  const attendancePolicies = [
    { id: 'AP1', name: 'Office staff', mode: 'Check in and out', hours: '9:30 to 18:00', appliesTo: 'Mumbai Head Office, Pune Office', location: 'Optional', graceMins: 15, employees: 27 },
    { id: 'AP2', name: 'Field staff', mode: 'Check in and out with location', hours: 'Flexible, 8 hours', appliesTo: 'Field (night schools), Nashik Field Office', location: 'Mandatory, with consent', graceMins: 30, employees: 14 },
    { id: 'AP3', name: 'Senior staff day marking', mode: 'Full or half day self marking', hours: 'Not tracked', appliesTo: 'Leadership', location: 'Off', graceMins: 0, employees: 2, later: true },
  ];

  // ---------- leave ----------
  const leaveTypes = [
    { id: 'CL', name: 'Casual leave', quota: 8, color: '#1d5fd1', paid: true },
    { id: 'SL', name: 'Sick leave', quota: 8, color: '#c2352b', paid: true },
    { id: 'EL', name: 'Earned leave', quota: 15, color: '#137a48', paid: true },
    { id: 'ML', name: 'Maternity leave', quota: 182, color: '#b03a7a', paid: true, special: true },
    { id: 'PL', name: 'Paternity leave', quota: 7, color: '#5a4fcf', paid: true, special: true },
    { id: 'LWP', name: 'Leave without pay', quota: 0, color: '#6c6670', paid: false },
  ];
  const leaveBalances = {};
  employees.forEach((e, i) => {
    leaveBalances[e.code] = {
      CL: { quota: 8, used: (i * 3) % 7 },
      SL: { quota: 8, used: (i * 2) % 5 },
      EL: { quota: 15, used: (i * 5) % 11 },
      LWP: { quota: 0, used: i % 9 === 0 ? 1 : 0 },
    };
  });
  leaveBalances.S21 = { CL: { quota: 8, used: 3 }, SL: { quota: 8, used: 1 }, EL: { quota: 15, used: 6 }, LWP: { quota: 0, used: 0 } };

  const leaveRequests = [
    { id: 'LV-2291', code: 'S21', type: 'CL', from: '2026-12-24', to: '2026-12-24', days: 1, half: false, reason: 'Family function in Satara', status: 'Pending', approver: 'S8', applied: '2026-12-17' },
    { id: 'LV-2290', code: 'S13', type: 'EL', from: '2026-12-28', to: '2026-12-31', days: 4, half: false, reason: 'Year-end vacation with family', status: 'Pending', approver: 'S8', applied: '2026-12-16' },
    { id: 'LV-2289', code: 'S35', type: 'SL', from: '2026-12-18', to: '2026-12-18', days: 1, half: false, reason: 'Fever', status: 'Approved', approver: 'S8', applied: '2026-12-18' },
    { id: 'LV-2288', code: 'S17', type: 'CL', from: '2026-12-21', to: '2026-12-21', days: 0.5, half: true, reason: 'Bank work in the morning', status: 'Pending', approver: 'S8', applied: '2026-12-15' },
    { id: 'LV-2287', code: 'S24', type: 'EL', from: '2026-12-17', to: '2026-12-19', days: 3, half: false, reason: 'Travelling home to Kolhapur', status: 'Approved', approver: 'S9', applied: '2026-12-08' },
    { id: 'LV-2286', code: 'S10', type: 'EL', from: '2026-12-21', to: '2026-12-24', days: 4, half: false, reason: 'Wedding in the family', status: 'Approved', approver: 'S7', applied: '2026-12-01' },
    { id: 'LV-2285', code: 'S14', type: 'SL', from: '2026-12-18', to: '2026-12-18', days: 1, half: false, reason: 'Migraine', status: 'Approved', approver: 'S3', applied: '2026-12-18' },
    { id: 'LV-2284', code: 'S29', type: 'CL', from: '2026-12-31', to: '2027-01-01', days: 2, half: false, reason: 'New year travel', status: 'Pending', approver: 'S8', applied: '2026-12-14' },
    { id: 'LV-2280', code: 'S21', type: 'SL', from: '2026-11-20', to: '2026-11-20', days: 1, half: false, reason: 'Viral fever', status: 'Approved', approver: 'S8', applied: '2026-11-20' },
    { id: 'LV-2275', code: 'S21', type: 'EL', from: '2026-10-26', to: '2026-10-30', days: 5, half: false, reason: 'Diwali at home', status: 'Approved', approver: 'S8', applied: '2026-10-05' },
    { id: 'LV-2270', code: 'S26', type: 'CL', from: '2026-12-10', to: '2026-12-10', days: 1, half: false, reason: 'Personal work', status: 'Rejected', approver: 'S12', applied: '2026-12-09', note: 'Donor visit that day, please pick another date.' },
    { id: 'LV-2266', code: 'S38', type: 'EL', from: '2026-12-22', to: '2026-12-23', days: 2, half: false, reason: 'Relocation', status: 'Approved', approver: 'S9', applied: '2026-12-02' },
  ];

  // ---------- payroll ----------
  const salaryComponents = [
    { id: 'BASIC', name: 'Basic', kind: 'Earning', calc: '50% of monthly CTC', taxable: true },
    { id: 'HRA', name: 'House rent allowance', kind: 'Earning', calc: '40% of Basic', taxable: true },
    { id: 'CONV', name: 'Conveyance allowance', kind: 'Earning', calc: 'Fixed 1,600', taxable: true },
    { id: 'SPL', name: 'Special allowance', kind: 'Earning', calc: 'Balancing figure', taxable: true },
    { id: 'PF', name: 'Provident fund (employee)', kind: 'Deduction', calc: '12% of Basic, capped at 1,800', taxable: false, later: true },
    { id: 'PT', name: 'Professional tax', kind: 'Deduction', calc: 'Fixed 200 (Maharashtra)', taxable: false, later: true },
    { id: 'TDS', name: 'Income tax (TDS)', kind: 'Deduction', calc: 'As per declaration', taxable: false, later: true },
    { id: 'LOP', name: 'Loss of pay', kind: 'Deduction', calc: 'Gross / working days x LOP days', taxable: false },
    { id: 'REIMB', name: 'Reimbursements', kind: 'Earning', calc: 'Approved claims in the run', taxable: false },
  ];
  const salaryStructures = [
    { id: 'SS1', name: 'Standard staff', components: ['BASIC', 'HRA', 'CONV', 'SPL', 'PF', 'PT', 'TDS'], employees: 34 },
    { id: 'SS2', name: 'Contract staff', components: ['BASIC', 'SPL', 'PT', 'TDS'], employees: 3 },
    { id: 'SS3', name: 'Interns (stipend)', components: ['BASIC'], employees: 1 },
  ];
  function salaryBreakup(ctc, type) {
    const m = Math.round(ctc / 12);
    if (type === 'Intern') return { earnings: [['Basic', m]], deductions: [], gross: m };
    const basic = Math.round(m * 0.5);
    const hra = type === 'Contract' ? 0 : Math.round(basic * 0.4);
    const conv = type === 'Contract' ? 0 : 1600;
    const spl = m - basic - hra - conv;
    const pf = type === 'Contract' ? 0 : Math.min(1800, Math.round(basic * 0.12));
    const pt = 200;
    const tds = ctc > 1000000 ? Math.round((ctc - 1000000) * 0.2 / 12) : ctc > 700000 ? Math.round((ctc - 700000) * 0.1 / 12) : 0;
    const earnings = [['Basic', basic], ['House rent allowance', hra], ['Conveyance allowance', conv], ['Special allowance', spl]].filter(x => x[1] > 0);
    const deductions = [['Provident fund', pf], ['Professional tax', pt], ['Income tax (TDS)', tds]].filter(x => x[1] > 0);
    return { earnings, deductions, gross: m };
  }

  const payrollRuns = [
    { id: 'PR-2026-12', month: 'December 2026', period: '2026-12-01 to 2026-12-31', payDate: '2026-12-31', status: 'Draft', step: 1, employees: 39, gross: 0, net: 0 },
    { id: 'PR-2026-11', month: 'November 2026', period: '2026-11-01 to 2026-11-30', payDate: '2026-11-30', status: 'Final', step: 4, employees: 39, gross: 0, net: 0 },
    { id: 'PR-2026-10', month: 'October 2026', period: '2026-10-01 to 2026-10-31', payDate: '2026-10-31', status: 'Final', step: 4, employees: 38, gross: 0, net: 0 },
    { id: 'PR-2026-09', month: 'September 2026', period: '2026-09-01 to 2026-09-30', payDate: '2026-09-30', status: 'Final', step: 4, employees: 38, gross: 0, net: 0 },
  ];

  const payslips = [];
  const lopMap = { S29: 1, S17: 0.5, S36: 2, S22: 1 };
  payrollRuns.forEach((run, ri) => {
    let g = 0, n = 0;
    employees.filter(e => ['Active', 'Notice period'].includes(e.status) && e.joinDate < '2026-11-01' || (e.code === 'S40' && ri < 3)).forEach(e => {
      const b = salaryBreakup(e.ctc, e.type);
      const workDays = ri === 0 ? 22 : ri === 1 ? 21 : 22;
      const lop = ri <= 1 ? (lopMap[e.code] || 0) : (e.code === 'S36' ? 1 : 0);
      const lopAmt = Math.round(b.gross / workDays * lop);
      const reimb = ri === 1 ? ({ S21: 1240, S14: 2350, S17: 860 })[e.code] || 0 : 0;
      const ded = b.deductions.reduce((s, x) => s + x[1], 0) + lopAmt;
      const gross = b.gross + reimb;
      const net = gross - ded;
      g += gross; n += net;
      payslips.push({ run: run.id, month: run.month, code: e.code, workDays, paidDays: workDays - lop, lop, earnings: b.earnings.concat(reimb ? [['Reimbursements', reimb]] : []), deductions: b.deductions.concat(lopAmt ? [['Loss of pay', lopAmt]] : []), gross, deductionsTotal: ded, net });
    });
    run.gross = g; run.net = n;
  });

  // ---------- reimbursements ----------
  const claimCategories = ['Travel', 'Local conveyance', 'Food during field visit', 'Training materials', 'Internet and phone', 'Stationery', 'Other'];
  const claims = [
    { id: 'CL-881', code: 'S21', category: 'Local conveyance', amount: 640, date: '2026-12-12', project: 'P2', desc: 'Auto fares to 4 night schools in Kasba Peth', receipt: 'receipt_auto_dec12.jpg', status: 'Pending manager', approver: 'S8' },
    { id: 'CL-880', code: 'S14', category: 'Training materials', amount: 2350, date: '2026-12-10', project: 'P1', desc: 'Printed worksheets for teacher workshop', receipt: 'print_invoice_224.pdf', status: 'Pending finance', approver: 'S5' },
    { id: 'CL-879', code: 'S17', category: 'Travel', amount: 1860, date: '2026-12-08', project: 'P3', desc: 'Bus tickets Pune to Nashik and back', receipt: 'msrtc_tickets.pdf', status: 'Pending finance', approver: 'S5' },
    { id: 'CL-878', code: 'S29', category: 'Food during field visit', amount: 420, date: '2026-12-14', project: 'P2', desc: 'Lunch during school survey', receipt: 'bill_dec14.jpg', status: 'Pending manager', approver: 'S8' },
    { id: 'CL-877', code: 'S22', category: 'Local conveyance', amount: 780, date: '2026-12-05', project: 'P3', desc: 'Shared cab for village visits', receipt: 'cab_receipt.jpg', status: 'Approved', approver: 'S5', payWith: 'December 2026 payroll' },
    { id: 'CL-876', code: 'S12', category: 'Internet and phone', amount: 999, date: '2026-11-30', project: null, desc: 'Monthly mobile data plan', receipt: 'airtel_nov.pdf', status: 'Approved', approver: 'S5', payWith: 'December 2026 payroll' },
    { id: 'CL-870', code: 'S21', category: 'Stationery', amount: 1240, date: '2026-11-18', project: 'P1', desc: 'Chart paper and markers for training', receipt: 'stationery_nov.jpg', status: 'Paid', approver: 'S5', payWith: 'November 2026 payroll' },
    { id: 'CL-866', code: 'S26', category: 'Travel', amount: 3200, date: '2026-11-10', project: 'P4', desc: 'Train to Ahmednagar for donor visit', receipt: 'irctc_ticket.pdf', status: 'Rejected', approver: 'S12', note: 'Booked outside travel policy, please resubmit with approval mail.' },
  ];

  // ---------- assets ----------
  const assetTypes = ['Laptop', 'Phone', 'Tablet', 'Projector', 'SIM card', 'ID card', 'Furniture'];
  const assets = [
    { tag: 'MAS-LT-001', type: 'Laptop', model: 'Dell Latitude 3440', serial: 'DL3440-88A1', purchase: '2024-04-10', cost: 62000, status: 'Assigned', holder: 'S21', issued: '2024-04-15', condition: 'Good' },
    { tag: 'MAS-LT-002', type: 'Laptop', model: 'Lenovo ThinkPad E14', serial: 'LNE14-1192', purchase: '2023-08-02', cost: 68000, status: 'Assigned', holder: 'S8', issued: '2023-08-05', condition: 'Good' },
    { tag: 'MAS-LT-003', type: 'Laptop', model: 'HP ProBook 440', serial: 'HP440-7781', purchase: '2023-01-15', cost: 59000, status: 'Assigned', holder: 'S38', issued: '2024-09-02', condition: 'Fair' },
    { tag: 'MAS-LT-004', type: 'Laptop', model: 'Dell Latitude 3440', serial: 'DL3440-88B7', purchase: '2024-04-10', cost: 62000, status: 'In stock', holder: null, condition: 'New' },
    { tag: 'MAS-LT-005', type: 'Laptop', model: 'Apple MacBook Air M2', serial: 'MBA-M2-5521', purchase: '2023-05-20', cost: 99000, status: 'Assigned', holder: 'S6', issued: '2023-05-22', condition: 'Good' },
    { tag: 'MAS-LT-006', type: 'Laptop', model: 'Lenovo ThinkPad E14', serial: 'LNE14-2201', purchase: '2024-12-01', cost: 70000, status: 'Assigned', holder: 'S20', issued: '2024-12-03', condition: 'Good' },
    { tag: 'MAS-LT-007', type: 'Laptop', model: 'HP ProBook 440', serial: 'HP440-9012', purchase: '2022-02-11', cost: 56000, status: 'In repair', holder: null, condition: 'Screen damaged' },
    { tag: 'MAS-LT-008', type: 'Laptop', model: 'Dell Latitude 3440', serial: 'DL3440-90C2', purchase: '2026-12-01', cost: 64000, status: 'Reserved', holder: 'S41', condition: 'New', note: 'For new joiner Rakesh Yadav' },
    { tag: 'MAS-PH-011', type: 'Phone', model: 'Samsung Galaxy A15', serial: 'SMA15-4410', purchase: '2024-06-01', cost: 14000, status: 'Assigned', holder: 'S17', issued: '2024-06-03', condition: 'Good' },
    { tag: 'MAS-PH-012', type: 'Phone', model: 'Samsung Galaxy A15', serial: 'SMA15-4411', purchase: '2024-06-01', cost: 14000, status: 'Assigned', holder: 'S29', issued: '2024-06-03', condition: 'Good' },
    { tag: 'MAS-PH-013', type: 'Phone', model: 'Redmi Note 13', serial: 'RN13-7781', purchase: '2025-01-10', cost: 16000, status: 'Assigned', holder: 'S22', issued: '2025-01-12', condition: 'Good' },
    { tag: 'MAS-PH-014', type: 'Phone', model: 'Redmi Note 13', serial: 'RN13-7790', purchase: '2025-01-10', cost: 16000, status: 'In stock', holder: null, condition: 'Good' },
    { tag: 'MAS-TB-021', type: 'Tablet', model: 'Samsung Galaxy Tab A9', serial: 'TABA9-3301', purchase: '2025-03-15', cost: 18000, status: 'Assigned', holder: 'S14', issued: '2025-03-20', condition: 'Good' },
    { tag: 'MAS-TB-022', type: 'Tablet', model: 'Samsung Galaxy Tab A9', serial: 'TABA9-3302', purchase: '2025-03-15', cost: 18000, status: 'Assigned', holder: 'S15', issued: '2025-03-20', condition: 'Good' },
    { tag: 'MAS-TB-023', type: 'Tablet', model: 'Samsung Galaxy Tab A9', serial: 'TABA9-3303', purchase: '2025-03-15', cost: 18000, status: 'Assigned', holder: 'S23', issued: '2025-03-20', condition: 'Fair' },
    { tag: 'MAS-TB-024', type: 'Tablet', model: 'Lenovo Tab M10', serial: 'LTM10-1102', purchase: '2023-07-01', cost: 15000, status: 'Retired', holder: null, condition: 'Battery failed' },
    { tag: 'MAS-PJ-031', type: 'Projector', model: 'Epson EB-E01', serial: 'EPE01-5502', purchase: '2022-09-01', cost: 34000, status: 'Assigned', holder: 'S3', issued: '2022-09-05', condition: 'Good' },
    { tag: 'MAS-SM-041', type: 'SIM card', model: 'Jio postpaid', serial: '89910-4412', purchase: '2024-06-01', cost: 0, status: 'Assigned', holder: 'S17', issued: '2024-06-03', condition: 'Active' },
    { tag: 'MAS-ID-101', type: 'ID card', model: 'Staff ID card', serial: 'ID-S38', purchase: '2024-09-02', cost: 150, status: 'Assigned', holder: 'S38', issued: '2024-09-02', condition: 'Good' },
  ];
  const assetHistory = [
    { tag: 'MAS-LT-001', code: 'S21', issued: '2024-04-15', returned: null, condition: 'New' },
    { tag: 'MAS-LT-003', code: 'S43', issued: '2023-01-20', returned: '2024-08-30', condition: 'Good' },
    { tag: 'MAS-LT-003', code: 'S38', issued: '2024-09-02', returned: null, condition: 'Good' },
    { tag: 'MAS-LT-007', code: 'S13', issued: '2022-02-15', returned: '2026-11-28', condition: 'Screen damaged' },
  ];

  // ---------- projects and tasks ----------
  const projects = [
    { id: 'P1', name: 'Night School Teacher Training 2026-27', donor: 'Sahyadri Education Foundation', pm: 'S12', members: ['S12', 'S3', 'S14', 'S15', 'S23', 'S33', 'S37', 'S21'], start: '2026-06-01', end: '2027-05-31', budget: 4200000, spent: 1980000, status: 'On track', color: '#1d5fd1', desc: 'Train 120 night school teachers in foundational literacy and numeracy across Mumbai and Pune.' },
    { id: 'P2', name: 'Pune Night Schools Learning Assessment', donor: 'Lotus Learning Trust', pm: 'S8', members: ['S8', 'S9', 'S16', 'S21', 'S29', 'S35', 'S24'], start: '2026-09-01', end: '2027-03-31', budget: 1800000, spent: 760000, status: 'At risk', color: '#a86200', desc: 'Baseline and endline assessment of 2,400 learners in 30 Pune night schools.' },
    { id: 'P3', name: 'Nashik Expansion Pilot', donor: 'Godavari Community Fund', pm: 'S11', members: ['S11', 'S22', 'S32', 'S39', 'S17'], start: '2026-07-15', end: '2027-06-30', budget: 2500000, spent: 910000, status: 'On track', color: '#137a48', desc: 'Set up 8 new night school partnerships in Nashik district.' },
    { id: 'P4', name: 'Donor Reporting and CSR Partnerships', donor: 'Multiple CSR partners', pm: 'S7', members: ['S7', 'S28', 'S10', 'S25', 'S26'], start: '2026-04-01', end: '2027-03-31', budget: 900000, spent: 540000, status: 'On track', color: '#7a3b69', desc: 'Quarterly reports, field visits and renewals for CSR partners.' },
    { id: 'P5', name: 'M&E App and HRMS Rollout', donor: 'Internal', pm: 'S6', members: ['S6', 'S20', 'S30', 'S24', 'S4'], start: '2026-11-01', end: '2027-02-28', budget: 1200000, spent: 150000, status: 'Not started', color: '#0f7c8a', desc: 'Build the M&E data app and roll out the new HRMS to all staff.' },
    { id: 'P6', name: 'Annual Day 2026', donor: 'Internal', pm: 'S10', members: ['S10', 'S25', 'S40', 'S27'], start: '2026-10-01', end: '2026-12-12', budget: 300000, spent: 286000, status: 'Completed', color: '#6c6670', desc: 'Student showcase and donor event at Mumbai.' },
  ];
  const T = (id, project, title, assignee, due, priority, status, extra = {}) => Object.assign({ id, project, title, assignee, due, priority, status, comments: 0, subtasks: 0 }, extra);
  const tasks = [
    T('T-301', 'P1', 'Finalise December workshop agenda', 'S3', '2026-12-19', 'High', 'In progress', { comments: 4 }),
    T('T-302', 'P1', 'Print FLN worksheets for 40 teachers', 'S14', '2026-12-21', 'Medium', 'To do'),
    T('T-303', 'P1', 'Collect attendance sheets from Kasba Peth training', 'S21', '2026-12-18', 'High', 'To do', { comments: 2 }),
    T('T-304', 'P1', 'Upload training photos to drive', 'S21', '2026-12-22', 'Low', 'To do'),
    T('T-305', 'P1', 'Teacher feedback survey analysis', 'S23', '2026-12-30', 'Medium', 'In progress', { subtasks: 3 }),
    T('T-306', 'P1', 'Book hall for January refresher', 'S15', '2026-12-15', 'Medium', 'Done'),
    T('T-307', 'P1', 'Mid-year report to Sahyadri', 'S12', '2027-01-10', 'High', 'To do', { subtasks: 5 }),
    T('T-308', 'P1', 'Classroom observation round 2', 'S37', '2026-12-17', 'Medium', 'In review'),
    T('T-311', 'P2', 'Baseline tool translation to Marathi', 'S16', '2026-12-12', 'High', 'Done'),
    T('T-312', 'P2', 'Enumerator training for endline', 'S9', '2027-01-08', 'High', 'To do'),
    T('T-313', 'P2', 'Clean baseline dataset (2,400 rows)', 'S24', '2026-12-16', 'High', 'In progress', { comments: 6 }),
    T('T-314', 'P2', 'School visit plan for Yerawada cluster', 'S21', '2026-12-20', 'Medium', 'In progress'),
    T('T-315', 'P2', 'Consent forms from 6 pending schools', 'S29', '2026-12-14', 'High', 'To do', { comments: 1 }),
    T('T-316', 'P2', 'Baseline findings deck', 'S35', '2026-12-23', 'Medium', 'To do'),
    T('T-317', 'P2', 'Share interim numbers with donor', 'S8', '2026-12-26', 'Medium', 'To do'),
    T('T-321', 'P3', 'MoU with 3 Nashik night schools', 'S11', '2026-12-31', 'High', 'In progress'),
    T('T-322', 'P3', 'Community meeting in Satpur', 'S22', '2026-12-19', 'Medium', 'To do'),
    T('T-323', 'P3', 'Volunteer teacher list', 'S39', '2026-12-28', 'Low', 'To do'),
    T('T-324', 'P3', 'Site survey report', 'S32', '2026-12-10', 'Medium', 'Done'),
    T('T-331', 'P4', 'Q3 report for CSR partners', 'S28', '2026-12-22', 'High', 'In review'),
    T('T-332', 'P4', 'Impact stories for newsletter', 'S25', '2026-12-24', 'Medium', 'In progress'),
    T('T-333', 'P4', 'Renewal proposal draft', 'S7', '2027-01-15', 'High', 'To do'),
    T('T-341', 'P5', 'HRMS prototype demo', 'S6', '2027-01-08', 'High', 'In progress', { comments: 3 }),
    T('T-342', 'P5', 'Collect Zoho screenshots', 'S4', '2026-12-19', 'Medium', 'Done'),
    T('T-343', 'P5', 'Dummy data for 20 employees', 'S30', '2026-12-19', 'Medium', 'In progress'),
    T('T-344', 'P5', 'Data privacy review (DPDP)', 'S20', '2027-01-20', 'High', 'To do'),
    T('T-351', 'P6', 'Venue and stage', 'S27', '2026-12-05', 'Medium', 'Done'),
    T('T-352', 'P6', 'Thank-you notes to guests', 'S40', '2026-12-16', 'Low', 'Done'),
  ];

  // ---------- performance ----------
  const reviewCycles = [
    { id: 'RC-2026-H2', name: 'H2 2026 review', period: 'Jul to Dec 2026', status: 'Self review open', selfDue: '2026-12-26', managerDue: '2027-01-10', participants: 38, selfDone: 21, managerDone: 6 },
    { id: 'RC-2026-H1', name: 'H1 2026 review', period: 'Jan to Jun 2026', status: 'Closed', selfDue: '2026-06-26', managerDue: '2026-07-10', participants: 36, selfDone: 36, managerDone: 36 },
  ];
  const kras = {
    S21: [
      { kra: 'Program delivery', weight: 40, kpis: [
        { kpi: 'Night schools visited per month', target: '12', actual: '11', self: 4, mgr: null },
        { kpi: 'Learner attendance in assigned schools', target: '80%', actual: '76%', self: 3, mgr: null },
      ] },
      { kra: 'Teacher support', weight: 30, kpis: [
        { kpi: 'Teachers mentored', target: '15', actual: '17', self: 5, mgr: null },
        { kpi: 'Training sessions co-facilitated', target: '6', actual: '6', self: 4, mgr: null },
      ] },
      { kra: 'Data and reporting', weight: 20, kpis: [
        { kpi: 'Monthly reports on time', target: '6 of 6', actual: '5 of 6', self: 4, mgr: null },
      ] },
      { kra: 'Learning and growth', weight: 10, kpis: [
        { kpi: 'Complete FLN certification course', target: 'Done', actual: 'In progress', self: 3, mgr: null },
      ] },
    ],
  };
  const reviews = [
    { code: 'S21', cycle: 'RC-2026-H2', self: 'Submitted', mgr: 'Pending', selfRating: 3.9, mgrRating: null },
    { code: 'S13', cycle: 'RC-2026-H2', self: 'Submitted', mgr: 'Done', selfRating: 4.1, mgrRating: 3.8 },
    { code: 'S17', cycle: 'RC-2026-H2', self: 'Not started', mgr: 'Pending', selfRating: null, mgrRating: null },
    { code: 'S29', cycle: 'RC-2026-H2', self: 'In progress', mgr: 'Pending', selfRating: null, mgrRating: null },
    { code: 'S35', cycle: 'RC-2026-H2', self: 'Submitted', mgr: 'Pending', selfRating: 4.0, mgrRating: null },
    { code: 'S14', cycle: 'RC-2026-H2', self: 'Submitted', mgr: 'Done', selfRating: 4.3, mgrRating: 4.2 },
    { code: 'S16', cycle: 'RC-2026-H2', self: 'Submitted', mgr: 'Done', selfRating: 3.6, mgrRating: 3.7 },
    { code: 'S24', cycle: 'RC-2026-H2', self: 'Submitted', mgr: 'Pending', selfRating: 4.4, mgrRating: null },
  ];

  // ---------- hiring ----------
  const jobs = [
    { id: 'J-21', title: 'Field Coordinator', dept: 'PROG', location: 'FLD', openings: 3, status: 'Open', posted: '2026-11-20', hiringManager: 'S8' },
    { id: 'J-22', title: 'Teacher Trainer (Marathi medium)', dept: 'TT', location: 'PUN', openings: 2, status: 'Open', posted: '2026-12-01', hiringManager: 'S3' },
    { id: 'J-23', title: 'Accounts Executive', dept: 'FIN', location: 'MUM', openings: 1, status: 'Open', posted: '2026-12-05', hiringManager: 'S5' },
    { id: 'J-19', title: 'Software Developer', dept: 'TECH', location: 'PUN', openings: 1, status: 'Filled', posted: '2026-09-10', hiringManager: 'S6' },
    { id: 'J-24', title: 'M&E Intern', dept: 'ME', location: 'PUN', openings: 2, status: 'Draft', posted: null, hiringManager: 'S9' },
  ];
  const stages = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired'];
  const candidates = [
    { id: 'C-101', name: 'Ganesh Lohar', job: 'J-21', stage: 'Applied', source: 'Referral', applied: '2026-12-15', phone: '+91 90000 11201', rating: null },
    { id: 'C-102', name: 'Pallavi Ingle', job: 'J-21', stage: 'Screening', source: 'Naukri', applied: '2026-12-10', phone: '+91 90000 11202', rating: 3 },
    { id: 'C-103', name: 'Mahesh Dhumal', job: 'J-21', stage: 'Interview', source: 'Walk-in', applied: '2026-12-02', phone: '+91 90000 11203', rating: 4, notes: [{ by: 'S8', text: 'Strong community connect in Dharavi. Comfortable with night shifts.', date: '2026-12-12' }] },
    { id: 'C-104', name: 'Seema Bagul', job: 'J-21', stage: 'Offer', source: 'Referral', applied: '2026-11-25', phone: '+91 90000 11204', rating: 5, offer: { ctc: 380000, joining: '2027-01-11', status: 'Sent' } },
    { id: 'C-105', name: 'Rakesh Yadav', job: 'J-21', stage: 'Hired', source: 'Referral', applied: '2026-11-21', phone: '+91 90000 11205', rating: 4, converted: 'S41' },
    { id: 'C-106', name: 'Ashwini Gore', job: 'J-22', stage: 'Applied', source: 'LinkedIn', applied: '2026-12-16', phone: '+91 90000 11206', rating: null },
    { id: 'C-107', name: 'Dnyaneshwar Kale', job: 'J-22', stage: 'Interview', source: 'Naukri', applied: '2026-12-04', phone: '+91 90000 11207', rating: 3, notes: [{ by: 'S3', text: 'Good demo lesson, needs work on classroom management.', date: '2026-12-14' }] },
    { id: 'C-108', name: 'Shabana Pathan', job: 'J-22', stage: 'Screening', source: 'Website', applied: '2026-12-09', phone: '+91 90000 11208', rating: 4 },
    { id: 'C-109', name: 'Karan Malhotra', job: 'J-23', stage: 'Applied', source: 'LinkedIn', applied: '2026-12-11', phone: '+91 90000 11209', rating: null },
    { id: 'C-110', name: 'Revati Joshi', job: 'J-23', stage: 'Interview', source: 'Referral', applied: '2026-12-06', phone: '+91 90000 11210', rating: 4 },
    { id: 'C-111', name: 'Tanvi Patil', job: 'J-19', stage: 'Hired', source: 'LinkedIn', applied: '2026-09-20', phone: '+91 90000 11211', rating: 5, converted: 'S42' },
  ];

  // ---------- onboarding / offboarding ----------
  const onboardingTemplate = [
    { item: 'Send invite to fill personal details', owner: 'HR admin' },
    { item: 'Employee fills personal, bank and ID details', owner: 'Employee' },
    { item: 'Upload Aadhaar, PAN and education documents', owner: 'Employee' },
    { item: 'HR verifies documents', owner: 'HR admin' },
    { item: 'Issue laptop or phone', owner: 'HR admin' },
    { item: 'Create Google Workspace account', owner: 'Super admin' },
    { item: 'Add to payroll with salary structure', owner: 'Payroll admin' },
    { item: 'Assign buddy and first week plan', owner: 'Reporting manager' },
    { item: 'Policy acknowledgement (code of conduct, POSH, child safety)', owner: 'Employee' },
  ];
  const onboarding = [
    { id: 'ON-31', code: 'S41', start: '2026-12-14', status: 'In progress', done: [0, 1, 2, 3, 5], buddy: 'S17' },
    { id: 'ON-32', code: 'S42', start: '2027-01-04', status: 'Invited', done: [0], buddy: 'S30' },
    { id: 'ON-30', code: 'S40', start: '2026-10-05', status: 'Completed', done: [0, 1, 2, 3, 4, 5, 6, 7, 8], buddy: 'S25' },
  ];
  const offboardingTemplate = [
    { item: 'Resignation accepted by manager', owner: 'Reporting manager' },
    { item: 'Knowledge handover document', owner: 'Employee' },
    { item: 'Return laptop and ID card', owner: 'Employee' },
    { item: 'Revoke Google Workspace and drive access', owner: 'Super admin' },
    { item: 'Clear pending claims and advances', owner: 'Payroll admin' },
    { item: 'Exit interview', owner: 'HR admin' },
    { item: 'Full and final settlement', owner: 'Payroll admin' },
    { item: 'Issue relieving and experience letter', owner: 'HR admin' },
  ];
  const offboarding = [
    { id: 'OFF-12', code: 'S38', resigned: '2026-12-01', lwd: '2026-12-31', reason: 'Higher studies', type: 'Resignation', status: 'In progress', done: [0, 1], mgrSignoff: true, hrSignoff: false },
    { id: 'OFF-11', code: 'S43', resigned: '2026-10-15', lwd: '2026-11-14', reason: 'Moved to another organisation', type: 'Resignation', status: 'Completed', done: [0, 1, 2, 3, 4, 5, 6, 7], mgrSignoff: true, hrSignoff: true },
  ];

  // ---------- documents, announcements, letters, travel ----------
  const documents = {
    S21: [
      { name: 'Aadhaar card', type: 'ID proof', uploaded: '2021-06-10', verified: 'S18', restricted: true },
      { name: 'PAN card', type: 'Tax', uploaded: '2021-06-10', verified: 'S18', restricted: true },
      { name: 'MSW degree certificate', type: 'Education', uploaded: '2021-06-11', verified: 'S18', restricted: false },
      { name: 'Offer letter', type: 'HR letter', uploaded: '2021-06-01', verified: 'S4', restricted: false },
      { name: 'Increment letter 2025', type: 'HR letter', uploaded: '2025-04-01', verified: 'S4', restricted: false },
    ],
  };
  const policies = [
    { name: 'Employee handbook 2026', category: 'General', updated: '2026-04-01', ack: 36 },
    { name: 'Leave policy', category: 'Time off', updated: '2026-04-01', ack: 38 },
    { name: 'Travel and reimbursement policy', category: 'Finance', updated: '2025-10-15', ack: 33 },
    { name: 'Child safeguarding policy', category: 'Safeguarding', updated: '2026-01-10', ack: 39 },
    { name: 'POSH policy', category: 'Compliance', updated: '2025-07-01', ack: 39 },
    { name: 'IT and data privacy (DPDP) policy', category: 'Compliance', updated: '2026-11-20', ack: 12 },
  ];
  const announcements = [
    { id: 'AN-9', title: 'Office closed on 25 December', body: 'All offices will be closed for Christmas. Field teams please plan night school visits accordingly.', by: 'S4', date: '2026-12-16', audience: 'Everyone' },
    { id: 'AN-8', title: 'H2 self reviews are open', body: 'Please complete your self review by 26 December. Your manager will review by 10 January.', by: 'S4', date: '2026-12-12', audience: 'Everyone' },
    { id: 'AN-7', title: 'Welcome Rakesh Yadav', body: 'Rakesh joins the Programs team as a Field Coordinator in Mumbai night schools.', by: 'S4', date: '2026-12-14', audience: 'Everyone' },
    { id: 'AN-6', title: 'Annual Day thank you', body: 'Thank you to everyone who made Annual Day 2026 a success. Photos are on the shared drive.', by: 'S1', date: '2026-12-13', audience: 'Everyone' },
  ];
  const letterRequests = [
    { id: 'LR-44', code: 'S21', type: 'Salary certificate', purpose: 'Home loan application', status: 'Ready', date: '2026-12-09' },
    { id: 'LR-45', code: 'S38', type: 'Experience letter', purpose: 'Higher studies admission', status: 'Pending HR', date: '2026-12-15' },
    { id: 'LR-46', code: 'S24', type: 'Address proof letter', purpose: 'Bank KYC', status: 'Pending HR', date: '2026-12-17' },
  ];
  const travelRequests = [
    { id: 'TR-18', code: 'S21', from: 'Pune', to: 'Nashik', dates: '2027-01-06 to 2027-01-07', purpose: 'Cross-learning visit to Nashik schools', mode: 'Bus', advance: 2000, project: 'P3', status: 'Pending manager' },
    { id: 'TR-17', code: 'S7', from: 'Mumbai', to: 'Bengaluru', dates: '2027-01-12 to 2027-01-13', purpose: 'CSR partner meeting', mode: 'Flight', advance: 12000, project: 'P4', status: 'Approved' },
  ];

  // ---------- approvals inbox (unified) ----------
  const approvals = [
    { id: 'AP-1', type: 'Leave', ref: 'LV-2291', from: 'S21', approver: 'S8', title: 'Casual leave, 24 Dec (1 day)', detail: 'Family function in Satara', date: '2026-12-17', status: 'Pending' },
    { id: 'AP-2', type: 'Leave', ref: 'LV-2290', from: 'S13', approver: 'S8', title: 'Earned leave, 28 to 31 Dec (4 days)', detail: 'Year-end vacation with family', date: '2026-12-16', status: 'Pending' },
    { id: 'AP-3', type: 'Leave', ref: 'LV-2288', from: 'S17', approver: 'S8', title: 'Casual leave, 21 Dec (half day)', detail: 'Bank work in the morning', date: '2026-12-15', status: 'Pending' },
    { id: 'AP-4', type: 'Leave', ref: 'LV-2284', from: 'S29', approver: 'S8', title: 'Casual leave, 31 Dec to 1 Jan (2 days)', detail: 'New year travel', date: '2026-12-14', status: 'Pending' },
    { id: 'AP-5', type: 'Claim', ref: 'CL-881', from: 'S21', approver: 'S8', title: 'Local conveyance claim, 640', detail: 'Auto fares to 4 night schools', date: '2026-12-12', status: 'Pending' },
    { id: 'AP-6', type: 'Claim', ref: 'CL-878', from: 'S29', approver: 'S8', title: 'Food during field visit, 420', detail: 'Lunch during school survey', date: '2026-12-14', status: 'Pending' },
    { id: 'AP-7', type: 'Attendance fix', ref: 'AF-104', from: 'S21', approver: 'S8', title: 'Attendance fix for 11 Dec', detail: 'Forgot to check out after training', date: '2026-12-12', status: 'Pending' },
    { id: 'AP-8', type: 'Attendance fix', ref: 'AF-103', from: 'S29', approver: 'S8', title: 'Attendance fix for 15 Dec', detail: 'Phone battery died at the night school', date: '2026-12-16', status: 'Pending' },
    { id: 'AP-9', type: 'Review', ref: 'RC-2026-H2', from: 'S21', approver: 'S8', title: 'H2 2026 review for Priya Nair', detail: 'Self review submitted, rate KPIs', date: '2026-12-15', status: 'Pending' },
    { id: 'AP-10', type: 'Review', ref: 'RC-2026-H2', from: 'S35', approver: 'S8', title: 'H2 2026 review for Swati Lokhande', detail: 'Self review submitted', date: '2026-12-16', status: 'Pending' },
    { id: 'AP-11', type: 'Claim', ref: 'CL-880', from: 'S14', approver: 'S5', title: 'Training materials claim, 2,350', detail: 'Manager approved, finance check', date: '2026-12-11', status: 'Pending' },
    { id: 'AP-12', type: 'Claim', ref: 'CL-879', from: 'S17', approver: 'S5', title: 'Travel claim, 1,860', detail: 'Manager approved, finance check', date: '2026-12-09', status: 'Pending' },
    { id: 'AP-13', type: 'Onboarding', ref: 'ON-31', from: 'S41', approver: 'S4', title: 'Verify documents for Rakesh Yadav', detail: 'Aadhaar, PAN and bank proof uploaded', date: '2026-12-15', status: 'Pending' },
    { id: 'AP-14', type: 'Offboarding', ref: 'OFF-12', from: 'S38', approver: 'S4', title: 'HR sign-off for Aditya Kulkarni', detail: 'Last working day 31 Dec', date: '2026-12-10', status: 'Pending' },
    { id: 'AP-15', type: 'Letter', ref: 'LR-45', from: 'S38', approver: 'S4', title: 'Experience letter for Aditya Kulkarni', detail: 'For higher studies admission', date: '2026-12-15', status: 'Pending' },
    { id: 'AP-16', type: 'Payroll', ref: 'PR-2026-12', from: 'S5', approver: 'S1', title: 'Approve December 2026 payroll', detail: '39 employees, ready for review on 26 Dec', date: '2026-12-18', status: 'Pending' },
    { id: 'AP-17', type: 'Travel', ref: 'TR-18', from: 'S21', approver: 'S8', title: 'Travel request Pune to Nashik', detail: '6 to 7 Jan, advance 2,000', date: '2026-12-17', status: 'Pending' },
    { id: 'AP-18', type: 'Leave', ref: 'LV-2287', from: 'S24', approver: 'S9', title: 'Earned leave, 17 to 19 Dec', detail: 'Travelling home', date: '2026-12-08', status: 'Approved' },
  ];

  const notifications = [
    { id: 'N1', to: 'S21', text: 'Your November payslip is ready', time: '2026-12-01 09:00', read: true, go: 'payslips' },
    { id: 'N2', to: 'S21', text: 'Rahul Deshmukh assigned you "Collect attendance sheets from Kasba Peth training"', time: '2026-12-16 11:20', read: false, go: 'tasks' },
    { id: 'N3', to: 'S21', text: 'H2 2026 self review is due on 26 Dec', time: '2026-12-12 10:00', read: false, go: 'performance' },
    { id: 'N4', to: 'S21', text: 'Your salary certificate is ready to download', time: '2026-12-10 16:45', read: false, go: 'requests' },
    { id: 'N5', to: 'S8', text: 'Priya Nair applied for casual leave on 24 Dec', time: '2026-12-17 09:12', read: false, go: 'approvals' },
    { id: 'N6', to: 'S8', text: '4 claims and 2 attendance fixes are waiting for you', time: '2026-12-18 09:00', read: false, go: 'approvals' },
    { id: 'N7', to: 'S4', text: 'Rakesh Yadav uploaded his documents', time: '2026-12-15 14:30', read: false, go: 'onboarding' },
    { id: 'N8', to: 'S4', text: 'Aditya Kulkarni last working day is 31 Dec', time: '2026-12-10 10:00', read: false, go: 'offboarding' },
    { id: 'N9', to: 'S5', text: 'December payroll inputs are locked on 24 Dec', time: '2026-12-18 08:00', read: false, go: 'payroll' },
    { id: 'N10', to: 'S1', text: 'December payroll is waiting for your approval', time: '2026-12-18 12:00', read: false, go: 'approvals' },
  ];

  const auditLog = [
    { time: '2026-12-18 10:42', who: 'S5', action: 'Viewed bank details', record: 'Employee S21 (restricted)', ip: '10.0.4.18' },
    { time: '2026-12-18 10:15', who: 'S4', action: 'Approved document', record: 'Aadhaar for S41', ip: '10.0.4.11' },
    { time: '2026-12-18 09:58', who: 'S8', action: 'Approved leave', record: 'LV-2289 for S35', ip: '10.0.7.22' },
    { time: '2026-12-17 18:05', who: 'S6', action: 'Changed role', record: 'S18 to HR admin', ip: '10.0.2.5' },
    { time: '2026-12-17 16:30', who: 'S4', action: 'Created employee', record: 'S42 Tanvi Patil', ip: '10.0.4.11' },
    { time: '2026-12-17 12:02', who: 'S5', action: 'Exported payroll register', record: 'PR-2026-11', ip: '10.0.4.18' },
    { time: '2026-12-16 15:44', who: 'S4', action: 'Viewed Aadhaar number', record: 'Employee S38 (restricted)', ip: '10.0.4.11' },
    { time: '2026-12-16 11:20', who: 'S8', action: 'Assigned task', record: 'T-303 to S21', ip: '10.0.7.22' },
    { time: '2026-12-15 09:10', who: 'S6', action: 'API key rotated', record: 'Dashboard read-only API', ip: '10.0.2.5' },
    { time: '2026-12-14 17:55', who: 'S4', action: 'Updated holiday calendar', record: 'Added 1 Jan 2027 for Mumbai', ip: '10.0.4.11' },
  ];

  const roles = [
    { name: 'Employee', users: 29, desc: 'Self service on everything about themselves', perms: ['Own profile', 'Own attendance', 'Apply leave', 'Own payslips', 'Own claims', 'Own assets', 'Own tasks', 'Own review'] },
    { name: 'Reporting manager', users: 9, desc: 'Approves leave, attendance fixes, claims and reviews for their team', perms: ['Team attendance', 'Approve leave', 'Approve claims (step 1)', 'Approve attendance fixes', 'Rate team reviews'] },
    { name: 'HR admin', users: 2, desc: 'People records, onboarding, offboarding, leave and attendance settings, hiring, assets', perms: ['All employee records', 'Restricted personal data (logged)', 'Onboarding and offboarding', 'Leave and attendance settings', 'Hiring', 'Assets'] },
    { name: 'Payroll admin', users: 2, desc: 'Salary structures, payroll runs, claim payouts. Only role that sees bank details', perms: ['Salary structures', 'Payroll runs', 'Payslips', 'Claims payout', 'Bank details (logged)'] },
    { name: 'Project manager', users: 6, desc: 'Creates projects, adds members, assigns tasks', perms: ['Create projects', 'Manage members', 'Assign tasks'] },
    { name: 'Leadership', users: 2, desc: 'Read-only dashboard across the organisation', perms: ['Organisation dashboard', 'Payroll cost summary', 'Project status'] },
    { name: 'Super admin', users: 1, desc: 'Settings and roles', perms: ['Everything', 'Roles and permissions', 'Approval chains', 'Audit log', 'API keys'] },
  ];
  const approvalChains = [
    { type: 'Leave', steps: ['Reporting manager'], note: 'Over 5 days also goes to HR admin' },
    { type: 'Attendance fix', steps: ['Reporting manager'] },
    { type: 'Reimbursement claim', steps: ['Reporting manager', 'Payroll admin'], note: 'Over 10,000 also goes to Leadership' },
    { type: 'Travel request', steps: ['Reporting manager', 'Payroll admin'] },
    { type: 'Performance review', steps: ['Self', 'Reporting manager', 'HR admin'] },
    { type: 'Payroll run', steps: ['Payroll admin', 'Leadership'] },
    { type: 'Offboarding', steps: ['Reporting manager', 'HR admin'] },
    { type: 'Letter request', steps: ['HR admin'] },
  ];

  // ---------- helpers ----------
  const byCode = Object.fromEntries(employees.map(e => [e.code, e]));
  const api = {
    today, departments, locations, designations, employees, personal, personas,
    holidays, attendance, attendanceFixes, attendancePolicies,
    leaveTypes, leaveBalances, leaveRequests,
    salaryComponents, salaryStructures, salaryBreakup, payrollRuns, payslips,
    claimCategories, claims, assetTypes, assets, assetHistory,
    projects, tasks, reviewCycles, kras, reviews,
    jobs, stages, candidates,
    onboardingTemplate, onboarding, offboardingTemplate, offboarding,
    documents, policies, announcements, letterRequests, travelRequests,
    approvals, notifications, auditLog, roles, approvalChains,
    emp: code => byCode[code] || employees.find(e => e.code === code),
    dept: id => departments.find(d => d.id === id) || { name: id },
    loc: id => locations.find(l => l.id === id) || { name: id },
    project: id => projects.find(p => p.id === id),
    leaveType: id => leaveTypes.find(l => l.id === id) || { name: id },
    reports: code => employees.filter(e => e.manager === code && !['Exited'].includes(e.status)),
    active: () => employees.filter(e => !['Exited', 'Invited'].includes(e.status)),
    todayAttendance: () => attendance.filter(a => a.date === today),
    onLeaveToday: () => leaveRequests.filter(l => l.status === 'Approved' && l.from <= today && l.to >= today),
  };
  return api;
})();
