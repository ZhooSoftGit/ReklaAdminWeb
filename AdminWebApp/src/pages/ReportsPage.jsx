
import React, { useState, useEffect, useCallback } from 'react';
    import { reportService } from '@/lib/services';
    import { useToast } from '@/components/ui/use-toast';
    import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';
    import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
    import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
    import { Calendar } from '@/components/ui/calendar';
    import { Badge } from '@/components/ui/badge';
    import Pagination from '@/components/Pagination';
    import { Loader2, FileText, BarChart, Users, Car, Download, Search, X, Calendar as CalendarIcon, ArrowUp, ArrowDown, Route, Ban } from 'lucide-react';
    import { motion, AnimatePresence } from 'framer-motion';
    import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
    import jsPDF from 'jspdf';
    import 'jspdf-autotable';
    
    const useDebounce = (value, delay) => {
      const [debouncedValue, setDebouncedValue] = useState(value);
      useEffect(() => {
        const handler = setTimeout(() => {
          setDebouncedValue(value);
        }, delay);
        return () => clearTimeout(handler);
      }, [value, delay]);
      return debouncedValue;
    };
    
    const StatCard = ({ title, value, icon: Icon, color }) => (
      <Card className="shadow-md border-l-4 overflow-hidden" style={{ borderLeftColor: color }}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
          <Icon className="h-5 w-5 text-muted-foreground" style={{ color }} />
        </CardHeader>
        <CardContent>
          <div className="text-2xl md:text-4xl font-bold">{value}</div>
        </CardContent>
      </Card>
    );
    
    const ReportsPage = () => {
      const [filters, setFilters] = useState({
        userType: 'Passenger',
        searchCriteria: 'Phone Number',
        searchTerm: '',
        dateRangeType: 'Monthly',
        customDateRange: { from: startOfMonth(new Date()), to: endOfMonth(new Date()) },
      });
      const [searchQuery, setSearchQuery] = useState('');
      const debouncedSearchQuery = useDebounce(searchQuery, 300);
      const [searchResults, setSearchResults] = useState([]);
      const [isSearching, setIsSearching] = useState(false);
      const [selectedUser, setSelectedUser] = useState(null);
    
      const [reportData, setReportData] = useState(null);
      const [isLoading, setIsLoading] = useState(false);
      const [pagination, setPagination] = useState({ currentPage: 1, pageSize: 10 });
      const [sorting, setSorting] = useState({ key: 'tripDate', order: 'desc' });
    
      const { toast } = useToast();
    
      useEffect(() => {
        const performSearch = async () => {
          if (debouncedSearchQuery) {
            setIsSearching(true);
            try {
              const results = await reportService.searchUser({ userType: filters.userType, phoneNumber: debouncedSearchQuery });
              setSearchResults(results.map(r => ({ ...r, type: filters.userType })));
            } catch (error) {
              toast({ title: 'Error', description: 'Failed to search for user.', variant: 'destructive' });
            } finally {
              setIsSearching(false);
            }
          } else {
            setSearchResults([]);
          }
        };
        performSearch();
      }, [debouncedSearchQuery, filters.userType, toast]);
    
      const handleSelectUser = (user) => {
        setSelectedUser(user);
        setSearchQuery(user.fullName);
        setSearchResults([]);
      };
    
      const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
        if (key === 'userType') {
          setSelectedUser(null);
          setSearchQuery('');
          setReportData(null);
        }
        if (key === 'dateRangeType') {
          const now = new Date();
          let newRange = {};
          if (value === 'Monthly') newRange = { from: startOfMonth(now), to: endOfMonth(now) };
          if (value === 'Weekly') newRange = { from: startOfWeek(now), to: endOfWeek(now) };
          if (value === 'Custom') newRange = { from: new Date(), to: new Date() };
          setFilters(prev => ({ ...prev, customDateRange: newRange }));
        }
      };
    
      const handleGenerateReport = useCallback(async () => {
        if (!selectedUser) {
          toast({ title: 'User Required', description: 'Please search for and select a user.', variant: 'destructive' });
          return;
        }
        setIsLoading(true);
        try {
          const data = await reportService.generateReport({
            user: selectedUser,
            dateRange: filters.customDateRange,
            page: pagination.currentPage,
            limit: pagination.pageSize,
            sortBy: sorting.key,
            sortOrder: sorting.order,
          });
          setReportData(data);
        } catch (error) {
          toast({ title: 'Error', description: 'Failed to generate report.', variant: 'destructive' });
        } finally {
          setIsLoading(false);
        }
      }, [selectedUser, filters.customDateRange, pagination, sorting, toast]);
    
      useEffect(() => {
        if (selectedUser) {
            handleGenerateReport();
        }
      }, [selectedUser, pagination.currentPage, sorting, handleGenerateReport]);
    
      const clearSelection = () => {
        setSelectedUser(null);
        setReportData(null);
        setSearchQuery('');
      };
    
      const handleSort = (key) => {
        setSorting(prev => ({
          key,
          order: prev.key === key && prev.order === 'desc' ? 'asc' : 'desc'
        }));
      };
    
      const handleDownloadPdf = () => {
        if (!reportData || !selectedUser) return;
        const doc = new jsPDF();
        doc.setFontSize(20);
        doc.text('User Report', 14, 22);
        doc.setFontSize(12);
        doc.text(`User: ${selectedUser.fullName} (${selectedUser.type})`, 14, 32);
        doc.text(`Period: ${format(filters.customDateRange.from, 'PP')} to ${format(filters.customDateRange.to, 'PP')}`, 14, 38);
    
        doc.autoTable({
          startY: 50,
          head: [['Date', 'Pickup', 'Drop', 'Amount', 'Status']],
          body: reportData.data.map(item => [
            format(new Date(item.tripDate), 'Pp'),
            item.pickup,
            item.drop,
            `₹${item.fare.toFixed(2)}`,
            item.paymentStatus
          ]),
          theme: 'striped',
          headStyles: { fillColor: [38, 111, 226] },
        });
        
        doc.save(`report_${selectedUser.type}_${selectedUser.id}.pdf`);
        toast({ title: "Success", description: "PDF download has started." });
      };
    
      return (
        <motion.div className="p-4 md:p-6 space-y-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-3xl font-bold text-primary flex items-center"><FileText className="mr-3 h-8 w-8" />Reports</h1>
          
          <Card className="shadow-lg border-border rounded-xl bg-card/80 backdrop-blur-sm">
            <CardHeader><CardTitle>Generate User Report</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Select value={filters.userType} onValueChange={(v) => handleFilterChange('userType', v)}>
                  <SelectTrigger><div className="flex items-center gap-2"><Users className="h-4 w-4" /> <SelectValue /></div></SelectTrigger>
                  <SelectContent><SelectItem value="Passenger">Passenger</SelectItem><SelectItem value="Driver">Driver</SelectItem></SelectContent>
                </Select>
                <Select value={filters.searchCriteria} onValueChange={(v) => handleFilterChange('searchCriteria', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="Phone Number">Phone Number</SelectItem></SelectContent>
                </Select>
                <div className="relative lg:col-span-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground z-10" />
                  <Input placeholder={`Search by ${filters.searchCriteria}...`} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
                  {isSearching && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 animate-spin" />}
                  {searchResults.length > 0 && (
                    <div className="absolute z-20 w-full mt-1 bg-card border rounded-md shadow-lg max-h-60 overflow-y-auto">
                      {searchResults.map(item => (
                        <div key={item.id} onClick={() => handleSelectUser(item)} className="p-3 hover:bg-secondary cursor-pointer">
                          <p className="font-semibold">{item.fullName}</p>
                          <p className="text-sm text-muted-foreground">{item.phoneNumber}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                <Select value={filters.dateRangeType} onValueChange={(v) => handleFilterChange('dateRangeType', v)}>
                  <SelectTrigger><div className="flex items-center gap-2"><CalendarIcon className="h-4 w-4" /><SelectValue /></div></SelectTrigger>
                  <SelectContent><SelectItem value="Monthly">This Month</SelectItem><SelectItem value="Weekly">This Week</SelectItem><SelectItem value="Custom">Custom Range</SelectItem></SelectContent>
                </Select>
                {filters.dateRangeType === 'Custom' && (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal lg:col-span-2">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {filters.customDateRange.from ? (
                          filters.customDateRange.to ? `${format(filters.customDateRange.from, "LLL dd, y")} - ${format(filters.customDateRange.to, "LLL dd, y")}` : format(filters.customDateRange.from, "LLL dd, y")
                        ) : <span>Pick a date range</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar mode="range" selected={filters.customDateRange} onSelect={(range) => handleFilterChange('customDateRange', range || { from: null, to: null })} />
                    </PopoverContent>
                  </Popover>
                )}
                <Button onClick={handleGenerateReport} disabled={isLoading || !selectedUser} className="w-full lg:col-start-4">
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BarChart className="mr-2 h-4 w-4" />}
                  Generate
                </Button>
              </div>
            </CardContent>
          </Card>
    
          {selectedUser && (
            <AnimatePresence>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {isLoading && !reportData ? (
                  <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin h-10 w-10 text-primary" /></div>
                ) : reportData && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center bg-primary/10 p-3 rounded-lg">
                      <h3 className="text-lg font-semibold text-primary">Showing results for: {selectedUser.fullName}</h3>
                      <Button variant="ghost" size="icon" onClick={clearSelection}><X className="h-5 w-5" /></Button>
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <StatCard title="Total Trips" value={reportData.summary.totalTrips} icon={Car} color="#3b82f6" />
                      <StatCard title="Total Earnings" value={`₹${reportData.summary.totalEarnings.toFixed(2)}`} icon={BarChart} color="#10b981" />
                      <StatCard title="Total Distance" value={`${reportData.summary.totalDistance} km`} icon={Route} color="#8b5cf6" />
                      <StatCard title="Cancellations" value={reportData.summary.cancellations} icon={Ban} color="#ef4444" />
                    </div>
                    <Card className="shadow-lg border-border rounded-xl bg-card/80 backdrop-blur-sm">
                      <CardHeader className="flex-row justify-between items-center">
                        <CardTitle>Detailed Report</CardTitle>
                        <Button onClick={handleDownloadPdf} variant="outline" size="sm">
                          <Download className="mr-2 h-4 w-4" /> Export as PDF
                        </Button>
                      </CardHeader>
                      <CardContent>
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead onClick={() => handleSort('tripDate')} className="cursor-pointer">
                                  Date {sorting.key === 'tripDate' && (sorting.order === 'asc' ? <ArrowUp className="inline h-4 w-4" /> : <ArrowDown className="inline h-4 w-4" />)}
                                </TableHead>
                                <TableHead>Pickup</TableHead>
                                <TableHead>Drop</TableHead>
                                <TableHead onClick={() => handleSort('amount')} className="cursor-pointer text-right">
                                  Amount {sorting.key === 'amount' && (sorting.order === 'asc' ? <ArrowUp className="inline h-4 w-4" /> : <ArrowDown className="inline h-4 w-4" />)}
                                </TableHead>
                                <TableHead className="text-center">Payment Status</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {isLoading ? (
                                <TableRow><TableCell colSpan={5} className="text-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" /></TableCell></TableRow>
                              ) : reportData.data.length > 0 ? (
                                reportData.data.map(item => (
                                  <TableRow key={item.id}>
                                    <TableCell>{format(new Date(item.tripDate), 'PP')}</TableCell>
                                    <TableCell>{item.pickup}</TableCell>
                                    <TableCell>{item.drop}</TableCell>
                                    <TableCell className="text-right font-medium">₹{item.fare.toFixed(2)}</TableCell>
                                    <TableCell className="text-center">
                                      <Badge variant={item.paymentStatus === 'Paid' ? 'success' : 'destructive'}>{item.paymentStatus}</Badge>
                                    </TableCell>
                                  </TableRow>
                                ))
                              ) : (
                                <TableRow>
                                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">No data available for the selected period.</TableCell>
                                </TableRow>
                              )}
                            </TableBody>
                          </Table>
                        </div>
                      </CardContent>
                      {reportData.total > pagination.pageSize && (
                        <CardFooter className="border-t pt-4">
                           <Pagination currentPage={pagination.currentPage} totalPages={Math.ceil(reportData.total / pagination.pageSize)} onPageChange={(page) => setPagination(p => ({ ...p, currentPage: page }))} />
                        </CardFooter>
                      )}
                    </Card>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </motion.div>
      );
    };
    
    export default ReportsPage;
