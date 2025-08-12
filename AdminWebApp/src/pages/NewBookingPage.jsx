import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CalendarPlus, MapPin, Users, CalendarDays, Clock, Car, Briefcase, Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { motion } from 'framer-motion';
import { bookingService, rideService } from '@/lib/services';

const NewBookingPage = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const initialFormData = {
    pickupLocation: '',
    dropLocation: '',
    date: '',
    time: '',
    passengers: '1',
    bookingType: 'local',
    rentalHours: '4',
    vehicleType: '',
  };
  const [formData, setFormData] = useState(initialFormData);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value, ...(name === 'bookingType' && { dropLocation: '' }) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.pickupLocation || 
        (formData.bookingType !== 'rental' && !formData.dropLocation) || 
        !formData.date || 
        !formData.time || 
        !formData.vehicleType || 
        (formData.bookingType === 'rental' && !formData.rentalHours)) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields to create a booking.',
        variant: 'destructive',
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const result = await bookingService.bookRide(formData);
      if (result.success && result.newRide) {
        await rideService.addRide(result.newRide);
        toast({
          title: 'Booking Created!',
          description: `New ride has been scheduled and added to Upcoming Rides. Booking ID: ${result.bookingId}`,
        });
        setFormData(initialFormData);
      } else {
        throw new Error(result.message || 'Failed to create booking.');
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <motion.div 
      className="p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h1 className="text-3xl font-bold text-primary mb-6 flex items-center">
        <CalendarPlus className="mr-3 h-8 w-8" /> New Ride Booking
      </h1>
      <Card className="shadow-lg border-border rounded-xl overflow-hidden bg-card/80 backdrop-blur-sm">
        <CardHeader className="bg-primary/5 p-4 border-b border-border">
          <CardTitle className="text-xl text-primary">Enter Ride Details</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className={`space-y-2 ${formData.bookingType === 'rental' ? 'md:col-span-2' : ''}`}>
              <Label htmlFor="pickupLocation" className="flex items-center text-foreground/80 font-semibold"><MapPin className="mr-2 h-4 w-4 text-primary/70" /> Pickup Location</Label>
              <Input id="pickupLocation" name="pickupLocation" value={formData.pickupLocation} onChange={handleInputChange} placeholder="Enter pickup address" className="bg-background border-primary/30 focus:border-primary" required/>
            </div>
            
            {formData.bookingType !== 'rental' && (
              <div className="space-y-2">
                <Label htmlFor="dropLocation" className="flex items-center text-foreground/80 font-semibold"><MapPin className="mr-2 h-4 w-4 text-red-500" /> Drop-off Location</Label>
                <Input id="dropLocation" name="dropLocation" value={formData.dropLocation} onChange={handleInputChange} placeholder="Enter drop-off address" className="bg-background border-primary/30 focus:border-primary" required={formData.bookingType !== 'rental'}/>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="date" className="flex items-center text-foreground/80 font-semibold"><CalendarDays className="mr-2 h-4 w-4 text-primary/70" /> Date</Label>
              <Input id="date" name="date" type="date" value={formData.date} onChange={handleInputChange} className="bg-background border-primary/30 focus:border-primary" required/>
            </div>
            <div className="space-y-2">
              <Label htmlFor="time" className="flex items-center text-foreground/80 font-semibold"><Clock className="mr-2 h-4 w-4 text-primary/70" /> Time</Label>
              <Input id="time" name="time" type="time" value={formData.time} onChange={handleInputChange} className="bg-background border-primary/30 focus:border-primary" required/>
            </div>
            <div className="space-y-2">
              <Label htmlFor="passengers" className="flex items-center text-foreground/80 font-semibold"><Users className="mr-2 h-4 w-4 text-primary/70" /> Number of Passengers</Label>
              <Select name="passengers" value={formData.passengers} onValueChange={(value) => handleSelectChange('passengers', value)}>
                <SelectTrigger className="bg-background border-primary/30 focus:border-primary">
                  <SelectValue placeholder="Select passengers" />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6].map(num => (
                    <SelectItem key={num} value={String(num)}>{num} Passenger{num > 1 ? 's' : ''}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bookingType" className="flex items-center text-foreground/80 font-semibold"><Briefcase className="mr-2 h-4 w-4 text-primary/70" /> Booking Type</Label>
              <Select name="bookingType" value={formData.bookingType} onValueChange={(value) => handleSelectChange('bookingType', value)}>
                <SelectTrigger className="bg-background border-primary/30 focus:border-primary">
                  <SelectValue placeholder="Select booking type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="local">Local</SelectItem>
                  <SelectItem value="rental">Rental</SelectItem>
                  <SelectItem value="outstation">Outstation</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {formData.bookingType === 'rental' && (
              <div className="space-y-2">
                <Label htmlFor="rentalHours" className="flex items-center text-foreground/80 font-semibold"><Clock className="mr-2 h-4 w-4 text-primary/70" /> Rental Duration (Hours)</Label>
                <Select name="rentalHours" value={formData.rentalHours} onValueChange={(value) => handleSelectChange('rentalHours', value)}>
                  <SelectTrigger className="bg-background border-primary/30 focus:border-primary">
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="4">4 Hours</SelectItem>
                    <SelectItem value="8">8 Hours</SelectItem>
                    <SelectItem value="12">12 Hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="vehicleType" className="flex items-center text-foreground/80 font-semibold"><Car className="mr-2 h-4 w-4 text-primary/70" /> Vehicle Type Preference</Label>
              <Select name="vehicleType" value={formData.vehicleType} onValueChange={(value) => handleSelectChange('vehicleType', value)} required>
                <SelectTrigger className="bg-background border-primary/30 focus:border-primary">
                  <SelectValue placeholder="Select preferred vehicle type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Sedan">Sedan (Standard)</SelectItem>
                  <SelectItem value="SUV">SUV (Large)</SelectItem>
                  <SelectItem value="Hatchback">Hatchback (Compact)</SelectItem>
                  <SelectItem value="Luxury">Luxury</SelectItem>
                  <SelectItem value="Any">Any Available</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2 flex justify-end pt-4">
              <Button type="submit" disabled={isSubmitting} className="bg-gradient-to-r from-primary to-teal-600 hover:from-primary/90 hover:to-teal-600/90 text-primary-foreground text-lg py-3 px-8 shadow-md transition-all duration-300 ease-in-out transform hover:scale-105 w-full md:w-auto">
                {isSubmitting ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <CalendarPlus className="mr-2 h-5 w-5" />}
                {isSubmitting ? 'Creating Booking...' : 'Create Booking'}
              </Button>
            </div>
          </form>
        </CardContent>
        <CardFooter className="p-4 border-t border-border bg-primary/5 text-sm text-muted-foreground">
          New bookings for all ride types will be added to the 'Upcoming Rides' schedule.
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default NewBookingPage;