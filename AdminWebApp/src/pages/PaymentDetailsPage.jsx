
    import React, { useState, useEffect, useRef, useCallback } from 'react';
    import { paymentService, vendorService, driverService } from '@/lib/services';
    import { useToast } from '@/components/ui/use-toast';
    import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
    import { Loader2, DollarSign, Calendar, CalendarDays, Wallet, Search, X } from 'lucide-react';
    import { motion, AnimatePresence } from 'framer-motion';
    import { format } from 'date-fns';
    import { Input } from '@/components/ui/input';
    import { Button } from '@/components/ui/button';
    
    const useDebounce = (value, delay) => {
      const [debouncedValue, setDebouncedValue] = useState(value);
      useEffect(() => {
        const handler = setTimeout(() => {
          setDebouncedValue(value);
        }, delay);
        return () => {
          clearTimeout(handler);
        };
      }, [value, delay]);
      return debouncedValue;
    };
    
    const StatCard = ({ title, amount, icon: Icon, color }) => (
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
            <div className="text-4xl font-bold">₹{amount.toFixed(2)}</div>
          </CardContent>
        </Card>
      </motion.div>
    );
    
    const PaymentDetailsPage = () => {
      const [searchTerm, setSearchTerm] = useState('');
      const [searchResults, setSearchResults] = useState([]);
      const [selectedEntity, setSelectedEntity] = useState(null);
      const [isSearching, setIsSearching] = useState(false);
      
      const [paymentData, setPaymentData] = useState({ transactions: [], summary: { today: 0, thisWeek: 0, thisMonth: 0 } });
      const [isLoading, setIsLoading] = useState(false);
      const { toast } = useToast();
    
      const debouncedSearchTerm = useDebounce(searchTerm, 500);
    
      useEffect(() => {
        const performSearch = async () => {
          if (debouncedSearchTerm) {
            setIsSearching(true);
            try {
              const [vendorResults, driverResults] = await Promise.all([
                vendorService.searchByNameOrPhone(debouncedSearchTerm),
                driverService.searchByNameOrPhone(debouncedSearchTerm)
              ]);
              const combinedResults = [
                ...vendorResults.map(v => ({ ...v, type: 'vendor' })),
                ...driverResults.map(d => ({ ...d, type: 'driver' }))
              ];
              setSearchResults(combinedResults);
            } catch (error) {
              toast({ title: 'Error', description: `Failed to search.`, variant: 'destructive' });
            } finally {
              setIsSearching(false);
            }
          } else {
            setSearchResults([]);
          }
        };
        performSearch();
      }, [debouncedSearchTerm, toast]);
    
      const fetchPaymentData = useCallback(async () => {
        if (!selectedEntity) {
          setPaymentData({ transactions: [], summary: { today: 0, thisWeek: 0, thisMonth: 0 } });
          return;
        }
        setIsLoading(true);
        try {
          const filters = { entityId: selectedEntity.id, entityType: selectedEntity.type };
          const data = await paymentService.getPaymentDetails(filters);
          setPaymentData(data);
        } catch (error) {
          toast({ title: 'Error', description: 'Failed to fetch payment details.', variant: 'destructive' });
        } finally {
          setIsLoading(false);
        }
      }, [selectedEntity, toast]);
    
      useEffect(() => {
        fetchPaymentData();
      }, [fetchPaymentData]);
    
      const handleSelectEntity = (entity) => {
        setSelectedEntity(entity);
        setSearchTerm('');
        setSearchResults([]);
      };
      
      const clearSelection = () => {
          setSelectedEntity(null);
          setSearchTerm('');
          setSearchResults([]);
      };
    
      return (
        <motion.div
          className="p-6 space-y-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold text-primary flex items-center"><DollarSign className="mr-3 h-8 w-8" />Payment Details</h1>
          
          <Card className="shadow-lg border-border rounded-xl bg-card/80 backdrop-blur-sm">
            <CardHeader className="p-4 border-b border-border">
              <CardTitle className="text-xl text-primary mb-4">Search Payments</CardTitle>
              <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground z-10"/>
                  <Input 
                      placeholder="Search for a Vendor or Driver by name or phone..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                  />
                   {isSearching && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 animate-spin" />}
                   {searchResults.length > 0 && (
                       <div className="absolute z-20 w-full mt-1 bg-card border rounded-md shadow-lg max-h-60 overflow-y-auto">
                           {searchResults.map(item => (
                               <div key={`${item.type}-${item.id}`} onClick={() => handleSelectEntity(item)} className="p-3 hover:bg-secondary cursor-pointer flex justify-between items-center">
                                   <div>
                                     <p className="font-semibold">{item.fullName}</p>
                                     <p className="text-sm text-muted-foreground">{item.phoneNumber}</p>
                                   </div>
                                   <span className="text-xs font-bold uppercase text-primary/70">{item.type}</span>
                               </div>
                           ))}
                       </div>
                   )}
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {isLoading ? (
                <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
              ) : !selectedEntity ? (
                 <div className="text-center py-10 text-muted-foreground">Please search for and select a vendor or driver to view payment details.</div>
              ) : (
                <AnimatePresence>
                <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-6"
                >
                  <div className="flex justify-between items-center bg-primary/10 p-3 rounded-lg">
                    <h3 className="text-lg font-semibold text-primary">Showing results for: {selectedEntity.fullName} <span className="text-sm font-normal text-primary/80">({selectedEntity.type})</span></h3>
                    <Button variant="ghost" size="icon" onClick={clearSelection}><X className="h-5 w-5"/></Button>
                  </div>
    
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard title="Today's Earnings" amount={paymentData.summary.today} icon={Calendar} color="#10b981" />
                    <StatCard title="This Week's Earnings" amount={paymentData.summary.thisWeek} icon={CalendarDays} color="#3b82f6" />
                    <StatCard title="This Month's Earnings" amount={paymentData.summary.thisMonth} icon={Wallet} color="#8b5cf6" />
                  </div>
                  <div>
                    <CardTitle className="text-xl text-primary mb-4">Transaction History</CardTitle>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Transaction ID</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Ride ID</TableHead>
                                    <TableHead>Driver</TableHead>
                                    <TableHead>Vendor</TableHead>
                                    <TableHead className="text-right">Amount</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {paymentData.transactions.length > 0 ? (
                                    paymentData.transactions.map(tx => (
                                        <TableRow key={tx.id}>
                                            <TableCell className="font-mono text-xs">{tx.id}</TableCell>
                                            <TableCell>{format(new Date(tx.paymentDate), 'PPp')}</TableCell>
                                            <TableCell className="font-mono text-xs">{tx.rideId}</TableCell>
                                            <TableCell>{tx.driverName}</TableCell>
                                            <TableCell>{tx.vendorName}</TableCell>
                                            <TableCell className="text-right font-medium">₹{tx.amount.toFixed(2)}</TableCell>
                                            <TableCell>
                                                <span className="px-2 py-1 text-xs font-semibold rounded-full border bg-green-100 text-green-800 border-green-300">
                                                    {tx.status}
                                                </span>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                                            No transactions found for the selected {selectedEntity.type}.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                  </div>
                </motion.div>
                </AnimatePresence>
              )}
            </CardContent>
          </Card>
        </motion.div>
      );
    };
    
    export default PaymentDetailsPage;
  