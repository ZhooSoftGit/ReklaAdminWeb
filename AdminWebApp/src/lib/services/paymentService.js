
    import { simulateNetworkDelay, API_BASE_URL, generateId } from '@/lib/services/api';
    import { isToday, isThisWeek, isThisMonth, subDays } from 'date-fns';
    import { rideService } from '@/lib/services/rideService';
    import { driverService } from '@/lib/services/driverService';
    import { vendorService } from '@/lib/services/vendorService';
    
    const generatePayments = async () => {
        const rides = await rideService.getAll();
        const completedRides = rides.filter(r => r.status === 'Completed');
        
        return completedRides.map((ride, index) => ({
            id: generateId('PAY'),
            rideId: ride.id,
            vendorId: ride.vendorId,
            driverId: ride.driverId,
            amount: ride.fare,
            paymentDate: subDays(new Date(), index * 2 + Math.floor(Math.random() * 5)),
            status: 'Completed',
            paymentMethod: index % 2 === 0 ? 'Stripe' : 'Bank Transfer',
        }));
    };
    
    let paymentsDB = [];
    
    const _hydratePayment = (payment, driverMap, vendorMap) => {
        const driver = driverMap.get(payment.driverId);
        const vendor = vendorMap.get(payment.vendorId);
        return {
            ...payment,
            driverName: driver ? driver.fullName : 'N/A',
            vendorName: vendor ? vendor.fullName : 'N/A',
            entityType: vendor ? 'Vendor' : 'Driver',
            entityName: vendor ? vendor.fullName : (driver ? driver.fullName : 'N/A'),
        };
    }
    
    export const paymentService = {
      async getPaymentDetails(filters = {}) {
        await simulateNetworkDelay();
        console.log(`GET ${API_BASE_URL}/payments with filters:`, filters);
        
        if (paymentsDB.length === 0) {
            paymentsDB = await generatePayments();
        }
    
        const [drivers, vendors] = await Promise.all([
            driverService.getAll(),
            vendorService.getAll()
        ]);
    
        const driverMap = new Map(drivers.map(d => [d.id, d]));
        const vendorMap = new Map(vendors.map(v => [v.id, v]));
    
        let filteredPayments = paymentsDB;
    
        if (filters.entityId) {
          if (filters.entityType === 'vendor') {
            filteredPayments = filteredPayments.filter(p => p.vendorId === filters.entityId);
          } else if (filters.entityType === 'driver') {
            filteredPayments = filteredPayments.filter(p => p.driverId === filters.entityId);
          }
        }
    
        const summary = {
          today: 0,
          thisWeek: 0,
          thisMonth: 0,
        };
        
        filteredPayments.forEach(p => {
          const paymentDate = new Date(p.paymentDate);
          if (isToday(paymentDate)) {
            summary.today += p.amount;
          }
          if (isThisWeek(paymentDate, { weekStartsOn: 1 })) {
            summary.thisWeek += p.amount;
          }
          if (isThisMonth(paymentDate)) {
            summary.thisMonth += p.amount;
          }
        });
    
        const hydratedTransactions = filteredPayments
            .sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate))
            .map(p => _hydratePayment(p, driverMap, vendorMap));
    
        return {
          transactions: hydratedTransactions,
          summary,
        };
      }
    };
  