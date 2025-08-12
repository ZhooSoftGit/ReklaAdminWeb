import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { MapPin, Search, Eye, CircleDollarSign, Activity, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { rideService } from '@/lib/services';
import { useToast } from '@/components/ui/use-toast';
import { useNavigate } from 'react-router-dom';

const getStatusBadgeColor = (status) => {
  if (status === 'Ongoing') return 'bg-blue-100 text-blue-700 border-blue-300';
  return 'bg-gray-100 text-gray-700 border-gray-300';
};

const RidesTable = ({ rides, isLoading, onShowDetails }) => {
  const navigate = useNavigate();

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
        No ongoing rides at the moment.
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
            <TableHead className="text-primary/80">Driver</TableHead>
            <TableHead className="text-primary/80">Passenger</TableHead>
            <TableHead className="text-primary/80">Fare</TableHead>
            <TableHead className="text-primary/80">Status</TableHead>
            <TableHead className="text-primary/80">Timings</TableHead>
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
              <TableCell className="text-foreground/90">{ride.driverName}</TableCell>
              <TableCell className="text-foreground/90">{ride.passenger}</TableCell>
              <TableCell className="text-foreground/90 flex items-center gap-1"><CircleDollarSign className="h-4 w-4 text-green-500"/>${ride.fare.toFixed(2)}</TableCell>
              <TableCell>
                <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getStatusBadgeColor(ride.status)}`}>
                  {ride.status}
                </span>
              </TableCell>
              <TableCell className="text-xs text-foreground/70">
                <div className="flex items-center gap-1">Start: {format(ride.startTime, 'p')}</div>
                {ride.eta && <div className="flex items-center gap-1">ETA: {format(ride.eta, 'p')}</div>}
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

const CurrentRidesPage = () => {
  const [rides, setRides] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    const fetchOngoingRides = async () => {
      setIsLoading(true);
      try {
        const ongoingRidesData = await rideService.getRides({ status: 'Ongoing' });
        setRides(ongoingRidesData);
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to fetch ongoing rides.', variant: 'destructive' });
      } finally {
        setIsLoading(false);
      }
    };
    fetchOngoingRides();
  }, [toast]);
  
  const filteredRides = useMemo(() => {
    return rides.filter(ride => {
      const term = searchTerm.toLowerCase();
      return ride.id.toLowerCase().includes(term) ||
             ride.pickup.toLowerCase().includes(term) ||
             ride.drop.toLowerCase().includes(term) ||
             ride.driverName.toLowerCase().includes(term) ||
             ride.passenger.toLowerCase().includes(term);
    });
  }, [rides, searchTerm]);

  return (
    <motion.div 
      className="p-6 space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-primary flex items-center"><Activity className="mr-3 h-8 w-8" />Ongoing Rides</h1>
      </div>

      <Card className="shadow-lg border-border rounded-xl overflow-hidden bg-card/80 backdrop-blur-sm">
        <CardHeader className="bg-primary/5 p-4 border-b border-border space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <CardTitle className="text-xl text-primary">Live Ride Monitoring</CardTitle>
            <div className="relative flex-grow md:w-72">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search ongoing rides..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-background border-primary/30 focus:border-primary"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
           <RidesTable rides={filteredRides} isLoading={isLoading} />
        </CardContent>
        <CardFooter className="p-4 border-t border-border bg-primary/5 text-sm text-muted-foreground">
          Showing {filteredRides.length} ongoing rides.
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default CurrentRidesPage;