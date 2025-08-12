import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { ArrowRight } from 'lucide-react';

const DashboardTile = ({ title, count, icon: Icon, color, onClick }) => {
  const tileVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <motion.div
      variants={tileVariants}
      whileHover={{ y: -5, boxShadow: "0px 10px 20px rgba(0,0,0,0.1)" }}
      className="cursor-pointer"
      onClick={onClick}
    >
      <Card className={`overflow-hidden border-l-4 ${color} shadow-lg transition-all duration-300`}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
          {Icon && <Icon className="h-6 w-6 text-muted-foreground" />}
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold text-primary">
            <CountUp end={count} duration={2} separator="," />
          </div>
          <div className="flex items-center text-xs text-muted-foreground pt-1 group">
            <span>View Details</span>
            <ArrowRight className="h-3 w-3 ml-1 transition-transform duration-300 group-hover:translate-x-1" />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default DashboardTile;