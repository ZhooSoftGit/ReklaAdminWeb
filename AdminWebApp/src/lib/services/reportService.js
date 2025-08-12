import { simulateNetworkDelay, API_BASE_URL } from '@/lib/services/api';
    import { rideService } from '@/lib/services/rideService';
    import { driverService } from '@/lib/services/driverService';
    import { startOfMonth, startOfWeek, endOfMonth, endOfWeek, subDays } from 'date-fns';
    
    const passengerService = {
      async searchByPhone(phone) {
          await simulateNetworkDelay(200);
          if (phone && "1234567890".startsWith(phone)) {
              return [{ id: 'PASS-001', fullName: 'John Doe', phoneNumber: '123-456-7890', type: 'passenger' }];
          }
          return [];
      }
    };
    
    const generateDummyTripData = (count, userId, userType) => {
        const trips = [];
        const statuses = ['Completed', 'Completed', 'Completed', 'Cancelled'];
        const paymentStatuses = ['Paid', 'Paid', 'Pending', 'Paid'];
    
        for(let i = 0; i < count; i++) {
            const ride = rideService.createDummyRide();
            trips.push({
                ...ride,
                tripDate: subDays(new Date(), Math.floor(Math.random() * 30)),
                userId: userId,
                userType: userType,
                paymentStatus: paymentStatuses[i % paymentStatuses.length],
                status: statuses[i % statuses.length],
                distance: Math.floor(Math.random() * 25) + 2,
            });
        }
        return trips;
    };
    
    
    export const reportService = {
      async searchUser({ userType, phoneNumber }) {
        await simulateNetworkDelay(300);
        console.log(`Searching for ${userType} with phone: ${phoneNumber}`);
        if (userType === 'Driver') {
          return driverService.searchByNameOrPhone(phoneNumber);
        }
        if (userType === 'Passenger') {
          return passengerService.searchByPhone(phoneNumber);
        }
        return [];
      },
    
      async generateReport(filters = {}) {
        await simulateNetworkDelay(800);
        console.log(`POST ${API_BASE_URL}/reports/generate with filters:`, filters);
    
        const { user, dateRange, page = 1, limit = 10, sortBy = 'tripDate', sortOrder = 'desc' } = filters;
    
        if (!user) {
          return { data: [], total: 0, summary: {} };
        }
    
        let allTrips = generateDummyTripData(50, user.id, user.type);
    
        // Filter by date range
        let filteredTrips = allTrips.filter(trip => {
            const tripDate = new Date(trip.tripDate);
            return tripDate >= dateRange.from && tripDate <= dateRange.to;
        });
    
        // Sort data
        filteredTrips.sort((a, b) => {
            let valA, valB;
            if (sortBy === 'tripDate') {
                valA = new Date(a.tripDate);
                valB = new Date(b.tripDate);
            } else { // amount
                valA = a.fare;
                valB = b.fare;
            }
    
            if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
            if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });
    
        const total = filteredTrips.length;
    
        const summary = {
            totalTrips: total,
            totalEarnings: filteredTrips.reduce((sum, trip) => trip.status === 'Completed' ? sum + trip.fare : sum, 0),
            totalDistance: filteredTrips.reduce((sum, trip) => trip.status === 'Completed' ? sum + trip.distance : sum, 0),
            cancellations: filteredTrips.filter(trip => trip.status === 'Cancelled').length,
        };
    
        const paginatedData = filteredTrips.slice((page - 1) * limit, page * limit);
    
        return {
          data: paginatedData,
          total: total,
          summary: summary
        };
      },
    
      async sendReport(details) {
        await simulateNetworkDelay();
        console.log(`POST ${API_BASE_URL}/reports/send with details:`, details);
        return { success: true, message: `Report successfully sent to ${details.recipient}` };
      }
    };