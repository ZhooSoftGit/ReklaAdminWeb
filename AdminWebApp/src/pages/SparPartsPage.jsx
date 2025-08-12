import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import SparPartForm from '@/components/forms/SparPartForm';
import SparPartList from '@/components/pageSpecific/SparPartList';
import { sparPartShopService } from '@/lib/services';
import { PlusCircle, ShoppingCart } from 'lucide-react';
import { motion } from 'framer-motion';

const SparPartsPage = ({ currentView, setCurrentView, editingItem, setEditingItem }) => {
  const [sparPartsShops, setSparPartsShops] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const fetchSparPartsShops = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await sparPartShopService.getAll();
      setSparPartsShops(data);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to fetch spar parts shops.', variant: 'destructive' });
      console.error("Failed to fetch spar parts shops:", error);
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchSparPartsShops();
  }, [fetchSparPartsShops]);

  const handleFormSubmit = async (formData) => {
    setIsLoading(true);
    try {
      if (editingItem && editingItem.id) {
        await sparPartShopService.update(editingItem.id, formData);
        toast({ title: 'Success', description: 'Spar parts shop updated successfully.' });
      } else {
        const newShop = await sparPartShopService.create(formData);
        toast({ 
          title: 'Admin Notification', 
          description: `New spar parts shop ${newShop.shopName} registered. Please verify documents and approve.`,
          duration: 5000
        });
      }
      await fetchSparPartsShops();
      setCurrentView('list');
      setEditingItem(null);
    } catch (error) {
      toast({ title: 'Error', description: `Failed to ${editingItem?.id ? 'update' : 'register'} spar parts shop.`, variant: 'destructive' });
      console.error(`Failed to ${editingItem?.id ? 'update' : 'register'} spar parts shop:`, error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (shop) => {
    setEditingItem(shop);
    setCurrentView('form');
  };

  const handleAddNew = () => {
    const newShopId = `SPS${String(Date.now()).slice(-4)}`;
    setEditingItem({ shopId: newShopId });
    setCurrentView('form');
  };

  const handleDelete = async (shopId) => {
    if (window.confirm('Are you sure you want to delete this spar parts shop? This action cannot be undone.')) {
      setIsLoading(true);
      try {
        await sparPartShopService.delete(shopId);
        toast({ title: 'Success', description: 'Spar parts shop deleted successfully.' });
        await fetchSparPartsShops();
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to delete spar parts shop.', variant: 'destructive' });
        console.error("Failed to delete spar parts shop:", error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleStatusChange = async (shopId, newStatus) => {
    setIsLoading(true);
    try {
      await sparPartShopService.updateStatus(shopId, newStatus);
      toast({ title: 'Success', description: `Spar parts shop status changed to ${newStatus}.` });
      await fetchSparPartsShops();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to update spar parts shop status.', variant: 'destructive' });
      console.error("Failed to update spar parts shop status:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (currentView === 'form') {
    return <SparPartForm currentShop={editingItem} onSubmit={handleFormSubmit} onCancel={() => {setCurrentView('list'); setEditingItem(null);}} />;
  }

  return (
    <motion.div 
      className="p-6 space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-primary flex items-center"><ShoppingCart className="mr-3 h-8 w-8" />Manage Spar Parts Shops</h1>
        <Button 
          onClick={handleAddNew}
          className="bg-gradient-to-r from-primary to-teal-600 hover:from-primary/90 hover:to-teal-600/90 text-primary-foreground shadow-md transition-all duration-300 ease-in-out transform hover:scale-105"
          disabled={isLoading}
        >
          <PlusCircle className="mr-2 h-5 w-5" /> Register New Shop
        </Button>
      </div>
      <SparPartList
        sparPartsShops={sparPartsShops}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onStatusChange={handleStatusChange}
        isLoading={isLoading}
      />
    </motion.div>
  );
};

export default SparPartsPage;