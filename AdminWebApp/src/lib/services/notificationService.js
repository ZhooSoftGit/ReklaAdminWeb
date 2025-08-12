import { simulateNetworkDelay, API_BASE_URL } from './api';
import { rideService } from './rideService';
import { driverService } from './driverService';

export const notificationService = {
  async notifyNearbyDrivers(rideId) {
    await simulateNetworkDelay(1000);
    console.log(`POST ${API_BASE_URL}/rides/${rideId}/notify-drivers`);

    const ride = await rideService.getRideById(rideId);
    if (!ride) {
      throw new Error("Ride not found.");
    }

    const allDrivers = await driverService.getAll();

    const availableDrivers = allDrivers.filter(driver => 
      driver.loginStatus === 'OnDuty' &&
      driver.status === 'Approved' &&
      driver.city === ride.city &&
      (ride.vehicleType === 'Any' || driver.assignedVehicleType === ride.vehicleType)
    );

    if (availableDrivers.length === 0) {
      return {
        success: true,
        notifiedCount: 0,
        message: 'No available drivers found matching the criteria.',
      };
    }

    console.log(`Notifying ${availableDrivers.length} drivers for ride ${rideId}:`, availableDrivers.map(d => d.fullName));

    return {
      success: true,
      notifiedCount: availableDrivers.length,
      drivers: availableDrivers.map(d => ({ id: d.id, name: d.fullName })),
    };
  },
};