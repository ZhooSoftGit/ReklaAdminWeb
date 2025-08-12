import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { ArrowLeft, CheckCircle, XCircle, FileText as FileIcon, User, Car, Palette, Tag, Users as UsersIcon, Droplet, Info, Image as ImageIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import CommentsSection from '@/components/CommentsSection';
import { vehicleService } from '@/lib/services';
import DocumentVerifierRow from '@/components/DocumentVerifierRow';

const SectionTitle = ({ icon, children }) => (
  <div className="flex items-center">
    {icon}
    <h4 className="text-xl font-semibold text-primary ml-2 my-4">{children}</h4>
  </div>
);

const DetailItem = ({ label, value, icon }) => (
  <div>
    <Label className="text-sm font-medium text-muted-foreground flex items-center">{icon}{label}</Label>
    <p className="mt-1 text-base text-foreground p-2 border rounded-md bg-background min-h-[40px] flex items-center">{value || 'N/A'}</p>
  </div>
);

const PhotoViewer = ({ label, src }) => (
    <div>
        <Label className="text-sm font-medium text-muted-foreground">{label}</Label>
        <div className="mt-1 aspect-video w-full rounded-md border bg-muted flex items-center justify-center overflow-hidden">
        {src ? (
          <img src={src} alt={label} className="w-full h-full object-cover" />
        ) : (
          <ImageIcon className="h-8 w-8 text-muted-foreground" />
        )}
      </div>
    </div>
);


const VehicleForm = ({ currentVehicle, onStatusChange, onCancel }) => {
  const [internalVehicle, setInternalVehicle] = useState(currentVehicle);
  const [rejectionDialogOpen, setRejectionDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const { toast } = useToast();
  
  useEffect(() => {
    setInternalVehicle(currentVehicle);
  }, [currentVehicle]);


  if (!internalVehicle) {
    return (
      <div className="p-6">
        <Button variant="outline" onClick={onCancel}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to List
        </Button>
        <p className="mt-4 text-center text-muted-foreground">No vehicle selected for verification.</p>
      </div>
    );
  }

  const handleApprove = () => {
    onStatusChange(internalVehicle.id, 'Approved');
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
    onStatusChange(internalVehicle.id, 'Rejected', rejectionReason);
    setRejectionDialogOpen(false);
  };

  const handleAddComment = async (commentText) => {
    try {
      const updatedVehicle = await vehicleService.addComment(internalVehicle.id, commentText);
      setInternalVehicle(updatedVehicle);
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
          <CardTitle className="text-2xl text-primary">Verify Vehicle Details</CardTitle>
          <CardDescription>Review the vehicle's information and documents to approve or reject its registration.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">

          <SectionTitle icon={<User className="w-6 h-6 text-primary" />}>Owner Information</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 border rounded-lg bg-secondary/30">
            <DetailItem label="Owner Name" value={internalVehicle.vendorName} />
            <DetailItem label="Owner ID" value={internalVehicle.vendorId} />
          </div>

          <SectionTitle icon={<Car className="w-6 h-6 text-primary" />}>Vehicle Details</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <DetailItem label="Make/Brand" value={internalVehicle.vehicleMake} icon={<Car className="w-4 h-4 mr-2" />}/>
             <DetailItem label="Model" value={internalVehicle.vehicleModel} icon={<Tag className="w-4 h-4 mr-2" />}/>
             <DetailItem label="Year" value={internalVehicle.vehicleYear} />
             <DetailItem label="Color" value={internalVehicle.vehicleColor} icon={<Palette className="w-4 h-4 mr-2" />}/>
             <DetailItem label="Reg. No." value={internalVehicle.vehicleRegNo} icon={<Info className="w-4 h-4 mr-2" />}/>
             <DetailItem label="Type" value={internalVehicle.vehicleType} icon={<Car className="w-4 h-4 mr-2" />}/>
             <DetailItem label="Chassis No." value={internalVehicle.chassisNumber} />
             <DetailItem label="Engine No." value={internalVehicle.engineNumber} />
             <DetailItem label="Fuel Type" value={internalVehicle.fuelType} icon={<Droplet className="w-4 h-4 mr-2" />}/>
             <DetailItem label="Seating Capacity" value={internalVehicle.seatingCapacity} icon={<UsersIcon className="w-4 h-4 mr-2" />}/>
          </div>
          
          <SectionTitle icon={<FileIcon className="w-6 h-6 text-primary" />}>Ownership Documents</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 border rounded-lg bg-secondary/30">
            <DocumentVerifierRow 
              label="RC Copy" 
              value={internalVehicle.rcCopy} 
              documentType="rcCopy"
              entityId={internalVehicle.id}
              entityType="vehicle"
            />
            <DocumentVerifierRow 
              label="Insurance Copy" 
              value={internalVehicle.insuranceCopy} 
              documentType="insuranceCopy"
              entityId={internalVehicle.id}
              entityType="vehicle"
            />
            <DocumentVerifierRow 
              label="PUC Certificate" 
              value={internalVehicle.pucCertificate} 
              documentType="pucCertificate"
              entityId={internalVehicle.id}
              entityType="vehicle"
            />
          </div>
          
          <SectionTitle icon={<ImageIcon className="w-6 h-6 text-primary" />}>Vehicle Photographs</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <PhotoViewer label="Front Photo" src={internalVehicle.carPhotoFront} />
             <PhotoViewer label="Side Photo" src={internalVehicle.carPhotoSide} />
             <PhotoViewer label="Rear Photo" src={internalVehicle.carPhotoRear} />
          </div>
          
          <CommentsSection comments={internalVehicle.comments} onAddComment={handleAddComment} />


          <div className="flex justify-end space-x-3 pt-6 border-t mt-6">
            <Button variant="outline" onClick={onCancel}>Cancel</Button>
            <Button variant="destructive" onClick={handleOpenRejectDialog} disabled={internalVehicle.status === 'Rejected' || internalVehicle.status === 'Approved'}>
              <XCircle className="mr-2 h-4 w-4" /> Reject
            </Button>
            <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={handleApprove} disabled={internalVehicle.status === 'Approved'}>
              <CheckCircle className="mr-2 h-4 w-4" /> Approve
            </Button>
          </div>

        </CardContent>
      </Card>
    </motion.div>
    
    <Dialog open={rejectionDialogOpen} onOpenChange={setRejectionDialogOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject Vehicle</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="rejectionReason">Reason for Rejection*</Label>
            <Textarea
              id="rejectionReason"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Please provide a detailed reason for rejecting this vehicle..."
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

export default VehicleForm;