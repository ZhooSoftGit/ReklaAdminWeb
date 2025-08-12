import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Car, Bike, Truck, Map, CalendarClock, Package } from 'lucide-react';
import { motion } from 'framer-motion';

const services = [
  { name: 'City Taxi', icon: Car, description: 'Quick and easy rides within the city.' },
  { name: 'Auto', icon: Bike, description: 'Affordable auto-rickshaw rides for short distances.' },
  { name: 'Multipurpose Vehicle', icon: Truck, description: 'Spacious vehicles for groups or luggage.' },
  { name: 'Outstation', icon: Map, description: 'Comfortable long-distance travel to other cities.' },
  { name: 'Rentals', icon: CalendarClock, description: 'Flexible hourly and daily rental packages.' },
  { name: 'Parcel Delivery', icon: Package, description: 'Fast and secure delivery for your packages.' },
];

const cardVariants = {
  offscreen: {
    y: 50,
    opacity: 0,
  },
  onscreen: (i) => ({
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 20,
      delay: i * 0.1,
    },
  }),
};

const ServicesSection = () => {
  return (
    <section className="py-16 md:py-24 bg-secondary/50">
      <div className="container">
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-primary">Our Services</h2>
          <p className="mt-2 text-lg text-muted-foreground">Whatever your travel needs, we've got you covered.</p>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <motion.div
              key={service.name}
              custom={index}
              initial="offscreen"
              whileInView="onscreen"
              viewport={{ once: true, amount: 0.3 }}
              variants={cardVariants}
            >
              <Card className="text-center h-full hover:shadow-xl hover:border-primary/50 transition-all duration-300 transform hover:-translate-y-2 bg-card">
                <CardHeader>
                  <div className="mx-auto bg-primary/10 text-primary p-4 rounded-full w-fit">
                    <service.icon className="h-8 w-8" />
                  </div>
                  <CardTitle className="mt-4 text-xl">{service.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{service.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;