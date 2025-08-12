import { simulateNetworkDelay, API_BASE_URL } from './api';
import { driverService } from './driverService';
import { vehicleService } from './vehicleService';
import { vendorService } from './vendorService';
import { format } from 'date-fns';

const initialRides = [
  { id: 'R001', city: 'City A', vehicleType: 'Sedan', pickup: '123 Main St, City A', drop: '456 Oak Ave, City B', passenger: 'Alice Smith', passengerContact: '111-222-3333', fare: 25.50, distanceKm: 15, status: 'Completed', startTime: new Date('2025-06-19T10:30:00'), endTime: new Date('2025-06-19T11:15:00'), driverId: 'D007', vehicleId: 'VEH001', vendorId: 'V001' },
  { id: 'R002', city: 'City C', vehicleType: 'SUV', pickup: '789 Pine Ln, City C', drop: '101 Elm Rd, City D', passenger: 'Bob Johnson', passengerContact: '222-333-4444', fare: 42.00, distanceKm: 30, status: 'Completed', startTime: new Date('2025-06-19T14:00:00'), endTime: new Date('2025-06-19T14:45:00'), driverId: 'D005', vehicleId: 'VEH002', vendorId: 'V002' },
  { id: 'R003', city: 'City E', vehicleType: 'Hatchback', pickup: '234 Maple Dr, City E', drop: '567 Birch Ct, City F', passenger: 'Carol White', passengerContact: '333-444-5555', fare: 18.75, distanceKm: 12, status: 'Completed', startTime: new Date('2025-06-18T09:00:00'), endTime: new Date('2025-06-18T09:35:00'), driverId: 'D006', vehicleId: 'VEH004', vendorId: 'V001' },
  { id: 'R004', city: 'City A', vehicleType: 'Sedan', pickup: '321 Pine St, City A', drop: '654 Cedar Ave, City B', passenger: 'David Green', passengerContact: '444-555-6666', fare: 28.00, distanceKm: 18, status: 'Ongoing', startTime: new Date('2025-06-20T11:00:00'), eta: new Date('2025-06-20T11:45:00'), driverId: 'D001', vehicleId: 'VEH001', vendorId: 'V001' },
  { id: 'R005', city: 'City G', vehicleType: 'SUV', pickup: '987 River Rd, City G', drop: '654 Lakeview Dr, City H', passenger: 'Frank Black', passengerContact: '555-666-7777', fare: 55.50, distanceKm: 45, status: 'Scheduled', startTime: new Date('2025-06-22T16:30:00'), eta: new Date('2025-06-22T17:15:00'), driverId: 'D005', vehicleId: 'VEH002', vendorId: 'V002' },
  { id: 'R006', city: 'City I', vehicleType: 'Sedan', pickup: '159 Ocean Blvd, City I', drop: '753 Mountain Way, City J', passenger: 'Grace Hall', passengerContact: '666-777-8888', fare: 33.25, distanceKm: 25, status: 'Completed', startTime: new Date('2025-06-18T10:15:00'), endTime: new Date('2025-06-18T10:50:00'), driverId: 'D012', vehicleId: 'VEH006', vendorId: 'V004' },
  { id: 'R007', city: 'City K', vehicleType: 'SUV', pickup: '852 Valley Rd, City K', drop: '369 Hilltop Dr, City L', passenger: 'Henry Adams', passengerContact: '777-888-9999', fare: 21.00, distanceKm: 14, status: 'Completed', startTime: new Date('2025-06-18T11:30:00'), endTime: new Date('2025-06-18T12:00:00'), driverId: 'D017', vehicleId: 'VEH007', vendorId: 'V005' },
  { id: 'R008', city: 'City C', vehicleType: 'Sedan', pickup: '111 Oak St, City C', drop: '222 Pine Ave, City D', passenger: 'Will Turner', passengerContact: '888-999-0000', fare: 45.00, distanceKm: 35, status: 'Scheduled', startTime: new Date('2025-06-21T18:00:00'), eta: new Date('2025-06-21T18:45:00'), driverId: 'D009', vehicleId: 'VEH008', vendorId: 'V006' },
  { id: 'R009', city: 'Metropolis', vehicleType: 'Hatchback', pickup: 'Metropolis Central Station', drop: 'Metropolis Art Museum', passenger: 'Ivy Clark', passengerContact: '999-000-1111', fare: 15.00, distanceKm: 8, status: 'Completed', startTime: new Date('2025-06-20T12:00:00'), endTime: new Date('2025-06-20T12:25:00'), driverId: 'D007', vehicleId: 'VEH005', vendorId: 'V001'},
  { id: 'R010', city: 'Gotham', vehicleType: 'Sedan', pickup: 'Gotham Heights', drop: 'Downtown Gotham', passenger: 'Jack Lewis', passengerContact: '000-111-2222', fare: 30.00, distanceKm: 20, status: 'Cancelled', startTime: new Date('2025-06-19T18:00:00'), endTime: null, driverId: 'D006', vehicleId: 'VEH004', vendorId: 'V001'},
  { id: 'R011', city: 'Metropolis', vehicleType: 'SUV', pickup: 'Airport Terminal 2', drop: 'Grand Hotel Metropolis', passenger: 'Karen Hill', passengerContact: '111-222-3334', fare: 75.00, distanceKm: 50, status: 'Completed', startTime: new Date('2025-06-17T15:30:00'), endTime: new Date('2025-06-17T16:15:00'), driverId: 'D005', vehicleId: 'VEH002', vendorId: 'V002'},
  { id: 'R012', city: 'Newplace', vehicleType: 'Sedan', pickup: '10 Tech Park', drop: '25 Innovation Avenue', passenger: 'Leo Scott', passengerContact: '222-333-4445', fare: 22.50, distanceKm: 16, status: 'Completed', startTime: new Date('2025-06-16T09:45:00'), endTime: new Date('2025-06-16T10:10:00'), driverId: 'D014', vehicleId: 'VEH011', vendorId: 'V009'},
  { id: 'R015', city: 'Metropolis', vehicleType: 'Sedan', pickup: 'Uptown District', drop: 'Financial Center', passenger: 'Olivia Kim', passengerContact: '333-444-5556', fare: 19.50, distanceKm: 10, status: 'Ongoing', startTime: new Date('2025-06-20T13:00:00'), eta: new Date('2025-06-20T13:30:00'), driverId: 'D001', vehicleId: 'VEH001', vendorId: 'V001' },
  { id: 'R016', city: 'Gotham', vehicleType: 'Hatchback', pickup: 'East Side', drop: 'West Side', passenger: 'Paul Garcia', passengerContact: '444-555-6667', fare: 25.00, distanceKm: 22, status: 'Scheduled', startTime: new Date('2025-06-23T10:00:00'), eta: new Date('2025-06-23T10:40:00'), driverId: 'D006', vehicleId: 'VEH004', vendorId: 'V001' },
  { id: 'R023', city: 'City C', vehicleType: 'Sedan', pickup: 'Business Park', drop: 'Residential Complex', passenger: 'Wendy Rodriguez', passengerContact: '555-666-7778', fare: 18.00, distanceKm: 9, status: 'Ongoing', startTime: new Date('2025-06-20T14:00:00'), eta: new Date('2025-06-20T14:25:00'), driverId: 'D009', vehicleId: 'VEH008', vendorId: 'V006' },
  { id: 'R024', city: 'Metropolis', vehicleType: 'SUV', pickup: 'Grand Theater', drop: 'Waterfront', passenger: 'Xavier Gonzalez', passengerContact: '666-777-8889', fare: 24.50, distanceKm: 15, status: 'Scheduled', startTime: new Date('2025-06-24T20:00:00'), eta: new Date('2025-06-24T20:30:00'), driverId: 'D005', vehicleId: 'VEH002', vendorId: 'V002' },
  { id: 'R029', city: 'City E', vehicleType: 'Sedan', pickup: 'Medical Center', drop: 'Wellness Clinic', passenger: 'Chloe Garcia', passengerContact: '777-888-9990', fare: 20.00, distanceKm: 13, status: 'Scheduled', startTime: new Date('2025-06-25T11:00:00'), eta: new Date('2025-06-25T11:30:00'), driverId: 'D006', vehicleId: 'VEH004', vendorId: 'V001' },
];

let ridesDB = [...initialRides];

const _hydrateRide = (ride, driverMap, vehicleMap, vendorMap) => {
  const driver = ride.driverId ? driverMap.get(ride.driverId) : null;
  const vehicle = ride.vehicleId ? vehicleMap.get(ride.vehicleId) : null;
  const vendor = ride.vendorId ? vendorMap.get(ride.vendorId) : null;
  return {
    ...ride,
    driverName: driver ? driver.fullName : 'Not Assigned',
    driverContact: driver ? driver.phoneNumber : 'N/A',
    vehicleRegNo: vehicle ? vehicle.vehicleRegNo : 'N/A',
    vehicleInfo: vehicle ? `${vehicle.vehicleMake} ${vehicle.vehicleModel}` : 'N/A',
    vendorName: vendor ? vendor.fullName : 'N/A'
  };
};

export const rideService = {
  async addRide(newRide) {
    await simulateNetworkDelay(100);
    ridesDB.unshift(newRide);
    console.log(`POST ${API_BASE_URL}/rides - Simulating ride creation`, newRide);
    return { success: true, ride: newRide };
  },

  async getAll() {
    await simulateNetworkDelay();
    console.log(`GET ${API_BASE_URL}/rides - Fetching all rides`);
    return ridesDB.map(ride => ({
      ...ride,
      driver: ride.driverId, 
      vehicle: ride.vehicleId,
    }));
  },
  
  async getRides(filters = {}) {
    await simulateNetworkDelay();
    console.log(`GET ${API_BASE_URL}/rides with filters:`, filters);
    
    const [drivers, vehicles, vendors] = await Promise.all([
      driverService.getAll(),
      vehicleService.getAll(),
      vendorService.getAll()
    ]);

    const driverMap = new Map(drivers.map(d => [d.id, d]));
    const vehicleMap = new Map(vehicles.map(v => [v.id, v]));
    const vendorMap = new Map(vendors.map(v => [v.id, v]));

    let filteredRides = ridesDB.map(ride => _hydrateRide(ride, driverMap, vehicleMap, vendorMap));

    if (filters.status) {
      filteredRides = filteredRides.filter(ride => ride.status === filters.status);
    }
    if (filters.city && filters.city !== 'all') {
      filteredRides = filteredRides.filter(ride => ride.city === filters.city);
    }
    if (filters.vehicleType && filters.vehicleType !== 'all') {
      filteredRides = filteredRides.filter(ride => ride.vehicleType === filters.vehicleType);
    }
    if (filters.startDate) {
        filteredRides = filteredRides.filter(ride => format(ride.startTime, 'yyyy-MM-dd') === format(filters.startDate, 'yyyy-MM-dd'));
    }
    if (filters.searchTerm) {
      const term = filters.searchTerm.toLowerCase();
      filteredRides = filteredRides.filter(ride => 
        ride.id.toLowerCase().includes(term) ||
        ride.pickup.toLowerCase().includes(term) ||
        ride.drop.toLowerCase().includes(term) ||
        ride.passenger.toLowerCase().includes(term) ||
        ride.driverName.toLowerCase().includes(term)
      );
    }

    return filteredRides;
  },

  async getRideById(id) {
    await simulateNetworkDelay();
    console.log(`GET ${API_BASE_URL}/rides/${id}`);
    const ride = ridesDB.find(r => r.id === id);
    if (!ride) return null;

    const [drivers, vehicles, vendors] = await Promise.all([
      driverService.getAll(),
      vehicleService.getAll(),
      vendorService.getAll()
    ]);
    const driverMap = new Map(drivers.map(d => [d.id, d]));
    const vehicleMap = new Map(vehicles.map(v => [v.id, v]));
    const vendorMap = new Map(vendors.map(v => [v.id, v]));

    return _hydrateRide(ride, driverMap, vehicleMap, vendorMap);
  },
  
  async getHistoryPaginated({ page = 1, limit = 10, filters = {} }) {
    await simulateNetworkDelay(500);
    console.log(`GET ${API_BASE_URL}/rides/history/paginated - Page ${page}, Limit ${limit}, Filters`, filters);

    const [allRides, drivers, vehicles, vendors] = await Promise.all([
      Promise.resolve([...ridesDB]),
      driverService.getAll(),
      vehicleService.getAll(),
      vendorService.getAll()
    ]);

    const driverMap = new Map(drivers.map(d => [d.id, d]));
    const vehicleMap = new Map(vehicles.map(v => [v.id, v]));
    const vendorMap = new Map(vendors.map(v => [v.id, v]));

    const hydratedRides = allRides.map(ride => _hydrateRide(ride, driverMap, vehicleMap, vendorMap));

    const filteredData = hydratedRides.filter(ride => {
      const vendorMatch = !filters.vendor || filters.vendor === 'all' || ride.vendorId === filters.vendor;
      const driverMatch = !filters.driver || filters.driver === 'all' || ride.driverId === filters.driver;
      const vehicleMatch = !filters.vehicle || filters.vehicle === 'all' || ride.vehicleId === filters.vehicle;
      const term = filters.searchTerm ? filters.searchTerm.toLowerCase() : '';
      const searchMatch = term === '' ||
        ride.id.toLowerCase().includes(term) ||
        (ride.passenger && ride.passenger.toLowerCase().includes(term)) ||
        (ride.pickup && ride.pickup.toLowerCase().includes(term)) ||
        (ride.drop && ride.drop.toLowerCase().includes(term)) ||
        (ride.driverName && ride.driverName.toLowerCase().includes(term)) ||
        (ride.vendorName && ride.vendorName.toLowerCase().includes(term)) ||
        (ride.vehicleRegNo && ride.vehicleRegNo.toLowerCase().includes(term));
      return vendorMatch && driverMatch && vehicleMatch && searchMatch;
    });

    const total = filteredData.length;
    const totalPages = Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedData = filteredData.slice(start, end);

    return {
      data: paginatedData,
      total,
      page,
      totalPages,
      hasMore: end < total,
    };
  }
};