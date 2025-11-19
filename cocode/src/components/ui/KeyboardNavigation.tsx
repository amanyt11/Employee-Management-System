'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { GlassCard, GlassButton } from '@/components/ui';
import { X, HelpCircle } from 'lucide-react';

interface Shortcut {
  key: string;
  description: string;
  action: () => void;
}

interface KeyboardNavigationProps {
  shortcuts: Shortcut[];
}

export const KeyboardNavigation: React.FC<KeyboardNavigationProps> = ({ shortcuts }) => {
  const [showHelp, setShowHelp] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Skip if user is typing in an input field
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
      return;
    }

    // Toggle help panel
    if (e.key === 'F1') {
      e.preventDefault();
      setShowHelp(prev => !prev);
      return;
    }

    // Close help panel
    if (e.key === 'Escape' && showHelp) {
      e.preventDefault();
      setShowHelp(false);
      return;
    }

    // Show shortcuts panel
    if (e.ctrlKey && e.key === '/') {
      e.preventDefault();
      setShowShortcuts(true);
      return;
    }

    // Close shortcuts panel
    if (e.key === 'Escape' && showShortcuts) {
      e.preventDefault();
      setShowShortcuts(false);
      return;
    }

    // Check for custom shortcuts
    shortcuts.forEach(shortcut => {
      if (e.key === shortcut.key) {
        e.preventDefault();
        shortcut.action();
      }
    });
  }, [shortcuts, showHelp, showShortcuts]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  return (
    <>
      {/* Help Button */}
      <div className="fixed bottom-6 left-6 z-40">
        <GlassButton
          variant="outline"
          className="rounded-full p-3"
          onClick={() => setShowHelp(!showHelp)}
          aria-label="Toggle help panel"
        >
          <HelpCircle className="w-5 h-5" />
        </GlassButton>
      </div>

      {/* Help Panel */}
      {showHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <GlassCard className="relative max-w-md w-full mx-4 p-6">
            <button
              onClick={() => setShowHelp(false)}
              className="absolute top-4 right-4 p-1 rounded-full hover:bg-white/10 transition-colors"
              aria-label="Close help panel"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h2 className="text-2xl font-bold text-neon-blue mb-4">Keyboard Navigation</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-white/90 mb-2">System Shortcuts</h3>
                <ul className="space-y-2">
                  <li className="flex justify-between items-center py-2 border-b border-white/10">
                    <span className="text-white/70">Toggle Help Panel</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">F1</kbd>
                  </li>
                  <li className="flex justify-between items-center py-2 border-b border-white/10">
                    <span className="text-white/70">Show Shortcuts</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">Ctrl + /</kbd>
                  </li>
                  <li className="flex justify-between items-center py-2 border-b border-white/10">
                    <span className="text-white/70">Close Panels</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">Esc</kbd>
                  </li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold text-white/90 mb-2">Navigation Shortcuts</h3>
                <ul className="space-y-2">
                  <li className="flex justify-between items-center py-2 border-b border-white/10">
                    <span className="text-white/70">Go to Dashboard</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">D</kbd>
                  </li>
                  <li className="flex justify-between items-center py-2 border-b border-white/10">
                    <span className="text-white/70">Go to Employees</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">E</kbd>
                  </li>
                  <li className="flex justify-between items-center py-2 border-b border-white/10">
                    <span className="text-white/70">Go to Analytics</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">A</kbd>
                  </li>
                  <li className="flex justify-between items-center py-2 border-b border-white/10">
                    <span className="text-white/70">Go to Tasks</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">T</kbd>
                  </li>
                </ul>
              </div>
              
              <div className="pt-4">
                <GlassButton
                  variant="neon"
                  className="w-full"
                  onClick={() => {
                    setShowHelp(false);
                    setShowShortcuts(true);
                  }}
                >
                  View All Shortcuts
                </GlassButton>
              </div>
            </div>
          </GlassCard>
        </div>
      )}

      {/* Shortcuts Panel */}
      {showShortcuts && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <GlassCard className="relative max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto p-6">
            <button
              onClick={() => setShowShortcuts(false)}
              className="absolute top-4 right-4 p-1 rounded-full hover:bg-white/10 transition-colors"
              aria-label="Close shortcuts panel"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h2 className="text-2xl font-bold text-neon-blue mb-4">All Keyboard Shortcuts</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-white/90 mb-3">Global Shortcuts</h3>
                <ul className="space-y-2">
                  <li className="flex justify-between items-center py-2 px-3 bg-white/5 rounded">
                    <span className="text-white/70">Toggle Help Panel</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">F1</kbd>
                  </li>
                  <li className="flex justify-between items-center py-2 px-3 bg-white/5 rounded">
                    <span className="text-white/70">Show Shortcuts</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">Ctrl + /</kbd>
                  </li>
                  <li className="flex justify-between items-center py-2 px-3 bg-white/5 rounded">
                    <span className="text-white/70">Close Panels</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">Esc</kbd>
                  </li>
                  <li className="flex justify-between items-center py-2 px-3 bg-white/5 rounded">
                    <span className="text-white/70">Toggle Dark Mode</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">Ctrl + Shift + D</kbd>
                  </li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold text-white/90 mb-3">Navigation</h3>
                <ul className="space-y-2">
                  <li className="flex justify-between items-center py-2 px-3 bg-white/5 rounded">
                    <span className="text-white/70">Dashboard</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">D</kbd>
                  </li>
                  <li className="flex justify-between items-center py-2 px-3 bg-white/5 rounded">
                    <span className="text-white/70">Employees</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">E</kbd>
                  </li>
                  <li className="flex justify-between items-center py-2 px-3 bg-white/5 rounded">
                    <span className="text-white/70">Analytics</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">A</kbd>
                  </li>
                  <li className="flex justify-between items-center py-2 px-3 bg-white/5 rounded">
                    <span className="text-white/70">Tasks</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">T</kbd>
                  </li>
                  <li className="flex justify-between items-center py-2 px-3 bg-white/5 rounded">
                    <span className="text-white/70">Office Layout</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">O</kbd>
                  </li>
                  <li className="flex justify-between items-center py-2 px-3 bg-white/5 rounded">
                    <span className="text-white/70">Settings</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">S</kbd>
                  </li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold text-white/90 mb-3">Actions</h3>
                <ul className="space-y-2">
                  <li className="flex justify-between items-center py-2 px-3 bg-white/5 rounded">
                    <span className="text-white/70">Add New Employee</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">Ctrl + N</kbd>
                  </li>
                  <li className="flex justify-between items-center py-2 px-3 bg-white/5 rounded">
                    <span className="text-white/70">Search</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">Ctrl + F</kbd>
                  </li>
                  <li className="flex justify-between items-center py-2 px-3 bg-white/5 rounded">
                    <span className="text-white/70">Export Data</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">Ctrl + E</kbd>
                  </li>
                  <li className="flex justify-between items-center py-2 px-3 bg-white/5 rounded">
                    <span className="text-white/70">Print Report</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">Ctrl + P</kbd>
                  </li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold text-white/90 mb-3">Accessibility</h3>
                <ul className="space-y-2">
                  <li className="flex justify-between items-center py-2 px-3 bg-white/5 rounded">
                    <span className="text-white/70">Increase Font Size</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">Ctrl + +</kbd>
                  </li>
                  <li className="flex justify-between items-center py-2 px-3 bg-white/5 rounded">
                    <span className="text-white/70">Decrease Font Size</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">Ctrl + -</kbd>
                  </li>
                  <li className="flex justify-between items-center py-2 px-3 bg-white/5 rounded">
                    <span className="text-white/70">Reset Font Size</span>
                    <kbd className="px-2 py-1 bg-white/10 rounded text-sm">Ctrl + 0</kbd>
                  </li>
                </ul>
              </div>
            </div>
          </GlassCard>
        </div>
      )}
    </>
  );
};