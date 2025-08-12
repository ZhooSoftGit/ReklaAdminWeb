import { simulateNetworkDelay, generateId, API_BASE_URL } from './api';

export const bookingService = {
  async bookRide(bookingData) {
    await simulateNetworkDelay(500);
    const bookingId = generateId('BK');

    const newRide = {
      id: generateId('R'),
      pickup: bookingData.pickupLocation,
      drop: bookingData.bookingType === 'rental' ? 'Rental Service' : bookingData.dropLocation,
      startTime: new Date(`${bookingData.date}T${bookingData.time}`),
      passenger: 'New Customer',
      passengers: bookingData.passengers,
      vehicleType: bookingData.vehicleType,
      status: 'Scheduled',
      city: bookingData.pickupLocation.split(',')[0] || 'Anytown',
      driverId: null,
      vehicleId: null,
      vendorId: null,
      fare: Math.floor(Math.random() * (150 - 20 + 1)) + 20,
      bookingType: bookingData.bookingType,
      ...(bookingData.bookingType === 'rental' && { rentalHours: bookingData.rentalHours })
    };

    console.log(`POST ${API_BASE_URL}/bookings - Simulating booking creation`, { id: bookingId, rideDetails: newRide });
    
    return { success: true, bookingId, newRide };
  },
};