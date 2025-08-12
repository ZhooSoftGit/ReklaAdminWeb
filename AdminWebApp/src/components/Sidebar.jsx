import React from 'react';
import { Button } from '@/components/ui/button';
import { LogOut, Settings } from 'lucide-react';
import { motion } from 'framer-motion';

const Sidebar = ({ navGroups, activePage, onPageChange, onLogoutClick, notificationCount }) => {
  return (
    <motion.aside 
      className="w-64 bg-card text-card-foreground flex flex-col shrink-0 shadow-2xl"
      initial={{ x: -256 }}
      animate={{ x: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
    >
      <div className="h-16 flex items-center justify-center border-b">
        <h1 className="text-2xl font-bold text-primary">Admin Panel</h1>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-4 overflow-y-auto">
        {navGroups.map((group) => (
          <div key={group.title || 'main'}>
            {group.title && <h2 className="px-2 mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">{group.title}</h2>}
            <div className="space-y-1">
              {group.items.map((item) => (
                <Button
                  key={item.name}
                  variant={activePage === item.name ? 'secondary' : 'ghost'}
                  className="w-full justify-start text-base relative"
                  onClick={() => onPageChange(item.path)}
                >
                  <item.icon className="mr-3 h-5 w-5" />
                  <span>{item.name}</span>
                  {item.name === 'Vendors' && notificationCount > 0 && (
                    <span className="ml-auto bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                      {notificationCount}
                    </span>
                  )}
                </Button>
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="px-4 py-4 border-t">
        <Button variant="ghost" className="w-full justify-start text-base mb-2">
          <Settings className="mr-3 h-5 w-5" />
          Settings
        </Button>
        <Button variant="ghost" className="w-full justify-start text-base text-red-500 hover:text-red-600 hover:bg-red-50" onClick={onLogoutClick}>
          <LogOut className="mr-3 h-5 w-5" />
          Logout
        </Button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;