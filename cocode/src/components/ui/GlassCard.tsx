'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';

export interface GlassCardProps {
  variant?: 'glass' | 'neon' | 'subtle';
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
  holographic?: boolean;
}

const variants = {
  glass: 'card-glass',
  neon: 'card-neon',
  subtle: 'glass-subtle rounded-2xl p-6',
};

export const GlassCard: React.FC<GlassCardProps> = ({
  variant = 'glass',
  children,
  className,
  hover = true,
  glow = false,
  holographic = false,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={hover ? { scale: 1.02, y: -5 } : {}}
      className={cn(
        'relative overflow-hidden transition-all duration-300',
        variants[variant],
        glow && 'shadow-glow-blue',
        holographic && 'holographic',
        className
      )}
    >
      {children}
    </motion.div>
  );
};