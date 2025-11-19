'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';

export interface GlassButtonProps {
  variant?: 'neon' | 'ghost' | 'solid' | 'outline';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  glow?: boolean;
  ripple?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

const variants = {
  neon: 'btn-neon',
  ghost: 'btn-ghost',
  solid: 'btn-solid',
  outline: 'glass border-2 border-neon-blue/50 text-neon-blue hover:bg-neon-blue/10',
};

const sizes = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3 text-base',
  lg: 'px-8 py-4 text-lg',
  xl: 'px-10 py-5 text-xl',
};

export const GlassButton: React.FC<GlassButtonProps> = ({
  variant = 'neon',
  size = 'md',
  glow = false,
  ripple = true,
  className,
  children,
  onClick,
  disabled = false,
}) => {
  const [ripples, setRipples] = React.useState<Array<{ id: number; x: number; y: number }>>([]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (ripple && !disabled) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const newRipple = { id: Date.now(), x, y };
      
      setRipples(prev => [...prev, newRipple]);
      
      setTimeout(() => {
        setRipples(prev => prev.filter(r => r.id !== newRipple.id));
      }, 600);
    }
    
    if (onClick && !disabled) {
      onClick();
    }
  };

  return (
    <motion.button
      whileHover={disabled ? {} : { scale: 1.02 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
      className={cn(
        'relative overflow-hidden font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-neon-blue/50',
        variants[variant],
        sizes[size],
        glow && 'shadow-glow-blue',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
      onClick={handleClick}
      disabled={disabled}
    >
      {/* Ripple effects */}
      {ripples.map(ripple => (
        <motion.span
          key={ripple.id}
          className="absolute bg-white/20 rounded-full pointer-events-none"
          style={{
            left: ripple.x - 10,
            top: ripple.y - 10,
            width: 20,
            height: 20,
          }}
          initial={{ scale: 0, opacity: 1 }}
          animate={{ scale: 4, opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      ))}
      
      {/* Content */}
      <span className="relative z-10">{children}</span>
      
      {/* Hover glow effect */}
      {!disabled && (
        <motion.div
          className="absolute inset-0 bg-neon-blue/5 opacity-0 transition-opacity duration-300"
          whileHover={{ opacity: 1 }}
        />
      )}
    </motion.button>
  );
};