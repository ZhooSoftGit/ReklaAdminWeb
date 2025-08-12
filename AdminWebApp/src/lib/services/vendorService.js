
import { simulateNetworkDelay, generateId, API_BASE_URL } from './api';

const initialVendorsData = [
  { 
    id: 'V001', vendorId: 'VDR-ABC123', fullName: 'John Doe', phoneNumber: '1234567890', 
    emailAddress: 'john.doe@example.com', gender: 'male', dateOfBirth: '1980-01-15', 
    address: '123 Main St', city: 'Metropolis', pincode: '12345',
    aadharCard: 'aadhar_john.pdf', panCard: 'pan_john.pdf', gstInfo: 'GSTIN12345', 
    status: 'Approved', rejectionReason: '',
    comments: [{ author: 'Admin', date: '2025-06-18T14:30:00Z', text: 'All documents verified and approved.' }]
  },
  { 
    id: 'V002', vendorId: 'VDR-DEF456', fullName: 'Jane Smith', phoneNumber: '0987654321', 
    emailAddress: 'jane.smith@example.com', gender: 'female', dateOfBirth: '1992-05-20', 
    address: '456 Oak Ave', city: 'Gotham', pincode: '54321',
    aadharCard: 'aadhar_jane.pdf', panCard: '', gstInfo: '', 
    status: 'Pending', rejectionReason: '',
    comments: [{ author: 'System', date: '2025-06-19T09:00:00Z', text: 'Vendor registration submitted. Awaiting verification.' }]
  },
  { 
    id: 'V003', vendorId: 'VDR-GHI789', fullName: 'Sam Wilson', phoneNumber: '1122334455', 
    emailAddress: 'sam.wilson@example.com', gender: 'male', dateOfBirth: '1988-11-30', 
    address: '789 Pine Ln', city: 'Star City', pincode: '67890',
    aadharCard: 'aadhar_sam.pdf', panCard: 'pan_sam.pdf', gstInfo: 'GSTIN67890', 
    status: 'Rejected', rejectionReason: 'PAN card details do not match the provided name.',
    comments: [{ author: 'Admin', date: '2025-06-17T16:00:00Z', text: 'Rejection Reason: PAN card details do not match the provided name.' }]
  },
  { id: 'V004', vendorId: 'VDR-JKL012', fullName: 'Vendor Alpha', phoneNumber: '1231231234', status: 'Approved' },
  { id: 'V005', vendorId: 'VDR-MNO345', fullName: 'Vendor Bravo', phoneNumber: '2342342345', status: 'Pending' },
  { id: 'V006', vendorId: 'VDR-PQR678', fullName: 'Vendor Charlie', phoneNumber: '3453453456', status: 'Approved' },
  { id: 'V007', vendorId: 'VDR-STU901', fullName: 'Vendor Delta', phoneNumber: '4564564567', status: 'Rejected', rejectionReason: 'Address not verified' },
  { id: 'V008', vendorId: 'VDR-VWX234', fullName: 'Vendor Echo', phoneNumber: '5675675678', status: 'Pending' },
  { id: 'V009', vendorId: 'VDR-YZA567', fullName: 'Vendor Foxtrot', phoneNumber: '6786786789', status: 'Approved' },
  { id: 'V010', vendorId: 'VDR-BCD890', fullName: 'Vendor Golf', phoneNumber: '7897897890', status: 'Pending' },
  { id: 'V011', vendorId: 'VDR-EFG123', fullName: 'Vendor Hotel', phoneNumber: '8908908901', status: 'Approved' },
  { id: 'V012', vendorId: 'VDR-HIJ456', fullName: 'Vendor India', phoneNumber: '9019019012', status: 'Pending' },
];

let vendorsDB = [...initialVendorsData];

export const vendorService = {
  async getAll() {
    await simulateNetworkDelay();
    console.log(`GET ${API_BASE_URL}/vendors - Fetching all vendors`);
    return [...vendorsDB];
  },
  async searchByNameOrPhone(searchTerm) {
    await simulateNetworkDelay(300);
    if (!searchTerm) return [];
    const lowercasedTerm = searchTerm.toLowerCase();
    return vendorsDB.filter(vendor => 
      vendor.fullName.toLowerCase().includes(lowercasedTerm) ||
      vendor.phoneNumber.includes(lowercasedTerm)
    );
  },
  async getPaginated({ page = 1, limit = 10, filter = {} }) {
    await simulateNetworkDelay();
    console.log(`GET ${API_BASE_URL}/vendors - Fetching page ${page} with limit ${limit} and filter`, filter);
    
    let filteredDB = [...vendorsDB];
    
    if (filter.status && filter.status !== 'all') {
      filteredDB = filteredDB.filter(v => v.status.toLowerCase() === filter.status);
    }

    if (filter.searchTerm && filter.searchType === 'phoneNumber') {
      filteredDB = filteredDB.filter(v => v.phoneNumber && v.phoneNumber.includes(filter.searchTerm));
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
    console.log(`GET ${API_BASE_URL}/vendors/${id} - Fetching vendor by ID`);
    const vendor = vendorsDB.find(v => v.id === id);
    if (!vendor) throw new Error('Vendor not found');
    return { ...vendor };
  },
  async create(vendorData) {
    await simulateNetworkDelay();
    const newVendor = { 
      ...vendorData, 
      id: generateId('V'), 
      vendorId: generateId('VDR-'), 
      status: 'Pending', 
      rejectionReason: '',
      comments: [{ author: 'System', date: new Date().toISOString(), text: 'Vendor registration submitted. Awaiting verification.' }]
    };
    vendorsDB.push(newVendor);
    console.log(`POST ${API_BASE_URL}/vendors - Created vendor:`, newVendor);
    return { ...newVendor };
  },
  async update(id, updatedData) {
    await simulateNetworkDelay();
    const index = vendorsDB.findIndex(v => v.id === id);
    if (index === -1) throw new Error('Vendor not found for update');
    vendorsDB[index] = { ...vendorsDB[index], ...updatedData };
    console.log(`PUT ${API_BASE_URL}/vendors/${id} - Updated vendor:`, vendorsDB[index]);
    return { ...vendorsDB[index] };
  },
  async delete(id) {
    await simulateNetworkDelay();
    const initialLength = vendorsDB.length;
    vendorsDB = vendorsDB.filter(v => v.id !== id);
    if (vendorsDB.length === initialLength) throw new Error('Vendor not found for deletion');
    console.log(`DELETE ${API_BASE_URL}/vendors/${id} - Deleted vendor`);
    return { message: 'Vendor deleted successfully' };
  },
  async updateStatus(id, status, rejectionReason = '') {
    await simulateNetworkDelay();
    const index = vendorsDB.findIndex(v => v.id === id);
    if (index === -1) throw new Error('Vendor not found for status update');
    
    vendorsDB[index].status = status;
    vendorsDB[index].rejectionReason = status === 'Rejected' ? rejectionReason : '';

    const commentText = status === 'Approved' 
      ? 'Vendor has been approved.' 
      : `Rejection Reason: ${rejectionReason}`;

    if (status === 'Rejected' && rejectionReason) {
      this.addComment(id, commentText);
    } else if (status === 'Approved') {
      this.addComment(id, commentText);
    }
    
    console.log(`PATCH ${API_BASE_URL}/vendors/${id}/status - Updated status to ${status}`);
    return { ...vendorsDB[index] };
  },
  async addComment(vendorId, commentText) {
    await simulateNetworkDelay();
    const index = vendorsDB.findIndex(v => v.id === vendorId);
    if (index === -1) throw new Error('Vendor not found for adding comment');

    const newComment = {
      author: 'Admin',
      date: new Date().toISOString(),
      text: commentText,
    };
    
    if (!vendorsDB[index].comments) {
        vendorsDB[index].comments = [];
    }
    
    vendorsDB[index].comments.push(newComment);
    console.log(`POST ${API_BASE_URL}/vendors/${vendorId}/comments - Added comment`);
    return { ...vendorsDB[index] };
  },
};
