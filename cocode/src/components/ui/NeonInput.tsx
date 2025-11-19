'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';

export interface NeonInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 
  | 'onAnimationStart' 
  | 'onAnimationEnd' 
  | 'onAnimationIteration'
  | 'onDrag'
  | 'onDragEnd'
  | 'onDragStart'
  | 'onPointerDown'
  | 'onPointerMove'
  | 'onPointerUp'
  | 'onTouchStart'
  | 'onTouchMove'
  | 'onTouchEnd'
> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  variant?: 'glass' | 'neon' | 'outline';
}

const variants = {
  glass: 'input-glass',
  neon: 'glass rounded-xl px-4 py-3 text-white placeholder-white/50 border-2 border-neon-blue/50 focus:border-neon-blue shadow-glow-blue',
  outline: 'bg-transparent border-2 border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/50 focus:border-neon-blue focus:shadow-glow-blue',
};

export const NeonInput: React.FC<NeonInputProps> = ({
  label,
  error,
  icon,
  variant = 'glass',
  className,
  ...props
}) => {
  const [isFocused, setIsFocused] = React.useState(false);

  return (
    <div className="space-y-2">
      {label && (
        <motion.label
          className={cn(
            'block text-sm font-medium transition-colors duration-300',
            isFocused ? 'text-neon-blue' : 'text-white/70'
          )}
          animate={{ color: isFocused ? '#00D9FF' : 'rgba(255, 255, 255, 0.7)' }}
        >
          {label}
        </motion.label>
      )}
      
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50">
            {icon}
          </div>
        )}
        
        <motion.input
          className={cn(
            'w-full transition-all duration-300 focus:outline-none',
            variants[variant],
            icon && 'pl-10',
            error && 'border-red-500 focus:border-red-500',
            className
          )}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          whileFocus={{
            scale: 1.01,
            boxShadow: variant === 'neon' ? '0 0 30px rgba(0, 217, 255, 0.3)' : undefined,
          }}
          {...props}
        />
        
        {/* Animated border effect */}
        <motion.div
          className="absolute inset-0 rounded-xl border-2 border-neon-blue pointer-events-none"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{
            opacity: isFocused ? 0.3 : 0,
            scale: isFocused ? 1 : 0.95,
          }}
          transition={{ duration: 0.3 }}
        />
      </div>
      
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-red-400"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
};