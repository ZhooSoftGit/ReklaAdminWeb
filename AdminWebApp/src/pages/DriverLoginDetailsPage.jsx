import React, { useState, useEffect } from 'react';
import { driverLoginService, driverService } from '@/lib/services';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, UserCog, MapPin, Car, Users, Search, BarChart3, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';

const StatCard = ({ title, count, icon: Icon, color }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
  >
    <Card className="shadow-md border-l-4" style={{ borderLeftColor: color }}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-5 w-5 text-muted-foreground" style={{ color }} />
      </CardHeader>
      <CardContent>
        <div className="text-4xl font-bold">{count}</div>
      </CardContent>
    </Card>
  </motion.div>
);

const DriverLoginDetailsPage = () => {
  const [stats, setStats] = useState({ cityCounts: {}, vehicleTypeCounts: {}, totalOnDuty: 0 });
  const [searchResults, setSearchResults] = useState([]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const [filters, setFilters] = useState({ city: 'all', vehicleType: 'all', searchTerm: '' });
  const [filterOptions, setFilterOptions] = useState({ cities: [], vehicleTypes: [] });

  const { toast } = useToast();

  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoadingStats(true);
      try {
        const statsData = await driverLoginService.getLoginStats();
        setStats(statsData);

        const cities = ['all', ...Object.keys(statsData.cityCounts)];
        const vehicleTypes = ['all', ...Object.keys(statsData.vehicleTypeCounts)];
        setFilterOptions({ cities, vehicleTypes });

      } catch (error) {
        toast({ title: 'Error', description: 'Failed to fetch login statistics.', variant: 'destructive' });
      } finally {
        setIsLoadingStats(false);
      }
    };
    fetchInitialData();
  }, [toast]);

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({ ...prev, [filterName]: value }));
  };

  const handleSearch = async () => {
    setIsSearching(true);
    setHasSearched(true);
    try {
      const results = await driverLoginService.searchLogins(filters);
      setSearchResults(results);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to perform search.', variant: 'destructive' });
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };
  
  const clearSearch = () => {
    setFilters({ city: 'all', vehicleType: 'all', searchTerm: '' });
    setHasSearched(false);
    setSearchResults([]);
  };

  const renderStats = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" />Logins by City</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Object.entries(stats.cityCounts).map(([city, count]) => (
            <StatCard key={city} title={city} count={count} icon={Users} color="#3b82f6" />
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Car className="h-5 w-5 text-primary" />Logins by Vehicle Type</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Object.entries(stats.vehicleTypeCounts).map(([type, count]) => (
            <StatCard key={type} title={type} count={count} icon={Car} color="#8b5cf6" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
  
  const renderSearchResults = () => (
    <Card className="shadow-lg border-border rounded-xl overflow-hidden bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Search Results</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Driver</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Login Time</TableHead>
                <TableHead>Current Location</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isSearching ? (
                <TableRow><TableCell colSpan={4} className="h-64 text-center"><Loader2 className="animate-spin h-8 w-8 text-primary" /></TableCell></TableRow>
              ) : searchResults.length > 0 ? (
                searchResults.map(driver => (
                  <TableRow key={driver.id}>
                    <TableCell>
                      <div className="font-medium">{driver.fullName}</div>
                      <div className="text-sm text-muted-foreground">{driver.driverNo}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{driver.vehicleRegNo}</div>
                      <div className="text-sm text-muted-foreground">{driver.assignedVehicleType}</div>
                    </TableCell>
                    <TableCell>{driver.loginTime ? format(new Date(driver.loginTime), 'Pp') : 'N/A'}</TableCell>
                    <TableCell className="max-w-xs truncate">{driver.currentLocation}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow><TableCell colSpan={4} className="h-64 text-center text-muted-foreground">No results found for your search criteria.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      <CardFooter className="p-4 border-t border-border bg-primary/5 text-sm text-muted-foreground">
        Found {searchResults.length} on-duty drivers.
      </CardFooter>
    </Card>
  );

  return (
    <motion.div 
      className="p-6 space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-primary flex items-center"><UserCog className="mr-3 h-8 w-8" /> Driver Login Details</h1>
        <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-green-500" />
            <span className="text-xl font-bold">{stats.totalOnDuty}</span>
            <span className="text-muted-foreground">Drivers On Duty</span>
        </div>
      </div>
      
      <Card className="shadow-lg border-border rounded-xl bg-card/80 backdrop-blur-sm">
        <CardHeader className="bg-primary/5 p-4 border-b border-border">
          <CardTitle className="text-xl text-primary mb-4 flex items-center gap-2"><Search />Find Driver Logins</CardTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <Select value={filters.city} onValueChange={(val) => handleFilterChange('city', val)}>
              <SelectTrigger><SelectValue placeholder="Filter by City" /></SelectTrigger>
              <SelectContent>
                {filterOptions.cities.map(city => <SelectItem key={city} value={city}>{city === 'all' ? 'All Cities' : city}</SelectItem>)}
              </SelectContent>
            </Select>

            <Select value={filters.vehicleType} onValueChange={(val) => handleFilterChange('vehicleType', val)}>
              <SelectTrigger><SelectValue placeholder="Filter by Vehicle Type" /></SelectTrigger>
              <SelectContent>
                {filterOptions.vehicleTypes.map(type => <SelectItem key={type} value={type}>{type === 'all' ? 'All Vehicle Types' : type}</SelectItem>)}
              </SelectContent>
            </Select>

            <div className="lg:col-span-2">
              <Input
                placeholder="Search by Driver/Vehicle ID or Name..."
                value={filters.searchTerm}
                onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
              />
            </div>
            
            <div className="flex gap-2 lg:col-start-4">
                <Button onClick={handleSearch} className="w-full" disabled={isSearching}>
                    {isSearching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
                    Search
                </Button>
                {hasSearched && (
                    <Button variant="ghost" onClick={clearSearch} className="w-full">
                        <X className="mr-2 h-4 w-4" /> Clear
                    </Button>
                )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={hasSearched ? 'results' : 'stats'}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {isLoadingStats ? (
                <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
              ) : hasSearched ? (
                renderSearchResults()
              ) : (
                renderStats()
              )}
            </motion.div>
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default DriverLoginDetailsPage;