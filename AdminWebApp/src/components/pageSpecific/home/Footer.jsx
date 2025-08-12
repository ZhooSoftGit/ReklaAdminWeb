import React from 'react';
import { Car, Twitter, Facebook, Instagram } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';

const Footer = () => {
    const { toast } = useToast();

    const handleSocialClick = (platform) => {
        toast({
            title: `Navigating to ${platform}`,
            description: "This is a placeholder. Feature not implemented yet.",
        });
    };

  return (
    <footer className="bg-primary/90 text-primary-foreground">
      <div className="container py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center space-x-2">
            <Car className="h-6 w-6" />
            <span className="font-bold text-lg">ZhooTaxi</span>
          </div>
          <p className="text-sm text-center md:text-left">&copy; {new Date().getFullYear()} ZhooTaxi. All Rights Reserved.</p>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="icon" className="hover:bg-primary-foreground/10" onClick={() => handleSocialClick('Twitter')}>
              <Twitter className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="hover:bg-primary-foreground/10" onClick={() => handleSocialClick('Facebook')}>
              <Facebook className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="hover:bg-primary-foreground/10" onClick={() => handleSocialClick('Instagram')}>
              <Instagram className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;