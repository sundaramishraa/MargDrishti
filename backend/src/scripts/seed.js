// Loads the 250 wards (from the uploaded MCD PDF table) and creates demo staff accounts & 10 NCR demo records.
const fs = require('fs'), path = require('path'), mongoose = require('mongoose'), bcrypt = require('bcryptjs');
const cfg = require('../config');
const Ward = require('../models/Ward'), User = require('../models/User'), Complaint = require('../models/Complaint');

const DEMO_RECORDS = [
  {
    ticketId: 'MD-2026-NCR01',
    citizenName: 'Aarav Sharma',
    citizenEmail: 'aarav.sharma.demo@example.com',
    citizenPhone: '+91 98111 22233',
    description: 'Multiple deep asphalt fractures on inner lane causing heavy vehicle swerving.',
    totalPotholes: 3,
    severity: 'severe',
    severityIsAiEstimate: false,
    confidence: 0.92,
    aiAvailable: true,
    location: { type: 'Point', coordinates: [77.2345, 28.5684] },
    address: { line: 'Ring Road near Moolchand Underpass', locality: 'Lajpat Nagar', city: 'South Delhi', district: 'South Delhi', state: 'Delhi', country: 'India' },
    ward: 'Lajpat Nagar',
    wardNumber: 142,
    zone: 'Central Zone',
    roadAuthority: 'PWD Delhi',
    priority: 'high',
    status: 'Repair in Progress',
    assignedRepairTeam: 'PWD South Division Unit 3',
    timeline: [
      { status: 'Submitted', note: 'Citizen complaint logged with AI detection.', public: true },
      { status: 'Inspection in Progress', note: 'Physical survey confirmed 3 distinct surface cavities.', public: true },
      { status: 'Repair in Progress', note: 'Cold milling initiated.', public: true }
    ]
  },
  {
    ticketId: 'MD-2026-NCR02',
    citizenName: 'Priya Verma',
    citizenEmail: 'priya.verma.demo@example.com',
    citizenPhone: '+91 98222 33344',
    description: 'Large waterlogged pothole near tech park entrance following pipeline trench leakage.',
    totalPotholes: 2,
    severity: 'moderate',
    severityIsAiEstimate: true,
    confidence: 0.88,
    aiAvailable: true,
    location: { type: 'Point', coordinates: [77.3649, 28.628] },
    address: { line: 'Sector 62 Institutional Area Road', locality: 'Sector 62', city: 'Noida', district: 'Gautam Buddha Nagar', state: 'Uttar Pradesh', country: 'India' },
    ward: 'Noida Sector 62 Zone 4',
    zone: 'Noida Sector 62',
    roadAuthority: 'Other',
    priority: 'normal',
    status: 'Assigned to Ward Officer',
    assignedRepairTeam: 'Noida Works Dept Civil Squad 1'
  },
  {
    ticketId: 'MD-2026-NCR03',
    citizenName: 'Rahul Singh',
    citizenEmail: 'rahul.singh.demo@example.com',
    citizenPhone: '+91 98333 44455',
    description: 'Dangerous road crater on high-speed corridor near Rapid Metro pillar.',
    totalPotholes: 4,
    severity: 'critical',
    severityIsAiEstimate: true,
    confidence: 0.96,
    aiAvailable: true,
    location: { type: 'Point', coordinates: [77.0988, 28.4239] },
    address: { line: 'Golf Course Extension Road, Sector 56', locality: 'Sector 56', city: 'Gurugram', district: 'Gurugram', state: 'Haryana', country: 'India' },
    ward: 'Ward 28 - Badshahpur',
    zone: 'Gurugram South',
    roadAuthority: 'Other',
    priority: 'urgent',
    status: 'Inspection in Progress'
  },
  {
    ticketId: 'MD-2026-NCR04',
    citizenName: 'Ananya Gupta',
    citizenEmail: 'ananya.gupta.demo@example.com',
    citizenPhone: '+91 98444 55566',
    description: 'Depressed road patch with edge chipping on twin carriageway.',
    totalPotholes: 1,
    severity: 'moderate',
    severityIsAiEstimate: false,
    confidence: 0.84,
    aiAvailable: true,
    location: { type: 'Point', coordinates: [77.4241, 28.7041] },
    address: { line: 'Raj Nagar Extension Main Arterial Road', locality: 'Raj Nagar', city: 'Ghaziabad', district: 'Ghaziabad', state: 'Uttar Pradesh', country: 'India' },
    ward: 'Ward 18 - Raj Nagar',
    zone: 'Ghaziabad Central',
    roadAuthority: 'Other',
    priority: 'normal',
    status: 'Verified'
  },
  {
    ticketId: 'MD-2026-NCR05',
    citizenName: 'Rohan Mehta',
    citizenEmail: 'rohan.mehta.demo@example.com',
    citizenPhone: '+91 98555 66677',
    description: 'Heavy commercial vehicle impact crater near expansion joint on the Delhi-Faridabad bypass.',
    totalPotholes: 3,
    severity: 'critical',
    severityIsAiEstimate: false,
    confidence: 0.94,
    aiAvailable: true,
    location: { type: 'Point', coordinates: [77.3178, 28.4089] },
    address: { line: 'Delhi-Mathura Highway (NH-19), Old Faridabad', locality: 'Old Faridabad', city: 'Faridabad', district: 'Faridabad', state: 'Haryana', country: 'India' },
    ward: 'Faridabad NIT Division',
    zone: 'Faridabad North',
    roadAuthority: 'NHAI',
    priority: 'urgent',
    status: 'Inspection in Progress',
    assignedRepairTeam: 'NHAI Highway Maintenance Corridor 4'
  },
  {
    ticketId: 'MD-2026-NCR06',
    citizenName: 'Neha Kapoor',
    citizenEmail: 'neha.kapoor.demo@example.com',
    citizenPhone: '+91 98666 77788',
    description: 'Concrete joint displacement and surface spalling near metro station entrance.',
    totalPotholes: 2,
    severity: 'severe',
    severityIsAiEstimate: false,
    confidence: 0.91,
    aiAvailable: true,
    location: { type: 'Point', coordinates: [77.0592, 28.5815] },
    address: { line: 'Sector 10 Metro Road, Dwarka', locality: 'Dwarka', city: 'South-West Delhi', district: 'South-West Delhi', state: 'Delhi', country: 'India' },
    ward: 'Dwarka-B',
    wardNumber: 127,
    zone: 'Najafgarh Zone',
    roadAuthority: 'DDA',
    priority: 'high',
    status: 'Resolved',
    resolvedAt: new Date()
  },
  {
    ticketId: 'MD-2026-NCR07',
    citizenName: 'Aditya Yadav',
    citizenEmail: 'aditya.yadav.demo@example.com',
    citizenPhone: '+91 98777 88899',
    description: 'Developing longitudinal depression on road shoulder, early signs of water seepage crater.',
    totalPotholes: 1,
    severity: 'minor',
    severityIsAiEstimate: true,
    confidence: 0.79,
    aiAvailable: true,
    location: { type: 'Point', coordinates: [77.504, 28.4682] },
    address: { line: 'Knowledge Park III to Pari Chowk Corridor', locality: 'Knowledge Park', city: 'Greater Noida', district: 'Gautam Buddha Nagar', state: 'Uttar Pradesh', country: 'India' },
    ward: 'Greater Noida West Circle',
    zone: 'Knowledge Park Zone',
    roadAuthority: 'Other',
    priority: 'low',
    status: 'Submitted'
  },
  {
    ticketId: 'MD-2026-NCR08',
    citizenName: 'Kavya Mishra',
    citizenEmail: 'kavya.mishra.demo@example.com',
    citizenPhone: '+91 98888 99900',
    description: 'Cluster of 5 potholes on residential collector road near Bhagwan Mahavir Hospital.',
    totalPotholes: 5,
    severity: 'severe',
    severityIsAiEstimate: false,
    confidence: 0.89,
    aiAvailable: true,
    location: { type: 'Point', coordinates: [77.1322, 28.7154] },
    address: { line: 'Sector 14 Inner Ring Road, Rohini', locality: 'Rohini', city: 'North-West Delhi', district: 'North-West Delhi', state: 'Delhi', country: 'India' },
    ward: 'Rohini-D',
    wardNumber: 54,
    zone: 'Rohini Zone',
    roadAuthority: 'MCD',
    priority: 'high',
    status: 'Repair Scheduled',
    assignedRepairTeam: 'Ward 01 Repair Unit / Rohini Fast-Response'
  },
  {
    ticketId: 'MD-2026-NCR09',
    citizenName: 'Arjun Malhotra',
    citizenEmail: 'arjun.malhotra.demo@example.com',
    citizenPhone: '+91 98999 00011',
    description: 'Utility trench subsidence near pedestrian zebra crossing cleanly resurfaced.',
    totalPotholes: 1,
    severity: 'moderate',
    severityIsAiEstimate: false,
    confidence: 0.87,
    aiAvailable: true,
    location: { type: 'Point', coordinates: [77.2274, 28.6271] },
    address: { line: 'Barakhamba Road junction near Tolstoy Marg', locality: 'Connaught Place', city: 'New Delhi', district: 'New Delhi', state: 'Delhi', country: 'India' },
    ward: 'NDMC Zone 1 - Connaught Place',
    zone: 'NDMC Central',
    roadAuthority: 'NDMC',
    priority: 'normal',
    status: 'Resolved',
    resolvedAt: new Date()
  },
  {
    ticketId: 'MD-2026-NCR10',
    citizenName: 'Simran Kaur',
    citizenEmail: 'simran.kaur.demo@example.com',
    citizenPhone: '+91 98000 11122',
    description: 'Massive rim-damaging pothole on service road connecting logistics park and toll plaza.',
    totalPotholes: 4,
    severity: 'critical',
    severityIsAiEstimate: true,
    confidence: 0.97,
    aiAvailable: true,
    location: { type: 'Point', coordinates: [77.1264, 28.8711] },
    address: { line: 'GT Road (NH-44), Kundli Industrial Area', locality: 'Kundli', city: 'Sonipat', district: 'Sonipat', state: 'Haryana', country: 'India' },
    ward: 'Sonipat NH Corridor',
    zone: 'Sonipat Border Hub',
    roadAuthority: 'NHAI',
    priority: 'urgent',
    status: 'Pending Verification'
  }
];

(async () => {
  await mongoose.connect(cfg.mongoUri);
  const csvPath = path.join(__dirname, '../../../data/delhi-wards-reference.csv');
  let wards = [];
  if (fs.existsSync(csvPath)) {
    const csv = fs.readFileSync(csvPath, 'utf8').trim().split(/\r?\n/).slice(1);
    wards = csv.map(l => { const [no, ...rest] = l.split(','); const zone = rest.pop(); return { wardNumber: +no, wardName: rest.join(','), zone }; });
    for (const w of wards) await Ward.updateOne({ wardNumber: w.wardNumber }, { $set: w, $setOnInsert: { municipalCorporation: 'MCD', roadAuthorityDefault: 'MCD' } }, { upsert: true });
    console.log(`Wards upserted: ${wards.length}`);
  } else {
    console.warn('Ward reference CSV not found; demo accounts will be created without ward assignments.');
  }

  const mk = async (name, email, role, pw, extra = {}) => {
    if (!(await User.exists({ email }))) {
      await User.create({ name, email, role, passwordHash: await bcrypt.hash(pw, 12), ...extra });
      console.log(`Created ${role}: ${email}`);
    }
  };
  await mk('System Admin', 'admin@margdrishti.local', 'Admin', process.env.SEED_ADMIN_PASSWORD || 'Admin@12345');
  const sp = process.env.SEED_STAFF_PASSWORD || 'Staff@12345';
  await mk('Demo Inspector', 'inspector@margdrishti.local', 'Inspector', sp, { assignedZones: ['Rohini'] });
  await mk('Demo Ward Officer', 'ward@margdrishti.local', 'WardOfficer', sp, { assignedWards: wards.filter(w => w.zone === 'Rohini').map(w => w.wardNumber) });

  // Seed 10 realistic Delhi NCR demonstration records
  for (const demo of DEMO_RECORDS) {
    await Complaint.updateOne(
      { ticketId: demo.ticketId },
      { $set: demo },
      { upsert: true }
    );
  }
  console.log(`Demo NCR complaints seeded: ${DEMO_RECORDS.length}`);

  console.log('Done. CHANGE THE DEMO PASSWORDS before any real deployment.');
  await mongoose.disconnect();
})().catch(e => { console.error(e); process.exit(1); });
