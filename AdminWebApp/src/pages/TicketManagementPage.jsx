
import React, { useState, useEffect, useCallback } from 'react';
    import { motion, AnimatePresence } from 'framer-motion';
    import { ticketService } from '@/lib/services';
    import { useToast } from '@/components/ui/use-toast';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';
    import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
    import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
    import { Calendar } from '@/components/ui/calendar';
    import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
    import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
    import { Badge } from '@/components/ui/badge';
    import { Textarea } from '@/components/ui/textarea';
    import { Label } from '@/components/ui/label';
    import Pagination from '@/components/Pagination';
    import CommentsSection from '@/components/CommentsSection';
    import { Loader2, Ticket, Search, CalendarPlus as CalendarIcon, ArrowLeft, Send, Save, Eye, Filter, X } from 'lucide-react';
    import { format, formatDistanceToNow } from 'date-fns';
    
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
    
    const TicketStatusBadge = ({ status }) => {
      const statusStyles = {
        Open: 'bg-red-100 text-red-800 border-red-300',
        'In Progress': 'bg-orange-100 text-orange-800 border-orange-300',
        Resolved: 'bg-green-100 text-green-800 border-green-300',
      };
      return (
        <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${statusStyles[status] || 'bg-gray-100 text-gray-800'}`}>
          {status}
        </span>
      );
    };
    
    const TicketListPage = ({ onTicketSelect }) => {
      const [tickets, setTickets] = useState([]);
      const [totalTickets, setTotalTickets] = useState(0);
      const [isLoading, setIsLoading] = useState(false);
      const [pagination, setPagination] = useState({ currentPage: 1, pageSize: 10 });
      const [filters, setFilters] = useState({
        status: 'All',
        category: 'All',
        searchTerm: '',
        dateRange: { from: null, to: null },
        sortBy: 'Created Date',
      });
      const [categories, setCategories] = useState([]);
      const { toast } = useToast();
    
      const debouncedSearchTerm = useDebounce(filters.searchTerm, 500);
    
      const fetchTickets = useCallback(async () => {
        setIsLoading(true);
        try {
          const filterPayload = { ...filters, searchTerm: debouncedSearchTerm };
          const result = await ticketService.getTickets({ page: pagination.currentPage, limit: pagination.pageSize, filters: filterPayload });
          setTickets(result.data);
          setTotalTickets(result.total);
        } catch (error) {
          toast({ title: 'Error', description: 'Failed to fetch tickets.', variant: 'destructive' });
        } finally {
          setIsLoading(false);
        }
      }, [toast, pagination.currentPage, pagination.pageSize, filters, debouncedSearchTerm]);
    
      useEffect(() => {
        fetchTickets();
      }, [fetchTickets]);
    
      useEffect(() => {
        const fetchCategories = async () => {
          const cats = await ticketService.getCategories();
          setCategories(['All', ...cats]);
        };
        fetchCategories();
      }, []);
    
      const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
        setPagination(p => ({ ...p, currentPage: 1 }));
      };
    
      const totalPages = Math.ceil(totalTickets / pagination.pageSize);
    
      return (
        <Card className="shadow-lg border-border rounded-xl overflow-hidden bg-card/80 backdrop-blur-sm">
          <CardHeader className="bg-primary/5 p-4 border-b border-border">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <CardTitle className="text-xl text-primary whitespace-nowrap">Ticket Queue</CardTitle>
              <div className="flex w-full md:w-auto relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search by ID, name, or phone..."
                  value={filters.searchTerm}
                  onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
                  className="pl-10 w-full md:w-64"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
              <Select value={filters.status} onValueChange={(v) => handleFilterChange('status', v)}>
                <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  {['All', 'Open', 'In Progress', 'Resolved'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filters.category} onValueChange={(v) => handleFilterChange('category', v)}>
                <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
                <SelectContent>
                  {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filters.dateRange.from ? (
                      filters.dateRange.to ? `${format(filters.dateRange.from, "LLL dd, y")} - ${format(filters.dateRange.to, "LLL dd, y")}` : format(filters.dateRange.from, "LLL dd, y")
                    ) : <span>Pick a date range</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="range" selected={filters.dateRange} onSelect={(range) => handleFilterChange('dateRange', range || { from: null, to: null })} />
                </PopoverContent>
              </Popover>
              <Select value={filters.sortBy} onValueChange={(v) => handleFilterChange('sortBy', v)}>
                <SelectTrigger><SelectValue placeholder="Sort by" /></SelectTrigger>
                <SelectContent>
                  {['Created Date', 'Last Updated Date', 'Status'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ticket ID</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Last Update</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={7} className="text-center py-8"><Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" /></TableCell></TableRow>
                  ) : tickets.length > 0 ? tickets.map(ticket => (
                    <TableRow key={ticket.id} className="hover:bg-primary/5">
                      <TableCell className="font-mono text-xs">{ticket.id}</TableCell>
                      <TableCell>
                        <div className="font-medium">{ticket.userName}</div>
                        <div className="text-sm text-muted-foreground">{ticket.userPhone}</div>
                      </TableCell>
                      <TableCell>{ticket.category}</TableCell>
                      <TableCell><TicketStatusBadge status={ticket.status} /></TableCell>
                      <TableCell>{formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })}</TableCell>
                      <TableCell>{formatDistanceToNow(new Date(ticket.lastUpdatedAt), { addSuffix: true })}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" onClick={() => onTicketSelect(ticket.id)}><Eye className="mr-2 h-4 w-4" />View</Button>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No tickets found.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
          {totalPages > 1 && (
            <CardFooter className="p-4 border-t border-border flex justify-between items-center">
              <p className="text-sm text-muted-foreground">Showing {tickets.length} of {totalTickets} tickets.</p>
              <Pagination currentPage={pagination.currentPage} totalPages={totalPages} onPageChange={(page) => setPagination(p => ({ ...p, currentPage: page }))} />
            </CardFooter>
          )}
        </Card>
      );
    };
    
    const TicketDetailPage = ({ ticketId, onBack }) => {
      const [ticket, setTicket] = useState(null);
      const [isLoading, setIsLoading] = useState(true);
      const [newStatus, setNewStatus] = useState('');
      const { toast } = useToast();
    
      const fetchTicket = useCallback(async () => {
        setIsLoading(true);
        try {
          const data = await ticketService.getTicketById(ticketId);
          setTicket(data);
          setNewStatus(data.status);
        } catch (error) {
          toast({ title: 'Error', description: 'Failed to fetch ticket details.', variant: 'destructive' });
        } finally {
          setIsLoading(false);
        }
      }, [ticketId, toast]);
    
      useEffect(() => {
        fetchTicket();
      }, [fetchTicket]);
    
      const handleAddComment = async (commentText, isInternal) => {
        try {
          const updatedTicket = await ticketService.addComment(ticketId, commentText, isInternal);
          setTicket(updatedTicket);
          toast({ title: 'Success', description: 'Comment added.' });
        } catch (error) {
          toast({ title: 'Error', description: 'Failed to add comment.', variant: 'destructive' });
        }
      };
    
      const handleStatusUpdate = async () => {
        try {
          const updatedTicket = await ticketService.updateStatus(ticketId, newStatus);
          setTicket(updatedTicket);
          toast({ title: 'Success', description: 'Ticket status updated.' });
        } catch (error) {
          toast({ title: 'Error', description: 'Failed to update status.', variant: 'destructive' });
        }
      };
    
      if (isLoading) {
        return <div className="flex justify-center items-center h-full"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
      }
    
      if (!ticket) {
        return <div className="text-center text-muted-foreground">Ticket not found.</div>;
      }
    
      return (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Button variant="outline" onClick={onBack}><ArrowLeft className="mr-2 h-4 w-4" /> Back to List</Button>
            <div className="flex items-center gap-4">
              <span className="font-mono text-sm text-muted-foreground">{ticket.id}</span>
              <TicketStatusBadge status={ticket.status} />
            </div>
          </div>
    
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader><CardTitle>{ticket.category}</CardTitle></CardHeader>
                <CardContent>
                  <p className="text-foreground/80 whitespace-pre-wrap">{ticket.description}</p>
                </CardContent>
              </Card>
              <CommentsSection comments={ticket.comments} onAddComment={(text) => handleAddComment(text, false)} />
            </div>
            <div className="space-y-6">
              <Card>
                <CardHeader><CardTitle>User Details</CardTitle></CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <p><strong>Name:</strong> {ticket.userName}</p>
                  <p><strong>Phone:</strong> {ticket.userPhone}</p>
                  <p><strong>User ID:</strong> {ticket.userId}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Ticket Actions</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="status">Change Status</Label>
                    <Select value={newStatus} onValueChange={setNewStatus}>
                      <SelectTrigger id="status"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {['Open', 'In Progress', 'Resolved'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleStatusUpdate} disabled={newStatus === ticket.status} className="w-full">
                    <Save className="mr-2 h-4 w-4" /> Update Status
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      );
    };
    
    const TicketManagementPage = () => {
      const [selectedTicketId, setSelectedTicketId] = useState(null);
    
      return (
        <motion.div
          className="p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-primary flex items-center"><Ticket className="mr-3 h-8 w-8" />Ticket Management</h1>
          </div>
    
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedTicketId || 'list'}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              {selectedTicketId ? (
                <TicketDetailPage ticketId={selectedTicketId} onBack={() => setSelectedTicketId(null)} />
              ) : (
                <TicketListPage onTicketSelect={setSelectedTicketId} />
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      );
    };
    
    export default TicketManagementPage;
