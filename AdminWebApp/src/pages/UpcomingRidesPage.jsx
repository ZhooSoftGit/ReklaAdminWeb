import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Clock, Eye, CircleDollarSign, Loader2, Calendar as CalendarIcon, Filter, X, BellRing } from 'lucide-react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { rideService, notificationService } from '@/lib/services';
import { useToast } from '@/components/ui/use-toast';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

const getStatusBadgeColor = (status) => {
  if (status === 'Scheduled') return 'bg-yellow-100 text-yellow-700 border-yellow-300';
  return 'bg-gray-100 text-gray-700 border-gray-300';
};

const RidesTable = ({ rides, isLoading }) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [notifyingRideId, setNotifyingRideId] = useState(null);

  const handleNotifyDrivers = async (rideId) => {
    setNotifyingRideId(rideId);
    try {
      const result = await notificationService.notifyNearbyDrivers(rideId);
      if (result.notifiedCount > 0) {
        toast({
          title: 'Drivers Notified!',
          description: `Successfully notified ${result.notifiedCount} driver(s) for ride ${rideId}.`,
        });
      } else {
        toast({
          title: 'No Drivers Found',
          description: 'No available drivers match this ride.',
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
      setNotifyingRideId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin h-8 w-8 text-primary" />
      </div>
    );
  }

  if (rides.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No upcoming rides match the current filters.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader className="bg-secondary/50">
          <TableRow>
            <TableHead className="text-primary/80">Ride ID</TableHead>
            <TableHead className="text-primary/80">Route</TableHead>
            <TableHead className="text-primary/80">Assignment</TableHead>
            <TableHead className="text-primary/80">Passenger</TableHead>
            <TableHead className="text-primary/80">Fare</TableHead>
            <TableHead className="text-primary/80">Status</TableHead>
            <TableHead className="text-primary/80">Scheduled Time</TableHead>
            <TableHead className="text-right text-primary/80">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rides.map((ride, index) => (
            <motion.tr 
              key={ride.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: index * 0.05 }}
              className="hover:bg-primary/5 transition-colors duration-150"
            >
              <TableCell className="font-medium text-foreground/90">{ride.id}</TableCell>
              <TableCell className="text-foreground/90 max-w-xs">
                <div className="font-medium">{ride.city}, {ride.vehicleType}</div>
                <div className="text-xs text-muted-foreground truncate" title={`${ride.pickup} to ${ride.drop}`}>{ride.pickup} ➔ {ride.drop}</div>
              </TableCell>
              <TableCell>
                {ride.driverName !== 'Not Assigned' ? (
                  <div className="font-medium text-foreground/90">{ride.driverName}</div>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-teal-500 text-teal-600 hover:bg-teal-50 hover:text-teal-700 text-xs"
                    disabled={notifyingRideId === ride.id}
                    onClick={() => handleNotifyDrivers(ride.id)}
                  >
                    {notifyingRideId === ride.id ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <BellRing className="mr-2 h-4 w-4" />
                    )}
                    Notify
                  </Button>
                )}
              </TableCell>
              <TableCell className="text-foreground/90">{ride.passenger}</TableCell>
              <TableCell className="text-foreground/90 flex items-center gap-1"><CircleDollarSign className="h-4 w-4 text-green-500"/>${ride.fare.toFixed(2)}</TableCell>
              <TableCell>
                <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getStatusBadgeColor(ride.status)}`}>
                  {ride.status}
                </span>
              </TableCell>
              <TableCell className="text-xs text-foreground/70">
                <div className="flex items-center gap-1">{format(ride.startTime, 'PPP')}</div>
                <div className="flex items-center gap-1">{format(ride.startTime, 'p')}</div>
              </TableCell>
              <TableCell className="text-right space-x-1">
                <Button variant="ghost" size="icon" className="text-blue-600 hover:text-blue-500" title="View Details" onClick={() => navigate(`/admin/ride/${ride.id}`)}>
                  <Eye className="h-5 w-5" />
                </Button>
              </TableCell>
            </motion.tr>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

const UpcomingRidesPage = () => {
  const [rides, setRides] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({ city: 'all', vehicleType: 'all', startDate: undefined });
  const { toast } = useToast();

  const cities = useMemo(() => ['all', ...new Set(rides.map(r => r.city))], [rides]);
  const vehicleTypes = useMemo(() => ['all', ...new Set(rides.map(r => r.vehicleType))], [rides]);

  useEffect(() => {
    const fetchUpcomingRides = async () => {
      setIsLoading(true);
      try {
        const upcomingRidesData = await rideService.getRides({ status: 'Scheduled', ...filters });
        setRides(upcomingRidesData);
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to fetch upcoming rides.', variant: 'destructive' });
      } finally {
        setIsLoading(false);
      }
    };
    fetchUpcomingRides();
  }, [filters, toast]);
  
  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({...prev, [filterName]: value}));
  };

  const clearFilters = () => {
    setFilters({ city: 'all', vehicleType: 'all', startDate: undefined });
  };
  
  const isAnyFilterActive = filters.city !== 'all' || filters.vehicleType !== 'all' || filters.startDate;

  return (
    <motion.div 
      className="p-6 space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-primary flex items-center"><Clock className="mr-3 h-8 w-8" />Upcoming Rides</h1>
      </div>

      <Card className="shadow-lg border-border rounded-xl overflow-hidden bg-card/80 backdrop-blur-sm">
        <CardHeader className="bg-primary/5 p-4 border-b border-border space-y-4">
            <div className="flex items-center gap-2">
                <Filter className="h-5 w-5 text-primary" />
                <CardTitle className="text-xl text-primary">Filter Upcoming Rides</CardTitle>
            </div>
            <div className="flex flex-col md:flex-row gap-4 items-end">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-grow">
                    <div className="space-y-1">
                        <label className="text-sm font-medium text-muted-foreground">City</label>
                        <Select value={filters.city} onValueChange={(val) => handleFilterChange('city', val)}>
                            <SelectTrigger><SelectValue placeholder="Filter by city" /></SelectTrigger>
                            <SelectContent>
                                {cities.map(city => <SelectItem key={city} value={city}>{city === 'all' ? 'All Cities' : city}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1">
                        <label className="text-sm font-medium text-muted-foreground">Vehicle Type</label>
                        <Select value={filters.vehicleType} onValueChange={(val) => handleFilterChange('vehicleType', val)}>
                            <SelectTrigger><SelectValue placeholder="Filter by vehicle type" /></SelectTrigger>
                            <SelectContent>
                                {vehicleTypes.map(type => <SelectItem key={type} value={type}>{type === 'all' ? 'All Types' : type}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1">
                        <label className="text-sm font-medium text-muted-foreground">Start Date</label>
                        <Popover>
                            <PopoverTrigger asChild>
                            <Button
                                variant={"outline"}
                                className={cn(
                                "w-full justify-start text-left font-normal",
                                !filters.startDate && "text-muted-foreground"
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {filters.startDate ? format(filters.startDate, "PPP") : <span>Pick a date</span>}
                            </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                            <Calendar
                                mode="single"
                                selected={filters.startDate}
                                onSelect={(date) => handleFilterChange('startDate', date)}
                                initialFocus
                            />
                            </PopoverContent>
                        </Popover>
                    </div>
                </div>
                {isAnyFilterActive && (
                    <Button variant="ghost" onClick={clearFilters} className="text-sm text-primary">
                        <X className="h-4 w-4 mr-2"/>
                        Clear Filters
                    </Button>
                )}
            </div>
        </CardHeader>
        <CardContent className="p-0">
           <RidesTable rides={rides} isLoading={isLoading} />
        </CardContent>
        <CardFooter className="p-4 border-t border-border bg-primary/5 text-sm text-muted-foreground">
          Showing {rides.length} upcoming rides based on current filters.
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default UpcomingRidesPage;