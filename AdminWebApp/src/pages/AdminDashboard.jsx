
    import React, { useState, useEffect, useCallback } from 'react';
    import { useToast } from '@/components/ui/use-toast';
    import Layout from '@/components/Layout';
    import LoginPage from '@/pages/LoginPage';
    import DashboardPage from '@/pages/DashboardPage';
    import VendorsPage from '@/pages/VendorsPage';
    import VehiclesPage from '@/pages/VehiclesPage';
    import DriversPage from '@/pages/DriversPage';
    import ServiceProvidersPage from '@/pages/ServiceProvidersPage';
    import SparPartsPage from '@/pages/SparPartsPage';
    import CurrentRidesPage from '@/pages/CurrentRidesPage';
    import UpcomingRidesPage from '@/pages/UpcomingRidesPage';
    import NewBookingPage from '@/pages/NewBookingPage';
    import DriverLoginDetailsPage from '@/pages/DriverLoginDetailsPage';
    import FleetManagementPage from '@/pages/FleetManagementPage';
    import RideHistoryPage from '@/pages/RideHistoryPage';
    import RideDetailsPage from '@/pages/RideDetailsPage';
    import PaymentDetailsPage from '@/pages/PaymentDetailsPage';
    import ReportsPage from '@/pages/ReportsPage';
    import PerformancePage from '@/pages/PerformancePage';
    import TicketManagementPage from '@/pages/TicketManagementPage';
    import { motion, AnimatePresence } from 'framer-motion';
    import { Truck, Car, Users, Wrench, ShoppingCart, MapPin, CalendarPlus, LayoutDashboard, FileText, BarChart2, Bell, UserCog, MessageSquare, HelpCircle, Building, History, Clock, Ticket } from 'lucide-react';
    import { vendorService, vehicleService, driverService, authService } from '@/lib/services';
    import { Outlet, useLocation, useNavigate, Routes, Route, useParams } from 'react-router-dom';
    
    function GenericPage({ title }) {
      return (
        <div className="p-6">
          <h1 className="text-3xl font-bold text-primary mb-6">{title}</h1>
          <p className="text-muted-foreground">Content for {title} will be displayed here.</p>
          <div className="mt-8 p-8 bg-card rounded-lg shadow-lg border border-border">
            <h2 className="text-2xl font-semibold text-foreground mb-4">Welcome to {title}</h2>
            <p className="text-muted-foreground">
              This is a placeholder page. Functionality for this section is under development.
              Stay tuned for updates!
            </p>
            <div className="mt-6 flex justify-center">
              <img  className="w-64 h-auto rounded-md" alt="Under construction illustration" src="https://images.unsplash.com/photo-1632019187542-a03181b189b8" />
            </div>
          </div>
        </div>
      );
    }
    
    const navGroups = [
      {
        title: '',
        items: [
          { name: 'Dashboard', path: 'dashboard', icon: LayoutDashboard },
        ]
      },
      {
        title: 'Profile Management',
        items: [
          { name: 'Vendors', path: 'vendors', icon: Building },
          { name: 'Drivers', path: 'drivers', icon: Users },
          { name: 'Vehicles', path: 'vehicles', icon: Car },
        ]
      },
      {
        title: 'Fleet Management',
        items: [
          { name: 'Fleet Overview', path: 'fleet', icon: Truck },
          { name: 'Ongoing Rides', path: 'ongoing-rides', icon: MapPin },
          { name: 'Upcoming Rides', path: 'upcoming-rides', icon: Clock },
          { name: 'Driver Login Details', path: 'driver-logins', icon: UserCog },
          { name: 'Ride History', path: 'ride-history', icon: History },
        ]
      },
      {
        title: 'Financial Management',
        items: [
          { name: 'Payment Details', path: 'payments', icon: FileText },
          { name: 'Reports', path: 'reports', icon: FileText },
        ]
      },
      {
        title: 'Services & Bookings',
        items: [
          { name: 'New Booking', path: 'new-booking', icon: CalendarPlus },
          { name: 'Service Providers', path: 'service-providers', icon: Wrench },
          { name: 'Spar Parts', path: 'spar-parts', icon: ShoppingCart },
        ]
      },
      {
        title: 'Support & System',
        items: [
          { name: 'Ticket Management', path: 'tickets', icon: Ticket },
          { name: 'Performance', path: 'performance', icon: BarChart2 },
          { name: 'Notifications', path: 'notifications', icon: Bell },
          { name: 'Contact Us', path: 'contact-us', icon: MessageSquare },
          { name: 'FAQ', path: 'faq', icon: HelpCircle },
        ]
      }
    ];
    
    const AdminDashboard = () => {
      const [isAuthenticated, setIsAuthenticated] = useState(authService.isAuthenticated());
      const [notificationCount, setNotificationCount] = useState(0);
      const [prevPendingCount, setPrevPendingCount] = useState(0);
      const location = useLocation();
      const navigate = useNavigate();
      const { toast } = useToast();
    
      const getActivePageFromPath = (path) => {
        const page = navGroups.flatMap(g => g.items).find(item => `/admin/${item.path}` === path);
        return page ? page.name : 'Dashboard';
      };
    
      const [activePage, setActivePage] = useState(getActivePageFromPath(location.pathname));
    
      useEffect(() => {
        setActivePage(getActivePageFromPath(location.pathname));
      }, [location.pathname]);
    
      const fetchNotificationData = useCallback(async () => {
        try {
          const [vendors, vehicles, drivers] = await Promise.all([
            vendorService.getAll(),
            vehicleService.getAll(),
            driverService.getAll()
          ]);
          const pendingVendors = vendors.filter(v => v.status === 'Pending').length;
          const pendingVehicles = vehicles.filter(v => v.status === 'Pending').length;
          const pendingDrivers = drivers.filter(d => d.status === 'Pending').length;
          const newCount = pendingVendors + pendingVehicles + pendingDrivers;
          
          setNotificationCount(newCount);
    
          if (newCount > prevPendingCount) {
            toast({
              title: "New Registration Alert!",
              description: `${newCount - prevPendingCount} new item(s) require verification.`,
              duration: 5000,
            });
          }
          setPrevPendingCount(newCount);
    
        } catch (error) {
          console.error("Failed to fetch data for notifications:", error);
        }
      }, [toast, prevPendingCount]);
    
      useEffect(() => {
        if (isAuthenticated) {
          fetchNotificationData();
          const intervalId = setInterval(fetchNotificationData, 30000);
          return () => clearInterval(intervalId);
        }
      }, [isAuthenticated, fetchNotificationData]);
    
      const handleLoginSuccess = () => {
        setIsAuthenticated(true);
        navigate('/admin/dashboard');
        toast({
            title: "Welcome Back!",
            description: "You are logged in.",
            duration: 3000,
        });
      };
    
      const handleLogout = async () => {
        await authService.logout();
        setIsAuthenticated(false);
        navigate('/');
        toast({
          title: "Logged Out",
          description: "You have been successfully logged out.",
          duration: 3000,
        });
      };
      
      const handlePageChange = (path) => {
        navigate(`/admin/${path}`);
      };
    
      if (!isAuthenticated) {
        return <LoginPage onLoginSuccess={handleLoginSuccess} />;
      }
    
      const PageComponent = ({ component: Component, title }) => {
        return (
            <AnimatePresence mode="wait">
                <motion.div
                    key={location.pathname}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                    className="flex-grow overflow-y-auto"
                >
                    {Component ? <Component /> : <GenericPage title={title} />}
                </motion.div>
            </AnimatePresence>
        );
      };
    
      return (
        <div className="flex h-screen bg-secondary/30">
          <Layout 
            navGroups={navGroups} 
            activePage={activePage} 
            onPageChange={handlePageChange}
            onLogout={handleLogout}
            notificationCount={notificationCount}
          >
            <Routes>
                <Route path="dashboard" element={<PageComponent component={DashboardPage} title="Dashboard" />} />
                <Route path="vendors" element={<PageComponent component={VendorsPage} title="Vendors" />} />
                <Route path="drivers" element={<PageComponent component={DriversPage} title="Drivers" />} />
                <Route path="vehicles" element={<PageComponent component={VehiclesPage} title="Vehicles" />} />
                <Route path="fleet" element={<PageComponent component={FleetManagementPage} title="Fleet Overview" />} />
                <Route path="ongoing-rides" element={<PageComponent component={CurrentRidesPage} title="Ongoing Rides" />} />
                <Route path="upcoming-rides" element={<PageComponent component={UpcomingRidesPage} title="Upcoming Rides" />} />
                <Route path="driver-logins" element={<PageComponent component={DriverLoginDetailsPage} title="Driver Login Details" />} />
                <Route path="ride-history" element={<PageComponent component={RideHistoryPage} title="Ride History" />} />
                <Route path="payments" element={<PageComponent component={PaymentDetailsPage} title="Payment Details" />} />
                <Route path="reports" element={<PageComponent component={ReportsPage} title="Reports" />} />
                <Route path="new-booking" element={<PageComponent component={NewBookingPage} title="New Booking" />} />
                <Route path="service-providers" element={<PageComponent component={ServiceProvidersPage} title="Service Providers" />} />
                <Route path="spar-parts" element={<PageComponent component={SparPartsPage} title="Spar Parts" />} />
                <Route path="tickets" element={<PageComponent component={TicketManagementPage} title="Ticket Management" />} />
                <Route path="performance" element={<PageComponent component={PerformancePage} title="Performance" />} />
                <Route path="notifications" element={<PageComponent title="Notifications" />} />
                <Route path="contact-us" element={<PageComponent title="Contact Us" />} />
                <Route path="faq" element={<PageComponent title="FAQ" />} />
                <Route path="ride/:rideId" element={<Outlet />} />
            </Routes>
          </Layout>
        </div>
      );
    };
    
    export default AdminDashboard;
  