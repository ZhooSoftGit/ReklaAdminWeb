import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { ArrowLeft, User, Phone, Mail, Calendar, MapPin, CreditCard, FileText as FileIcon, Car, Settings2, Store, UploadCloud } from 'lucide-react';
import { motion } from 'framer-motion';

const SectionTitle = ({ children }) => (
  <h4 className="text-lg font-semibold text-primary mt-6 mb-3 border-b pb-2">{children}</h4>
);

const FileInputStyled = ({ id, name, onChange, currentFile }) => {
  const [fileName, setFileName] = useState(currentFile || '');

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFileName(e.target.files[0].name);
    } else {
      setFileName('');
    }
    if (onChange) {
      onChange(e);
    }
  };

  return (
    <div className="relative">
      <Input
        type="file"
        id={id}
        name={name}
        onChange={handleFileChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
      <div className="flex items-center justify-between p-2 border border-input rounded-md bg-background cursor-pointer">
        <span className="text-muted-foreground truncate pr-2">{fileName || 'Browse or drop file...'}</span>
        <UploadCloud className="h-5 w-5 text-primary" />
      </div>
    </div>
  );
};

const SparPartForm = ({ currentShop, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    fullName: '', // Owner/Contact Person Name
    shopName: '',
    phoneNumber: '',
    emailAddress: '',
    gender: '', // Owner's gender
    dateOfBirth: '', // Owner's DOB
    address: '', // Shop address
    city: '',
    vehicleTypeForParts: '',
    sparPartsDetails: '',
    aadharCard: '',
    panCard: '',
    gstInfo: '',
    shopId: '',
  });
  const { toast } = useToast();

  useEffect(() => {
    if (currentShop) {
      setFormData({
        fullName: currentShop.fullName || '',
        shopName: currentShop.shopName || currentShop.name || '',
        phoneNumber: currentShop.phoneNumber || currentShop.contact || '',
        emailAddress: currentShop.emailAddress || '',
        gender: currentShop.gender || '',
        dateOfBirth: currentShop.dateOfBirth || '',
        address: currentShop.address || '',
        city: currentShop.city || '',
        vehicleTypeForParts: currentShop.vehicleTypeForParts || '',
        sparPartsDetails: currentShop.sparPartsDetails || currentShop.details || '',
        aadharCard: currentShop.aadharCard || '',
        panCard: currentShop.panCard || '',
        gstInfo: currentShop.gstInfo || '',
        shopId: currentShop.shopId || '',
      });
    }
  }, [currentShop]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (files && files[0]) {
      setFormData(prev => ({ ...prev, [name]: files[0].name }));
    } else {
      setFormData(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.shopName || !formData.phoneNumber || !formData.gender || !formData.dateOfBirth || !formData.address || !formData.city) {
      toast({ title: 'Error', description: 'Please fill all mandatory basic details: Owner Name, Shop Name, Phone, Gender, DOB, Address, City.', variant: 'destructive' });
      return;
    }
    if (!formData.vehicleTypeForParts || !formData.sparPartsDetails) {
      toast({ title: 'Error', description: 'Vehicle Type and Spar Parts Details are mandatory.', variant: 'destructive' });
      return;
    }
    if (!formData.aadharCard && !formData.panCard) {
      toast({ title: 'Error', description: 'Either Owner\'s Aadhar Card or Shop/Owner\'s PAN Card is mandatory.', variant: 'destructive' });
      return;
    }
    onSubmit(formData);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3 }}
      className="p-6 space-y-6 max-w-4xl mx-auto"
    >
      <Button variant="outline" onClick={onCancel} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to List
      </Button>
      <Card className="shadow-xl border-primary/20 rounded-lg">
        <CardHeader className="bg-primary/5">
          <CardTitle className="text-2xl text-primary">{currentShop?.id ? 'Edit Spar Parts Shop' : 'Register New Spar Parts Shop'}</CardTitle>
          <CardDescription>Provide comprehensive details for the spar parts shop. Fields marked with * are mandatory.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6 pt-6">
            
            <SectionTitle>Shop & Owner Basic Details</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="shopName" className="text-foreground/80 font-semibold flex items-center"><Store className="w-4 h-4 mr-2" />Shop Name*</Label>
                <Input id="shopName" name="shopName" value={formData.shopName} onChange={handleInputChange} placeholder="e.g., Quality Auto Spares" className="mt-1" required />
              </div>
              <div>
                <Label htmlFor="shopId" className="text-foreground/80 font-semibold">Shop ID</Label>
                 <Input id="shopId" name="shopId" value={formData.shopId} onChange={handleInputChange} placeholder="Auto-generated or Pre-filled" className="mt-1 bg-secondary/20" readOnly={!!currentShop?.id} />
              </div>
              <div>
                <Label htmlFor="fullName" className="text-foreground/80 font-semibold flex items-center"><User className="w-4 h-4 mr-2" />Owner/Contact Full Name*</Label>
                <Input id="fullName" name="fullName" value={formData.fullName} onChange={handleInputChange} placeholder="Owner's full name" className="mt-1" required />
              </div>
              <div>
                <Label htmlFor="phoneNumber" className="text-foreground/80 font-semibold flex items-center"><Phone className="w-4 h-4 mr-2" />Phone Number*</Label>
                <Input id="phoneNumber" name="phoneNumber" type="tel" value={formData.phoneNumber} onChange={handleInputChange} placeholder="Shop contact number" className="mt-1" required />
              </div>
              <div>
                <Label htmlFor="emailAddress" className="text-foreground/80 font-semibold flex items-center"><Mail className="w-4 h-4 mr-2" />Email Address</Label>
                <Input id="emailAddress" name="emailAddress" type="email" value={formData.emailAddress} onChange={handleInputChange} placeholder="Shop email (Optional)" className="mt-1" />
              </div>
               <div>
                <Label htmlFor="city" className="text-foreground/80 font-semibold">City*</Label>
                <Input id="city" name="city" value={formData.city} onChange={handleInputChange} placeholder="e.g., Seattle" className="mt-1" required/>
              </div>
              <div>
                <Label htmlFor="gender" className="text-foreground/80 font-semibold">Owner's Gender*</Label>
                <Select name="gender" value={formData.gender} onValueChange={(value) => handleSelectChange('gender', value)} required>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select gender" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="dateOfBirth" className="text-foreground/80 font-semibold flex items-center"><Calendar className="w-4 h-4 mr-2" />Owner's Date of Birth*</Label>
                <Input id="dateOfBirth" name="dateOfBirth" type="date" value={formData.dateOfBirth} onChange={handleInputChange} className="mt-1" required />
              </div>
            </div>
            <div className="mt-4">
              <Label htmlFor="address" className="text-foreground/80 font-semibold flex items-center"><MapPin className="w-4 h-4 mr-2" />Shop Address*</Label>
              <Input id="address" name="address" value={formData.address} onChange={handleInputChange} placeholder="Full shop address" className="mt-1" required />
            </div>

            <SectionTitle>Spar Parts Information</SectionTitle>
            <div className="mt-4">
              <Label htmlFor="vehicleTypeForParts" className="text-foreground/80 font-semibold flex items-center"><Car className="w-4 h-4 mr-2" />Vehicle Type Serviced*</Label>
              <Input id="vehicleTypeForParts" name="vehicleTypeForParts" value={formData.vehicleTypeForParts} onChange={handleInputChange} placeholder="e.g., Cars, Motorcycles, Trucks, All" className="mt-1" required />
            </div>
            <div className="mt-4">
              <Label htmlFor="sparPartsDetails" className="text-foreground/80 font-semibold flex items-center"><Settings2 className="w-4 h-4 mr-2" />Spar Parts Details / Specialization*</Label>
              <Textarea id="sparPartsDetails" name="sparPartsDetails" value={formData.sparPartsDetails} onChange={handleInputChange} placeholder="e.g., Genuine OEM parts, Performance parts..." className="mt-1" required />
            </div>
            
            <SectionTitle>Shop Government & Tax Documents</SectionTitle>
            <p className="text-sm text-muted-foreground mb-2">Please upload Owner's Aadhar Card OR Shop/Owner's PAN Card.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="aadharCard" className="text-foreground/80 font-semibold flex items-center"><FileIcon className="w-4 h-4 mr-2" />Owner's Aadhar Card (or PAN)</Label>
                <FileInputStyled id="aadharCard" name="aadharCard" onChange={handleFileChange} currentFile={formData.aadharCard} />
              </div>
              <div>
                <Label htmlFor="panCard" className="text-foreground/80 font-semibold flex items-center"><FileIcon className="w-4 h-4 mr-2" />Shop/Owner's PAN Card (or Aadhar)</Label>
                <FileInputStyled id="panCard" name="panCard" onChange={handleFileChange} currentFile={formData.panCard} />
              </div>
            </div>
            <div className="mt-4">
              <Label htmlFor="gstInfo" className="text-foreground/80 font-semibold flex items-center"><CreditCard className="w-4 h-4 mr-2" />Shop GST Information</Label>
              <Input id="gstInfo" name="gstInfo" value={formData.gstInfo} onChange={handleInputChange} placeholder="Shop GSTIN (Optional)" className="mt-1" />
            </div>
            
            <div className="flex justify-end space-x-3 pt-6">
              <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
              <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">{currentShop?.id ? 'Save Changes' : 'Register Shop'}</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default SparPartForm;