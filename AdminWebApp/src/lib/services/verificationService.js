import { simulateNetworkDelay, API_BASE_URL } from './api';

const verificationStatusDB = new Map();

export const verificationService = {
  async verifyDocument({ entityType, entityId, documentType, documentName, verifiedBy = 'Admin' }) {
    await simulateNetworkDelay(700);
    
    const verificationKey = `${entityType}-${entityId}-${documentType}`;
    const verificationData = {
      verified: true,
      verifiedBy,
      verifiedAt: new Date().toISOString(),
    };
    
    verificationStatusDB.set(verificationKey, verificationData);

    const logMessage = `Verification successful for ${entityType} (ID: ${entityId}): Document '${documentType}' (${documentName}) verified by ${verifiedBy}.`;
    console.log(`POST ${API_BASE_URL}/verify-document - ${logMessage}`);
    
    return { 
      success: true, 
      message: `${documentType} verified successfully.`,
      ...verificationData
    };
  },

  async getVerificationStatus(entityType, entityId, documentType) {
    await simulateNetworkDelay(100);
    const verificationKey = `${entityType}-${entityId}-${documentType}`;
    return verificationStatusDB.get(verificationKey) || { verified: false };
  }
};