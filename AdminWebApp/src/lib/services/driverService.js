
import { simulateNetworkDelay, generateId, API_BASE_URL } from './api';

const initialDriversData = [
  { 
    id: 'D001', 
    driverNo: 'DRV1001', 
    fullName: 'Mike Johnson',
    driverPhoto: 'driver_photo_mike.jpg',
    phoneNumber: '9876543210', 
    emailAddress: 'mike.j@example.com',
    gender: 'male',
    dateOfBirth: '1985-07-15',
    address: '123 Cool St, Anytown',
    aadharCard: 'aadhar_mike.pdf',
    panCard: 'pan_mike.pdf',
    drivingLicense: 'license_mike.pdf',
    paymentOption: 'bank_transfer',
    bankAccountNumber: '9876543210123',
    ifscCode: 'BANK0001234',
    upiId: '',
    status: 'Approved',
    rejectionReason: '',
    loginStatus: 'OnDuty',
    city: 'Metropolis',
    assignedVehicleType: 'Sedan',
    assignedVehicleId: 'VEH001',
    loginTime: '2025-06-20T08:00:00Z',
    currentLocation: 'Metropolis Downtown Financial District',
    currentTripType: 'Local',
    role: 'vendor_driver',
    vendorId: 'V001',
    comments: [
      { author: 'System', date: '2025-06-18T10:00:00Z', text: 'Driver profile created.' },
      { author: 'Admin', date: '2025-06-18T14:30:00Z', text: 'All documents verified and approved.' },
    ]
  },
  { 
    id: 'D002', 
    driverNo: 'DRV1002', 
    fullName: 'Sarah Williams', 
    driverPhoto: 'driver_photo_sarah.jpg',
    phoneNumber: '8765432109', 
    emailAddress: 'sarah.w@example.com',
    gender: 'female',
    dateOfBirth: '1990-02-20',
    address: '456 Nice Ave, Otherville',
    aadharCard: 'aadhar_sarah.pdf',
    panCard: '',
    drivingLicense: 'license_sarah.pdf',
    paymentOption: 'upi',
    bankAccountNumber: '',
    ifscCode: '',
    upiId: 'sarah@okupi',
    status: 'Pending',
    rejectionReason: '',
    loginStatus: 'OffDuty',
    city: 'Gotham',
    assignedVehicleType: 'N/A',
    currentTripType: 'None',
    role: 'own_driver',
    vendorId: null,
    comments: [
        { author: 'System', date: '2025-06-19T09:00:00Z', text: 'Driver profile created. Awaiting verification.' },
    ]
  },
  { 
    id: 'D003', 
    driverNo: 'DRV1003', 
    fullName: 'Peter Jones', 
    driverPhoto: null,
    phoneNumber: '7654321098', 
    emailAddress: 'peter.j@example.com',
    gender: 'male',
    dateOfBirth: '1992-11-30',
    address: '789 Main Blvd, Somecity',
    aadharCard: 'aadhar_peter.pdf',
    panCard: '',
    drivingLicense: 'license_peter.pdf',
    paymentOption: 'bank_transfer',
    bankAccountNumber: '1122334455667',
    ifscCode: 'BANK0005678',
    upiId: '',
    status: 'Rejected',
    rejectionReason: 'Aadhar card image is blurry and unreadable.',
    loginStatus: 'OffDuty',
    city: 'Somecity',
    assignedVehicleType: 'N/A',
    currentTripType: 'None',
    role: 'acting_driver',
    vendorId: null,
    comments: [
        { author: 'System', date: '2025-06-17T15:00:00Z', text: 'Driver profile created.' },
        { author: 'Admin', date: '2025-06-17T16:00:00Z', text: 'Rejection Reason: Aadhar card image is blurry and unreadable.' },
    ]
  },
  { 
    id: 'D004', 
    driverNo: 'DRV1004', 
    fullName: 'Emily Brown', 
    driverPhoto: 'driver_photo_emily.jpg',
    phoneNumber: '6543210987', 
    emailAddress: 'emily.b@example.com',
    gender: 'female',
    dateOfBirth: '1995-04-10',
    address: '321 Side St, Newplace',
    aadharCard: '',
    panCard: 'pan_emily.pdf',
    drivingLicense: 'license_emily.pdf',
    paymentOption: 'upi',
    bankAccountNumber: '',
    ifscCode: '',
    upiId: 'emilyb@okupi',
    status: 'Pending',
    rejectionReason: '',
    loginStatus: 'OffDuty',
    city: 'Newplace',
    assignedVehicleType: 'N/A',
    currentTripType: 'None',
    role: 'own_driver',
    vendorId: null,
    comments: [
       { author: 'System', date: '2025-06-20T11:00:00Z', text: 'Driver profile created. Awaiting verification.' },
    ]
  },
    { 
    id: 'D005', 
    driverNo: 'DRV1005', 
    fullName: 'David Lee',
    driverPhoto: 'driver_photo_david.jpg',
    phoneNumber: '5432109876', 
    emailAddress: 'david.l@example.com',
    gender: 'male',
    dateOfBirth: '1988-03-25',
    address: '555 Central Plaza, Metropolis',
    aadharCard: 'aadhar_david.pdf',
    panCard: 'pan_david.pdf',
    drivingLicense: 'license_david.pdf',
    paymentOption: 'bank_transfer',
    bankAccountNumber: '5566778899001',
    ifscCode: 'BANK0009876',
    upiId: '',
    status: 'Approved',
    rejectionReason: '',
    loginStatus: 'OnDuty',
    city: 'Metropolis',
    assignedVehicleType: 'SUV',
    assignedVehicleId: 'VEH002',
    loginTime: '2025-06-20T09:15:00Z',
    currentLocation: 'Near Metropolis Bay Bridge',
    currentTripType: 'Outstation',
    role: 'vendor_driver',
    vendorId: 'V002',
    comments: [
      { author: 'System', date: '2025-06-19T11:00:00Z', text: 'Driver profile created.' },
      { author: 'Admin', date: '2025-06-19T12:00:00Z', text: 'Approved.' },
    ]
  },
  { 
    id: 'D006', 
    driverNo: 'DRV1006', 
    fullName: 'Jessica Miller',
    driverPhoto: 'driver_photo_jessica.jpg',
    phoneNumber: '4321098765', 
    emailAddress: 'jessica.m@example.com',
    gender: 'female',
    dateOfBirth: '1993-09-05',
    address: '888 Broadway, Gotham',
    aadharCard: 'aadhar_jessica.pdf',
    panCard: 'pan_jessica.pdf',
    drivingLicense: 'license_jessica.pdf',
    paymentOption: 'upi',
    bankAccountNumber: '',
    ifscCode: '',
    upiId: 'jessicam@okupi',
    status: 'Approved',
    rejectionReason: '',
    loginStatus: 'OnDuty',
    city: 'Gotham',
    assignedVehicleType: 'Hatchback',
    assignedVehicleId: 'VEH004',
    loginTime: '2025-06-20T07:30:00Z',
    currentLocation: 'Gotham Industrial Area',
    currentTripType: 'None',
    role: 'acting_driver',
    vendorId: null,
    comments: [
      { author: 'System', date: '2025-06-20T08:00:00Z', text: 'Driver profile created.' },
      { author: 'Admin', date: '2025-06-20T09:30:00Z', text: 'Approved.' },
    ]
  },
  { 
    id: 'D007', 
    driverNo: 'DRV1007', 
    fullName: 'John Doe',
    driverPhoto: 'driver_photo_johndoe.jpg',
    phoneNumber: '1234567890', 
    emailAddress: 'john.doe@example.com',
    gender: 'male',
    dateOfBirth: '1980-01-15',
    address: '123 Main St',
    aadharCard: 'aadhar_john.pdf',
    panCard: 'pan_john.pdf',
    drivingLicense: 'license_john.pdf',
    paymentOption: 'bank_transfer',
    bankAccountNumber: '1234567890123',
    ifscCode: 'BANK0001111',
    upiId: '',
    status: 'Approved',
    rejectionReason: '',
    loginStatus: 'OnDuty',
    city: 'Metropolis',
    assignedVehicleType: 'Hatchback',
    assignedVehicleId: 'VEH005',
    loginTime: '2025-06-20T10:05:00Z',
    currentLocation: 'Central Park, Metropolis',
    currentTripType: 'Local',
    role: 'vendor_driver',
    vendorId: 'V001',
    comments: [
      { author: 'System', date: '2025-06-21T08:00:00Z', text: 'Driver profile created.' },
      { author: 'Admin', date: '2025-06-21T09:30:00Z', text: 'Approved.' },
    ]
  },
  { id: 'D008', driverNo: 'DRV1008', fullName: 'Chris Green', phoneNumber: '1112223334', city: 'Metropolis', assignedVehicleType: 'Sedan', status: 'Pending', loginStatus: 'OffDuty', role: 'acting_driver', vendorId: null },
  { id: 'D009', driverNo: 'DRV1009', fullName: 'Patricia White', phoneNumber: '2223334445', status: 'Approved', loginStatus: 'OnDuty', city: 'Gotham', assignedVehicleType: 'Sedan', assignedVehicleId: 'VEH008', loginTime: '2025-06-20T08:45:00Z', currentLocation: 'Uptown Gotham', role: 'own_driver', vendorId: 'V006' },
  { id: 'D010', driverNo: 'DRV1010', fullName: 'Daniel Black', phoneNumber: '3334445556', city: 'Metropolis', assignedVehicleType: 'SUV', status: 'Rejected', rejectionReason: 'Invalid license', loginStatus: 'OffDuty', role: 'acting_driver', vendorId: null },
  { id: 'D011', driverNo: 'DRV1011', fullName: 'Linda Blue', phoneNumber: '4445556667', city: 'Gotham', assignedVehicleType: 'Hatchback', status: 'Pending', loginStatus: 'OffDuty', role: 'own_driver', vendorId: null },
  { id: 'D012', driverNo: 'DRV1012', fullName: 'James Yellow', phoneNumber: '5556667778', status: 'Approved', loginStatus: 'OnDuty', city: 'City I', assignedVehicleType: 'Sedan', assignedVehicleId: 'VEH006', loginTime: '2025-06-20T06:50:00Z', currentLocation: 'City I, Waterfront', role: 'vendor_driver', vendorId: 'V004' },
  { id: 'D013', driverNo: 'DRV1013', fullName: 'Barbara Purple', phoneNumber: '6667778889', city: 'City K', assignedVehicleType: 'SUV', status: 'Pending', loginStatus: 'OffDuty', role: 'acting_driver', vendorId: null },
  { id: 'D014', driverNo: 'DRV1014', fullName: 'Robert Orange', phoneNumber: '7778889990', status: 'Approved', loginStatus: 'OffDuty', city: 'Newplace', assignedVehicleType: 'Sedan', role: 'own_driver', vendorId: 'V009' },
  { id: 'D015', driverNo: 'DRV1015', fullName: 'Mary Pink', phoneNumber: '8889990001', city: 'City A', assignedVehicleType: 'SUV', status: 'Rejected', rejectionReason: 'Incomplete documents', loginStatus: 'OffDuty', role: 'acting_driver', vendorId: null },
  { id: 'D016', driverNo: 'DRV1016', fullName: 'Michael Brown', phoneNumber: '9990001112', city: 'City C', assignedVehicleType: 'Hatchback', status: 'Pending', loginStatus: 'OffDuty', role: 'own_driver', vendorId: null },
  { id: 'D017', driverNo: 'DRV1017', fullName: 'Jennifer Grey', phoneNumber: '0001112223', status: 'Approved', loginStatus: 'OnDuty', city: 'City K', assignedVehicleType: 'SUV', assignedVehicleId: 'VEH007', loginTime: '2025-06-20T11:00:00Z', currentLocation: 'Hilltop Drive, City L', role: 'vendor_driver', vendorId: 'V005' },
];

let driversDB = [...initialDriversData];

export const driverService = {
  async getAll() {
    await simulateNetworkDelay();
    console.log(`GET ${API_BASE_URL}/drivers - Fetching all drivers`);
    return [...driversDB];
  },
  async getPaginated({ page = 1, limit = 10, filter = {} }) {
    await simulateNetworkDelay();
    console.log(`GET ${API_BASE_URL}/drivers - Fetching page ${page} with limit ${limit} and filter`, filter);
    
    let filteredDB = [...driversDB];
    
    if (filter.status && filter.status !== 'all') {
      filteredDB = filteredDB.filter(d => d.status.toLowerCase() === filter.status);
    }
    
    if (filter.driverType && filter.driverType !== 'all') {
      filteredDB = filteredDB.filter(d => d.role === filter.driverType);
    }
    
    if (filter.searchTerm && filter.searchType === 'phoneNumber') {
      filteredDB = filteredDB.filter(d => d.phoneNumber && d.phoneNumber.includes(filter.searchTerm));
    }
    
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedData = filteredDB.slice(start, end);
    
    return {
      data: paginatedData,
      total: filteredDB.length,
      hasMore: end < filteredDB.length,
    };
  },
  async getById(id) {
    await simulateNetworkDelay();
    console.log(`GET ${API_BASE_URL}/drivers/${id} - Fetching driver by ID`);
    const driver = driversDB.find(d => d.id === id);
    if (!driver) throw new Error('Driver not found');
    return { ...driver };
  },
  async create(driverData) {
    await simulateNetworkDelay();
    const newDriver = { 
      ...driverData, 
      id: generateId('D'), 
      driverNo: driverData.driverNo || generateId('DRV'),
      status: 'Pending',
      rejectionReason: '',
      loginStatus: 'OffDuty',
      city: driverData.city || 'N/A',
      assignedVehicleType: 'N/A',
      currentTripType: 'None',
      role: driverData.role || 'acting_driver',
      vendorId: driverData.vendorId || null,
      comments: [{ author: 'System', date: new Date().toISOString(), text: 'Driver profile created. Awaiting verification.' }]
    };
    driversDB.push(newDriver);
    console.log(`POST ${API_BASE_URL}/drivers - Created driver:`, newDriver);
    return { ...newDriver };
  },
  async update(id, updatedData) {
    await simulateNetworkDelay();
    const index = driversDB.findIndex(d => d.id === id);
    if (index === -1) throw new Error('Driver not found for update');
    driversDB[index] = { ...driversDB[index], ...updatedData };
    console.log(`PUT ${API_BASE_URL}/drivers/${id} - Updated driver:`, driversDB[index]);
    return { ...driversDB[index] };
  },
  async delete(id) {
    await simulateNetworkDelay();
    const initialLength = driversDB.length;
    driversDB = driversDB.filter(d => d.id !== id);
    if (driversDB.length === initialLength) throw new Error('Driver not found for deletion');
    console.log(`DELETE ${API_BASE_URL}/drivers/${id} - Deleted driver`);
    return { message: 'Driver deleted successfully' };
  },
  async updateStatus(id, status, rejectionReason = '') {
    await simulateNetworkDelay();
    const index = driversDB.findIndex(d => d.id === id);
    if (index === -1) throw new Error('Driver not found for status update');
    
    driversDB[index].status = status;
    driversDB[index].rejectionReason = status === 'Rejected' ? rejectionReason : '';

    const commentText = status === 'Approved' 
      ? 'Driver has been approved.' 
      : `Rejection Reason: ${rejectionReason}`;

    if (status === 'Rejected' && rejectionReason) {
      this.addComment(id, commentText);
    } else if (status === 'Approved') {
      this.addComment(id, commentText);
    }

    console.log(`PATCH ${API_BASE_URL}/drivers/${id}/status - Updated status to ${status}`);
    return { ...driversDB[index] };
  },
  async addComment(driverId, commentText) {
    await simulateNetworkDelay();
    const index = driversDB.findIndex(d => d.id === driverId);
    if (index === -1) throw new Error('Driver not found for adding comment');

    const newComment = {
      author: 'Admin',
      date: new Date().toISOString(),
      text: commentText,
    };

    if (!driversDB[index].comments) {
      driversDB[index].comments = [];
    }
    
    driversDB[index].comments.push(newComment);
    console.log(`POST ${API_BASE_URL}/drivers/${driverId}/comments - Added comment`);
    return { ...driversDB[index] };
  },
};
