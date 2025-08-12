import { simulateNetworkDelay, generateId, API_BASE_URL } from './api';

const initialSparPartsShopsData = [
  { 
    id: 'SPP001', 
    shopId: 'SPP001',
    shopName: 'Auto Parts Central', 
    city: 'Miami', 
    sparPartsDetails: 'Wide range of OEM parts for cars and trucks.', 
    phoneNumber: '305-555-0101', 
    status: 'Approved',
    fullName: 'Alex Owner', 
    emailAddress: 'alex@autopartscentral.com',
    gender: 'male',
    dateOfBirth: '1982-11-23',
    address: '305 Parts Ave, Miami',
    vehicleTypeForParts: 'Cars, Trucks',
    aadharCard: 'shop_owner_aadhar_alex.pdf',
    panCard: 'shop_pan_alex.pdf',
    gstInfo: 'SHOP_GST_001',
    rejectionReason: ''
  },
];

let sparPartsShopsDB = [...initialSparPartsShopsData];

export const sparPartShopService = {
  async getAll() {
    await simulateNetworkDelay();
    console.log(`GET ${API_BASE_URL}/spar-part-shops - Fetching all spar part shops`);
    return [...sparPartsShopsDB];
  },
  async create(shopData) {
    await simulateNetworkDelay();
    const newShop = { 
      ...shopData, 
      id: generateId('SPS'), 
      shopId: shopData.shopId || generateId('SH'),
      status: 'Pending',
      rejectionReason: ''
    };
    sparPartsShopsDB.push(newShop);
    console.log(`POST ${API_BASE_URL}/spar-part-shops - Created shop:`, newShop);
    return { ...newShop };
  },
  async update(id, updatedData) {
    await simulateNetworkDelay();
    const index = sparPartsShopsDB.findIndex(sps => sps.id === id);
    if (index === -1) throw new Error('Spar Part Shop not found for update');
    sparPartsShopsDB[index] = { ...sparPartsShopsDB[index], ...updatedData };
    console.log(`PUT ${API_BASE_URL}/spar-part-shops/${id} - Updated shop:`, sparPartsShopsDB[index]);
    return { ...sparPartsShopsDB[index] };
  },
  async delete(id) {
    await simulateNetworkDelay();
    sparPartsShopsDB = sparPartsShopsDB.filter(sps => sps.id !== id);
    console.log(`DELETE ${API_BASE_URL}/spar-part-shops/${id} - Deleted shop`);
    return { message: 'Spar Part Shop deleted successfully' };
  },
  async updateStatus(id, status, rejectionReason = '') {
    await simulateNetworkDelay();
    const index = sparPartsShopsDB.findIndex(sps => sps.id === id);
    if (index === -1) throw new Error('Spar Part Shop not found for status update');
    sparPartsShopsDB[index].status = status;
    sparPartsShopsDB[index].rejectionReason = status === 'Rejected' ? rejectionReason : '';
    console.log(`PATCH ${API_BASE_URL}/spar-part-shops/${id}/status - Updated status to ${status}`);
    return { ...sparPartsShopsDB[index] };
  }
};