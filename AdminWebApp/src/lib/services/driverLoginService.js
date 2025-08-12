import { simulateNetworkDelay, API_BASE_URL } from './api';
import { driverService } from './driverService';
import { vehicleService } from './vehicleService';

export const driverLoginService = {
  async getLoginStats() {
    await simulateNetworkDelay();
    console.log(`GET ${API_BASE_URL}/logins/stats - Fetching login stats`);
    
    const drivers = await driverService.getAll();
    const onDutyDrivers = drivers.filter(d => d.loginStatus === 'OnDuty' && d.status === 'Approved');

    const cityCounts = onDutyDrivers.reduce((acc, driver) => {
      if (driver.city && driver.city !== 'N/A') {
        acc[driver.city] = (acc[driver.city] || 0) + 1;
      }
      return acc;
    }, {});

    const vehicleTypeCounts = onDutyDrivers.reduce((acc, driver) => {
      if (driver.assignedVehicleType && driver.assignedVehicleType !== 'N/A') {
        acc[driver.assignedVehicleType] = (acc[driver.assignedVehicleType] || 0) + 1;
      }
      return acc;
    }, {});

    return { cityCounts, vehicleTypeCounts, totalOnDuty: onDutyDrivers.length };
  },

  async searchLogins(filters = {}) {
    await simulateNetworkDelay();
    console.log(`POST ${API_BASE_URL}/logins/search - Searching with filters`, filters);

    const drivers = await driverService.getAll();
    const vehicles = await vehicleService.getAll();
    const vehicleMap = new Map(vehicles.map(v => [v.id, v]));

    let results = drivers.filter(d => d.loginStatus === 'OnDuty' && d.status === 'Approved');
    
    if (filters.city && filters.city !== 'all') {
      results = results.filter(d => d.city === filters.city);
    }
    
    if (filters.vehicleType && filters.vehicleType !== 'all') {
      results = results.filter(d => d.assignedVehicleType === filters.vehicleType);
    }
    
    if (filters.searchTerm) {
      const term = filters.searchTerm.toLowerCase();
      results = results.filter(d => 
        (d.driverNo && d.driverNo.toLowerCase().includes(term)) ||
        (d.fullName && d.fullName.toLowerCase().includes(term)) ||
        (d.assignedVehicleId && d.assignedVehicleId.toLowerCase().includes(term)) ||
        (vehicleMap.get(d.assignedVehicleId)?.vehicleRegNo.toLowerCase().includes(term))
      );
    }

    return results.map(driver => ({
      ...driver,
      vehicleRegNo: vehicleMap.get(driver.assignedVehicleId)?.vehicleRegNo || 'N/A',
    }));
  }
};