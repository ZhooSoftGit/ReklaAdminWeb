import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Car, Phone } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { motion } from 'framer-motion';

const HomePageHeader = () => {
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleContactClick = () => {
    toast({
      title: '🚧 This feature is not implemented yet!',
      description: "But don't worry! You can request it in your next prompt! 🚀",
    });
  };

  return (
    <motion.header 
      className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="container flex h-16 max-w-screen-2xl items-center">
        <Link to="/" className="mr-6 flex items-center space-x-2">
          <Car className="h-7 w-7 text-primary" />
          <span className="font-bold text-xl text-primary">ZhooTaxi</span>
        </Link>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <nav className="flex items-center space-x-2">
            <Button variant="ghost" onClick={handleContactClick} className="flex items-center space-x-2">
              <Phone className="h-4 w-4" />
              <span>Contact Us</span>
            </Button>
            <Button onClick={() => navigate('/admin')}>Admin</Button>
          </nav>
        </div>
      </div>
    </motion.header>
  );
};

export default HomePageHeader;