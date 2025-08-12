import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/components/ui/use-toast';
import { Eye, Search, FileText, Loader2, User, Trash2, Phone } from 'lucide-react';
import { motion } from 'framer-motion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Pagination from '@/components/Pagination';

const VehicleList = ({ 
  vehicles, 
  totalVehicles, 
  onVerify, 
  onDelete, 
  onViewVendor, 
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
  
  const handleSearchChange = (e) => {
    setFilters(prev => ({ ...prev, searchTerm: e.target.value }));
  };

  const handleSearchTypeChange = (value) => {
    setFilters(prev => ({ ...prev, searchType: value }));
  };

  const handleViewDocs = (vehicle) => {
    let docInfo = `Documents for ${vehicle.vehicleMake} ${vehicle.vehicleModel} (${vehicle.vehicleRegNo}):\n`;
    docInfo += `Owner: ${vehicle.vendorName}\n\n`;
    if(vehicle.rcCopy) docInfo += `Vehicle RC: ${vehicle.rcCopy}\n`;
    if(vehicle.insuranceCopy) docInfo += `Vehicle Insurance: ${vehicle.insuranceCopy}\n`;
    if(vehicle.pucCertificate) docInfo += `Vehicle PUC: ${vehicle.pucCertificate}\n`;
    if(vehicle.carPhotoFront) docInfo += `Car Front Photo: ${vehicle.carPhotoFront}\n`;
    if(vehicle.carPhotoSide) docInfo += `Car Side Photo: ${vehicle.carPhotoSide}\n`;
    if(vehicle.carPhotoRear) docInfo += `Car Rear Photo: ${vehicle.carPhotoRear}\n`;
    if(vehicle.rejectionReason) docInfo += `\nRejection Reason: ${vehicle.rejectionReason}`;
    
    toast({
      title: "Vehicle Documents",
      description: <pre className="whitespace-pre-wrap">{docInfo || "No documents specified."}</pre>,
      duration: 10000 
    });
  };

  const totalPages = pagination ? Math.ceil(totalVehicles / pagination.pageSize) : 1;

  return (
    <>
      <Card className="shadow-lg border-border rounded-xl overflow-hidden bg-card/80 backdrop-blur-sm">
        <CardHeader className="bg-primary/5 p-4 border-b border-border">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <CardTitle className="text-xl text-primary">Vehicles List</CardTitle>
            <div className="flex w-full md:w-1/2">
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
                    placeholder="Search by owner phone..."
                    value={filters.searchTerm}
                    onChange={handleSearchChange}
                    className="rounded-l-none focus-visible:ring-0"
                  />
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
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
                  <TableHead className="text-primary/80">Vehicle ID</TableHead>
                  <TableHead className="text-primary/80">Reg. No.</TableHead>
                  <TableHead className="text-primary/80">Make & Model</TableHead>
                  <TableHead className="text-primary/80">Owner</TableHead>
                  <TableHead className="text-primary/80">Type</TableHead>
                  <TableHead className="text-primary/80">Vendor</TableHead>
                  <TableHead className="text-primary/80">Docs</TableHead>
                  <TableHead className="text-primary/80">Status</TableHead>
                  <TableHead className="text-right text-primary/80">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8">
                      <div className="flex justify-center items-center">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <span className="ml-2 text-muted-foreground">Loading vehicles...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading && vehicles.length > 0 ? vehicles.map((vehicle, index) => (
                  <motion.tr 
                    key={vehicle.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-primary/5 transition-colors duration-150"
                  >
                    <TableCell className="font-medium text-foreground/90">{pagination ? (pagination.currentPage - 1) * pagination.pageSize + index + 1 : index + 1}</TableCell>
                    <TableCell className="text-foreground/90">{vehicle.vehicleId}</TableCell>
                    <TableCell className="text-foreground/90">{vehicle.vehicleRegNo}</TableCell>
                    <TableCell className="text-foreground/90">{vehicle.vehicleMake} {vehicle.vehicleModel}</TableCell>
                    <TableCell className="text-foreground/90">{vehicle.vendorName}</TableCell>
                    <TableCell className="text-foreground/90">{vehicle.vehicleType}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="text-blue-600 hover:text-blue-500" onClick={() => onViewVendor(vehicle)} title="View Vendor Details">
                        <User className="h-5 w-5" />
                      </Button>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="text-primary hover:text-primary/80" onClick={() => handleViewDocs(vehicle)}>
                        <FileText className="h-5 w-5" />
                      </Button>
                    </TableCell>
                    <TableCell>
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getStatusBadgeColor(vehicle.status)}`}>
                        {vehicle.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button variant="outline" size="sm" className="text-blue-600 border-blue-600 hover:bg-blue-50 hover:text-blue-500" onClick={() => onVerify(vehicle)} title={vehicle.status === 'Approved' ? 'View Vehicle' : 'Verify Vehicle'}>
                        <Eye className="h-4 w-4 mr-2" />
                        {vehicle.status === 'Approved' ? 'View' : 'Verify'}
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive/80" onClick={() => onDelete(vehicle.id)} title="Delete Vehicle">
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    </TableCell>
                  </motion.tr>
                )) : (!isLoading &&
                  <TableRow>
                    <TableCell colSpan={10} className="text-center text-muted-foreground py-8">
                      No vehicles found.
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
              Showing {vehicles.length} of {totalVehicles} vehicles.
            </p>
            <Pagination
              currentPage={pagination.currentPage}
              totalPages={totalPages}
              onPageChange={(page) => setPagination(prev => ({...prev, currentPage: page}))}
            />
          </CardFooter>
        )}
      </Card>
    </>
  );
};

export default VehicleList;