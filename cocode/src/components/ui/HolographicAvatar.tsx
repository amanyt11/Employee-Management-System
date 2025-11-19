'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';

export interface HolographicAvatarProps {
  src?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  status?: 'online' | 'offline' | 'away' | 'busy';
  glow?: boolean;
  holographic?: boolean;
  className?: string;
  fallback?: React.ReactNode;
}

const sizes = {
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-20 h-20',
  '2xl': 'w-24 h-24',
};

const statusColors = {
  online: 'bg-neon-green shadow-[0_0_10px_rgba(0,255,159,0.5)]',
  offline: 'bg-gray-500',
  away: 'bg-yellow-500 shadow-[0_0_10px_rgba(255,255,0,0.5)]',
  busy: 'bg-red-500 shadow-[0_0_10px_rgba(255,0,0,0.5)]',
};

export const HolographicAvatar: React.FC<HolographicAvatarProps> = ({
  src,
  alt = 'Avatar',
  size = 'md',
  status,
  glow = true,
  holographic = true,
  className,
  fallback,
}) => {
  const [imageError, setImageError] = React.useState(false);

  const renderContent = () => {
    if (src && !imageError) {
      return (
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover"
          onError={() => setImageError(true)}
        />
      );
    }
    
    if (fallback) {
      return fallback;
    }
    
    return (
      <div className="w-full h-full bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center text-white font-bold">
        {alt.charAt(0).toUpperCase()}
      </div>
    );
  };

  return (
    <div className="relative">
      <motion.div
        className={cn(
          'relative rounded-full overflow-hidden border-2 border-neon-blue/50',
          sizes[size],
          glow && 'shadow-glow-blue',
          holographic && 'holographic',
          className
        )}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, type: 'spring' }}
      >
        {renderContent()}
        
        {/* Holographic overlay */}
        {holographic && (
          <motion.div
            className="absolute inset-0 bg-hologram opacity-30"
            animate={{
              backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        )}
        
        {/* Glow pulse effect */}
        {glow && (
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-neon-blue"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 0, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        )}
      </motion.div>
      
      {/* Status indicator */}
      {status && (
        <motion.div
          className={cn(
            'absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-slate-900',
            statusColors[status]
          )}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
        />
      )}
    </div>
  );
};