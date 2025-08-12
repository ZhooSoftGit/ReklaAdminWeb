import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import VehicleForm from '@/components/forms/VehicleForm';
import VehicleList from '@/components/pageSpecific/VehicleList';
import { vehicleService, vendorService } from '@/lib/services';
import { Car, ArrowLeft, User, Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from 'framer-motion';

const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
};

const VehiclesPage = () => {
  const [view, setView] = useState('list');
  const [editingItem, setEditingItem] = useState(null);

  const [vehicles, setVehicles] = useState([]);
  const [totalVehicles, setTotalVehicles] = useState(0);
  const [pagination, setPagination] = useState({ currentPage: 1, pageSize: 10 });
  
  const [filters, setFilters] = useState({
    searchTerm: '',
    searchType: 'phoneNumber',
  });
  
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [showVendorDetails, setShowVendorDetails] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const { toast } = useToast();
  
  const debouncedSearchTerm = useDebounce(filters.searchTerm, 500);

  const loadVehicles = useCallback(async (page, search, type) => {
    setIsLoading(true);
    try {
      const vehiclesResult = await vehicleService.getPaginated({ 
        page: page, 
        limit: pagination.pageSize, 
        filter: { status: type, searchTerm: search, searchType: filters.searchType } 
      });
      
      setVehicles(vehiclesResult.data);
      setTotalVehicles(vehiclesResult.total);

    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch data.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  }, [toast, pagination.pageSize, filters.searchType]);

  useEffect(() => {
    if (!showVendorDetails) {
      loadVehicles(pagination.currentPage, debouncedSearchTerm, activeTab);
    }
  }, [pagination.currentPage, debouncedSearchTerm, activeTab, showVendorDetails, loadVehicles]);

  useEffect(() => {
    if(pagination.currentPage !== 1) {
      setPagination(p => ({ ...p, currentPage: 1 }));
    } else {
      if (!showVendorDetails) {
        loadVehicles(1, debouncedSearchTerm, activeTab);
      }
    }
  }, [activeTab, debouncedSearchTerm, showVendorDetails, loadVehicles]);
  
  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
  };
  
  const handleVerify = (vehicle) => {
    setEditingItem(vehicle);
    setView('form');
  };

  const handleDelete = async (vehicleId) => {
    if (window.confirm('Are you sure you want to delete this vehicle? This action cannot be undone.')) {
      try {
        await vehicleService.delete(vehicleId);
        toast({ title: 'Success', description: 'Vehicle deleted successfully.' });
        loadVehicles(pagination.currentPage, debouncedSearchTerm, activeTab);
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to delete vehicle.', variant: 'destructive' });
      }
    }
  };

  const handleStatusChange = async (vehicleId, newStatus, rejectionReason = '') => {
    try {
      await vehicleService.updateStatus(vehicleId, newStatus, rejectionReason);
      toast({ title: 'Success', description: `Vehicle status changed to ${newStatus}.` });
      setView('list');
      setEditingItem(null);
      loadVehicles(pagination.currentPage, debouncedSearchTerm, activeTab);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to update vehicle status.', variant: 'destructive' });
    }
  };

  const handleViewVendor = async (vehicle) => {
    try {
        const vendor = await vendorService.getById(vehicle.vendorId);
        setSelectedVendor(vendor);
        setShowVendorDetails(true);
    } catch (error) {
        toast({ title: 'Error', description: 'Vendor details not found.', variant: 'destructive' });
    }
  };
  
  const handleBackToVehicles = () => {
    setShowVendorDetails(false);
    setSelectedVendor(null);
  };

  if (view === 'form') {
    return <VehicleForm 
             currentVehicle={editingItem} 
             onStatusChange={handleStatusChange} 
             onCancel={() => {setView('list'); setEditingItem(null);}} 
           />;
  }

  if (showVendorDetails) {
    return (
      <motion.div 
        className="p-6 space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between">
          <Button variant="outline" onClick={handleBackToVehicles}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Vehicles
          </Button>
          <h1 className="text-3xl font-bold text-primary flex items-center"><User className="mr-3 h-8 w-8" />Vendor: {selectedVendor?.fullName}</h1>
        </div>
        
        <div className="bg-card rounded-lg p-6 shadow-lg">
          <h3 className="text-xl font-semibold mb-4">Vendor Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div><strong>Vendor ID:</strong> {selectedVendor?.vendorId}</div>
            <div><strong>Phone:</strong> {selectedVendor?.phoneNumber}</div>
            <div><strong>Status:</strong> 
              <span className={`ml-2 px-2 py-1 rounded text-xs ${
                selectedVendor?.status === 'Approved' ? 'bg-green-100 text-green-700' : 
                selectedVendor?.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' : 
                'bg-red-100 text-red-700'
              }`}>
                {selectedVendor?.status}
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }
  
  return (
    <motion.div 
      className="p-6 space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-primary flex items-center"><Car className="mr-3 h-8 w-8" />Verify Vehicles</h1>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
          <TabsTrigger value="rejected">Rejected</TabsTrigger>
        </TabsList>
        <TabsContent value={activeTab}>
          <VehicleList
            vehicles={vehicles}
            totalVehicles={totalVehicles}
            onVerify={handleVerify}
            onDelete={handleDelete}
            onViewVendor={handleViewVendor}
            isLoading={isLoading}
            filters={filters}
            setFilters={setFilters}
            pagination={pagination}
            setPagination={setPagination}
          />
        </TabsContent>
      </Tabs>
    </motion.div>
  );
};

export default VehiclesPage;