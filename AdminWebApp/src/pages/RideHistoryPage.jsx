import React, { useState, useEffect } from 'react';
import { rideService, vendorService, driverService, vehicleService } from '@/lib/services';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Loader2, Search, History, Filter, X, ArrowLeft, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const getStatusBadge = (status) => {
  const baseClasses = 'px-2 py-1 text-xs font-semibold rounded-full border';
  switch (status) {
    case 'Completed': return `${baseClasses} bg-green-100 text-green-800 border-green-300`;
    case 'Ongoing': return `${baseClasses} bg-blue-100 text-blue-800 border-blue-300`;
    case 'Scheduled': return `${baseClasses} bg-yellow-100 text-yellow-800 border-yellow-300`;
    case 'Cancelled': return `${baseClasses} bg-red-100 text-red-800 border-red-300`;
    default: return `${baseClasses} bg-gray-100 text-gray-800 border-gray-300`;
  }
};

const RideHistoryPage = () => {
  const [rides, setRides] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingFilters, setIsFetchingFilters] = useState(true);
  const [filters, setFilters] = useState({ vendor: 'all', driver: 'all', vehicle: 'all', searchTerm: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [paginationInfo, setPaginationInfo] = useState({ total: 0, totalPages: 1, hasMore: false });
  const { toast } = useToast();

  useEffect(() => {
    const fetchFilterData = async () => {
      setIsFetchingFilters(true);
      try {
        const [vendorData, driverData, vehicleData] = await Promise.all([
          vendorService.getAll(),
          driverService.getAll(),
          vehicleService.getAll(),
        ]);
        setVendors(vendorData.filter(v => v.status === 'Approved'));
        setDrivers(driverData.filter(d => d.status === 'Approved'));
        setVehicles(vehicleData.filter(v => v.status === 'Approved'));
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to fetch filter options.', variant: 'destructive' });
      } finally {
        setIsFetchingFilters(false);
      }
    };
    fetchFilterData();
  }, [toast]);

  useEffect(() => {
    const fetchRides = async () => {
      setIsLoading(true);
      try {
        const response = await rideService.getHistoryPaginated({
          page: currentPage,
          limit: 10,
          filters,
        });
        setRides(response.data);
        setPaginationInfo({
          total: response.total,
          totalPages: response.totalPages,
          hasMore: response.hasMore,
        });
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to fetch ride history.', variant: 'destructive' });
      } finally {
        setIsLoading(false);
      }
    };
    fetchRides();
  }, [currentPage, filters, toast]);

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({ ...prev, [filterName]: value }));
    setCurrentPage(1);
  };
  
  const clearFilters = () => {
    setFilters({ vendor: 'all', driver: 'all', vehicle: 'all', searchTerm: '' });
    setCurrentPage(1);
  };

  const hasActiveFilters = filters.vendor !== 'all' || filters.driver !== 'all' || filters.vehicle !== 'all' || filters.searchTerm !== '';

  return (
    <motion.div
      className="p-6 space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-primary flex items-center"><History className="mr-3 h-8 w-8" /> Ride History</h1>
      </div>
      
      <Card className="shadow-lg border-border rounded-xl overflow-hidden bg-card/80 backdrop-blur-sm">
        <CardHeader className="p-4 border-b border-border">
          <div className="flex items-center gap-2 mb-4">
             <Filter className="h-5 w-5 text-primary" />
             <CardTitle className="text-xl">Filters</CardTitle>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            <Select value={filters.vendor} onValueChange={(value) => handleFilterChange('vendor', value)} disabled={isFetchingFilters}>
              <SelectTrigger><SelectValue placeholder="Filter by Vendor" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Vendors</SelectItem>
                {vendors.map(v => <SelectItem key={v.id} value={v.id}>{v.fullName}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filters.driver} onValueChange={(value) => handleFilterChange('driver', value)} disabled={isFetchingFilters}>
              <SelectTrigger><SelectValue placeholder="Filter by Driver" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Drivers</SelectItem>
                {drivers.map(d => <SelectItem key={d.id} value={d.id}>{d.fullName}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filters.vehicle} onValueChange={(value) => handleFilterChange('vehicle', value)} disabled={isFetchingFilters}>
              <SelectTrigger><SelectValue placeholder="Filter by Vehicle" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Vehicles</SelectItem>
                {vehicles.map(v => <SelectItem key={v.id} value={v.id}>{v.vehicleRegNo} ({v.vehicleMake})</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="relative lg:col-span-1 xl:col-span-2">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search rides..."
                  className="pl-10 w-full"
                  value={filters.searchTerm}
                  onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
                />
            </div>
            {hasActiveFilters && (
                <Button variant="ghost" onClick={clearFilters} className="flex items-center text-sm text-muted-foreground hover:text-primary">
                    <X className="w-4 h-4 mr-1"/> Clear Filters
                </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ride ID</TableHead>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Trip Details</TableHead>
                  <TableHead>Passenger</TableHead>
                  <TableHead>Driver & Vehicle</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead className="text-right">Fare</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-64 text-center">
                      <div className="flex justify-center items-center">
                        <Loader2 className="animate-spin h-8 w-8 text-primary" />
                      </div>
                    </TableCell>
                  </TableRow>
                ) : rides.length > 0 ? (
                  rides.map(ride => (
                    <TableRow key={ride.id}>
                      <TableCell className="font-mono text-xs">{ride.id}</TableCell>
                      <TableCell>
                          <p className="font-medium">{new Date(ride.startTime).toLocaleDateString()}</p>
                          <p className="text-xs text-muted-foreground">{new Date(ride.startTime).toLocaleTimeString()}</p>
                      </TableCell>
                      <TableCell>
                          <p className="font-medium truncate max-w-xs">{ride.pickup}</p>
                          <p className="text-muted-foreground text-sm truncate max-w-xs">to {ride.drop}</p>
                      </TableCell>
                      <TableCell>{ride.passenger}</TableCell>
                      <TableCell>
                          <p className="font-medium">{ride.driverName}</p>
                          <p className="text-muted-foreground text-sm">{ride.vehicleRegNo}</p>
                      </TableCell>
                      <TableCell>{ride.vendorName}</TableCell>
                      <TableCell className="text-right font-medium">${ride.fare.toFixed(2)}</TableCell>
                      <TableCell className="text-center"><span className={getStatusBadge(ride.status)}>{ride.status}</span></TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center h-24 text-muted-foreground">
                      No rides found matching your criteria.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <CardFooter className="p-4 border-t border-border flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{rides.length}</span> of <span className="font-medium">{paginationInfo.total}</span> total rides.
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1 || isLoading}>
              <ArrowLeft className="h-4 w-4 mr-1" /> Previous
            </Button>
            <span className="text-sm font-medium w-24 text-center">
              Page {currentPage} of {paginationInfo.totalPages || 1}
            </span>
            <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => p + 1)} disabled={!paginationInfo.hasMore || isLoading}>
              Next <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default RideHistoryPage;