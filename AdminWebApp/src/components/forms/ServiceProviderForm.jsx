import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea'; 
import { useToast } from '@/components/ui/use-toast';
import { ArrowLeft, User, Phone, Mail, Calendar, MapPin, CreditCard, FileText as FileIcon, Briefcase, Settings, UploadCloud } from 'lucide-react';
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

const ServiceProviderForm = ({ currentServiceProvider, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    emailAddress: '',
    gender: '',
    dateOfBirth: '',
    address: '',
    serviceType: '',
    serviceDetails: '',
    aadharCard: '',
    panCard: '',
    gstInfo: '',
    providerId: '',
    city: '',
  });
  const { toast } = useToast();

  useEffect(() => {
    if (currentServiceProvider) {
      setFormData({
        fullName: currentServiceProvider.fullName || '',
        phoneNumber: currentServiceProvider.phoneNumber || '',
        emailAddress: currentServiceProvider.emailAddress || '',
        gender: currentServiceProvider.gender || '',
        dateOfBirth: currentServiceProvider.dateOfBirth || '',
        address: currentServiceProvider.address || '',
        serviceType: currentServiceProvider.serviceType || '',
        serviceDetails: currentServiceProvider.serviceDetails || '',
        aadharCard: currentServiceProvider.aadharCard || '',
        panCard: currentServiceProvider.panCard || '',
        gstInfo: currentServiceProvider.gstInfo || '',
        providerId: currentServiceProvider.providerId || '',
        city: currentServiceProvider.city || '',
      });
    }
  }, [currentServiceProvider]);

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
    if (!formData.fullName || !formData.phoneNumber || !formData.gender || !formData.dateOfBirth || !formData.address) {
      toast({ title: 'Error', description: 'Please fill all mandatory basic details: Full Name, Phone, Gender, DOB, Address.', variant: 'destructive' });
      return;
    }
    if (!formData.aadharCard && !formData.panCard) {
      toast({ title: 'Error', description: 'Either Aadhar Card or PAN Card is mandatory.', variant: 'destructive' });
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
          <CardTitle className="text-2xl text-primary">{currentServiceProvider?.id ? 'Edit Service Provider' : 'Register New Service Provider'}</CardTitle>
          <CardDescription>Provide detailed information for the service provider. Fields marked with * are mandatory.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6 pt-6">
            
            <SectionTitle>Basic Details</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="fullName" className="text-foreground/80 font-semibold flex items-center"><User className="w-4 h-4 mr-2" />Full Name*</Label>
                <Input id="fullName" name="fullName" value={formData.fullName} onChange={handleInputChange} placeholder="As per government ID" className="mt-1" required />
              </div>
              <div>
                <Label htmlFor="providerId" className="text-foreground/80 font-semibold">Provider ID</Label>
                 <Input id="providerId" name="providerId" value={formData.providerId} onChange={handleInputChange} placeholder="Auto-generated or Pre-filled" className="mt-1 bg-secondary/20" readOnly={!!currentServiceProvider?.id} />
              </div>
              <div>
                <Label htmlFor="phoneNumber" className="text-foreground/80 font-semibold flex items-center"><Phone className="w-4 h-4 mr-2" />Phone Number*</Label>
                <Input id="phoneNumber" name="phoneNumber" type="tel" value={formData.phoneNumber} onChange={handleInputChange} placeholder="For contact" className="mt-1" required />
              </div>
              <div>
                <Label htmlFor="emailAddress" className="text-foreground/80 font-semibold flex items-center"><Mail className="w-4 h-4 mr-2" />Email Address</Label>
                <Input id="emailAddress" name="emailAddress" type="email" value={formData.emailAddress} onChange={handleInputChange} placeholder="For communication (Optional)" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="gender" className="text-foreground/80 font-semibold">Gender*</Label>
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
                <Label htmlFor="dateOfBirth" className="text-foreground/80 font-semibold flex items-center"><Calendar className="w-4 h-4 mr-2" />Date of Birth*</Label>
                <Input id="dateOfBirth" name="dateOfBirth" type="date" value={formData.dateOfBirth} onChange={handleInputChange} className="mt-1" required />
              </div>
               <div>
                <Label htmlFor="city" className="text-foreground/80 font-semibold">City*</Label>
                <Input id="city" name="city" value={formData.city} onChange={handleInputChange} placeholder="e.g., Chicago" className="mt-1" required/>
              </div>
            </div>
            <div className="mt-4">
              <Label htmlFor="address" className="text-foreground/80 font-semibold flex items-center"><MapPin className="w-4 h-4 mr-2" />Address*</Label>
              <Input id="address" name="address" value={formData.address} onChange={handleInputChange} placeholder="Proof of residence" className="mt-1" required />
            </div>

            <SectionTitle>Service Information</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="serviceType" className="text-foreground/80 font-semibold flex items-center"><Briefcase className="w-4 h-4 mr-2" />Service Type</Label>
                <Input id="serviceType" name="serviceType" value={formData.serviceType} onChange={handleInputChange} placeholder="e.g., Mechanic, Car Wash (Optional)" className="mt-1" />
              </div>
            </div>
            <div className="mt-4">
              <Label htmlFor="serviceDetails" className="text-foreground/80 font-semibold flex items-center"><Settings className="w-4 h-4 mr-2" />Service Details</Label>
              <Textarea id="serviceDetails" name="serviceDetails" value={formData.serviceDetails} onChange={handleInputChange} placeholder="Describe services (Optional)" className="mt-1" />
            </div>
            
            <SectionTitle>Government & Tax Documents</SectionTitle>
            <p className="text-sm text-muted-foreground mb-2">Please upload Aadhar Card OR PAN Card.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="aadharCard" className="text-foreground/80 font-semibold flex items-center"><FileIcon className="w-4 h-4 mr-2" />Aadhar Card (or PAN)</Label>
                <FileInputStyled id="aadharCard" name="aadharCard" onChange={handleFileChange} currentFile={formData.aadharCard} />
              </div>
              <div>
                <Label htmlFor="panCard" className="text-foreground/80 font-semibold flex items-center"><FileIcon className="w-4 h-4 mr-2" />PAN Card (or Aadhar)</Label>
                <FileInputStyled id="panCard" name="panCard" onChange={handleFileChange} currentFile={formData.panCard} />
              </div>
            </div>
            <div className="mt-4">
              <Label htmlFor="gstInfo" className="text-foreground/80 font-semibold flex items-center"><CreditCard className="w-4 h-4 mr-2" />GST Information</Label>
              <Input id="gstInfo" name="gstInfo" value={formData.gstInfo} onChange={handleInputChange} placeholder="GSTIN (Optional)" className="mt-1" />
            </div>
            
            <div className="flex justify-end space-x-3 pt-6">
              <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
              <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">{currentServiceProvider?.id ? 'Save Changes' : 'Register Provider'}</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ServiceProviderForm;