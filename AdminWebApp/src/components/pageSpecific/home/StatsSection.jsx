import React from 'react';
import { motion, useInView } from 'framer-motion';
import { Users, Car, MapPin } from 'lucide-react';
import CountUp from 'react-countup';

const stats = [
  { icon: Users, value: 50000, label: 'Happy Customers', suffix: '+' },
  { icon: Car, value: 120000, label: 'Rides Completed', suffix: '+' },
  { icon: MapPin, value: 85, label: 'Cities Covered', suffix: '' },
];

const StatsSection = () => {
  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });

  return (
    <section ref={ref} className="py-16 md:py-24 bg-background">
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              className="flex flex-col items-center"
              initial={{ opacity: 0, y: 50 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: index * 0.2 }}
            >
              <div className="bg-primary/10 text-primary p-5 rounded-full mb-4">
                <stat.icon className="h-10 w-10" />
              </div>
              <h3 className="text-4xl md:text-5xl font-bold text-primary">
                {isInView && <CountUp start={0} end={stat.value} duration={2.5} separator="," suffix={stat.suffix} />}
              </h3>
              <p className="mt-2 text-lg text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;