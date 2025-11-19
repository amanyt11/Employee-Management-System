'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';

export interface DataFlowProps {
  direction?: 'horizontal' | 'vertical';
  speed?: 'slow' | 'medium' | 'fast';
  density?: 'low' | 'medium' | 'high';
  color?: 'blue' | 'green' | 'purple' | 'cyan';
  className?: string;
}

const speeds = {
  slow: 8,
  medium: 4,
  fast: 2,
};

const densities = {
  low: 3,
  medium: 6,
  high: 12,
};

const colors = {
  blue: 'text-neon-blue',
  green: 'text-neon-green',
  purple: 'text-neon-purple',
  cyan: 'text-neon-cyan',
};

export const DataFlow: React.FC<DataFlowProps> = ({
  direction = 'horizontal',
  speed = 'medium',
  density = 'medium',
  color = 'blue',
  className,
}) => {
  const [isClient, setIsClient] = useState(false);
  const chars = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
  const streamCount = densities[density];
  const animationDuration = speeds[speed];

  // Ensure hydration safety
  useEffect(() => {
    setIsClient(true);
  }, []);

  const generateRandomChar = () => chars[Math.floor(Math.random() * chars.length)];

  // Use a fixed seed for deterministic generation during SSR
  const generateDeterministicChar = (index: number) => {
    return chars[index % chars.length];
  };

  const streams = Array.from({ length: streamCount }, (_, i) => ({
    id: i,
    delay: (i * 0.2) % animationDuration,
    chars: Array.from({ length: 20 }, (_, charIndex) => 
      isClient ? generateRandomChar() : generateDeterministicChar(i * 20 + charIndex)
    ),
  }));

  // Don't render during SSR to avoid hydration mismatch
  if (!isClient) {
    return (
      <div
        className={cn(
          'absolute inset-0 overflow-hidden pointer-events-none font-mono',
          className
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        'absolute inset-0 overflow-hidden pointer-events-none font-mono',
        className
      )}
    >
      {streams.map((stream) => (
        <motion.div
          key={stream.id}
          className={cn(
            'absolute opacity-60',
            colors[color],
            direction === 'horizontal' ? 'flex' : 'flex flex-col'
          )}
          style={{
            [direction === 'horizontal' ? 'top' : 'left']: `${(stream.id / streamCount) * 100}%`,
            [direction === 'horizontal' ? 'left' : 'top']: '-100%',
          }}
          animate={{
            [direction === 'horizontal' ? 'x' : 'y']: direction === 'horizontal' ? '200vw' : '200vh',
          }}
          transition={{
            duration: animationDuration,
            repeat: Infinity,
            ease: 'linear',
            delay: stream.delay,
          }}
        >
          {stream.chars.map((char, charIndex) => (
            <motion.span
              key={charIndex}
              className="text-xs md:text-sm"
              style={{
                [direction === 'horizontal' ? 'marginRight' : 'marginBottom']: '0.5rem',
              }}
              animate={{
                opacity: [0, 1, 1, 0],
              }}
              transition={{
                duration: 0.5,
                delay: charIndex * 0.1,
                repeat: Infinity,
                repeatDelay: animationDuration - 0.5,
              }}
            >
              {char}
            </motion.span>
          ))}
        </motion.div>
      ))}
    </div>
  );
};