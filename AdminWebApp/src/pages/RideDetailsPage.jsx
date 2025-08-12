import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { rideService, notificationService } from '@/lib/services';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, User, Car, MapPin, Calendar, Clock, CircleDollarSign, Phone, Building, Route, BellRing } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

const DetailRow = ({ icon: Icon, label, value, className }) => (
  <div className="flex items-start space-x-4 py-3 border-b border-border last:border-b-0">
    <Icon className="h-5 w-5 text-primary mt-1" />
    <div className="flex-1">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className={`text-base font-semibold text-foreground ${className}`}>{value}</p>
    </div>
  </div>
);

const RideDetailsPage = () => {
  const { rideId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [ride, setRide] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotifying, setIsNotifying] = useState(false);

  useEffect(() => {
    const fetchRideDetails = async () => {
      setIsLoading(true);
      try {
        const rideData = await rideService.getRideById(rideId);
        if (rideData) {
          setRide(rideData);
        } else {
          toast({ title: 'Error', description: 'Ride not found.', variant: 'destructive' });
          navigate('/admin');
        }
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to fetch ride details.', variant: 'destructive' });
      } finally {
        setIsLoading(false);
      }
    };
    fetchRideDetails();
  }, [rideId, toast, navigate]);

  const handleNotifyDrivers = async () => {
    setIsNotifying(true);
    try {
      const result = await notificationService.notifyNearbyDrivers(rideId);
      if (result.notifiedCount > 0) {
        toast({
          title: 'Drivers Notified!',
          description: `Successfully notified ${result.notifiedCount} nearby driver(s).`,
        });
      } else {
        toast({
          title: 'No Drivers Found',
          description: 'No available drivers match the ride criteria right now.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Notification Failed',
        description: error.message || 'Could not send notifications.',
        variant: 'destructive',
      });
    } finally {
      setIsNotifying(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full p-6">
        <Loader2 className="animate-spin h-12 w-12 text-primary" />
      </div>
    );
  }

  if (!ride) {
    return (
      <div className="text-center py-10">
        <p>Could not load ride details.</p>
        <Button onClick={() => navigate('/admin')} className="mt-4">Go Back</Button>
      </div>
    );
  }

  return (
    <motion.div
      className="p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to List
      </Button>
      <Card className="shadow-lg border-border rounded-xl overflow-hidden bg-card/80 backdrop-blur-sm">
        <CardHeader className="bg-primary/5">
          <CardTitle className="text-2xl text-primary">Ride Details</CardTitle>
          <CardDescription>Ride ID: {ride.id}</CardDescription>
        </CardHeader>
        <CardContent className="p-6 grid md:grid-cols-2 gap-x-8 gap-y-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Trip Information</h3>
            <DetailRow icon={MapPin} label="Pickup Location" value={ride.pickup} />
            <DetailRow icon={MapPin} label="Drop-off Location" value={ride.drop} />
            <DetailRow icon={Calendar} label="Pickup Date" value={format(ride.startTime, 'PPP')} />
            <DetailRow icon={Clock} label="Pickup Time" value={format(ride.startTime, 'p')} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Customer & Cost</h3>
            <DetailRow icon={User} label="Customer Name" value={ride.passenger} />
            <DetailRow icon={Phone} label="Customer Contact" value={ride.passengerContact} />
            <DetailRow icon={CircleDollarSign} label="Ride Cost" value={`${ride.fare.toFixed(2)}`} />
            <DetailRow icon={Route} label="Distance" value={`${ride.distanceKm} km`} />
          </div>
          <div className="md:col-span-2">
            <h3 className="text-lg font-semibold text-foreground mb-2 pt-4 border-t border-border">Assignment Details</h3>
            <div className="grid md:grid-cols-3 gap-x-8">
                <DetailRow icon={User} label="Driver" value={ride.driverName} className={ride.driverName === 'Not Assigned' ? 'text-red-500' : ''}/>
                <DetailRow icon={Car} label="Vehicle" value={ride.vehicleInfo === 'N/A' ? 'Not Assigned' : `${ride.vehicleInfo} (${ride.vehicleRegNo})`} />
                <DetailRow icon={Building} label="Vendor" value={ride.vendorName} />
            </div>
             {ride.driverName === 'Not Assigned' && (
              <div className="mt-6 text-center">
                <Button 
                  onClick={handleNotifyDrivers} 
                  disabled={isNotifying}
                  size="lg"
                  className="bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-lg hover:shadow-xl transition-shadow"
                >
                  {isNotifying ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <BellRing className="mr-2 h-5 w-5" />}
                  {isNotifying ? 'Notifying...' : 'Notify Nearby Drivers'}
                </Button>
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="bg-primary/5 p-4 flex justify-end">
            <span className={`px-4 py-2 text-sm font-bold rounded-full border ${ride.status === 'Ongoing' ? 'bg-blue-100 text-blue-800 border-blue-300' : 'bg-yellow-100 text-yellow-800 border-yellow-300' }`}>
                Status: {ride.status}
            </span>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default RideDetailsPage;