import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Car, Users, Building, Wrench, ShoppingCart, Activity, Loader2, AlertTriangle } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { vehicleService, driverService, vendorService, serviceProviderService, sparPartShopService, rideService } from '@/lib/services';
import DashboardTile from '@/components/pageSpecific/dashboard/DashboardTile';

const DashboardPage = ({ navigateTo }) => {
  const [stats, setStats] = useState({
    activeVehicles: 0,
    activeRides: 0,
    pendingDrivers: 0,
    pendingVendors: 0,
    pendingVehicles: 0,
    serviceRequests: 0,
    sparPartRequests: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    try {
      const [vehicles, drivers, vendors, serviceProviders, sparPartShops, rides] = await Promise.all([
        vehicleService.getAll(),
        driverService.getAll(),
        vendorService.getAll(),
        serviceProviderService.getAll(),
        sparPartShopService.getAll(),
        rideService.getAll(),
      ]);

      setStats({
        activeVehicles: vehicles.filter(v => v.status === 'Approved').length,
        activeRides: rides.filter(r => r.status === 'Ongoing').length,
        pendingDrivers: drivers.filter(d => d.status === 'Pending').length,
        pendingVendors: vendors.filter(v => v.status === 'Pending').length,
        pendingVehicles: vehicles.filter(v => v.status === 'Pending').length,
        serviceRequests: serviceProviders.filter(s => s.status === 'Pending').length,
        sparPartRequests: sparPartShops.filter(s => s.status === 'Pending').length,
      });
    } catch (error) {
      console.error("Failed to fetch dashboard stats:", error);
      toast({
        title: 'Error Fetching Data',
        description: 'Could not load dashboard statistics. Please try again later.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <motion.div
      className="p-6 space-y-6"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-primary">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">Welcome back, Admin!</p>
      </div>

      <motion.div
        className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        variants={containerVariants}
      >
        <DashboardTile
          title="Active Vehicles"
          count={stats.activeVehicles}
          icon={Car}
          color="border-green-500"
          onClick={() => navigateTo('Vehicles')}
        />
        <DashboardTile
          title="Active Rides"
          count={stats.activeRides}
          icon={Activity}
          color="border-blue-500"
          onClick={() => navigateTo('Ongoing Rides')}
        />
        <DashboardTile
          title="Pending Drivers"
          count={stats.pendingDrivers}
          icon={Users}
          color="border-yellow-500"
          onClick={() => navigateTo('Drivers')}
        />
        <DashboardTile
          title="Pending Vendors"
          count={stats.pendingVendors}
          icon={Building}
          color="border-yellow-500"
          onClick={() => navigateTo('Vendors')}
        />
        <DashboardTile
          title="Pending Vehicles"
          count={stats.pendingVehicles}
          icon={AlertTriangle}
          color="border-yellow-500"
          onClick={() => navigateTo('Vehicles')}
        />
        <DashboardTile
          title="Service Requests"
          count={stats.serviceRequests}
          icon={Wrench}
          color="border-orange-500"
          onClick={() => navigateTo('Service Providers')}
        />
        <DashboardTile
          title="Spar Parts Requests"
          count={stats.sparPartRequests}
          icon={ShoppingCart}
          color="border-purple-500"
          onClick={() => navigateTo('Spar Parts')}
        />
      </motion.div>
    </motion.div>
  );
};

export default DashboardPage;