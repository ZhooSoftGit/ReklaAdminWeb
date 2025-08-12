import { simulateNetworkDelay, generateId, API_BASE_URL } from './api';
import { driverService } from './driverService';
import { vehicleService } from './vehicleService';
import { vendorService } from './vendorService';

const initialAssignments = [
    { id: 'ASGN001', driverId: 'D001', vehicleId: 'VEH001', assignmentDate: '2025-06-18T09:00:00Z' },
    { id: 'ASGN002', driverId: 'D005', vehicleId: 'VEH002', assignmentDate: '2025-06-19T10:00:00Z' },
    { id: 'ASGN003', driverId: 'D006', vehicleId: 'VEH004', assignmentDate: '2025-06-20T11:00:00Z' },
    { id: 'ASGN004', driverId: 'D004', vehicleId: 'VEH003', assignmentDate: '2025-06-21T12:00:00Z' },
    { id: 'ASGN005', driverId: 'D007', vehicleId: 'VEH005', assignmentDate: '2025-06-21T13:00:00Z' },
];

let assignmentsDB = [...initialAssignments];

export const fleetService = {
  async getAssignments() {
    await simulateNetworkDelay();
    console.log(`GET ${API_BASE_URL}/fleet/assignments - Fetching all assignments`);
    
    const [drivers, vehicles, vendors] = await Promise.all([
      driverService.getAll(),
      vehicleService.getAll(),
      vendorService.getAll(),
    ]);

    const driverMap = new Map(drivers.map(d => [d.id, d]));
    const vehicleMap = new Map(vehicles.map(v => [v.id, v]));
    const vendorMap = new Map(vendors.map(v => [v.id, v]));

    const hydratedAssignments = assignmentsDB.map(assignment => {
        const driver = driverMap.get(assignment.driverId);
        const vehicle = vehicleMap.get(assignment.vehicleId);

        if (!driver || !vehicle) {
            return null;
        }
        
        const vehicleVendor = vendorMap.get(vehicle.vendorId);
        
        let ownershipType = 'Vendor Owned';
        if (vehicleVendor && vehicleVendor.phoneNumber === driver.phoneNumber) {
            ownershipType = 'Driver Owned';
        }
        
        const now = new Date();
        switch (driver.id) {
            case 'D001':
                driver.loginStatus = 'OnDuty';
                driver.loginTime = new Date(now.getTime() - 2 * 60 * 60 * 1000); // 2 hours ago
                driver.currentLocation = 'Main St & 1st Ave';
                driver.currentTripId = 'TRP789';
                break;
            case 'D005':
                driver.loginStatus = 'OnDuty';
                driver.loginTime = new Date(now.getTime() - 4 * 60 * 60 * 1000); // 4 hours ago
                driver.currentLocation = 'City Park';
                driver.currentTripId = null;
                break;
            case 'D006':
                driver.loginStatus = 'OffDuty'; // Halted
                driver.haltedSince = new Date(now.getTime() - 15 * 60 * 1000); // 15 mins ago
                break;
            case 'D004':
                driver.loginStatus = 'OffDuty'; // Halted
                driver.haltedSince = new Date(now.getTime() - 5 * 60 * 1000); // 5 mins ago
                break;
            case 'D007':
                driver.loginStatus = 'OffDuty'; // Halted
                driver.haltedSince = new Date(now.getTime() - 45 * 60 * 1000); // 45 mins ago
                break;
            default:
                driver.loginStatus = 'OffDuty';
                driver.haltedSince = new Date(now.getTime() - 120 * 60 * 1000); // 2 hours ago
        }


        return {
            ...assignment,
            driver,
            vehicle,
            ownershipType,
        };
    }).filter(Boolean);

    return hydratedAssignments;
  },
};