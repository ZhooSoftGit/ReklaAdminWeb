import React, { useState, useEffect, useMemo } from 'react';
import { fleetService } from '@/lib/services';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Loader2, Truck, User, Search, Car, Activity, PauseCircle, Phone, MapPin, Clock, Hash, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatDistanceToNow, format } from 'date-fns';

const getOwnershipBadgeColor = (type) => {
  return type === 'Driver Owned'
    ? 'bg-blue-100 text-blue-700 border-blue-300'
    : 'bg-purple-100 text-purple-700 border-purple-300';
};

const OnDutyTable = ({ assignments, isLoading }) => {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="animate-spin inline mr-2 h-6 w-6 text-primary" />
        <span className="text-muted-foreground">Loading fleet assignments...</span>
      </div>
    );
  }

  if (assignments.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">No drivers are currently on duty.</div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader className="bg-secondary/50">
          <TableRow>
            <TableHead><User className="inline-block h-4 w-4 mr-2" />Driver</TableHead>
            <TableHead><Car className="inline-block h-4 w-4 mr-2" />Vehicle</TableHead>
            <TableHead><Shield className="inline-block h-4 w-4 mr-2" />Ownership</TableHead>
            <TableHead><MapPin className="inline-block h-4 w-4 mr-2" />Current Location</TableHead>
            <TableHead><Hash className="inline-block h-4 w-4 mr-2" />Current Trip ID</TableHead>
            <TableHead><Clock className="inline-block h-4 w-4 mr-2" />Login Details</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {assignments.map(({ id, driver, vehicle, ownershipType }) => (
            <TableRow key={id} className="hover:bg-primary/5 transition-colors duration-150">
              <TableCell>
                <p className="font-medium text-foreground">{driver.driverNo}</p>
                <p className="text-sm text-muted-foreground">{driver.phoneNumber}</p>
              </TableCell>
              <TableCell>
                <p className="font-medium text-foreground">{vehicle.vehicleId}</p>
                <p className="text-sm text-muted-foreground">{vehicle.vehicleType}</p>
              </TableCell>
              <TableCell>
                <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getOwnershipBadgeColor(ownershipType)}`}>
                  {ownershipType}
                </span>
              </TableCell>
              <TableCell className="text-foreground/90">{driver.currentLocation || 'N/A'}</TableCell>
              <TableCell className="font-mono text-xs">{driver.currentTripId || 'None'}</TableCell>
              <TableCell>
                <p className="font-medium text-foreground">{formatDistanceToNow(new Date(driver.loginTime), { addSuffix: true })}</p>
                <p className="text-sm text-muted-foreground">Logged in: {format(new Date(driver.loginTime), 'p')}</p>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};


const HaltedTable = ({ assignments, isLoading }) => {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="animate-spin inline mr-2 h-6 w-6 text-primary" />
        <span className="text-muted-foreground">Loading fleet assignments...</span>
      </div>
    );
  }

  if (assignments.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">No drivers are currently halted for 10-30 minutes.</div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader className="bg-secondary/50">
          <TableRow>
            <TableHead><User className="inline-block h-4 w-4 mr-2" />Driver</TableHead>
            <TableHead><Car className="inline-block h-4 w-4 mr-2" />Vehicle</TableHead>
            <TableHead><Shield className="inline-block h-4 w-4 mr-2" />Ownership</TableHead>
            <TableHead><Clock className="inline-block h-4 w-4 mr-2" />Halt Duration</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {assignments.map(({ id, driver, vehicle, ownershipType }) => (
            <TableRow key={id} className="hover:bg-primary/5 transition-colors duration-150">
              <TableCell>
                <div className="flex items-center space-x-3">
                  <Avatar>
                    <AvatarFallback>{driver.fullName.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-foreground">{driver.fullName}</p>
                    <p className="text-sm text-muted-foreground">{driver.driverNo} | {driver.phoneNumber}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <p className="font-medium text-foreground">{vehicle.vehicleMake} {vehicle.vehicleModel}</p>
                <p className="text-sm text-muted-foreground">{vehicle.vehicleRegNo}</p>
              </TableCell>
              <TableCell>
                <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getOwnershipBadgeColor(ownershipType)}`}>
                  {ownershipType}
                </span>
              </TableCell>
              <TableCell className="text-foreground/90 font-medium">
                {formatDistanceToNow(new Date(driver.haltedSince), { addSuffix: true })}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};


const FleetManagementPage = () => {
  const [assignments, setAssignments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    const fetchAssignments = async () => {
      setIsLoading(true);
      try {
        const data = await fleetService.getAssignments();
        setAssignments(data);
      } catch (error) {
        toast({ title: 'Error', description: 'Failed to fetch fleet data.', variant: 'destructive' });
      } finally {
        setIsLoading(false);
      }
    };
    fetchAssignments();
  }, [toast]);

  const filteredAssignments = useMemo(() => {
    if (!searchTerm) return assignments;
    const lowercasedFilter = searchTerm.toLowerCase();
    return assignments.filter(({ driver, vehicle }) => {
      return (
        driver.fullName.toLowerCase().includes(lowercasedFilter) ||
        driver.driverNo.toLowerCase().includes(lowercasedFilter) ||
        driver.phoneNumber.includes(searchTerm) ||
        vehicle.vehicleRegNo.toLowerCase().includes(lowercasedFilter) ||
        vehicle.vehicleId.toLowerCase().includes(lowercasedFilter)
      );
    });
  }, [assignments, searchTerm]);

  const onDutyAssignments = useMemo(() => 
    filteredAssignments.filter(a => 
      a.driver?.loginStatus === 'OnDuty' &&
      a.driver?.status === 'Approved' &&
      a.vehicle?.status === 'Approved'
    ),
  [filteredAssignments]);

  const haltedAssignments = useMemo(() => 
    filteredAssignments.filter(a => {
      if (a.driver?.loginStatus !== 'OffDuty' || !a.driver.haltedSince) return false;
      const haltDurationMinutes = (new Date() - new Date(a.driver.haltedSince)) / (1000 * 60);
      return haltDurationMinutes >= 10 && haltDurationMinutes <= 30;
    }),
  [filteredAssignments]);


  return (
    <motion.div
      className="p-6 space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h1 className="text-3xl font-bold text-primary flex items-center"><Truck className="mr-3 h-8 w-8" /> Fleet Overview</h1>

      <Card className="shadow-lg border-border rounded-xl overflow-hidden bg-card/80 backdrop-blur-sm">
        <CardHeader className="bg-primary/5 p-4 border-b border-border">
          <CardTitle className="text-xl text-primary mb-2">Driver-Vehicle Live Status</CardTitle>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Filter by Driver Name/ID/Phone or Vehicle Reg No/ID..."
              className="pl-10 w-full lg:w-1/2 bg-background"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Tabs defaultValue="on-duty" className="w-full">
            <TabsList className="grid w-full grid-cols-2 rounded-none bg-primary/5">
              <TabsTrigger value="on-duty" className="py-3 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-inner">
                <Activity className="mr-2 h-4 w-4"/> On Duty ({onDutyAssignments.length})
              </TabsTrigger>
              <TabsTrigger value="halted" className="py-3 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-inner">
                <PauseCircle className="mr-2 h-4 w-4"/> Halted (10-30 min) ({haltedAssignments.length})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="on-duty" className="p-0">
              <OnDutyTable 
                assignments={onDutyAssignments} 
                isLoading={isLoading}
              />
            </TabsContent>
            <TabsContent value="halted" className="p-0">
              <HaltedTable 
                assignments={haltedAssignments} 
                isLoading={isLoading}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
        <CardFooter className="p-4 border-t border-border bg-primary/5 text-sm text-muted-foreground">
          Showing real-time status for approved and active fleet.
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default FleetManagementPage;