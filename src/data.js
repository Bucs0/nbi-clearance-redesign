// Mock data for the prototype. Branch names are illustrative; slot counts are generated.

export const BRANCHES = [
  { id: 'bacoor', name: 'SM City Bacoor Satellite', address: 'SM City Bacoor, Aguinaldo Hwy, Bacoor, Cavite', city: 'Bacoor', lat: 14.4446, lng: 120.9511 },
  { id: 'imus', name: 'Imus City Satellite', address: 'Imus City Hall Complex, Imus, Cavite', city: 'Imus', lat: 14.4297, lng: 120.9367 },
  { id: 'dasma', name: 'Dasmariñas Satellite', address: 'SM City Dasmariñas, Governor\'s Dr, Dasmariñas, Cavite', city: 'Dasmariñas', lat: 14.3013, lng: 120.9559 },
  { id: 'molino', name: 'Molino Satellite', address: 'Vista Mall Molino, Bacoor, Cavite', city: 'Bacoor', lat: 14.3901, lng: 120.9778 },
  { id: 'trece', name: 'Trece Martires Satellite', address: 'Provincial Capitol Compound, Trece Martires, Cavite', city: 'Trece Martires', lat: 14.2829, lng: 120.8686 },
  { id: 'lp', name: 'Las Piñas Satellite', address: 'SM Southmall, Alabang–Zapote Rd, Las Piñas', city: 'Las Piñas', lat: 14.4334, lng: 121.0107 },
  { id: 'paranaque', name: 'Parañaque Satellite', address: 'SM City Sucat, Parañaque', city: 'Parañaque', lat: 14.4626, lng: 121.0473 },
  { id: 'moa', name: 'Pasay (Mall of Asia) Satellite', address: 'SM Mall of Asia, Pasay', city: 'Pasay', lat: 14.5352, lng: 120.9822 },
  { id: 'main', name: 'Clearance Center – U.N. Avenue (Main)', address: 'Taft Ave cor. U.N. Ave, Ermita, Manila', city: 'Manila', lat: 14.5826, lng: 120.9846 },
  { id: 'robinsons', name: 'Robinsons Place Manila Satellite', address: 'Robinsons Place, Ermita, Manila', city: 'Manila', lat: 14.5764, lng: 120.9830 },
  { id: 'cubao', name: 'Araneta Center Cubao Satellite', address: 'Ali Mall, Cubao, Quezon City', city: 'Quezon City', lat: 14.6206, lng: 121.0546 },
  { id: 'calamba', name: 'Calamba Satellite', address: 'SM City Calamba, Laguna', city: 'Calamba', lat: 14.2036, lng: 121.1561 },
  { id: 'sta-rosa', name: 'Santa Rosa Satellite', address: 'Paseo de Santa Rosa, Laguna', city: 'Santa Rosa', lat: 14.2878, lng: 121.0838 },
  { id: 'alabang', name: 'Alabang Satellite', address: 'Festival Mall, Alabang, Muntinlupa', city: 'Muntinlupa', lat: 14.4170, lng: 121.0398 },
  { id: 'tagaytay', name: 'Tagaytay Satellite', address: 'Tagaytay City Hall, Cavite', city: 'Tagaytay', lat: 14.1153, lng: 120.9621 },
];

// Approximate city centers used to compute distance from the applicant's address.
export const CITY_COORDS = {
  bacoor: [14.4590, 120.9570], imus: [14.4297, 120.9367], dasmarinas: [14.3294, 120.9367],
  'general trias': [14.3869, 120.8817], kawit: [14.4448, 120.9036], 'trece martires': [14.2829, 120.8686],
  tagaytay: [14.1153, 120.9621], 'las pinas': [14.4500, 120.9830], paranaque: [14.4793, 121.0198],
  pasay: [14.5378, 121.0014], manila: [14.5995, 120.9842], 'quezon city': [14.6760, 121.0437],
  makati: [14.5547, 121.0244], muntinlupa: [14.4081, 121.0415], calamba: [14.2117, 121.1653],
  'santa rosa': [14.3122, 121.1114], cavite: [14.4791, 120.8970],
};

export const CITIES = [
  'Bacoor', 'Imus', 'Dasmariñas', 'General Trias', 'Kawit', 'Trece Martires', 'Tagaytay', 'Cavite City',
  'Las Piñas', 'Parañaque', 'Pasay', 'Manila', 'Quezon City', 'Makati', 'Muntinlupa', 'Calamba', 'Santa Rosa',
  'Cebu City', 'Davao City', 'Iloilo City', 'Baguio', 'Batangas City', 'Lipa', 'Antipolo', 'Caloocan', 'Pasig', 'Taguig', 'Valenzuela', 'Malolos', 'San Fernando',
];

export const PURPOSES = [
  'Local employment', 'Travel abroad', 'Business / permit', 'School requirement', 'Firearms license',
  'Government requirement', 'Visa application', 'Other',
];

export const ID_TYPES = [
  'PhilSys National ID', 'Passport', "Driver's License", 'UMID', 'Postal ID', 'PRC ID',
  "Voter's ID / Certificate", 'Senior Citizen ID', 'School ID (with registration form)',
];

export const CHANNELS = [
  { id: 'gcash', name: 'GCash', kind: 'E-wallet', kindFil: 'E-wallet', fee: 25, status: 'ok', how: 'Opens GCash. Pay right away: confirmed in about 1 minute.', howFil: 'Bubuksan ang GCash. Magbayad agad: makukumpirma sa loob ng mga 1 minuto.', instant: true },
  { id: 'maya', name: 'Maya', kind: 'E-wallet', kindFil: 'E-wallet', fee: 25, status: 'ok', how: 'Opens Maya. Pay right away: confirmed in about 1 minute.', howFil: 'Bubuksan ang Maya. Magbayad agad: makukumpirma sa loob ng mga 1 minuto.', instant: true },
  { id: 'card', name: 'Credit / debit card', kind: 'Card', kindFil: 'Card', fee: 30, status: 'ok', how: 'Pay by Visa or Mastercard on a secure page.', howFil: 'Magbayad gamit ang Visa o Mastercard sa ligtas na pahina.', instant: true },
  { id: 'online-bank', name: 'Online banking', kind: 'Bank', kindFil: 'Bangko', fee: 25, status: 'maintenance', how: 'Pay from your bank app using the reference number.', howFil: 'Magbayad sa iyong bank app gamit ang reference number.', back: 'Back 6:00 PM today', backFil: 'Babalik mamayang 6:00 PM' },
  { id: '711', name: '7-Eleven', kind: 'Over the counter', kindFil: 'Sa counter', fee: 25, status: 'ok', how: 'Show the reference number at any 7-Eleven cashier.', howFil: 'Ipakita ang reference number sa kahit anong cashier ng 7-Eleven.' },
  { id: 'bayad', name: 'Bayad Center', kind: 'Over the counter', kindFil: 'Sa counter', fee: 25, status: 'ok', how: 'Pay at any Bayad Center outlet or the Bayad app.', howFil: 'Magbayad sa kahit anong Bayad Center o sa Bayad app.' },
  { id: 'ecpay', name: 'ECPay partner outlets', kind: 'Over the counter', kindFil: 'Sa counter', fee: 25, status: 'maintenance', how: 'Pay at ECPay partner stores.', howFil: 'Magbayad sa mga partner store ng ECPay.', back: 'Back tomorrow', backFil: 'Babalik bukas' },
  { id: 'otc-bank', name: 'Bank over the counter', kind: 'Over the counter', kindFil: 'Sa counter', fee: 25, status: 'ok', how: 'Pay cash at BDO, BPI, Landbank, Metrobank and other partner banks.', howFil: 'Magbayad ng cash sa BDO, BPI, Landbank, Metrobank at iba pang partner na bangko.' },
];

export const CLEARANCE_FEE = 130;

export const localISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const seeded = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return () => ((h = (h * 1103515245 + 12345) >>> 0) / 2 ** 32); };

// Slots per branch for the next 10 working days.
export function slotsFor(branchId, days = 10) {
  const rnd = seeded(branchId);
  const out = [];
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  while (out.length < days) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) continue; // closed Sundays
    const busy = branchId === 'main' || branchId === 'robinsons' ? 0.25 : branchId === 'bacoor' ? 0.4 : 1;
    const am = Math.max(0, Math.round(rnd() * 90 * busy - (out.length < 2 ? 25 : 0)));
    const pm = Math.max(0, Math.round(rnd() * 90 * busy - (out.length < 1 ? 30 : 0)));
    out.push({ date: localISO(d), am, pm });
  }
  return out;
}

export function fmtDate(iso, opts = { weekday: 'short', month: 'short', day: 'numeric' }, lang = 'en') {
  return new Date(iso + 'T00:00:00').toLocaleDateString(lang === 'fil' ? 'fil-PH' : 'en-PH', opts);
}

export const SAMPLE_PROFILE = {
  firstName: 'Juan Jr',
  middleName: 'D.',
  noMiddleName: false,
  lastName: 'Dela Cruz',
  suffix: '',
  sex: 'Male',
  civilStatus: 'Single',
  birthDate: '2003-08-14',
  birthPlace: 'Bacoor, Cavitee',
  citizenship: 'Filipino',
  street: 'Blk 4 Lot 12 Mabuhay St',
  barangay: 'Molino III',
  city: 'Bacoor',
  province: 'Cavite',
  zip: '4102',
  mobile: '09171234567',
  fatherName: 'Pedro Santos',
  fatherUnknown: false,
  fatherBirthPlace: 'Imus, Cavite',
  motherName: 'Maria Dimagiba',
  motherBirthPlace: 'Bacoor, Cavite',
  education: 'College level',
  occupation: 'Student',
  religion: 'Roman Catholic',
  heightCm: '5.7',
  weightKg: '62',
  complexion: 'Medium',
  marks: '',
  idType: 'PhilSys National ID',
  idNumber: '1234-5678-9012-3456',
  purpose: 'Local employment',
};
