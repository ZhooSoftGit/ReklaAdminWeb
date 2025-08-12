import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { ArrowLeft, CheckCircle, XCircle, User, Phone, Mail, Calendar, MapPin, CreditCard, FileText as FileIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import CommentsSection from '@/components/CommentsSection';
import { driverService } from '@/lib/services';
import DocumentVerifierRow from '@/components/DocumentVerifierRow';
import PackageDetails from '@/components/PackageDetails';

const SectionTitle = ({ icon, children }) => (
  <div className="flex items-center">
    {icon}
    <h4 className="text-xl font-semibold text-primary ml-2 my-4">{children}</h4>
  </div>
);

const DetailItem = ({ label, value }) => (
  <div>
    <Label className="text-sm font-medium text-muted-foreground">{label}</Label>
    <p className="mt-1 text-base text-foreground p-2 border rounded-md bg-background min-h-[40px] flex items-center">{value || 'N/A'}</p>
  </div>
);

const PhotoViewer = ({ label, hasPhoto }) => (
    <div>
        <Label className="text-sm font-medium text-muted-foreground text-center block">{label}</Label>
        <div className="mt-1 aspect-square w-48 h-48 rounded-lg border bg-muted flex items-center justify-center overflow-hidden mx-auto shadow-inner">
        {hasPhoto ? (
          <img  alt="Driver photo" class="w-full h-full object-cover" src="https://images.unsplash.com/photo-1683091534681-26e83d9ebcc6" />
        ) : (
          <User className="h-16 w-16 text-muted-foreground" />
        )}
      </div>
    </div>
);


const DriverForm = ({ currentDriver, onStatusChange, onCancel }) => {
  const [internalDriver, setInternalDriver] = useState(currentDriver);
  const [rejectionDialogOpen, setRejectionDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const { toast } = useToast();
  
  useEffect(() => {
    setInternalDriver(currentDriver);
  }, [currentDriver]);

  if (!internalDriver) {
    return (
      <div className="p-6">
        <Button variant="outline" onClick={onCancel}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to List
        </Button>
        <p className="mt-4 text-center text-muted-foreground">No driver selected for verification.</p>
      </div>
    );
  }

  const handleApprove = () => {
    onStatusChange(internalDriver.id, 'Approved');
  };

  const handleOpenRejectDialog = () => {
    setRejectionReason('');
    setRejectionDialogOpen(true);
  };

  const handleConfirmRejection = () => {
    if (!rejectionReason.trim()) {
      toast({ title: 'Error', description: 'Please provide a reason for rejection.', variant: 'destructive' });
      return;
    }
    onStatusChange(internalDriver.id, 'Rejected', rejectionReason);
    setRejectionDialogOpen(false);
  };

  const handleAddComment = async (commentText) => {
    try {
      const updatedDriver = await driverService.addComment(internalDriver.id, commentText);
      setInternalDriver(updatedDriver);
      toast({ title: 'Success', description: 'Comment added.' });
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to add comment.', variant: 'destructive' });
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -50 }}
        transition={{ duration: 0.3 }}
        className="p-6 space-y-6 max-w-5xl mx-auto"
      >
        <div className="flex justify-start">
          <Button variant="outline" onClick={onCancel}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to List
          </Button>
        </div>

        <Card className="shadow-xl border-primary/20 rounded-lg">
          <CardHeader className="bg-primary/5">
            <CardTitle className="text-2xl text-primary">Verify Driver Details</CardTitle>
            <CardDescription>Review the driver's information and documents to approve or reject the registration.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row-reverse gap-8">
              <div className="flex-shrink-0 md:w-1/4">
                <PhotoViewer label="Driver Photo" hasPhoto={!!internalDriver.driverPhoto} />
              </div>
              <div className="flex-grow space-y-6">
                <div>
                  <SectionTitle icon={<User className="w-6 h-6 text-primary" />}>Basic Details</SectionTitle>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 border rounded-lg bg-secondary/30">
                    <DetailItem label="Full Name" value={internalDriver.fullName} />
                    <DetailItem label="Driver Number" value={internalDriver.driverNo} />
                    <DetailItem label="Phone Number" value={internalDriver.phoneNumber} />
                    <DetailItem label="Email Address" value={internalDriver.emailAddress} />
                    <DetailItem label="Gender" value={internalDriver.gender} />
                    <DetailItem label="Date of Birth" value={internalDriver.dateOfBirth} />
                    <div className="md:col-span-2">
                      <DetailItem label="Address" value={internalDriver.address} />
                    </div>
                  </div>
                </div>

                <div>
                  <SectionTitle icon={<FileIcon className="w-6 h-6 text-primary" />}>Government Identification Documents</SectionTitle>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 border rounded-lg bg-secondary/30">
                    <DocumentVerifierRow 
                      label="Aadhar Card" 
                      value={internalDriver.aadharCard} 
                      documentType="aadharCard"
                      entityId={internalDriver.id}
                      entityType="driver"
                    />
                    <DocumentVerifierRow 
                      label="PAN Card" 
                      value={internalDriver.panCard} 
                      documentType="panCard"
                      entityId={internalDriver.id}
                      entityType="driver"
                    />
                    <DocumentVerifierRow 
                      label="Driving License" 
                      value={internalDriver.drivingLicense} 
                      documentType="drivingLicense"
                      entityId={internalDriver.id}
                      entityType="driver"
                    />
                  </div>
                </div>
              </div>
            </div>

            <PackageDetails entityId={internalDriver.id} entityType="driver" />

            <div className="mt-6">
              <SectionTitle icon={<CreditCard className="w-6 h-6 text-primary" />}>Payment Details</SectionTitle>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 border rounded-lg bg-secondary/30">
                <DetailItem label="Payment Method" value={internalDriver.paymentOption} />
                {internalDriver.paymentOption === 'bank_transfer' ? (
                  <>
                    <DetailItem label="Bank Account Number" value={internalDriver.bankAccountNumber} />
                    <DetailItem label="IFSC Code" value={internalDriver.ifscCode} />
                  </>
                ) : (
                  <DetailItem label="UPI ID" value={internalDriver.upiId} />
                )}
              </div>
            </div>

            <CommentsSection comments={internalDriver.comments} onAddComment={handleAddComment} />

            <div className="flex justify-end space-x-3 pt-6 border-t mt-6">
              <Button variant="outline" onClick={onCancel}>Cancel</Button>
              <Button variant="destructive" onClick={handleOpenRejectDialog} disabled={internalDriver.status === 'Rejected' || internalDriver.status === 'Approved'}>
                <XCircle className="mr-2 h-4 w-4" /> Reject
              </Button>
              <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={handleApprove} disabled={internalDriver.status === 'Approved'}>
                <CheckCircle className="mr-2 h-4 w-4" /> Approve
              </Button>
            </div>

          </CardContent>
        </Card>
      </motion.div>
      
      <Dialog open={rejectionDialogOpen} onOpenChange={setRejectionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Driver</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="rejectionReason">Reason for Rejection*</Label>
              <Textarea
                id="rejectionReason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Please provide a detailed reason for rejecting this driver..."
                className="mt-1"
                rows={4}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setRejectionDialogOpen(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleConfirmRejection}>
                Confirm Rejection
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DriverForm;