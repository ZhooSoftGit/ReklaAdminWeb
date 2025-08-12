import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Package, Wallet, Calendar, BadgeCheck as CircleCheck, XCircle as CircleX, Clock } from 'lucide-react';

const InfoItem = ({ icon, label, value }) => (
  <div className="flex items-start">
    <div className="flex-shrink-0 text-primary">{icon}</div>
    <div className="ml-4">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="text-base font-semibold text-foreground">{value}</p>
    </div>
  </div>
);

const getStatusBadge = (status) => {
  switch (status.toLowerCase()) {
    case 'completed':
    case 'success':
      return <Badge variant="success" className="gap-1"><CircleCheck className="h-3 w-3" /> {status}</Badge>;
    case 'failed':
      return <Badge variant="destructive" className="gap-1"><CircleX className="h-3 w-3" /> {status}</Badge>;
    case 'pending':
      return <Badge variant="secondary" className="gap-1"><Clock className="h-3 w-3" /> {status}</Badge>;
    default:
      return <Badge>{status}</Badge>;
  }
};

const PackageDetailsModal = ({ isOpen, onClose, packageInfo, paymentHistory }) => {
  if (!packageInfo) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl text-primary">Package & Payment Details</DialogTitle>
          <DialogDescription>
            Review the current package information and recharge history.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="currentPackage" className="w-full mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="currentPackage">Current Package Info</TabsTrigger>
            <TabsTrigger value="paymentHistory">Recharge/Payment History</TabsTrigger>
          </TabsList>
          <TabsContent value="currentPackage">
            <Card className="mt-2">
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InfoItem icon={<Package className="h-5 w-5" />} label="Package Name" value={packageInfo.name} />
                  <InfoItem icon={<Wallet className="h-5 w-5" />} label="Wallet Balance" value={`₹${packageInfo.walletBalance.toFixed(2)}`} />
                  <InfoItem icon={<Calendar className="h-5 w-5" />} label="Start Date" value={packageInfo.startDate} />
                  <InfoItem icon={<Calendar className="h-5 w-5" />} label="Expiry Date" value={packageInfo.expiryDate} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="paymentHistory">
            <Card className="mt-2">
              <CardContent className="pt-6">
                <ScrollArea className="h-72">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead>Payment Mode</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paymentHistory.length > 0 ? (
                        paymentHistory.map((payment) => (
                          <TableRow key={payment.id}>
                            <TableCell>{payment.date}</TableCell>
                            <TableCell className="text-right font-medium">₹{payment.amount.toFixed(2)}</TableCell>
                            <TableCell>{payment.paymentMode}</TableCell>
                            <TableCell>{getStatusBadge(payment.status)}</TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={4} className="h-24 text-center">
                            No payment history found.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default PackageDetailsModal;