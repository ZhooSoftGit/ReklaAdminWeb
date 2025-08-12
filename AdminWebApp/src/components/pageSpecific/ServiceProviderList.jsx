import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/components/ui/use-toast';
import { Edit, Trash2, CheckCircle, XCircle, Search, FileText, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const ServiceProviderList = ({ serviceProviders, onEdit, onDelete, onStatusChange, isLoading }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  const filteredServiceProviders = serviceProviders.filter(provider =>
    (provider.fullName && provider.fullName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (provider.city && provider.city.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (provider.serviceType && provider.serviceType.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getStatusBadgeColor = (status) => {
    if (status === 'Approved') return 'bg-green-100 text-green-700 border-green-300';
    if (status === 'Pending') return 'bg-yellow-100 text-yellow-700 border-yellow-300';
    if (status === 'Rejected') return 'bg-red-100 text-red-700 border-red-300';
    return 'bg-gray-100 text-gray-700 border-gray-300';
  };

  const handleViewDocs = (provider) => {
    let docInfo = `Documents for ${provider.fullName}:\n`;
    if(provider.aadharCard) docInfo += `Aadhar: ${provider.aadharCard}\n`;
    if(provider.panCard) docInfo += `PAN: ${provider.panCard}\n`;
    if(provider.gstInfo) docInfo += `GST: ${provider.gstInfo}\n`;
    
    toast({
      title: "Service Provider Documents",
      description: <pre className="whitespace-pre-wrap">{docInfo || "No documents specified."}</pre>,
      duration: 7000
    });
  };

  return (
    <Card className="shadow-lg border-border rounded-xl overflow-hidden bg-card/80 backdrop-blur-sm">
      <CardHeader className="bg-primary/5 p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl text-primary">Service Providers List</CardTitle>
          <div className="relative w-full md:w-1/3">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Filter by name, city, services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-background border-primary/30 focus:border-primary"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-secondary/50">
              <TableRow>
                <TableHead className="w-[80px] text-primary/80">S.No</TableHead>
                <TableHead className="text-primary/80">Provider ID</TableHead>
                <TableHead className="text-primary/80">Name</TableHead>
                <TableHead className="text-primary/80">City</TableHead>
                <TableHead className="text-primary/80">Service Type</TableHead>
                <TableHead className="text-primary/80">Contact</TableHead>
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
                      <span className="ml-2 text-muted-foreground">Loading providers...</span>
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && filteredServiceProviders.length > 0 ? filteredServiceProviders.map((provider, index) => (
                <motion.tr 
                  key={provider.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="hover:bg-primary/5 transition-colors duration-150"
                >
                  <TableCell className="font-medium text-foreground/90">{index + 1}</TableCell>
                  <TableCell className="text-foreground/90">{provider.providerId}</TableCell>
                  <TableCell className="text-foreground/90">{provider.fullName}</TableCell>
                  <TableCell className="text-foreground/90">{provider.city}</TableCell>
                  <TableCell className="text-foreground/90">{provider.serviceType}</TableCell>
                  <TableCell className="text-foreground/90">{provider.phoneNumber}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="text-primary hover:text-primary/80" onClick={() => handleViewDocs(provider)}>
                      <FileText className="h-5 w-5" />
                    </Button>
                  </TableCell>
                  <TableCell>
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getStatusBadgeColor(provider.status)}`}>
                      {provider.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right space-x-1">
                    {provider.status === 'Pending' && (
                      <>
                        <Button variant="ghost" size="icon" className="text-green-600 hover:text-green-500" onClick={() => onStatusChange(provider.id, 'Approved')} title="Approve Provider">
                          <CheckCircle className="h-5 w-5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-red-600 hover:text-red-500" onClick={() => onStatusChange(provider.id, 'Rejected')} title="Reject Provider">
                          <XCircle className="h-5 w-5" />
                        </Button>
                      </>
                    )}
                     {provider.status === 'Approved' && (
                       <Button variant="ghost" size="icon" className="text-red-600 hover:text-red-500" onClick={() => onStatusChange(provider.id, 'Rejected')} title="Reject Provider">
                          <XCircle className="h-5 w-5" />
                        </Button>
                     )}
                      {provider.status === 'Rejected' && (
                       <Button variant="ghost" size="icon" className="text-green-600 hover:text-green-500" onClick={() => onStatusChange(provider.id, 'Approved')} title="Approve Provider">
                          <CheckCircle className="h-5 w-5" />
                        </Button>
                     )}
                    <Button variant="ghost" size="icon" className="text-blue-600 hover:text-blue-500" onClick={() => onEdit(provider)} title="Edit Provider">
                      <Edit className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive/80" onClick={() => onDelete(provider.id)} title="Delete Provider">
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </TableCell>
                </motion.tr>
              )) : (!isLoading &&
                <TableRow>
                  <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                    No service providers found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      <CardFooter className="p-4 border-t border-border bg-primary/5 text-sm text-muted-foreground">
        Showing {filteredServiceProviders.length} of {serviceProviders.length} service providers.
      </CardFooter>
    </Card>
  );
};

export default ServiceProviderList;