import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { ArrowLeft, User, ShieldCheck, CheckCircle, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import CommentsSection from '@/components/CommentsSection';
import { vendorService } from '@/lib/services';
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

const VendorForm = ({ currentVendor, onStatusChange, onCancel }) => {
  const [internalVendor, setInternalVendor] = useState(currentVendor);
  const [rejectionDialogOpen, setRejectionDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const { toast } = useToast();
  
  useEffect(() => {
    setInternalVendor(currentVendor);
  }, [currentVendor]);

  if (!internalVendor) {
    return (
        <div className="p-6">
            <Button variant="outline" onClick={onCancel}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to List
            </Button>
            <p className="mt-4 text-center text-muted-foreground">No vendor selected for verification.</p>
        </div>
    );
  }

  const handleApprove = () => {
    onStatusChange(internalVendor.id, 'Approved');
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
    onStatusChange(internalVendor.id, 'Rejected', rejectionReason);
    setRejectionDialogOpen(false);
  };

  const handleAddComment = async (commentText) => {
    try {
      const updatedVendor = await vendorService.addComment(internalVendor.id, commentText);
      setInternalVendor(updatedVendor);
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
          <CardTitle className="text-2xl text-primary">Verify Vendor Details</CardTitle>
          <CardDescription>Review the vendor's submitted information and documents to approve or reject their registration.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="lg:w-1/3 flex flex-col items-center space-y-4">
              <div className="w-40 h-40 rounded-full border-4 border-primary/20 shadow-lg overflow-hidden bg-muted">
                <img  class="w-full h-full object-cover" alt={`Vendor photo for ${internalVendor.fullName}`} src="https://images.unsplash.com/photo-1575383596664-30f4489f9786" />
              </div>
              <div className="text-center">
                <h3 className="text-2xl font-bold text-foreground">{internalVendor.fullName}</h3>
                <p className="text-sm text-muted-foreground">{internalVendor.vendorId}</p>
              </div>
            </div>

            <div className="lg:w-2/3">
              <SectionTitle icon={<User className="w-6 h-6 text-primary"/>}>Basic Details</SectionTitle>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                <DetailItem label="Phone Number" value={internalVendor.phoneNumber} />
                <DetailItem label="Email Address" value={internalVendor.emailAddress} />
                <DetailItem label="Gender" value={internalVendor.gender} />
                <DetailItem label="Date of Birth" value={internalVendor.dateOfBirth} />
                <div className="md:col-span-2">
                  <DetailItem label="Address" value={internalVendor.address} />
                </div>
                <DetailItem label="City" value={internalVendor.city} />
                <DetailItem label="Pincode" value={internalVendor.pincode} />
              </div>
            </div>
          </div>
          
          <PackageDetails entityId={internalVendor.id} entityType="vendor" />

          <SectionTitle icon={<ShieldCheck className="w-6 h-6 text-primary"/>}>Document Verification</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 border rounded-lg bg-secondary/30">
            <DocumentVerifierRow 
              label="Aadhar Card" 
              value={internalVendor.aadharCard} 
              documentType="aadharCard"
              entityId={internalVendor.id}
              entityType="vendor"
            />
            <DocumentVerifierRow 
              label="PAN Card" 
              value={internalVendor.panCard} 
              documentType="panCard"
              entityId={internalVendor.id}
              entityType="vendor"
            />
            <div className="md:col-span-2">
              <DetailItem label="GST Information" value={internalVendor.gstInfo} />
            </div>
          </div>
          
          <CommentsSection comments={internalVendor.comments} onAddComment={handleAddComment} />

          <div className="flex justify-end space-x-3 pt-6 border-t mt-6">
            <Button variant="outline" onClick={onCancel}>Cancel</Button>
            <Button variant="destructive" onClick={handleOpenRejectDialog} disabled={internalVendor.status === 'Rejected' || internalVendor.status === 'Approved'}>
                <XCircle className="mr-2 h-4 w-4"/> Reject
            </Button>
            <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={handleApprove} disabled={internalVendor.status === 'Approved'}>
                <CheckCircle className="mr-2 h-4 w-4"/> Approve
            </Button>
          </div>

        </CardContent>
      </Card>
    </motion.div>
    
    <Dialog open={rejectionDialogOpen} onOpenChange={setRejectionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Vendor</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="rejectionReason">Reason for Rejection*</Label>
              <Textarea
                id="rejectionReason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Please provide a detailed reason for rejecting this vendor..."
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

export default VendorForm;