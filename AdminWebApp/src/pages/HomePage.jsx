import React, { useState } from 'react';
import HomePageHeader from '@/components/pageSpecific/home/HomePageHeader';
import HeroSection from '@/components/pageSpecific/home/HeroSection';
import ServicesSection from '@/components/pageSpecific/home/ServicesSection';
import StatsSection from '@/components/pageSpecific/home/StatsSection';
import AboutSection from '@/components/pageSpecific/home/AboutSection';
import Footer from '@/components/pageSpecific/home/Footer';
import BookingModal from '@/components/booking/BookingModal';

const HomePage = () => {
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  return (
    <div className="bg-background text-foreground flex flex-col min-h-screen">
      <HomePageHeader />
      <main className="flex-grow">
        <HeroSection onBookNowClick={() => setIsBookingModalOpen(true)} />
        <ServicesSection />
        <StatsSection />
        <AboutSection />
      </main>
      <Footer />
      <BookingModal open={isBookingModalOpen} onOpenChange={setIsBookingModalOpen} />
    </div>
  );
};

export default HomePage;