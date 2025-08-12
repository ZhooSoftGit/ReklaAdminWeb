import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Wallet, Calendar, Package, Eye } from 'lucide-react';
import { packageService } from '@/lib/services/index';
import { useToast } from '@/components/ui/use-toast';
import PackageDetailsModal from '@/components/PackageDetailsModal';

const DetailItem = ({ icon, label, value, valueClassName = '' }) => (
  <div className="flex flex-col gap-1">
    <div className="flex items-center text-sm text-muted-foreground">
      {icon}
      <span className="ml-2">{label}</span>
    </div>
    <p className={`text-lg font-semibold text-foreground ${valueClassName}`}>{value}</p>
  </div>
);

const PackageDetails = ({ entityId, entityType }) => {
  const [packageInfo, setPackageInfo] = useState(null);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [info, history] = await Promise.all([
          packageService.getPackageInfo(entityId, entityType),
          packageService.getPaymentHistory(entityId, entityType),
        ]);
        setPackageInfo(info);
        setPaymentHistory(history);
      } catch (error) {
        toast({
          title: 'Error',
          description: `Failed to fetch package details for ${entityType}.`,
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [entityId, entityType, toast]);

  const getWalletStatusColor = () => {
    if (!packageInfo) return 'text-muted-foreground';
    if (packageInfo.isExpired || packageInfo.walletBalance < 0) return 'text-red-500';
    if (packageInfo.walletBalance < 500) return 'text-orange-500';
    return 'text-green-500';
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Package Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-24 flex items-center justify-center text-muted-foreground">Loading package details...</div>
        </CardContent>
      </Card>
    );
  }

  if (!packageInfo) {
    return null;
  }

  return (
    <>
      <Card className="mt-6 shadow-md border-primary/10">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl text-primary flex items-center">
            <Package className="mr-3 h-6 w-6" />
            Package Details
          </CardTitle>
          <Button variant="outline" size="sm" onClick={() => setIsModalOpen(true)}>
            <Eye className="mr-2 h-4 w-4" />
            View Package Details
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <DetailItem
              icon={<Package className="h-4 w-4" />}
              label="Current Package"
              value={packageInfo.name}
            />
            <DetailItem
              icon={<Wallet className={`h-4 w-4 ${getWalletStatusColor()}`} />}
              label="Wallet Balance"
              value={`₹${packageInfo.walletBalance.toFixed(2)}`}
              valueClassName={getWalletStatusColor()}
            />
            <DetailItem
              icon={<Calendar className="h-4 w-4" />}
              label="Expiry Date"
              value={packageInfo.expiryDate}
            />
          </div>
        </CardContent>
      </Card>

      <PackageDetailsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        packageInfo={packageInfo}
        paymentHistory={paymentHistory}
      />
    </>
  );
};

export default PackageDetails;