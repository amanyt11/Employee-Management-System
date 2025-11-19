'use client';

import React, { useState, useEffect } from 'react';
import { GlassButton } from '@/components/ui';
import { 
  Menu, 
  X, 
  Home, 
  Users, 
  BarChart3, 
  CheckSquare, 
  Building, 
  Settings,
  UserPlus,
  Search,
  Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface MobileNavigationProps {
  activeView: string;
  setActiveView: (view: string) => void;
}

export const MobileNavigation: React.FC<MobileNavigationProps> = ({ activeView, setActiveView }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if we're on mobile device
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  // Close menu when resizing to desktop
  useEffect(() => {
    if (!isMobile && isOpen) {
      setIsOpen(false);
    }
  }, [isMobile, isOpen]);

  // Navigation items
  const navItems = [
    { id: 'hierarchy', label: 'Hierarchy', icon: Home },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'office', label: 'Office', icon: Building },
    { id: 'manage', label: 'Manage', icon: UserPlus },
  ];

  if (!isMobile) return null;

  return (
    <>
      {/* Mobile menu button */}
      <div className="md:hidden fixed bottom-6 right-6 z-40">
        <GlassButton
          variant="neon"
          className="w-14 h-14 rounded-full p-0 flex items-center justify-center shadow-lg"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close menu" : "Open menu"}
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </GlassButton>
      </div>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="md:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Mobile menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="md:hidden fixed right-0 top-0 bottom-0 z-50 w-4/5 max-w-sm"
          >
            <div className="glass h-full flex flex-col">
              {/* Header */}
              <div className="p-6 border-b border-white/10">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-neon-blue">NEXUS EMS</h2>
                  <GlassButton
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsOpen(false)}
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5" />
                  </GlassButton>
                </div>
                <p className="text-sm text-white/60 mt-1">Employee Management System</p>
              </div>

              {/* Search */}
              <div className="p-4 border-b border-white/10">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search employees..."
                    className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-neon-blue text-sm"
                  />
                </div>
              </div>

              {/* Navigation */}
              <div className="flex-1 overflow-y-auto p-4">
                <nav className="space-y-2">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <GlassButton
                        key={item.id}
                        variant={activeView === item.id ? 'neon' : 'ghost'}
                        className="w-full justify-start py-3 px-4"
                        onClick={() => {
                          setActiveView(item.id);
                          setIsOpen(false);
                        }}
                      >
                        <Icon className="w-5 h-5 mr-3" />
                        <span>{item.label}</span>
                      </GlassButton>
                    );
                  })}
                </nav>
              </div>

              {/* Bottom actions */}
              <div className="p-4 border-t border-white/10 space-y-2">
                <GlassButton
                  variant="outline"
                  className="w-full justify-start py-3 px-4"
                >
                  <Bell className="w-5 h-5 mr-3" />
                  <span>Notifications</span>
                </GlassButton>
                
                <GlassButton
                  variant="outline"
                  className="w-full justify-start py-3 px-4"
                >
                  <Settings className="w-5 h-5 mr-3" />
                  <span>Settings</span>
                </GlassButton>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};