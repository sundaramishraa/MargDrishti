export interface CitizenComplaint {
  ticketId: string;
  citizenName: string;
  citizenEmail: string;
  citizenPhone: string;
  description: string;
  roadName: string;
  city: string;
  district: string;
  state: string;
  ward: string;
  wardNumber?: number;
  zone: string;
  roadAuthority: 'MCD' | 'PWD Delhi' | 'NDMC' | 'DDA' | 'NHAI' | 'Other';
  suggestedAuthorityNote?: string;
  location: {
    lat: number;
    lng: number;
  };
  totalPotholes: number;
  severity: 'low' | 'medium' | 'high';
  confidence: number;
  priorityScore: number; // 0-100
  priority: 'low' | 'normal' | 'high' | 'urgent';
  status:
    | 'Submitted'
    | 'Under AI Analysis'
    | 'AI Analysis Completed'
    | 'Pending Inspection'
    | 'Assigned to Inspector'
    | 'Inspection in Progress'
    | 'Inspection Completed'
    | 'Verified'
    | 'Assigned to Repair Team'
    | 'Repair Scheduled'
    | 'Repair In Progress'
    | 'Awaiting Verification'
    | 'Resolved'
    | 'Rejected';
  createdAt: string;
  dueAt: string;
  assignedInspector?: string;
  assignedRepairTeam?: string;
  vehicleRegistration?: string;
  surveySource?: string;
  inspection?: {
    date: string;
    notes: string;
    verifiedSeverity: string;
    confirmedPotholes: number;
    aiCorrect: boolean;
    recommendation: string;
    photos?: string[];
  };
  repair?: {
    team: string;
    scheduledDate?: string;
    expectedCompletion?: string;
    completedAt?: string;
    notes?: string;
    publicNote?: string;
    beforePhotos?: string[];
    afterPhotos?: string[];
    verificationStatus?: string;
  };
  timeline: Array<{
    status: string;
    note: string;
    by?: string;
    at: string;
    public?: boolean;
  }>;
  media: Array<{
    kind: 'image' | 'video';
    url: string;
    annotatedUrl?: string;
    totalPotholes: number;
    detections: Array<{ confidence: number; bbox: [number, number, number, number] }>;
  }>;
}

export type DemoComplaint = CitizenComplaint;

// 10 realistic citizen records formatted as real official grievance records
export const DEMO_CITIZEN_RECORDS: CitizenComplaint[] = [
  {
    ticketId: 'MD-2026-NCR01',
    citizenName: 'Aarav Sharma',
    citizenEmail: 'aarav.sharma@delhi-citizen.gov.in',
    citizenPhone: '+91 98112 45890',
    description: 'Multiple deep asphalt fractures on inner lane causing heavy vehicle swerving during evening peak traffic.',
    roadName: 'Ring Road near Moolchand Underpass',
    city: 'South Delhi',
    district: 'South Delhi',
    state: 'Delhi',
    ward: 'Ward 142 - Lajpat Nagar',
    wardNumber: 142,
    zone: 'South Zone',
    roadAuthority: 'PWD Delhi',
    suggestedAuthorityNote: 'PWD Delhi arterial corridor (Right of Way > 60 ft).',
    location: { lat: 28.5684, lng: 77.2345 },
    totalPotholes: 3,
    severity: 'high',
    confidence: 0.92,
    priorityScore: 88,
    priority: 'high',
    status: 'Repair In Progress',
    createdAt: '2026-11-20T10:15:00Z',
    dueAt: '2026-11-25T18:00:00Z',
    assignedInspector: 'Inspector Amit Sharma (DL-02-MD-2026)',
    assignedRepairTeam: 'PWD South Division Unit 3',
    vehicleRegistration: 'DL-02-MD-2026',
    surveySource: 'Citizen Grievance Submission',
    inspection: {
      date: '2026-11-21T11:30:00Z',
      notes: 'Physical survey confirmed 3 distinct surface cavities, depth up to 9 cm. Structural bitumen layer compromised.',
      verifiedSeverity: 'High',
      confirmedPotholes: 3,
      aiCorrect: true,
      recommendation: 'Immediate milling and hot-mix bitumen re-laying required.',
      photos: ['https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80']
    },
    repair: {
      team: 'PWD South Division Unit 3',
      scheduledDate: '2026-11-23',
      expectedCompletion: '2026-11-24',
      notes: 'Cold milling initiated at 21:00 to minimize daytime traffic interruption.',
      publicNote: 'Repair work started on 23 Nov evening. Lane redirection active.',
      beforePhotos: ['https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80']
    },
    timeline: [
      { status: 'Submitted', note: 'Citizen road damage report registered.', at: '2026-11-20T10:15:00Z', public: true },
      { status: 'AI Analysis Completed', note: '3 potholes identified with 92% confidence score.', at: '2026-11-20T10:16:30Z', public: true },
      { status: 'Assigned to Inspector', note: 'Assigned to Insp. Amit Sharma (South Zone).', at: '2026-11-20T14:00:00Z', public: true },
      { status: 'Inspection Completed', note: 'On-site dimensions recorded: 140x95x9 cm.', at: '2026-11-21T11:30:00Z', public: true },
      { status: 'Assigned to Repair Team', note: 'Handed over to PWD South Division Unit 3.', at: '2026-11-22T09:00:00Z', public: true },
      { status: 'Repair In Progress', note: 'Surface milling and bitumen compaction underway.', at: '2026-11-23T20:30:00Z', public: true }
    ],
    media: [
      {
        kind: 'image',
        url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80',
        annotatedUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80',
        totalPotholes: 3,
        detections: [
          { confidence: 0.92, bbox: [120, 150, 480, 420] },
          { confidence: 0.86, bbox: [510, 200, 720, 390] }
        ]
      }
    ]
  },
  {
    ticketId: 'MD-2026-NCR02',
    citizenName: 'Priya Verma',
    citizenEmail: 'priya.verma@noida-portal.gov.in',
    citizenPhone: '+91 98234 56781',
    description: 'Large waterlogged pothole near tech park entrance following pipeline trench leakage.',
    roadName: 'Sector 62 Institutional Area Road',
    city: 'Noida',
    district: 'Gautam Buddha Nagar',
    state: 'Uttar Pradesh',
    ward: 'Ward NDA-04 - Sector 62',
    zone: 'Noida Zone',
    roadAuthority: 'Other',
    suggestedAuthorityNote: 'Noida Authority (NOIDA) Jurisdiction.',
    location: { lat: 28.628, lng: 77.3649 },
    totalPotholes: 2,
    severity: 'medium',
    confidence: 0.88,
    priorityScore: 68,
    priority: 'normal',
    status: 'Assigned to Repair Team',
    createdAt: '2026-11-21T09:20:00Z',
    dueAt: '2026-11-27T18:00:00Z',
    assignedInspector: 'Inspector Priya Sen (UP-16-MD-2026)',
    assignedRepairTeam: 'Noida Works Dept Civil Squad 1',
    vehicleRegistration: 'UP-16-MD-2026',
    surveySource: 'Citizen Grievance Submission',
    inspection: {
      date: '2026-11-22T14:10:00Z',
      notes: 'Water accumulated. Sub-base intact but asphalt wearing course eroded over 2.4 meters.',
      verifiedSeverity: 'Medium',
      confirmedPotholes: 2,
      aiCorrect: true,
      recommendation: 'Drain standing water and apply dry aggregate bonding.',
      photos: ['https://images.unsplash.com/photo-1578885136359-16c8bd4d3a8e?w=800&auto=format&fit=crop&q=80']
    },
    repair: {
      team: 'Noida Works Dept Civil Squad 1',
      scheduledDate: '2026-11-24',
      expectedCompletion: '2026-11-25',
      notes: 'Scheduled for daytime rectification with Noida Authority maintenance contract.',
      beforePhotos: ['https://images.unsplash.com/photo-1578885136359-16c8bd4d3a8e?w=800&auto=format&fit=crop&q=80']
    },
    timeline: [
      { status: 'Submitted', note: 'Citizen grievance logged.', at: '2026-11-21T09:20:00Z', public: true },
      { status: 'AI Analysis Completed', note: 'AI detected 2 potholes with 88% confidence.', at: '2026-11-21T09:22:00Z', public: true },
      { status: 'Inspection Completed', note: 'Inspected on site by Insp. Priya Sen.', at: '2026-11-22T14:10:00Z', public: true },
      { status: 'Assigned to Repair Team', note: 'Forwarded to Noida Works Dept Civil Squad 1.', at: '2026-11-23T11:00:00Z', public: true }
    ],
    media: [
      {
        kind: 'image',
        url: 'https://images.unsplash.com/photo-1578885136359-16c8bd4d3a8e?w=800&auto=format&fit=crop&q=80',
        totalPotholes: 2,
        detections: [{ confidence: 0.88, bbox: [200, 180, 560, 480] }]
      }
    ]
  },
  {
    ticketId: 'MD-2026-NCR03',
    citizenName: 'Rahul Singh',
    citizenEmail: 'rahul.singh@gmda.haryana.gov.in',
    citizenPhone: '+91 98345 67892',
    description: 'Dangerous road crater on high-speed corridor near Rapid Metro pillar. Severe threat to two-wheelers.',
    roadName: 'Golf Course Extension Road, Sector 56',
    city: 'Gurugram',
    district: 'Gurugram',
    state: 'Haryana',
    ward: 'Ward GGN-05 - Badshahpur',
    zone: 'Gurugram Zone',
    roadAuthority: 'Other',
    suggestedAuthorityNote: 'GMDA (Gurugram Metropolitan Development Authority).',
    location: { lat: 28.4239, lng: 77.0988 },
    totalPotholes: 4,
    severity: 'high',
    confidence: 0.96,
    priorityScore: 97,
    priority: 'urgent',
    status: 'Inspection in Progress',
    createdAt: '2026-11-23T07:45:00Z',
    dueAt: '2026-11-24T12:00:00Z',
    assignedInspector: 'Inspector Vikrant Yadav (HR-26-MD-2026)',
    vehicleRegistration: 'HR-26-MD-2026',
    surveySource: 'Citizen Emergency SOS Alert',
    timeline: [
      { status: 'Submitted', note: 'High urgency report logged with geo-tagged images.', at: '2026-11-23T07:45:00Z', public: true },
      { status: 'AI Analysis Completed', note: 'AI rated severity as HIGH (confidence 96%).', at: '2026-11-23T07:46:15Z', public: true },
      { status: 'Inspection in Progress', note: 'Mobile inspection patrol dispatched.', at: '2026-11-23T09:15:00Z', public: true }
    ],
    media: [
      {
        kind: 'image',
        url: 'https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?w=800&auto=format&fit=crop&q=80',
        totalPotholes: 4,
        detections: [{ confidence: 0.96, bbox: [80, 120, 600, 500] }]
      }
    ]
  },
  {
    ticketId: 'MD-2026-NCR04',
    citizenName: 'Ananya Gupta',
    citizenEmail: 'ananya.gupta@gda.up.gov.in',
    citizenPhone: '+91 98456 78903',
    description: 'Depressed road patch with edge chipping on twin carriageway near high-rise society gates.',
    roadName: 'Raj Nagar Extension Main Arterial Road',
    city: 'Ghaziabad',
    district: 'Ghaziabad',
    state: 'Uttar Pradesh',
    ward: 'Ward GZB-03 - Raj Nagar',
    zone: 'Ghaziabad Zone',
    roadAuthority: 'Other',
    suggestedAuthorityNote: 'GDA (Ghaziabad Development Authority).',
    location: { lat: 28.7041, lng: 77.4241 },
    totalPotholes: 1,
    severity: 'medium',
    confidence: 0.84,
    priorityScore: 62,
    priority: 'normal',
    status: 'Verified',
    createdAt: '2026-11-19T14:10:00Z',
    dueAt: '2026-11-26T18:00:00Z',
    assignedInspector: 'Inspector Sunita Rawat (UP-14-MD-2026)',
    inspection: {
      date: '2026-11-21T10:00:00Z',
      notes: 'Pothole verified at 85x60 cm, depth 5 cm. Edge crumbling noted.',
      verifiedSeverity: 'Medium',
      confirmedPotholes: 1,
      aiCorrect: true,
      recommendation: 'Standard patch repair with asphalt emulsion.',
      photos: ['https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80']
    },
    timeline: [
      { status: 'Submitted', note: 'Grievance registered.', at: '2026-11-19T14:10:00Z', public: true },
      { status: 'AI Analysis Completed', note: '1 pothole detected (84% confidence).', at: '2026-11-19T14:12:00Z', public: true },
      { status: 'Verified', note: 'Inspector verification completed. Queued for work order.', at: '2026-11-21T10:00:00Z', public: true }
    ],
    media: [
      {
        kind: 'image',
        url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80',
        totalPotholes: 1,
        detections: [{ confidence: 0.84, bbox: [150, 180, 520, 440] }]
      }
    ]
  },
  {
    ticketId: 'MD-2026-NCR05',
    citizenName: 'Rohan Mehta',
    citizenEmail: 'rohan.mehta@nhai.gov.in',
    citizenPhone: '+91 98567 89014',
    description: 'Heavy commercial vehicle impact crater near expansion joint on the Delhi-Faridabad bypass approach.',
    roadName: 'Delhi-Mathura Highway (NH-19), Old Faridabad',
    city: 'Faridabad',
    district: 'Faridabad',
    state: 'Haryana',
    ward: 'Ward FBD-02 - NIT Division',
    zone: 'Faridabad Zone',
    roadAuthority: 'NHAI',
    suggestedAuthorityNote: 'NH-19 National Highway Corridor.',
    location: { lat: 28.4089, lng: 77.3178 },
    totalPotholes: 3,
    severity: 'high',
    confidence: 0.94,
    priorityScore: 94,
    priority: 'urgent',
    status: 'Awaiting Verification',
    createdAt: '2026-11-18T16:00:00Z',
    dueAt: '2026-11-24T18:00:00Z',
    assignedInspector: 'Inspector Harish Bhati (HR-38-MD-2026)',
    assignedRepairTeam: 'NHAI Highway Maintenance Corridor 4',
    inspection: {
      date: '2026-11-19T11:00:00Z',
      notes: 'Severe cavitation near pier 14 joint. High vibration damage potential for heavy trailers.',
      verifiedSeverity: 'High',
      confirmedPotholes: 3,
      aiCorrect: true,
      recommendation: 'Emergency polymer-modified mastic asphalt overlay.',
      photos: ['https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?w=800&auto=format&fit=crop&q=80']
    },
    repair: {
      team: 'NHAI Highway Maintenance Corridor 4',
      scheduledDate: '2026-11-21',
      expectedCompletion: '2026-11-23',
      completedAt: '2026-11-23T16:30:00Z',
      notes: 'Paving completed with rapid cure bitumen. Awaiting quality audit sign-off.',
      publicNote: 'Patch laid on 23 Nov. Verification officer inspection pending.',
      beforePhotos: ['https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?w=800&auto=format&fit=crop&q=80'],
      afterPhotos: ['https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80']
    },
    timeline: [
      { status: 'Submitted', note: 'Grievance logged for highway corridor.', at: '2026-11-18T16:00:00Z', public: true },
      { status: 'AI Analysis Completed', note: 'AI flagged as High priority.', at: '2026-11-18T16:02:00Z', public: true },
      { status: 'Inspection Completed', note: 'Physical measurements verified by NHAI engineer.', at: '2026-11-19T11:00:00Z', public: true },
      { status: 'Repair In Progress', note: 'Specialized paving crew deployed.', at: '2026-11-22T23:00:00Z', public: true },
      { status: 'Awaiting Verification', note: 'Repair finished; post-repair verification image uploaded.', at: '2026-11-23T17:00:00Z', public: true }
    ],
    media: [
      {
        kind: 'image',
        url: 'https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?w=800&auto=format&fit=crop&q=80',
        totalPotholes: 3,
        detections: [{ confidence: 0.94, bbox: [100, 100, 700, 520] }]
      }
    ]
  },
  {
    ticketId: 'MD-2026-NCR06',
    citizenName: 'Neha Kapoor',
    citizenEmail: 'neha.kapoor@dda.org.in',
    citizenPhone: '+91 98678 90125',
    description: 'Concrete joint displacement and surface spalling near metro station entrance gate 2.',
    roadName: 'Sector 10 Metro Road, Dwarka',
    city: 'South-West Delhi',
    district: 'South-West Delhi',
    state: 'Delhi',
    ward: 'Ward 127 - Dwarka-B',
    wardNumber: 127,
    zone: 'South-West Zone',
    roadAuthority: 'DDA',
    suggestedAuthorityNote: 'DDA Sub-city jurisdiction.',
    location: { lat: 28.5815, lng: 77.0592 },
    totalPotholes: 2,
    severity: 'high',
    confidence: 0.91,
    priorityScore: 82,
    priority: 'high',
    status: 'Resolved',
    createdAt: '2026-11-15T08:30:00Z',
    dueAt: '2026-11-21T18:00:00Z',
    assignedInspector: 'Inspector Devendra Joshi (DL-05-MD-2026)',
    assignedRepairTeam: 'DDA Civil Maintenance Division 2',
    inspection: {
      date: '2026-11-16T12:00:00Z',
      notes: 'Sub-base inspected. Required concrete slab joint filling and asphalt overlay.',
      verifiedSeverity: 'High',
      confirmedPotholes: 2,
      aiCorrect: true,
      recommendation: 'Rigid pavement repair.',
      photos: ['https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80']
    },
    repair: {
      team: 'DDA Civil Maintenance Division 2',
      scheduledDate: '2026-11-18',
      expectedCompletion: '2026-11-20',
      completedAt: '2026-11-20T17:00:00Z',
      notes: 'Concrete joint filled with elastomeric sealant, hot bitumen topped. Level test passed.',
      publicNote: 'Road fully repaired and tested for smooth transit.',
      beforePhotos: ['https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80'],
      afterPhotos: ['https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80']
    },
    timeline: [
      { status: 'Submitted', note: 'Citizen complaint registered.', at: '2026-11-15T08:30:00Z', public: true },
      { status: 'Inspection Completed', note: 'DDA inspection team verified damage.', at: '2026-11-16T12:00:00Z', public: true },
      { status: 'Repair In Progress', note: 'Civil repair crew started concrete work.', at: '2026-11-18T10:00:00Z', public: true },
      { status: 'Awaiting Verification', note: 'Work completed by contractor with photo proof.', at: '2026-11-20T17:00:00Z', public: true },
      { status: 'Resolved', note: 'Executive Engineer verified image proof and closed ticket.', at: '2026-11-21T11:00:00Z', public: true }
    ],
    media: [
      {
        kind: 'image',
        url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80',
        totalPotholes: 2,
        detections: [{ confidence: 0.91, bbox: [160, 210, 620, 490] }]
      }
    ]
  },
  {
    ticketId: 'MD-2026-NCR07',
    citizenName: 'Aditya Yadav',
    citizenEmail: 'aditya.yadav@gnida.in',
    citizenPhone: '+91 98789 01236',
    description: 'Developing longitudinal depression on road shoulder, early signs of water seepage crater.',
    roadName: 'Knowledge Park III to Pari Chowk Corridor',
    city: 'Greater Noida',
    district: 'Gautam Buddha Nagar',
    state: 'Uttar Pradesh',
    ward: 'Ward GN-03 - Knowledge Park',
    zone: 'Greater Noida Zone',
    roadAuthority: 'Other',
    suggestedAuthorityNote: 'Greater Noida Industrial Development Authority (GNIDA).',
    location: { lat: 28.4682, lng: 77.504 },
    totalPotholes: 1,
    severity: 'low',
    confidence: 0.79,
    priorityScore: 38,
    priority: 'low',
    status: 'Submitted',
    createdAt: '2026-11-23T14:20:00Z',
    dueAt: '2026-12-02T18:00:00Z',
    surveySource: 'Citizen Grievance Submission',
    timeline: [
      { status: 'Submitted', note: 'Grievance logged. Queued for inspection.', at: '2026-11-23T14:20:00Z', public: true }
    ],
    media: [
      {
        kind: 'image',
        url: 'https://images.unsplash.com/photo-1578885136359-16c8bd4d3a8e?w=800&auto=format&fit=crop&q=80',
        totalPotholes: 1,
        detections: [{ confidence: 0.79, bbox: [220, 240, 480, 410] }]
      }
    ]
  },
  {
    ticketId: 'MD-2026-NCR08',
    citizenName: 'Kavya Mishra',
    citizenEmail: 'kavya.mishra@mcd.gov.in',
    citizenPhone: '+91 98890 12347',
    description: 'Cluster of 5 potholes on residential collector road near Bhagwan Mahavir Hospital.',
    roadName: 'Sector 14 Inner Ring Road, Rohini',
    city: 'North-West Delhi',
    district: 'North-West Delhi',
    state: 'Delhi',
    ward: 'Ward 54 - Rohini-D',
    wardNumber: 54,
    zone: 'North-West Zone',
    roadAuthority: 'MCD',
    suggestedAuthorityNote: 'Municipal Corporation of Delhi (MCD Colony Road).',
    location: { lat: 28.7154, lng: 77.1322 },
    totalPotholes: 5,
    severity: 'high',
    confidence: 0.89,
    priorityScore: 84,
    priority: 'high',
    status: 'Repair Scheduled',
    createdAt: '2026-11-21T11:45:00Z',
    dueAt: '2026-11-26T18:00:00Z',
    assignedInspector: 'Inspector Rajesh Kumar (DL-01-MD-2026)',
    assignedRepairTeam: 'Ward 01 Repair Unit / Rohini Fast-Response',
    vehicleRegistration: 'DL-01-MD-2026',
    surveySource: 'Survey Vehicle DL-01-MD-2026',
    inspection: {
      date: '2026-11-22T15:20:00Z',
      notes: 'MCD internal road survey vehicle confirmed 5 potholes across 40m stretch. Total volume estimate 1.2 cubic meters.',
      verifiedSeverity: 'High',
      confirmedPotholes: 5,
      aiCorrect: true,
      recommendation: 'Ward repair unit patch and seal work order issued.',
      photos: ['https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80']
    },
    repair: {
      team: 'Ward 01 Repair Unit / Rohini Fast-Response',
      scheduledDate: '2026-11-24',
      expectedCompletion: '2026-11-25',
      notes: 'Assigned to Ward 01 Repair Unit supervisor for cold mix patch installation.',
      beforePhotos: ['https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80']
    },
    timeline: [
      { status: 'Submitted', note: 'Survey run logged road damage.', at: '2026-11-21T11:45:00Z', public: true },
      { status: 'Inspection Completed', note: 'Inspector confirmed 5 potholes.', at: '2026-11-22T15:20:00Z', public: true },
      { status: 'Repair Scheduled', note: 'Work scheduled by Ward 01 Repair Unit for 24 Nov.', at: '2026-11-23T10:00:00Z', public: true }
    ],
    media: [
      {
        kind: 'image',
        url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80',
        totalPotholes: 5,
        detections: [
          { confidence: 0.89, bbox: [80, 150, 320, 380] },
          { confidence: 0.85, bbox: [350, 180, 600, 420] }
        ]
      }
    ]
  },
  {
    ticketId: 'MD-2026-NCR09',
    citizenName: 'Arjun Malhotra',
    citizenEmail: 'arjun.malhotra@ndmc.gov.in',
    citizenPhone: '+91 98901 23458',
    description: 'Utility trench subsidence near pedestrian zebra crossing cleanly resurfaced by civic team.',
    roadName: 'Barakhamba Road junction near Tolstoy Marg',
    city: 'New Delhi',
    district: 'New Delhi',
    state: 'Delhi',
    ward: 'Ward NDMC-01 - Connaught Place',
    zone: 'New Delhi Zone',
    roadAuthority: 'NDMC',
    suggestedAuthorityNote: 'New Delhi Municipal Council (NDMC).',
    location: { lat: 28.6271, lng: 77.2274 },
    totalPotholes: 1,
    severity: 'medium',
    confidence: 0.87,
    priorityScore: 65,
    priority: 'normal',
    status: 'Resolved',
    createdAt: '2026-11-14T09:15:00Z',
    dueAt: '2026-11-18T18:00:00Z',
    assignedInspector: 'Inspector Ashok Singhania (DL-03-MD-2026)',
    assignedRepairTeam: 'NDMC Smart City Repair Squad',
    inspection: {
      date: '2026-11-14T14:00:00Z',
      notes: 'Cable laying depression causing minor bump to bus traffic.',
      verifiedSeverity: 'Medium',
      confirmedPotholes: 1,
      aiCorrect: true,
      recommendation: 'Thermoplastic leveling and mastic seal.',
      photos: ['https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?w=800&auto=format&fit=crop&q=80']
    },
    repair: {
      team: 'NDMC Smart City Repair Squad',
      scheduledDate: '2026-11-15',
      expectedCompletion: '2026-11-16',
      completedAt: '2026-11-16T15:00:00Z',
      notes: 'Completed in night shift within 24 hours of inspection.',
      publicNote: 'Trench leveled and road markings restored.',
      beforePhotos: ['https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?w=800&auto=format&fit=crop&q=80'],
      afterPhotos: ['https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80']
    },
    timeline: [
      { status: 'Submitted', note: 'Grievance logged.', at: '2026-11-14T09:15:00Z', public: true },
      { status: 'Inspection Completed', note: 'NDMC inspector verified site.', at: '2026-11-14T14:00:00Z', public: true },
      { status: 'Repair In Progress', note: 'Night repair squad deployed.', at: '2026-11-15T22:00:00Z', public: true },
      { status: 'Awaiting Verification', note: 'Photo proof submitted by repair unit.', at: '2026-11-16T14:00:00Z', public: true },
      { status: 'Resolved', note: 'Completed, inspected, and verified with photographic evidence.', at: '2026-11-16T15:00:00Z', public: true }
    ],
    media: [
      {
        kind: 'image',
        url: 'https://images.unsplash.com/photo-1541888946425-d0fbb186c5f7?w=800&auto=format&fit=crop&q=80',
        totalPotholes: 1,
        detections: [{ confidence: 0.87, bbox: [200, 200, 550, 420] }]
      }
    ]
  },
  {
    ticketId: 'MD-2026-NCR10',
    citizenName: 'Simran Kaur',
    citizenEmail: 'simran.kaur@nhai.gov.in',
    citizenPhone: '+91 98012 34569',
    description: 'Massive rim-damaging pothole on service road connecting logistics park and toll plaza.',
    roadName: 'GT Road (NH-44), Kundli Industrial Area',
    city: 'Sonipat',
    district: 'Sonipat',
    state: 'Haryana',
    ward: 'Ward SNP-01 - Kundli Hub',
    zone: 'Sonipat Zone',
    roadAuthority: 'NHAI',
    suggestedAuthorityNote: 'National Highways Authority of India (NH-44 Corridor).',
    location: { lat: 28.8711, lng: 77.1264 },
    totalPotholes: 4,
    severity: 'high',
    confidence: 0.97,
    priorityScore: 98,
    priority: 'urgent',
    status: 'Pending Inspection',
    createdAt: '2026-11-23T16:50:00Z',
    dueAt: '2026-11-25T18:00:00Z',
    assignedInspector: 'Inspector Baljit Singh (HR-10-MD-2026)',
    vehicleRegistration: 'HR-10-MD-2026',
    surveySource: 'Commercial Driver Transport Alert',
    timeline: [
      { status: 'Submitted', note: 'Emergency hazard complaint registered.', at: '2026-11-23T16:50:00Z', public: true },
      { status: 'AI Analysis Completed', note: 'AI rated critical hazard score 98/100.', at: '2026-11-23T16:52:00Z', public: true },
      { status: 'Pending Inspection', note: 'Dispatched to NHAI field engineer for verification.', at: '2026-11-23T17:15:00Z', public: true }
    ],
    media: [
      {
        kind: 'image',
        url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80',
        totalPotholes: 4,
        detections: [{ confidence: 0.97, bbox: [120, 140, 680, 510] }]
      }
    ]
  }
];

// 8 Zonal Monitoring Units across Delhi NCR with at least 10 wards per zone and 1 inspector per zone
export interface ZonalWard {
  wardNumber: number | string;
  wardName: string;
  zone: string;
  assignedInspector: string;
  roadAuthority: string;
  activePotholes: number;
}

export interface ZoneOfficer {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicleReg: string;
  designation: string;
  zone: string;
  assignedWardsCount: number;
  activeRoutes: number;
}

export type OfficialInspector = ZoneOfficer;

export const OFFICIAL_INSPECTORS: ZoneOfficer[] = [
  {
    id: 'insp-1',
    name: 'Inspector Rajesh Kumar',
    email: 'inspector.rajesh@margdrishti.gov.in',
    phone: '+91 98101 23450',
    vehicleReg: 'DL-01-MD-2026',
    designation: 'Senior Road Inspection Officer',
    zone: 'North-West Zone',
    assignedWardsCount: 10,
    activeRoutes: 3
  },
  {
    id: 'insp-2',
    name: 'Inspector Amit Sharma',
    email: 'inspector.amit@margdrishti.gov.in',
    phone: '+91 98102 34561',
    vehicleReg: 'DL-02-MD-2026',
    designation: 'Assistant Municipal Engineer (Roads)',
    zone: 'South Zone',
    assignedWardsCount: 10,
    activeRoutes: 2
  },
  {
    id: 'insp-3',
    name: 'Inspector Ashok Singhania',
    email: 'inspector.ashok@margdrishti.gov.in',
    phone: '+91 98103 45672',
    vehicleReg: 'DL-03-MD-2026',
    designation: 'NDMC Civil Infrastructure Inspector',
    zone: 'New Delhi Zone',
    assignedWardsCount: 10,
    activeRoutes: 2
  },
  {
    id: 'insp-4',
    name: 'Inspector Vikrant Yadav',
    email: 'inspector.vikrant@margdrishti.gov.in',
    phone: '+91 98104 56783',
    vehicleReg: 'HR-26-MD-2026',
    designation: 'GMDA High-Speed Corridor Inspector',
    zone: 'Gurugram Zone',
    assignedWardsCount: 10,
    activeRoutes: 4
  },
  {
    id: 'insp-5',
    name: 'Inspector Priya Sen',
    email: 'inspector.priya@margdrishti.gov.in',
    phone: '+91 98105 67894',
    vehicleReg: 'UP-16-MD-2026',
    designation: 'Noida Authority Pavement Auditor',
    zone: 'Noida Zone',
    assignedWardsCount: 10,
    activeRoutes: 3
  },
  {
    id: 'insp-6',
    name: 'Inspector Sunita Rawat',
    email: 'inspector.sunita@margdrishti.gov.in',
    phone: '+91 98106 78905',
    vehicleReg: 'UP-14-MD-2026',
    designation: 'GDA Chief Road Quality Inspector',
    zone: 'Ghaziabad Zone',
    assignedWardsCount: 10,
    activeRoutes: 2
  },
  {
    id: 'insp-7',
    name: 'Inspector Harish Bhati',
    email: 'inspector.harish@margdrishti.gov.in',
    phone: '+91 98107 89016',
    vehicleReg: 'HR-38-MD-2026',
    designation: 'Faridabad NIT Highway Inspector',
    zone: 'Faridabad Zone',
    assignedWardsCount: 10,
    activeRoutes: 2
  },
  {
    id: 'insp-8',
    name: 'Inspector Baljit Singh',
    email: 'inspector.baljit@margdrishti.gov.in',
    phone: '+91 98108 90127',
    vehicleReg: 'HR-10-MD-2026',
    designation: 'NHAI Regional Corridor Surveyor',
    zone: 'Sonipat Zone',
    assignedWardsCount: 10,
    activeRoutes: 3
  }
];

// Over 80 Wards generated (At least 10 wards per zone for 8 zones)
export const OFFICIAL_WARDS: ZonalWard[] = [
  // 1. North-West Zone (Rohini) - 10 Wards
  { wardNumber: 50, wardName: 'Rohini Sector 11 & 12', zone: 'North-West Zone', assignedInspector: 'Inspector Rajesh Kumar', roadAuthority: 'MCD', activePotholes: 3 },
  { wardNumber: 51, wardName: 'Rohini Sector 13 & 14', zone: 'North-West Zone', assignedInspector: 'Inspector Rajesh Kumar', roadAuthority: 'MCD', activePotholes: 5 },
  { wardNumber: 52, wardName: 'Rohini Sector 15 & 16', zone: 'North-West Zone', assignedInspector: 'Inspector Rajesh Kumar', roadAuthority: 'MCD', activePotholes: 2 },
  { wardNumber: 53, wardName: 'Rohini Sector 17 & 18', zone: 'North-West Zone', assignedInspector: 'Inspector Rajesh Kumar', roadAuthority: 'MCD', activePotholes: 1 },
  { wardNumber: 54, wardName: 'Rohini-D Inner Ring', zone: 'North-West Zone', assignedInspector: 'Inspector Rajesh Kumar', roadAuthority: 'MCD', activePotholes: 6 },
  { wardNumber: 55, wardName: 'Pitampura North', zone: 'North-West Zone', assignedInspector: 'Inspector Rajesh Kumar', roadAuthority: 'PWD Delhi', activePotholes: 4 },
  { wardNumber: 56, wardName: 'Pitampura South', zone: 'North-West Zone', assignedInspector: 'Inspector Rajesh Kumar', roadAuthority: 'PWD Delhi', activePotholes: 2 },
  { wardNumber: 57, wardName: 'Prashant Vihar', zone: 'North-West Zone', assignedInspector: 'Inspector Rajesh Kumar', roadAuthority: 'MCD', activePotholes: 0 },
  { wardNumber: 58, wardName: 'Mangolpuri East', zone: 'North-West Zone', assignedInspector: 'Inspector Rajesh Kumar', roadAuthority: 'MCD', activePotholes: 3 },
  { wardNumber: 59, wardName: 'Sultanpuri West', zone: 'North-West Zone', assignedInspector: 'Inspector Rajesh Kumar', roadAuthority: 'MCD', activePotholes: 4 },

  // 2. South Zone - 10 Wards
  { wardNumber: 140, wardName: 'Lajpat Nagar I & II', zone: 'South Zone', assignedInspector: 'Inspector Amit Sharma', roadAuthority: 'MCD', activePotholes: 2 },
  { wardNumber: 141, wardName: 'Lajpat Nagar III & IV', zone: 'South Zone', assignedInspector: 'Inspector Amit Sharma', roadAuthority: 'MCD', activePotholes: 1 },
  { wardNumber: 142, wardName: 'Moolchand Ring Road Corridor', zone: 'South Zone', assignedInspector: 'Inspector Amit Sharma', roadAuthority: 'PWD Delhi', activePotholes: 4 },
  { wardNumber: 143, wardName: 'Defence Colony', zone: 'South Zone', assignedInspector: 'Inspector Amit Sharma', roadAuthority: 'MCD', activePotholes: 1 },
  { wardNumber: 144, wardName: 'South Extension Part I', zone: 'South Zone', assignedInspector: 'Inspector Amit Sharma', roadAuthority: 'PWD Delhi', activePotholes: 3 },
  { wardNumber: 145, wardName: 'South Extension Part II', zone: 'South Zone', assignedInspector: 'Inspector Amit Sharma', roadAuthority: 'PWD Delhi', activePotholes: 2 },
  { wardNumber: 146, wardName: 'Andrews Ganj', zone: 'South Zone', assignedInspector: 'Inspector Amit Sharma', roadAuthority: 'MCD', activePotholes: 0 },
  { wardNumber: 147, wardName: 'Kotla Mubarakpur', zone: 'South Zone', assignedInspector: 'Inspector Amit Sharma', roadAuthority: 'MCD', activePotholes: 5 },
  { wardNumber: 148, wardName: 'Greater Kailash I', zone: 'South Zone', assignedInspector: 'Inspector Amit Sharma', roadAuthority: 'MCD', activePotholes: 1 },
  { wardNumber: 149, wardName: 'Kalkaji Extension', zone: 'South Zone', assignedInspector: 'Inspector Amit Sharma', roadAuthority: 'MCD', activePotholes: 3 },

  // 3. New Delhi Zone - 10 Wards
  { wardNumber: 'NDMC-01', wardName: 'Connaught Place Outer Circle', zone: 'New Delhi Zone', assignedInspector: 'Inspector Ashok Singhania', roadAuthority: 'NDMC', activePotholes: 1 },
  { wardNumber: 'NDMC-02', wardName: 'Barakhamba & Tolstoy Marg', zone: 'New Delhi Zone', assignedInspector: 'Inspector Ashok Singhania', roadAuthority: 'NDMC', activePotholes: 1 },
  { wardNumber: 'NDMC-03', wardName: 'Janpath & Windsor Place', zone: 'New Delhi Zone', assignedInspector: 'Inspector Ashok Singhania', roadAuthority: 'NDMC', activePotholes: 0 },
  { wardNumber: 'NDMC-04', wardName: 'Parliament Street & Patel Chowk', zone: 'New Delhi Zone', assignedInspector: 'Inspector Ashok Singhania', roadAuthority: 'NDMC', activePotholes: 0 },
  { wardNumber: 'NDMC-05', wardName: 'Chanakyapuri Diplomatic Enclave', zone: 'New Delhi Zone', assignedInspector: 'Inspector Ashok Singhania', roadAuthority: 'NDMC', activePotholes: 0 },
  { wardNumber: 'NDMC-06', wardName: 'Lodhi Road & Khan Market', zone: 'New Delhi Zone', assignedInspector: 'Inspector Ashok Singhania', roadAuthority: 'NDMC', activePotholes: 2 },
  { wardNumber: 'NDMC-07', wardName: 'Gole Market North', zone: 'New Delhi Zone', assignedInspector: 'Inspector Ashok Singhania', roadAuthority: 'NDMC', activePotholes: 3 },
  { wardNumber: 'NDMC-08', wardName: 'Gole Market South', zone: 'New Delhi Zone', assignedInspector: 'Inspector Ashok Singhania', roadAuthority: 'NDMC', activePotholes: 1 },
  { wardNumber: 'NDMC-09', wardName: 'Moti Bagh Ring Road Junction', zone: 'New Delhi Zone', assignedInspector: 'Inspector Ashok Singhania', roadAuthority: 'PWD Delhi', activePotholes: 4 },
  { wardNumber: 'NDMC-10', wardName: 'Sarojini Nagar Main Arteries', zone: 'New Delhi Zone', assignedInspector: 'Inspector Ashok Singhania', roadAuthority: 'NDMC', activePotholes: 2 },

  // 4. Gurugram Zone - 10 Wards
  { wardNumber: 'GGN-01', wardName: 'Cyber City Arterial Roads', zone: 'Gurugram Zone', assignedInspector: 'Inspector Vikrant Yadav', roadAuthority: 'Other', activePotholes: 2 },
  { wardNumber: 'GGN-02', wardName: 'Golf Course Road (Sector 42 & 43)', zone: 'Gurugram Zone', assignedInspector: 'Inspector Vikrant Yadav', roadAuthority: 'Other', activePotholes: 3 },
  { wardNumber: 'GGN-03', wardName: 'Sector 54 Rapid Metro Corridor', zone: 'Gurugram Zone', assignedInspector: 'Inspector Vikrant Yadav', roadAuthority: 'Other', activePotholes: 1 },
  { wardNumber: 'GGN-04', wardName: 'Golf Course Ext Road (Sector 56)', zone: 'Gurugram Zone', assignedInspector: 'Inspector Vikrant Yadav', roadAuthority: 'Other', activePotholes: 5 },
  { wardNumber: 'GGN-05', wardName: 'Badshahpur Southern Peripheral', zone: 'Gurugram Zone', assignedInspector: 'Inspector Vikrant Yadav', roadAuthority: 'Other', activePotholes: 6 },
  { wardNumber: 'GGN-06', wardName: 'Sohna Road Flyover Approaches', zone: 'Gurugram Zone', assignedInspector: 'Inspector Vikrant Yadav', roadAuthority: 'NHAI', activePotholes: 4 },
  { wardNumber: 'GGN-07', wardName: 'Hero Honda Chowk & Sector 34', zone: 'Gurugram Zone', assignedInspector: 'Inspector Vikrant Yadav', roadAuthority: 'NHAI', activePotholes: 3 },
  { wardNumber: 'GGN-08', wardName: 'Old Gurugram Railway Road', zone: 'Gurugram Zone', assignedInspector: 'Inspector Vikrant Yadav', roadAuthority: 'Other', activePotholes: 4 },
  { wardNumber: 'GGN-09', wardName: 'Palam Vihar Link Road', zone: 'Gurugram Zone', assignedInspector: 'Inspector Vikrant Yadav', roadAuthority: 'Other', activePotholes: 2 },
  { wardNumber: 'GGN-10', wardName: 'Dwarka Expressway Sector 84-88', zone: 'Gurugram Zone', assignedInspector: 'Inspector Vikrant Yadav', roadAuthority: 'NHAI', activePotholes: 3 },

  // 5. Noida Zone - 10 Wards
  { wardNumber: 'NDA-01', wardName: 'Sector 18 Commercial Hub', zone: 'Noida Zone', assignedInspector: 'Inspector Priya Sen', roadAuthority: 'Other', activePotholes: 1 },
  { wardNumber: 'NDA-02', wardName: 'Noida-Greater Noida Expressway Km 1-6', zone: 'Noida Zone', assignedInspector: 'Inspector Priya Sen', roadAuthority: 'Other', activePotholes: 2 },
  { wardNumber: 'NDA-03', wardName: 'Noida-Greater Noida Expressway Km 7-14', zone: 'Noida Zone', assignedInspector: 'Inspector Priya Sen', roadAuthority: 'Other', activePotholes: 3 },
  { wardNumber: 'NDA-04', wardName: 'Sector 62 Institutional Sector', zone: 'Noida Zone', assignedInspector: 'Inspector Priya Sen', roadAuthority: 'Other', activePotholes: 4 },
  { wardNumber: 'NDA-05', wardName: 'Sector 63 Electronic City Roads', zone: 'Noida Zone', assignedInspector: 'Inspector Priya Sen', roadAuthority: 'Other', activePotholes: 5 },
  { wardNumber: 'NDA-06', wardName: 'Sector 50 & 51 Central Avenue', zone: 'Noida Zone', assignedInspector: 'Inspector Priya Sen', roadAuthority: 'Other', activePotholes: 1 },
  { wardNumber: 'NDA-07', wardName: 'Sector 76 & 77 Metro Corridor', zone: 'Noida Zone', assignedInspector: 'Inspector Priya Sen', roadAuthority: 'Other', activePotholes: 3 },
  { wardNumber: 'NDA-08', wardName: 'Sector 137 & Advant IT Corridor', zone: 'Noida Zone', assignedInspector: 'Inspector Priya Sen', roadAuthority: 'Other', activePotholes: 2 },
  { wardNumber: 'NDA-09', wardName: 'Atta Market Arteries', zone: 'Noida Zone', assignedInspector: 'Inspector Priya Sen', roadAuthority: 'Other', activePotholes: 4 },
  { wardNumber: 'NDA-10', wardName: 'Kalindi Kunj Border Approach', zone: 'Noida Zone', assignedInspector: 'Inspector Priya Sen', roadAuthority: 'PWD Delhi', activePotholes: 5 },

  // 6. Ghaziabad Zone - 10 Wards
  { wardNumber: 'GZB-01', wardName: 'Indirapuram Shipra Mall Avenue', zone: 'Ghaziabad Zone', assignedInspector: 'Inspector Sunita Rawat', roadAuthority: 'Other', activePotholes: 3 },
  { wardNumber: 'GZB-02', wardName: 'Vaishali Metro Ring Road', zone: 'Ghaziabad Zone', assignedInspector: 'Inspector Sunita Rawat', roadAuthority: 'Other', activePotholes: 2 },
  { wardNumber: 'GZB-03', wardName: 'Raj Nagar Extension Twin Carriageway', zone: 'Ghaziabad Zone', assignedInspector: 'Inspector Sunita Rawat', roadAuthority: 'Other', activePotholes: 4 },
  { wardNumber: 'GZB-04', wardName: 'Mohan Nagar Main Interchange', zone: 'Ghaziabad Zone', assignedInspector: 'Inspector Sunita Rawat', roadAuthority: 'Other', activePotholes: 5 },
  { wardNumber: 'GZB-05', wardName: 'Old Bus Stand & Maliwara', zone: 'Ghaziabad Zone', assignedInspector: 'Inspector Sunita Rawat', roadAuthority: 'Other', activePotholes: 6 },
  { wardNumber: 'GZB-06', wardName: 'Crossings Republik Main Road', zone: 'Ghaziabad Zone', assignedInspector: 'Inspector Sunita Rawat', roadAuthority: 'Other', activePotholes: 3 },
  { wardNumber: 'GZB-07', wardName: 'NH-9 (Delhi-Meerut Expressway Section)', zone: 'Ghaziabad Zone', assignedInspector: 'Inspector Sunita Rawat', roadAuthority: 'NHAI', activePotholes: 2 },
  { wardNumber: 'GZB-08', wardName: 'Kavi Nagar Sector Roads', zone: 'Ghaziabad Zone', assignedInspector: 'Inspector Sunita Rawat', roadAuthority: 'Other', activePotholes: 1 },
  { wardNumber: 'GZB-09', wardName: 'Sanjay Nagar Commercial Roads', zone: 'Ghaziabad Zone', assignedInspector: 'Inspector Sunita Rawat', roadAuthority: 'Other', activePotholes: 2 },
  { wardNumber: 'GZB-10', wardName: 'Sahibabad Industrial Area Site 4', zone: 'Ghaziabad Zone', assignedInspector: 'Inspector Sunita Rawat', roadAuthority: 'Other', activePotholes: 7 },

  // 7. Faridabad Zone - 10 Wards
  { wardNumber: 'FBD-01', wardName: 'Faridabad Old Town Flyover Base', zone: 'Faridabad Zone', assignedInspector: 'Inspector Harish Bhati', roadAuthority: 'NHAI', activePotholes: 4 },
  { wardNumber: 'FBD-02', wardName: 'NIT 1 & 2 Commercial Loop', zone: 'Faridabad Zone', assignedInspector: 'Inspector Harish Bhati', roadAuthority: 'Other', activePotholes: 3 },
  { wardNumber: 'FBD-03', wardName: 'NIT 3 & 4 Residential Avenue', zone: 'Faridabad Zone', assignedInspector: 'Inspector Harish Bhati', roadAuthority: 'Other', activePotholes: 2 },
  { wardNumber: 'FBD-04', wardName: 'Bata Chowk Arterial Intersection', zone: 'Faridabad Zone', assignedInspector: 'Inspector Harish Bhati', roadAuthority: 'NHAI', activePotholes: 3 },
  { wardNumber: 'FBD-05', wardName: 'Ballabgarh Central Bus Stand Corridor', zone: 'Faridabad Zone', assignedInspector: 'Inspector Harish Bhati', roadAuthority: 'NHAI', activePotholes: 5 },
  { wardNumber: 'FBD-06', wardName: 'Badkhal Flyover Approach Road', zone: 'Faridabad Zone', assignedInspector: 'Inspector Harish Bhati', roadAuthority: 'Other', activePotholes: 4 },
  { wardNumber: 'FBD-07', wardName: 'Sector 15 & 16 Institutional Belt', zone: 'Faridabad Zone', assignedInspector: 'Inspector Harish Bhati', roadAuthority: 'Other', activePotholes: 1 },
  { wardNumber: 'FBD-08', wardName: 'Neelam Flyover & Railway Underpass', zone: 'Faridabad Zone', assignedInspector: 'Inspector Harish Bhati', roadAuthority: 'Other', activePotholes: 6 },
  { wardNumber: 'FBD-09', wardName: 'Mathura Road (NH-19 Km 24-29)', zone: 'Faridabad Zone', assignedInspector: 'Inspector Harish Bhati', roadAuthority: 'NHAI', activePotholes: 4 },
  { wardNumber: 'FBD-10', wardName: 'Greater Faridabad Neharpar Sector 81-86', zone: 'Faridabad Zone', assignedInspector: 'Inspector Harish Bhati', roadAuthority: 'Other', activePotholes: 3 },

  // 8. Sonipat Zone - 10 Wards
  { wardNumber: 'SNP-01', wardName: 'Kundli Industrial Toll Corridor', zone: 'Sonipat Zone', assignedInspector: 'Inspector Baljit Singh', roadAuthority: 'NHAI', activePotholes: 6 },
  { wardNumber: 'SNP-02', wardName: 'Rai Industrial Estate Sector Roads', zone: 'Sonipat Zone', assignedInspector: 'Inspector Baljit Singh', roadAuthority: 'Other', activePotholes: 4 },
  { wardNumber: 'SNP-03', wardName: 'Murthal GT Road Dhaba Loop (NH-44)', zone: 'Sonipat Zone', assignedInspector: 'Inspector Baljit Singh', roadAuthority: 'NHAI', activePotholes: 3 },
  { wardNumber: 'SNP-04', wardName: 'Sonipat Railway Station Link', zone: 'Sonipat Zone', assignedInspector: 'Inspector Baljit Singh', roadAuthority: 'Other', activePotholes: 5 },
  { wardNumber: 'SNP-05', wardName: 'Subhash Chowk & Civil Lines', zone: 'Sonipat Zone', assignedInspector: 'Inspector Baljit Singh', roadAuthority: 'Other', activePotholes: 2 },
  { wardNumber: 'SNP-06', wardName: 'KMP Expressway Sonipat Interchange', zone: 'Sonipat Zone', assignedInspector: 'Inspector Baljit Singh', roadAuthority: 'NHAI', activePotholes: 1 },
  { wardNumber: 'SNP-07', wardName: 'Omaxe City Arterial Sector Roads', zone: 'Sonipat Zone', assignedInspector: 'Inspector Baljit Singh', roadAuthority: 'Other', activePotholes: 2 },
  { wardNumber: 'SNP-08', wardName: 'Gohana Road Bypass Overbridge', zone: 'Sonipat Zone', assignedInspector: 'Inspector Baljit Singh', roadAuthority: 'Other', activePotholes: 4 },
  { wardNumber: 'SNP-09', wardName: 'Bahalgarh Chowk & Service Road', zone: 'Sonipat Zone', assignedInspector: 'Inspector Baljit Singh', roadAuthority: 'NHAI', activePotholes: 5 },
  { wardNumber: 'SNP-10', wardName: 'Barhi Industrial Growth Center', zone: 'Sonipat Zone', assignedInspector: 'Inspector Baljit Singh', roadAuthority: 'Other', activePotholes: 3 }
];

// Admin Assigned Inspection Routes / Tasks
export interface InspectionTask {
  id: string;
  routeName: string;
  corridorLocation: string;
  zone: string;
  assignedInspector: string;
  inspectorId: string;
  scheduledDate: string;
  scheduledTime: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  status: 'Assigned' | 'In Progress' | 'Completed' | 'Overdue';
  potholesFound?: number;
}

export const OFFICIAL_INSPECTION_TASKS: InspectionTask[] = [
  {
    id: 'TASK-NCR-101',
    routeName: 'Rohini Sector 11-18 Inner Loop Inspection',
    corridorLocation: 'Sector 14 Inner Ring to Prashant Vihar (12.4 km)',
    zone: 'North-West Zone',
    assignedInspector: 'Inspector Rajesh Kumar',
    inspectorId: 'insp-1',
    scheduledDate: '2026-11-24',
    scheduledTime: '09:00 AM',
    priority: 'high',
    status: 'In Progress',
    potholesFound: 6
  },
  {
    id: 'TASK-NCR-102',
    routeName: 'Moolchand - Lajpat Nagar Underpass Survey',
    corridorLocation: 'Ring Road Pier 40 to Ashram Flyover (8.6 km)',
    zone: 'South Zone',
    assignedInspector: 'Inspector Amit Sharma',
    inspectorId: 'insp-2',
    scheduledDate: '2026-11-24',
    scheduledTime: '10:30 AM',
    priority: 'urgent',
    status: 'In Progress',
    potholesFound: 4
  },
  {
    id: 'TASK-NCR-103',
    routeName: 'Golf Course Extension High-Speed Profiling',
    corridorLocation: 'Rapid Metro Pillar 20 to Badshahpur Chowk (14.2 km)',
    zone: 'Gurugram Zone',
    assignedInspector: 'Inspector Vikrant Yadav',
    inspectorId: 'insp-4',
    scheduledDate: '2026-11-24',
    scheduledTime: '11:00 AM',
    priority: 'urgent',
    status: 'Assigned',
    potholesFound: 0
  },
  {
    id: 'TASK-NCR-104',
    routeName: 'Noida Sector 62 & 63 Institutional Pavement Audit',
    corridorLocation: 'Electronic City Metro to NH-24 Bypass (9.1 km)',
    zone: 'Noida Zone',
    assignedInspector: 'Inspector Priya Sen',
    inspectorId: 'insp-5',
    scheduledDate: '2026-11-25',
    scheduledTime: '08:30 AM',
    priority: 'normal',
    status: 'Assigned',
    potholesFound: 0
  },
  {
    id: 'TASK-NCR-105',
    routeName: 'GT Road (NH-44) Kundli Freight Corridor Scan',
    corridorLocation: 'Delhi-Haryana Border to Murthal Flyover (18.5 km)',
    zone: 'Sonipat Zone',
    assignedInspector: 'Inspector Baljit Singh',
    inspectorId: 'insp-8',
    scheduledDate: '2026-11-23',
    scheduledTime: '02:00 PM',
    priority: 'urgent',
    status: 'Completed',
    potholesFound: 7
  }
];

export const SURVEY_VEHICLE_CONFIG = {
  vehicleRegistration: 'DL-01-MD-2026',
  vehicleModel: 'Force Traveller Mobile Inspection Unit #01',
  assignedOfficer: 'Inspector Rajesh Kumar (DL-01-MD-2026)',
  assignedArea: 'North-West Zone — Rohini & Outer Ring Road Corridor',
  currentStatus: 'Active Patrol',
  startTime: '08:30 AM IST (Today)',
  duration: '4h 45m',
  totalDistanceKm: 42.6,
  potholesLoggedToday: 18,
  ticketsGeneratedToday: 18,
  aiInferenceSpeedFps: 28.4,
  gpsSignal: 'RTK High-Precision (±0.25m)',
  routeWaypoints: [
    { lat: 28.7154, lng: 77.1322, label: 'Rohini Sector 14' },
    { lat: 28.6925, lng: 77.1518, label: 'Pitampura Outer Ring' },
    { lat: 28.6692, lng: 77.1895, label: 'Azadpur GT Karnal Bypass' },
    { lat: 28.6358, lng: 77.2245, label: 'Connaught Place Outer Circle' },
    { lat: 28.5684, lng: 77.2345, label: 'Lajpat Nagar Ring Road' },
    { lat: 28.5815, lng: 77.0592, label: 'Dwarka Sector 10 Corridor' }
  ]
};

export const REPAIR_SUPERVISOR_CONFIG = {
  unitName: 'Ward 01 Repair Unit',
  supervisorName: 'Suresh Chandra (Ward Repair Supervisor)',
  zone: 'Rohini & North-West Delhi Municipal Division',
  contactDemo: 'supervisor.ward01@mcd.gov.in',
  assignedWards: [50, 51, 52, 53, 54, 55],
  activeCrews: 3,
  equipment: ['Cold-Mix Bitumen Sprayer #2', 'Pavement Roller Unit #4', 'Infrared Asphalt Heater']
};
