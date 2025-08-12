import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/components/ui/use-toast';
import { Eye, Search, FileText, Loader2, Trash2, User, Phone } from 'lucide-react';
import { motion } from 'framer-motion';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Pagination from '@/components/Pagination';

const DriverList = ({ 
  drivers, 
  totalDrivers, 
  onVerify, 
  onDelete, 
  isLoading, 
  filters,
  setFilters,
  pagination,
  setPagination
}) => {
  const { toast } = useToast();

  const getStatusBadgeColor = (status) => {
    if (status === 'Approved') return 'bg-green-100 text-green-700 border-green-300';
    if (status === 'Pending') return 'bg-yellow-100 text-yellow-700 border-yellow-300';
    if (status === 'Rejected') return 'bg-red-100 text-red-700 border-red-300';
    return 'bg-gray-100 text-gray-700 border-gray-300';
  };

  const handleViewDocs = (driver) => {
    let docInfo = `Documents for ${driver.fullName}:\n`;
    if(driver.aadharCard) docInfo += `Aadhar: ${driver.aadharCard}\n`;
    if(driver.panCard) docInfo += `PAN: ${driver.panCard}\n`;
    if(driver.drivingLicense) docInfo += `License: ${driver.drivingLicense}\n`;
    if(driver.rejectionReason) docInfo += `\nRejection Reason: ${driver.rejectionReason}`;
    
    toast({
      title: "Driver Documents",
      description: <pre className="whitespace-pre-wrap">{docInfo || "No documents specified."}</pre>,
      duration: 7000
    });
  };

  const handleSearchChange = (e) => {
    setFilters(prev => ({ ...prev, searchTerm: e.target.value }));
  };

  const handleSearchTypeChange = (value) => {
    setFilters(prev => ({ ...prev, searchType: value }));
  };
  
  const handleDriverTypeChange = (value) => {
    setFilters(prev => ({ ...prev, driverType: value }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const typeMapping = {
    'own_driver': 'Own Driver',
    'vendor_driver': 'Vendor Driver',
    'acting_driver': 'Acting Driver',
  };

  const totalPages = pagination ? Math.ceil(totalDrivers / pagination.pageSize) : 1;

  return (
    <Card className="shadow-lg border-border rounded-xl overflow-hidden bg-card/80 backdrop-blur-sm">
      <CardHeader className="bg-primary/5 p-4 border-b border-border">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <CardTitle className="text-xl text-primary whitespace-nowrap">Manage Drivers</CardTitle>
            <div className="flex flex-col md:flex-row w-full gap-2">
              <div className="flex w-full md:w-auto">
                 <Select value={filters.driverType} onValueChange={handleDriverTypeChange}>
                    <SelectTrigger className="w-full md:w-[180px]">
                      <SelectValue placeholder="Driver Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="own_driver">Own Driver</SelectItem>
                      <SelectItem value="vendor_driver">Vendor Driver</SelectItem>
                      <SelectItem value="acting_driver">Acting Driver</SelectItem>
                    </SelectContent>
                  </Select>
              </div>
              <div className="flex w-full">
                <Select value={filters.searchType} onValueChange={handleSearchTypeChange}>
                  <SelectTrigger className="w-[150px] rounded-r-none">
                    <SelectValue placeholder="Search by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="phoneNumber">
                      <div className="flex items-center"><Phone className="h-4 w-4 mr-2" /> Phone</div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <div className="relative w-full">
                  <Input
                    type="search"
                    placeholder="Search by phone number..."
                    value={filters.searchTerm}
                    onChange={handleSearchChange}
                    className="rounded-l-none focus-visible:ring-0"
                  />
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                </div>
              </div>
            </div>
          </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-secondary/50">
              <TableRow>
                <TableHead className="w-[80px] text-primary/80">S.No</TableHead>
                <TableHead className="text-primary/80">Driver Details</TableHead>
                <TableHead className="text-primary/80">Phone</TableHead>
                <TableHead className="text-primary/80">License No.</TableHead>
                <TableHead className="text-primary/80">Type</TableHead>
                <TableHead className="text-primary/80">Vendor ID</TableHead>
                <TableHead className="text-primary/80">Docs</TableHead>
                <TableHead className="text-primary/80">Status</TableHead>
                <TableHead className="text-right text-primary/80">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8">
                    <div className="flex justify-center items-center">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      <span className="ml-2 text-muted-foreground">Loading drivers...</span>
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && drivers.length > 0 ? drivers.map((driver, index) => (
                <motion.tr 
                  key={driver.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="hover:bg-primary/5 transition-colors duration-150"
                >
                  <TableCell className="font-medium text-foreground/90">{pagination ? (pagination.currentPage - 1) * pagination.pageSize + index + 1 : index + 1}</TableCell>
                   <TableCell>
                     <div className="flex items-center space-x-3">
                        <Avatar>
                          <AvatarFallback>
                            {driver.fullName ? driver.fullName.split(' ').map(n => n[0]).join('') : <User />}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-medium text-foreground">{driver.fullName}</p>
                            <p className="text-sm text-muted-foreground">{driver.driverNo}</p>
                        </div>
                      </div>
                  </TableCell>
                  <TableCell className="text-foreground/90">{driver.phoneNumber}</TableCell>
                  <TableCell className="text-foreground/90">{driver.drivingLicense}</TableCell>
                  <TableCell className="text-foreground/90 capitalize">{typeMapping[driver.role] || driver.role}</TableCell>
                  <TableCell className="text-foreground/90">{driver.vendorId || 'N/A'}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="text-primary hover:text-primary/80" onClick={() => handleViewDocs(driver)}>
                      <FileText className="h-5 w-5" />
                    </Button>
                  </TableCell>
                  <TableCell>
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getStatusBadgeColor(driver.status)}`}>
                      {driver.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button variant="outline" size="sm" className="text-blue-600 border-blue-600 hover:bg-blue-50 hover:text-blue-500" onClick={() => onVerify(driver)} title={driver.status === 'Approved' ? 'View Driver' : 'Verify Driver'}>
                      <Eye className="h-4 w-4 mr-2" />
                      {driver.status === 'Approved' ? 'View' : 'Verify'}
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive/80" onClick={() => onDelete(driver.id)} title="Delete Driver">
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </TableCell>
                </motion.tr>
              )) : (!isLoading && 
                <TableRow>
                  <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                    No drivers found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      {totalPages > 1 && pagination && (
        <CardFooter className="p-4 border-t border-border bg-primary/5 flex flex-col sm:flex-row items-center justify-between space-y-2 sm:space-y-0">
          <p className="text-sm text-muted-foreground">
            Showing {drivers.length} of {totalDrivers} drivers.
          </p>
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setPagination(prev => ({...prev, currentPage: page}))}
          />
        </CardFooter>
      )}
    </Card>
  );
};

export default DriverList;