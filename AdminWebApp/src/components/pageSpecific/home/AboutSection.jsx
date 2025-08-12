import React from 'react';
import { motion } from 'framer-motion';

const AboutSection = () => {
  return (
    <section className="py-16 md:py-24 bg-secondary/50">
      <div className="container grid md:grid-cols-2 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7 }}
        >
          <img 
            className="rounded-lg shadow-xl w-full h-auto object-cover max-h-[400px]"
            alt="Team of diverse, happy ZhooTaxi drivers standing together"
           src="https://images.unsplash.com/photo-1607704604352-babf7155ad40" />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">Our Story: More Than Just a Ride</h2>
          <p className="text-lg text-muted-foreground mb-4">
            Founded in 2018, ZhooTaxi started with a simple mission: to make urban travel safer, faster, and more reliable for everyone. From a small fleet of just ten cars, we've grown into a city-wide transportation network, driven by technology and a passion for customer service.
          </p>
          <p className="text-lg text-muted-foreground">
            We believe in building connections, not just completing trips. Our commitment to safety, transparency, and community has made us a trusted partner for thousands of riders every day. We're proud of our journey and excited for the road ahead.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutSection;