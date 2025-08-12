import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import ServiceProviderForm from '@/components/forms/ServiceProviderForm';
import ServiceProviderList from '@/components/pageSpecific/ServiceProviderList';
import { serviceProviderService } from '@/lib/services';
import { PlusCircle, Wrench } from 'lucide-react';
import { motion } from 'framer-motion';

const ServiceProvidersPage = ({ currentView, setCurrentView, editingItem, setEditingItem }) => {
  const [serviceProviders, setServiceProviders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const fetchServiceProviders = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await serviceProviderService.getAll();
      setServiceProviders(data);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch service providers.', variant: 'destructive' });
      console.error("Failed to fetch service providers:", error);
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchServiceProviders();
  }, [fetchServiceProviders]);

  const handleFormSubmit = async (formData) => {
    setIsLoading(true);
    try {
      if (editingItem && editingItem.id) {
        await serviceProviderService.update(editingItem.id, formData);
        toast({ title: 'Success', description: 'Service provider updated successfully.' });
      } else {
        const newProvider = await serviceProviderService.create(formData);
        toast({ 
          title: 'Admin Notification', 
          description: `New service provider ${newProvider.fullName} registered. Please verify documents and approve.`,
          duration: 5000
        });
      }
      await fetchServiceProviders();
      setCurrentView('list');
      setEditingItem(null);
    } catch (error) {
      toast({ title: 'Error', description: `Failed to ${editingItem?.id ? 'update' : 'register'} service provider.`, variant: 'destructive' });
      console.error(`Failed to ${editingItem?.id ? 'update' : 'register'} service provider:`, error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (provider) => {
    setEditingItem(provider);
    setCurrentView('form');
  };
  
  const handleAddNew = () => {
    const newProviderId = `SP${String(Date.now()).slice(-4)}`;
    setEditingItem({ providerId: newProviderId });
    setCurrentView('form');
  };

  const handleDelete = async (providerId) => {
    if (window.confirm('Are you sure you want to delete this service provider? This action cannot be undone.')) {
      setIsLoading(true);
      try {
        await serviceProviderService.delete(providerId);
        toast({ title: 'Success', description: 'Service provider deleted successfully.' });
        await fetchServiceProviders();
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to delete service provider.', variant: 'destructive' });
        console.error("Failed to delete service provider:", error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleStatusChange = async (providerId, newStatus) => {
    setIsLoading(true);
    try {
      await serviceProviderService.updateStatus(providerId, newStatus);
      toast({ title: 'Success', description: `Service provider status changed to ${newStatus}.` });
      await fetchServiceProviders();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to update service provider status.', variant: 'destructive' });
      console.error("Failed to update service provider status:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (currentView === 'form') {
    return <ServiceProviderForm currentServiceProvider={editingItem} onSubmit={handleFormSubmit} onCancel={() => {setCurrentView('list'); setEditingItem(null);}} />;
  }

  return (
    <motion.div 
      className="p-6 space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-primary flex items-center"><Wrench className="mr-3 h-8 w-8" />Manage Service Providers</h1>
        <Button 
          onClick={handleAddNew}
          className="bg-gradient-to-r from-primary to-teal-600 hover:from-primary/90 hover:to-teal-600/90 text-primary-foreground shadow-md transition-all duration-300 ease-in-out transform hover:scale-105"
          disabled={isLoading}
        >
          <PlusCircle className="mr-2 h-5 w-5" /> Register New Provider
        </Button>
      </div>
      <ServiceProviderList
        serviceProviders={serviceProviders}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onStatusChange={handleStatusChange}
        isLoading={isLoading}
      />
    </motion.div>
  );
};

export default ServiceProvidersPage;