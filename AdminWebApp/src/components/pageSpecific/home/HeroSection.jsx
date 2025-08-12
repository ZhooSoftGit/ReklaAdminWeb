import React from 'react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

const HeroSection = ({ onBookNowClick }) => {
  return (
    <section className="relative h-[60vh] md:h-[80vh] w-full flex items-center justify-center text-center text-white overflow-hidden">
      <div className="absolute inset-0 bg-black/60 z-10"></div>
      <img
        className="absolute inset-0 w-full h-full object-cover"
        alt="A modern yellow taxi driving on a city street at dusk"
       src="https://images.unsplash.com/photo-1671459210393-8f0b8bb439e3" />
      <motion.div
        className="relative z-20 container px-4"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
      >
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight drop-shadow-lg">
          Fast, Reliable, and Safe Rides
        </h1>
        <p className="mt-4 md:mt-6 max-w-2xl mx-auto text-lg md:text-xl text-gray-200 drop-shadow-md">
          Your journey, our priority. Get to your destination with ZhooTaxi, the city's most trusted taxi service.
        </p>
        <motion.div
          className="mt-8"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.8, type: 'spring', stiffness: 120 }}
        >
          <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground text-lg font-semibold px-10 py-6 rounded-full shadow-lg" onClick={onBookNowClick}>
            Book a Ride Now
          </Button>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default HeroSection;