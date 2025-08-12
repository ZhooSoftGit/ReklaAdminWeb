import React, { useState, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { bookingService } from '@/lib/services/bookingService';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, Car, Clock, MapPin, Phone, Building, Send, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import LocationSearchInput from './LocationSearchInput';

const BookingModal = ({ open, onOpenChange }) => {
  const { toast } = useToast();
  const [rideType, setRideType] = useState('local');
  const [pickupLocation, setPickupLocation] = useState('');
  const [dropLocation, setDropLocation] = useState('');
  const [pickupDate, setPickupDate] = useState(new Date());
  const [rentalHours, setRentalHours] = useState('4');
  const [mobileNumber, setMobileNumber] = useState('');
  const [mobileError, setMobileError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateMobileNumber = useCallback((number) => {
    if (!number) {
      setMobileError('Mobile number is required.');
      return false;
    }
    const mobileRegex = /^\+?(\d{10,15})$/;
    if (!mobileRegex.test(number)) {
      setMobileError('Please enter a valid mobile number (10-15 digits).');
      return false;
    }
    setMobileError('');
    return true;
  }, []);
  
  const handleMobileChange = (e) => {
    const number = e.target.value;
    setMobileNumber(number);
    validateMobileNumber(number);
  };

  const resetForm = () => {
    setRideType('local');
    setPickupLocation('');
    setDropLocation('');
    setPickupDate(new Date());
    setRentalHours('4');
    setMobileNumber('');
    setMobileError('');
    setIsSubmitting(false);
  };
  
  const handleOpenChange = (isOpen) => {
      if (!isOpen) {
        resetForm();
      }
      onOpenChange(isOpen);
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    const isMobileValid = validateMobileNumber(mobileNumber);

    if (!isMobileValid || !pickupLocation || (rideType !== 'rental' && !dropLocation)) {
      toast({
        title: 'Missing or Invalid Information',
        description: 'Please fill in all required fields correctly.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    const bookingData = {
      rideType,
      pickupLocation,
      dropLocation: rideType === 'rental' ? 'N/A' : dropLocation,
      pickupDate: format(pickupDate, 'yyyy-MM-dd'),
      rentalHours: rideType === 'rental' ? `${rentalHours} Hours` : null,
      mobileNumber,
    };

    try {
      const response = await bookingService.bookRide(bookingData);
      if (response.success) {
        toast({
          title: 'Booking Successful!',
          description: response.message,
          className: 'bg-green-100 text-green-800 border-green-300',
        });
        handleOpenChange(false);
      } else {
        throw new Error('Booking failed');
      }
    } catch (error) {
      toast({
        title: 'Booking Failed',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[480px] p-0 bg-transparent border-none shadow-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        >
          <Card className="overflow-hidden border-primary/20 shadow-2xl">
            <DialogHeader className="p-6 bg-primary/10">
              <DialogTitle className="text-2xl font-bold text-primary flex items-center">
                <Car className="mr-3 h-6 w-6" /> Book Your Ride
              </DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Plan your journey with us. Fill in the details below.
              </DialogDescription>
            </DialogHeader>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <Tabs value={rideType} onValueChange={setRideType} className="w-full">
                  <TabsList className="grid w-full grid-cols-3 bg-secondary">
                    <TabsTrigger value="local"><MapPin className="mr-2 h-4 w-4" />Local</TabsTrigger>
                    <TabsTrigger value="rental"><Clock className="mr-2 h-4 w-4" />Rental</TabsTrigger>
                    <TabsTrigger value="outstation"><Building className="mr-2 h-4 w-4" />Outstation</TabsTrigger>
                  </TabsList>
                  <div className="pt-6 space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="pickup">Pickup Location</Label>
                      <LocationSearchInput
                        id="pickup"
                        placeholder="Enter pickup address"
                        value={pickupLocation}
                        onValueChange={setPickupLocation}
                        required
                      />
                    </div>
                    {rideType !== 'rental' && (
                      <div className="space-y-2">
                        <Label htmlFor="drop">Drop Location</Label>
                        <LocationSearchInput
                          id="drop"
                          placeholder="Enter drop-off address"
                          value={dropLocation}
                          onValueChange={setDropLocation}
                          required={rideType !== 'rental'}
                        />
                      </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Pickup Date</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant={'outline'}
                              className={cn(
                                'w-full justify-start text-left font-normal',
                                !pickupDate && 'text-muted-foreground'
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {pickupDate ? format(pickupDate, 'PPP') : <span>Pick a date</span>}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <Calendar
                              mode="single"
                              selected={pickupDate}
                              onSelect={setPickupDate}
                              initialFocus
                              disabled={(date) => date < new Date(new Date().setDate(new Date().getDate() - 1))}
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                      {rideType === 'rental' && (
                        <div className="space-y-2">
                          <Label htmlFor="hours">Rental Hours</Label>
                           <Select onValueChange={setRentalHours} defaultValue={rentalHours}>
                              <SelectTrigger id="hours">
                                <SelectValue placeholder="Select hours" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="4">4 Hours</SelectItem>
                                <SelectItem value="8">8 Hours</SelectItem>
                                <SelectItem value="12">12 Hours</SelectItem>
                              </SelectContent>
                            </Select>
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="mobile">Mobile Number</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="mobile"
                          type="tel"
                          placeholder="Enter your mobile number"
                          className={cn('pl-10', mobileError && 'border-destructive focus-visible:ring-destructive')}
                          value={mobileNumber}
                          onChange={handleMobileChange}
                          required
                        />
                      </div>
                       {mobileError && <p className="text-sm text-destructive mt-1">{mobileError}</p>}
                    </div>
                  </div>
                </Tabs>
                <DialogFooter>
                  <Button type="submit" className="w-full text-lg py-6" disabled={isSubmitting}>
                    {isSubmitting ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Booking...
                        </>
                      ) : (
                        <>
                           <Send className="mr-2 h-4 w-4" />
                           Confirm Booking
                        </>
                      )}
                  </Button>
                </DialogFooter>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
};

export default BookingModal;