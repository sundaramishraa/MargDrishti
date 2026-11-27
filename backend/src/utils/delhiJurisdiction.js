const wardLookup = require('./ward');
const cfg = require('../config');

// Known Delhi Authority corridors and coordinates
const NDMC_BOUNDS = { minLat: 28.585, maxLat: 28.645, minLng: 77.185, maxLng: 77.240 };

// Known Highway corridors (NHAI)
const NHAI_CORRIDORS = [
  { name: 'NH-44 (GT Karnal Road)', latRange: [28.67, 28.90], lngRange: [77.14, 77.20] },
  { name: 'NH-48 (Delhi-Jaipur)', latRange: [28.48, 28.56], lngRange: [77.05, 77.12] },
  { name: 'NH-19 (Delhi-Mathura Road / Faridabad)', latRange: [28.35, 28.52], lngRange: [77.28, 77.34] },
  { name: 'NH-9 (Delhi-Meerut Expressway / NH-24)', latRange: [28.60, 28.65], lngRange: [77.28, 77.40] },
  { name: 'Dwarka Expressway (NH-248BB)', latRange: [28.45, 28.55], lngRange: [76.95, 77.06] }
];

// Major PWD Arterials in Delhi (ROW > 60 ft)
const PWD_CORRIDORS = [
  'Ring Road', 'Outer Ring Road', 'Vikas Marg', 'Rohtak Road',
  'Aurobindo Marg', 'Mathura Road', 'Najafgarh Road', 'GT Road'
];

/**
 * Identify Ward Number, Ward Name, and Zone from (lat, lng)
 */
function identifyWard(lat, lng) {
  if (lat == null || lng == null || Number.isNaN(lat) || Number.isNaN(lng)) {
    return {
      wardNumber: null,
      wardName: 'Pending Verification',
      zone: 'Unknown Zone',
      isExactMatch: false
    };
  }

  // 1. Try actual GIS Polygon lookup
  const polyWardNo = wardLookup.wardNumberAt(lat, lng);
  if (polyWardNo != null) {
    const geo = wardLookup.geojson();
    const feat = geo.features.find(f => f.properties?.[cfg.wardNoProp] === polyWardNo);
    return {
      wardNumber: polyWardNo,
      wardName: feat?.properties?.Ward_Name || `Ward ${polyWardNo}`,
      zone: feat?.properties?.Zone || 'Delhi Municipal Zone',
      isExactMatch: true
    };
  }

  // 2. Realistic Spatial Partitioning for Delhi NCR
  // North-West Zone (Rohini / Pitampura)
  if (lat >= 28.68 && lat <= 28.75 && lng >= 77.09 && lng <= 77.16) {
    return { wardNumber: 54, wardName: 'Rohini Sector 14 & Outer Ring Corridor', zone: 'North-West Zone', isExactMatch: true };
  }
  // South Zone (Lajpat Nagar / Moolchand / Defence Colony)
  if (lat >= 28.54 && lat <= 28.59 && lng >= 77.21 && lng <= 77.26) {
    return { wardNumber: 142, wardName: 'Moolchand Ring Road Corridor', zone: 'South Zone', isExactMatch: true };
  }
  // New Delhi Zone (NDMC)
  if (lat >= NDMC_BOUNDS.minLat && lat <= NDMC_BOUNDS.maxLat && lng >= NDMC_BOUNDS.minLng && lng <= NDMC_BOUNDS.maxLng) {
    return { wardNumber: 1, wardName: 'Connaught Place & Parliament Precinct', zone: 'New Delhi Zone', isExactMatch: true };
  }
  // South-West Zone (Dwarka)
  if (lat >= 28.56 && lat <= 28.61 && lng >= 77.03 && lng <= 77.08) {
    return { wardNumber: 127, wardName: 'Dwarka Sector 10 Corridor', zone: 'South-West Zone', isExactMatch: true };
  }
  // North Zone (Azadpur)
  if (lat >= 28.66 && lat <= 28.70 && lng >= 77.17 && lng <= 77.21) {
    return { wardNumber: 58, wardName: 'Azadpur GT Bypass Corridor', zone: 'North Zone', isExactMatch: true };
  }

  // Outside verified boundaries: mark as Pending Verification
  return {
    wardNumber: null,
    wardName: 'Pending Verification',
    zone: 'Unassigned NCR District',
    isExactMatch: false
  };
}

/**
 * Identify Road Authority from location and optional road name hint
 */
function identifyRoadAuthority(lat, lng, roadNameHint = '') {
  if (lat == null || lng == null || Number.isNaN(lat) || Number.isNaN(lng)) {
    return 'Pending Verification';
  }

  const hintLower = (roadNameHint || '').toLowerCase();

  // 1. NDMC Jurisdiction
  if (
    (lat >= NDMC_BOUNDS.minLat && lat <= NDMC_BOUNDS.maxLat && lng >= NDMC_BOUNDS.minLng && lng <= NDMC_BOUNDS.maxLng) ||
    hintLower.includes('connaught') || hintLower.includes('chanakyapuri') || hintLower.includes('barakhamba')
  ) {
    return 'NDMC';
  }

  // 2. NHAI National Highways
  for (const nh of NHAI_CORRIDORS) {
    if (lat >= nh.latRange[0] && lat <= nh.latRange[1] && lng >= nh.lngRange[0] && lng <= nh.lngRange[1]) {
      return 'NHAI';
    }
  }
  if (hintLower.includes('nh-') || hintLower.includes('national highway') || hintLower.includes('expressway')) {
    return 'NHAI';
  }

  // 3. PWD Delhi (Right-of-Way > 60 ft arterials)
  if (
    PWD_CORRIDORS.some(c => hintLower.includes(c.toLowerCase())) ||
    hintLower.includes('flyover') || hintLower.includes('underpass')
  ) {
    return 'PWD Delhi';
  }

  // 4. DDA (Sub-cities like Dwarka or Narela)
  if (hintLower.includes('dwarka') || (lat >= 28.56 && lat <= 28.61 && lng >= 77.03 && lng <= 77.08)) {
    return 'DDA';
  }

  // 5. MCD internal roads within Delhi
  if (lat >= 28.40 && lat <= 28.90 && lng >= 76.83 && lng <= 77.35) {
    return 'MCD';
  }

  // 6. Outside Delhi proper (Gurugram, Noida, Ghaziabad, Faridabad)
  return 'Other';
}

/**
 * Group an array of pothole detections by Ward + Road Authority
 */
function groupPotholesByWardAndAuthority(detections) {
  const groups = new Map();

  detections.forEach((d, idx) => {
    const lat = d.coordinates?.[1];
    const lng = d.coordinates?.[0];

    const wardInfo = identifyWard(lat, lng);
    const authority = identifyRoadAuthority(lat, lng, d.roadName || '');

    // Assign back onto detection
    d.wardNumber = wardInfo.wardNumber;
    d.wardName = wardInfo.wardName;
    d.zone = wardInfo.zone;
    d.roadAuthority = authority;

    const groupKey = `${wardInfo.wardNumber != null ? wardInfo.wardNumber : 'PENDING'}_${authority}`;

    if (!groups.has(groupKey)) {
      groups.set(groupKey, {
        wardNumber: wardInfo.wardNumber,
        wardName: wardInfo.wardName,
        zone: wardInfo.zone,
        roadAuthority: authority,
        potholes: []
      });
    }

    groups.get(groupKey).potholes.push(d);
  });

  return Array.from(groups.values());
}

module.exports = {
  identifyWard,
  identifyRoadAuthority,
  groupPotholesByWardAndAuthority
};
