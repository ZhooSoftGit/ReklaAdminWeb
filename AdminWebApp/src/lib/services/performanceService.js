import { simulateNetworkDelay, API_BASE_URL } from './api';
import { rideService } from './rideService';
import { driverService } from './driverService';
import { vehicleService } from './vehicleService';
import { isWithinInterval, parseISO, format, eachDayOfInterval, subDays } from 'date-fns';

export const performanceService = {
  async getPerformanceData(filters = {}) {
    await simulateNetworkDelay();
    console.log(`GET ${API_BASE_URL}/performance with filters:`, filters);

    const { dateRange, city, vehicleType } = filters;

    const [allRides, allDrivers] = await Promise.all([
      rideService.getRides(),
      driverService.getAll(),
    ]);

    const completedRides = allRides.filter(ride => ride.status === 'Completed');
    
    let filteredRides = completedRides;

    if (dateRange && dateRange.from && dateRange.to) {
      filteredRides = filteredRides.filter(ride => {
        const rideDate = ride.endTime ? parseISO(ride.endTime) : null;
        return rideDate && isWithinInterval(rideDate, { start: dateRange.from, end: dateRange.to });
      });
    }

    if (city && city !== 'all') {
      filteredRides = filteredRides.filter(ride => ride.city === city);
    }

    if (vehicleType && vehicleType !== 'all') {
      filteredRides = filteredRides.filter(ride => ride.vehicleType === vehicleType);
    }

    const totalTrips = filteredRides.length;
    const totalRevenue = filteredRides.reduce((sum, ride) => sum + ride.fare, 0);

    let activeDrivers = allDrivers.filter(driver => driver.loginStatus === 'OnDuty');
    if (city && city !== 'all') {
      activeDrivers = activeDrivers.filter(driver => driver.city === city);
    }
    if (vehicleType && vehicleType !== 'all') {
      activeDrivers = activeDrivers.filter(driver => driver.assignedVehicleType === vehicleType);
    }
    const totalActiveDrivers = activeDrivers.length;

    let revenueChartData = [];
    if (dateRange && dateRange.from && dateRange.to) {
        const intervalDays = eachDayOfInterval({ start: dateRange.from, end: dateRange.to });
        revenueChartData = intervalDays.map(day => {
            const dayStr = format(day, 'yyyy-MM-dd');
            const dailyRevenue = filteredRides
                .filter(ride => ride.endTime && format(parseISO(ride.endTime), 'yyyy-MM-dd') === dayStr)
                .reduce((sum, ride) => sum + ride.fare, 0);
            return {
                name: format(day, 'MMM d'),
                revenue: dailyRevenue,
            };
        });
    } else {
        const today = new Date();
        const last7Days = eachDayOfInterval({ start: subDays(today, 6), end: today });
        revenueChartData = last7Days.map(day => {
            const dayStr = format(day, 'yyyy-MM-dd');
            const dailyRevenue = completedRides
                .filter(ride => ride.endTime && format(parseISO(ride.endTime), 'yyyy-MM-dd') === dayStr)
                .reduce((sum, ride) => sum + ride.fare, 0);
            return {
                name: format(day, 'EEE'),
                revenue: dailyRevenue,
            };
        });
    }

    return {
      summary: {
        totalTrips,
        totalRevenue,
        totalActiveDrivers,
      },
      chartData: revenueChartData,
    };
  },

  async getFilterOptions() {
    await simulateNetworkDelay();
    const [rides, vehicles] = await Promise.all([
        rideService.getAll(),
        vehicleService.getAll(),
    ]);

    const cities = [...new Set(rides.map(r => r.city).filter(Boolean))].sort();
    const vehicleTypes = [...new Set(vehicles.map(v => v.vehicleType).filter(Boolean))].sort();

    return { cities, vehicleTypes };
  }
};