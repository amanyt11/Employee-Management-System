'use client';

import React, { useState, useEffect } from 'react';
import { GlassButton } from '@/components/ui';
import { Sun, Moon } from 'lucide-react';

export const ThemeToggle: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    // Check for saved theme in localStorage or default to dark
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme) {
      setTheme(savedTheme);
    } else if (prefersDark) {
      setTheme('dark');
    } else {
      setTheme('light');
    }
    
    // Apply theme to document
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  return (
    <GlassButton
      variant="outline"
      size="sm"
      onClick={toggleTheme}
      className="relative w-12 h-12 rounded-full"
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
    >
      {theme === 'dark' ? (
        <Sun className="w-5 h-5 text-yellow-400" />
      ) : (
        <Moon className="w-5 h-5 text-indigo-400" />
      )}
      
      {/* Theme transition animation */}
      <style jsx global>{`
        :root {
          --background: 220 10% 95%;
          --foreground: 220 10% 10%;
          --card: 220 10% 90%;
          --card-foreground: 220 10% 15%;
          --popover: 220 10% 95%;
          --popover-foreground: 220 10% 10%;
          --primary: 220 90% 50%;
          --primary-foreground: 0 0% 100%;
          --secondary: 220 10% 80%;
          --secondary-foreground: 220 10% 20%;
          --muted: 220 10% 85%;
          --muted-foreground: 220 10% 40%;
          --accent: 220 10% 85%;
          --accent-foreground: 220 10% 20%;
          --destructive: 0 84% 60%;
          --destructive-foreground: 0 0% 100%;
          --border: 220 10% 80%;
          --input: 220 10% 80%;
          --ring: 220 90% 50%;
          --radius: 0.5rem;
        }
        
        .dark {
          --background: 220 20% 5%;
          --foreground: 220 10% 90%;
          --card: 220 20% 10%;
          --card-foreground: 220 10% 90%;
          --popover: 220 20% 5%;
          --popover-foreground: 220 10% 90%;
          --primary: 220 90% 60%;
          --primary-foreground: 0 0% 100%;
          --secondary: 220 20% 15%;
          --secondary-foreground: 220 10% 90%;
          --muted: 220 20% 15%;
          --muted-foreground: 220 10% 60%;
          --accent: 220 20% 15%;
          --accent-foreground: 220 10% 90%;
          --destructive: 0 84% 50%;
          --destructive-foreground: 0 0% 100%;
          --border: 220 20% 20%;
          --input: 220 20% 20%;
          --ring: 220 90% 60%;
        }
        
        html {
          transition: background-color 0.3s ease, color 0.3s ease;
        }
      `}</style>
    </GlassButton>
  );
};