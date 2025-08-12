import { simulateNetworkDelay, API_BASE_URL, generateId } from '@/lib/services/api';
import { format, addMonths, subDays } from 'date-fns';

const packageData = {
    'D001': {
        name: 'Pro Driver Monthly',
        walletBalance: 1250.50,
        startDate: format(subDays(new Date(), 15), 'yyyy-MM-dd'),
        expiryDate: format(addMonths(new Date(), 1), 'yyyy-MM-dd'),
        isExpired: false,
    },
    'V001': {
        name: 'Ultimate Vendor Annual',
        walletBalance: 15000.00,
        startDate: format(subDays(new Date(), 150), 'yyyy-MM-dd'),
        expiryDate: format(addMonths(new Date(), 8), 'yyyy-MM-dd'),
        isExpired: false,
    },
    'D002': {
        name: 'Basic Driver Weekly',
        walletBalance: -50.00,
        startDate: format(subDays(new Date(), 10), 'yyyy-MM-dd'),
        expiryDate: format(subDays(new Date(), 3), 'yyyy-MM-dd'),
        isExpired: true,
    },
    'V002': {
        name: 'Standard Vendor Quarterly',
        walletBalance: 450.75,
        startDate: format(subDays(new Date(), 40), 'yyyy-MM-dd'),
        expiryDate: format(addMonths(new Date(), 2), 'yyyy-MM-dd'),
        isExpired: false,
    },
    'default': {
        name: 'Freemium Plan',
        walletBalance: 0.00,
        startDate: 'N/A',
        expiryDate: 'N/A',
        isExpired: true,
    }
};

const generatePaymentHistory = (entityId) => {
    if (!packageData[entityId]) return [];

    const history = [];
    for (let i = 0; i < 5; i++) {
        history.push({
            id: generateId('TRX'),
            date: format(subDays(new Date(), i * 30 + 10), 'yyyy-MM-dd'),
            amount: Math.random() * (2000 - 500) + 500,
            paymentMode: i % 2 === 0 ? 'UPI' : 'Credit Card',
            status: i % 4 === 0 ? 'Failed' : 'Success',
        });
    }
    return history;
}

let paymentHistoryDB = {};


export const packageService = {
  async getPackageInfo(entityId, entityType) {
    await simulateNetworkDelay();
    console.log(`GET ${API_BASE_URL}/${entityType}/${entityId}/package - Fetching package info`);
    
    return packageData[entityId] || packageData['default'];
  },

  async getPaymentHistory(entityId, entityType) {
    await simulateNetworkDelay();
    console.log(`GET ${API_BASE_URL}/${entityType}/${entityId}/payments - Fetching payment history`);
    
    if (!paymentHistoryDB[entityId]) {
        paymentHistoryDB[entityId] = generatePaymentHistory(entityId);
    }
    
    return paymentHistoryDB[entityId];
  },
};