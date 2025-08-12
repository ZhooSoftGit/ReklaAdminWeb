import React, { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/components/ui/use-toast';
import DriverForm from '@/components/forms/DriverForm';
import DriverList from '@/components/pageSpecific/DriverList';
import { driverService } from '@/lib/services';
import { Users } from 'lucide-react';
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


const DriversPage = () => {
  const [view, setView] = useState('list');
  const [editingItem, setEditingItem] = useState(null);
  const [drivers, setDrivers] = useState([]);
  const [totalDrivers, setTotalDrivers] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [pagination, setPagination] = useState({ currentPage: 1, pageSize: 10 });
  const [filters, setFilters] = useState({
    searchTerm: '',
    searchType: 'phoneNumber',
    driverType: 'all',
  });
  const { toast } = useToast();

  const debouncedSearchTerm = useDebounce(filters.searchTerm, 500);

  const loadDrivers = useCallback(async (page, search, type, driverType) => {
    setIsLoading(true);
    try {
      const filterPayload = {
        status: type,
        searchTerm: search,
        searchType: filters.searchType,
        driverType: driverType,
      };
      const result = await driverService.getPaginated({ page: page, limit: pagination.pageSize, filter: filterPayload });
      
      setDrivers(result.data);
      setTotalDrivers(result.total);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch drivers.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  }, [toast, pagination.pageSize, filters.searchType]);

  useEffect(() => {
    loadDrivers(pagination.currentPage, debouncedSearchTerm, activeTab, filters.driverType);
  }, [pagination.currentPage, debouncedSearchTerm, activeTab, filters.driverType, loadDrivers]);

  useEffect(() => {
    if(pagination.currentPage !== 1) {
      setPagination(p => ({ ...p, currentPage: 1 }));
    } else {
      loadDrivers(1, debouncedSearchTerm, activeTab, filters.driverType);
    }
  }, [activeTab, debouncedSearchTerm, filters.driverType, loadDrivers]);


  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
  };

  const handleVerify = (driver) => {
    setEditingItem(driver);
    setView('form');
  };

  const handleDelete = async (driverId) => {
    if (window.confirm('Are you sure you want to delete this driver? This action cannot be undone.')) {
      try {
        await driverService.delete(driverId);
        toast({ title: 'Success', description: 'Driver deleted successfully.' });
        loadDrivers(pagination.currentPage, debouncedSearchTerm, activeTab, filters.driverType);
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to delete driver.', variant: 'destructive' });
      }
    }
  };

  const handleStatusChange = async (driverId, newStatus, rejectionReason = '') => {
    try {
      await driverService.updateStatus(driverId, newStatus, rejectionReason);
      toast({ title: 'Success', description: `Driver status changed to ${newStatus}.` });
      setView('list');
      setEditingItem(null);
      loadDrivers(pagination.currentPage, debouncedSearchTerm, activeTab, filters.driverType);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to update driver status.', variant: 'destructive' });
    }
  };

  if (view === 'form') {
    return <DriverForm 
             currentDriver={editingItem} 
             onStatusChange={handleStatusChange} 
             onCancel={() => { setView('list'); setEditingItem(null);}} 
           />;
  }

  return (
    <motion.div 
      className="p-6 space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-primary flex items-center"><Users className="mr-3 h-8 w-8" />Manage Drivers</h1>
      </div>
      
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
          <TabsTrigger value="rejected">Rejected</TabsTrigger>
        </TabsList>
        <TabsContent value={activeTab}>
          <DriverList 
            drivers={drivers}
            totalDrivers={totalDrivers}
            onVerify={handleVerify}
            onDelete={handleDelete}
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

export default DriversPage;