import { simulateNetworkDelay, generateId, API_BASE_URL } from './api';

const initialServiceProvidersData = [
  { 
    id: 'SP001', 
    providerId: 'SP001',
    fullName: 'Quick Auto Repair', 
    city: 'New York', 
    serviceType: 'Engine, Brakes', 
    phoneNumber: '123-456-7890', 
    status: 'Approved',
    emailAddress: 'quickauto@example.com',
    gender: 'male',
    dateOfBirth: '1975-05-10',
    address: '123 Repair St, NY',
    serviceDetails: 'Full engine diagnostics and brake repairs.',
    aadharCard: 'sp_aadhar_quick.pdf',
    panCard: 'sp_pan_quick.pdf',
    gstInfo: 'SP_GST_001',
    rejectionReason: ''
  },
];

let serviceProvidersDB = [...initialServiceProvidersData];

export const serviceProviderService = {
  async getAll() {
    await simulateNetworkDelay();
    console.log(`GET ${API_BASE_URL}/service-providers - Fetching all service providers`);
    return [...serviceProvidersDB];
  },
  async create(providerData) {
    await simulateNetworkDelay();
    const newProvider = { 
      ...providerData, 
      id: generateId('SP'), 
      providerId: providerData.providerId || generateId('P'),
      status: 'Pending',
      rejectionReason: ''
    };
    serviceProvidersDB.push(newProvider);
    console.log(`POST ${API_BASE_URL}/service-providers - Created provider:`, newProvider);
    return { ...newProvider };
  },
  async update(id, updatedData) {
    await simulateNetworkDelay();
    const index = serviceProvidersDB.findIndex(sp => sp.id === id);
    if (index === -1) throw new Error('Service Provider not found for update');
    serviceProvidersDB[index] = { ...serviceProvidersDB[index], ...updatedData };
    console.log(`PUT ${API_BASE_URL}/service-providers/${id} - Updated provider:`, serviceProvidersDB[index]);
    return { ...serviceProvidersDB[index] };
  },
  async delete(id) {
    await simulateNetworkDelay();
    serviceProvidersDB = serviceProvidersDB.filter(sp => sp.id !== id);
    console.log(`DELETE ${API_BASE_URL}/service-providers/${id} - Deleted provider`);
    return { message: 'Service Provider deleted successfully' };
  },
  async updateStatus(id, status, rejectionReason = '') {
    await simulateNetworkDelay();
    const index = serviceProvidersDB.findIndex(sp => sp.id === id);
    if (index === -1) throw new Error('Service Provider not found for status update');
    serviceProvidersDB[index].status = status;
    serviceProvidersDB[index].rejectionReason = status === 'Rejected' ? rejectionReason : '';
    console.log(`PATCH ${API_BASE_URL}/service-providers/${id}/status - Updated status to ${status}`);
    return { ...serviceProvidersDB[index] };
  }
};