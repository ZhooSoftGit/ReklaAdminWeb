import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const SimpleBarChart = ({ data, title }) => {
  if (!data || data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">No data available for the selected period.</p>
        </CardContent>
      </Card>
    );
  }

  const maxValue = Math.max(...data.map(item => item.revenue), 0);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const barVariants = {
    hidden: { y: '100%', opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 50 } },
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <motion.div
          className="w-full h-80 flex items-end justify-around gap-2 p-4 border-b border-l border-muted"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {data.map((item, index) => (
            <div key={index} className="h-full flex flex-col justify-end items-center w-full">
              <div className="relative w-full h-full flex items-end group">
                <motion.div
                  className="w-full bg-primary rounded-t-md"
                  style={{ height: maxValue > 0 ? `${(item.revenue / maxValue) * 100}%` : '0%' }}
                  variants={barVariants}
                >
                   <div className="text-xs text-primary-foreground text-center opacity-0 group-hover:opacity-100 transition-opacity p-1 truncate font-semibold">
                    ${item.revenue.toFixed(0)}
                  </div>
                </motion.div>
              </div>
              <span className="text-xs text-muted-foreground mt-2">{item.name}</span>
            </div>
          ))}
        </motion.div>
      </CardContent>
    </Card>
  );
};

export default SimpleBarChart;