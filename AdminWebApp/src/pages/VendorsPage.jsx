import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import VendorForm from '@/components/forms/VendorForm';
import VendorList from '@/components/pageSpecific/VendorList';
import { vendorService, vehicleService } from '@/lib/services';
import { Building, ArrowLeft, Car, Eye, Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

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


const VendorsPage = () => {
  const [view, setView] = useState('list');
  const [editingItem, setEditingItem] = useState(null);
  
  const [vendors, setVendors] = useState([]);
  const [totalVendors, setTotalVendors] = useState(0);
  const [pagination, setPagination] = useState({ currentPage: 1, pageSize: 10 });
  const [filters, setFilters] = useState({
    searchTerm: '',
    searchType: 'phoneNumber',
  });
  
  const [isLoading, setIsLoading] = useState(false);
  
  const [selectedVendorVehicles, setSelectedVendorVehicles] = useState([]);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [isVehicleLoading, setIsVehicleLoading] = useState(false);
  const [showVehicles, setShowVehicles] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const { toast } = useToast();
  const navigate = useNavigate();

  const debouncedSearchTerm = useDebounce(filters.searchTerm, 500);

  const loadVendors = useCallback(async (page, search, type) => {
    setIsLoading(true);
    try {
      const filterPayload = { 
        status: type, 
        searchTerm: search,
        searchType: filters.searchType 
      };
      const result = await vendorService.getPaginated({ page: page, limit: pagination.pageSize, filter: filterPayload });
      
      setVendors(result.data);
      setTotalVendors(result.total);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch vendors.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  }, [toast, pagination.pageSize, filters.searchType]);

  useEffect(() => {
    if (!showVehicles) {
      loadVendors(pagination.currentPage, debouncedSearchTerm, activeTab);
    }
  }, [pagination.currentPage, debouncedSearchTerm, activeTab, showVehicles, loadVendors]);

  useEffect(() => {
    // This effect resets the page to 1 when filters change.
    // It compares the current page to 1, if it's not 1, it resets.
    // Otherwise, it calls loadVendors directly to refresh data on the current page (which is 1).
    if (pagination.currentPage !== 1) {
      setPagination(p => ({ ...p, currentPage: 1 }));
    } else {
      // If we are already on page 1, we need to trigger a reload with the new filters.
      if (!showVehicles) {
        loadVendors(1, debouncedSearchTerm, activeTab);
      }
    }
  }, [activeTab, debouncedSearchTerm, showVehicles, loadVendors]);


  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
  };

  const handleVerify = (vendor) => {
    setEditingItem(vendor);
    setView('form');
  };

  const handleDelete = async (vendorId) => {
    if (window.confirm('Are you sure you want to delete this vendor? This will also delete all associated vehicles. This action cannot be undone.')) {
      try {
        await vendorService.delete(vendorId);
        toast({ title: 'Success', description: 'Vendor and associated vehicles deleted successfully.' });
        loadVendors(pagination.currentPage, debouncedSearchTerm, activeTab);
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to delete vendor.', variant: 'destructive' });
      }
    }
  };

  const handleStatusChange = async (vendorId, newStatus, rejectionReason = '') => {
    try {
      await vendorService.updateStatus(vendorId, newStatus, rejectionReason);
      toast({ title: 'Success', description: `Vendor status changed to ${newStatus}.` });
      setView('list');
      setEditingItem(null);
      loadVendors(pagination.currentPage, debouncedSearchTerm, activeTab);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to update vendor status.', variant: 'destructive' });
    }
  };

  const handleViewVehicles = async (vendor) => {
    setIsVehicleLoading(true);
    try {
      const vehicles = await vehicleService.getByVendorId(vendor.id);
      setSelectedVendorVehicles(vehicles);
      setSelectedVendor(vendor);
      setShowVehicles(true);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch vendor vehicles.', variant: 'destructive' });
    } finally {
      setIsVehicleLoading(false);
    }
  };

  const handleBackToVendors = () => {
    setShowVehicles(false);
    setSelectedVendor(null);
    setSelectedVendorVehicles([]);
  };

  const handleViewVehicleDetails = (vehicle) => {
    navigate('/admin/vehicles');
    // We can't pass state directly to the page component through navigate here easily.
    // A better approach would be to navigate to a specific vehicle detail page, like /admin/vehicles/${vehicle.id}
    // For now, we just navigate to the list. A full implementation would require more routing logic.
    toast({
      title: "Redirecting...",
      description: `Opening vehicle details for ${vehicle.vehicleRegNo}. You can view/edit from the Vehicles page.`,
    });
  };

  if (view === 'form') {
    return <VendorForm 
              currentVendor={editingItem} 
              onStatusChange={handleStatusChange} 
              onCancel={() => { setView('list'); setEditingItem(null);}} 
           />;
  }

  if (showVehicles) {
    return (
      <motion.div 
        className="p-6 space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={handleBackToVendors}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Vendors
            </Button>
            <h1 className="text-3xl font-bold text-primary flex items-center"><Car className="mr-3 h-8 w-8" /> Vehicles for {selectedVendor?.fullName}</h1>
          </div>
        </div>
        
        <div className="bg-card rounded-lg p-6 shadow-lg">
          <h3 className="text-xl font-semibold mb-4">Vendor Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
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

        <div className="bg-card rounded-lg p-6 shadow-lg">
          <h3 className="text-xl font-semibold mb-4">Associated Vehicles ({selectedVendorVehicles.length})</h3>
          {isVehicleLoading ? <div className="flex justify-center items-center py-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /><span className="ml-2">Loading vehicles...</span></div> : selectedVendorVehicles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {selectedVendorVehicles.map((vehicle) => (
                <div key={vehicle.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow flex flex-col">
                  <div className="flex-grow">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold">{vehicle.vehicleMake} {vehicle.vehicleModel}</h4>
                      <span className={`px-2 py-1 rounded text-xs ${
                        vehicle.status === 'Approved' ? 'bg-green-100 text-green-700' :
                        vehicle.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {vehicle.status}
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <div><strong>Reg No:</strong> {vehicle.vehicleRegNo}</div>
                      <div><strong>Year:</strong> {vehicle.vehicleYear}</div>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="mt-4 w-full" 
                    onClick={() => handleViewVehicleDetails(vehicle)}
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    View Details
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>No vehicles registered for this vendor yet.</p>
            </div>
          )}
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
        <h1 className="text-3xl font-bold text-primary flex items-center"><Building className="mr-3 h-8 w-8" />Manage Vendors</h1>
      </div>
      
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
          <TabsTrigger value="rejected">Rejected</TabsTrigger>
        </TabsList>
        <TabsContent value={activeTab}>
          <VendorList
            vendors={vendors}
            totalVendors={totalVendors}
            onVerify={handleVerify}
            onDelete={handleDelete}
            onViewVehicles={handleViewVehicles}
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

export default VendorsPage;