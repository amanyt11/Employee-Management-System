'use client';

import React, { useState, useEffect } from 'react';
import { GlassCard } from '@/components/ui';
import { Filter, X, ChevronDown, Search } from 'lucide-react';

interface FilterOption {
  id: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'date' | 'range';
  options?: string[];
  min?: number;
  max?: number;
}

interface AppliedFilter {
  id: string;
  value: string | number;
  label: string;
}

interface AdvancedFilterProps {
  onFilterChange: (filters: AppliedFilter[]) => void;
  filterOptions: FilterOption[];
}

export const AdvancedFilter: React.FC<AdvancedFilterProps> = ({ onFilterChange, filterOptions }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState<AppliedFilter[]>([]);
  const [tempFilters, setTempFilters] = useState<Record<string, string | number>>({});
  const [searchTerm, setSearchTerm] = useState('');

  // Initialize tempFilters with filter options
  useEffect(() => {
    const initialTempFilters: Record<string, string | number> = {};
    filterOptions.forEach(option => {
      initialTempFilters[option.id] = '';
    });
    setTempFilters(initialTempFilters);
  }, [filterOptions]);

  const handleFilterChange = (id: string, value: string | number) => {
    setTempFilters(prev => ({
      ...prev,
      [id]: value
    }));
  };

  const applyFilters = () => {
    const newFilters: AppliedFilter[] = [];
    Object.entries(tempFilters).forEach(([id, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        const option = filterOptions.find(opt => opt.id === id);
        if (option) {
          newFilters.push({
            id,
            value,
            label: option.label
          });
        }
      }
    });
    setAppliedFilters(newFilters);
    onFilterChange(newFilters);
    setIsOpen(false);
  };

  const removeFilter = (id: string) => {
    const newFilters = appliedFilters.filter(filter => filter.id !== id);
    setAppliedFilters(newFilters);
    
    setTempFilters(prev => ({
      ...prev,
      [id]: ''
    }));
    
    onFilterChange(newFilters);
  };

  const clearAllFilters = () => {
    setAppliedFilters([]);
    const resetTempFilters: Record<string, string | number> = {};
    filterOptions.forEach(option => {
      resetTempFilters[option.id] = '';
    });
    setTempFilters(resetTempFilters);
    onFilterChange([]);
  };

  const filteredOptions = filterOptions.filter(option => 
    option.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="relative">
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-200"
        >
          <Filter className="w-4 h-4" />
          <span>Filters</span>
          {appliedFilters.length > 0 && (
            <span className="bg-neon-blue text-slate-900 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
              {appliedFilters.length}
            </span>
          )}
          <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
        
        {appliedFilters.map(filter => (
          <div 
            key={filter.id} 
            className="flex items-center gap-2 px-3 py-1 bg-neon-blue/20 text-neon-blue rounded-full text-sm"
          >
            <span>{filter.label}: {String(filter.value)}</span>
            <button 
              onClick={() => removeFilter(filter.id)}
              className="hover:bg-neon-blue/30 rounded-full p-0.5"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
        
        {appliedFilters.length > 0 && (
          <button
            onClick={clearAllFilters}
            className="text-xs text-white/60 hover:text-white underline"
          >
            Clear all
          </button>
        )}
      </div>

      {isOpen && (
        <GlassCard className="absolute top-full left-0 right-0 mt-2 z-10 p-4">
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-4 h-4" />
              <input
                type="text"
                placeholder="Search filters..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-neon-blue"
              />
            </div>
          </div>
          
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {filteredOptions.map(option => (
              <div key={option.id} className="pb-3 border-b border-white/10 last:border-0 last:pb-0">
                <label className="block text-sm font-medium text-white/80 mb-2">
                  {option.label}
                </label>
                
                {option.type === 'text' && (
                  <input
                    type="text"
                    value={tempFilters[option.id] || ''}
                    onChange={(e) => handleFilterChange(option.id, e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-neon-blue"
                    placeholder={`Enter ${option.label.toLowerCase()}...`}
                  />
                )}
                
                {option.type === 'number' && (
                  <input
                    type="number"
                    value={tempFilters[option.id] || ''}
                    onChange={(e) => handleFilterChange(option.id, e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-neon-blue"
                    placeholder={`Enter ${option.label.toLowerCase()}...`}
                  />
                )}
                
                {option.type === 'select' && option.options && (
                  <select
                    value={tempFilters[option.id] || ''}
                    onChange={(e) => handleFilterChange(option.id, e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-neon-blue"
                  >
                    <option value="">Select {option.label.toLowerCase()}...</option>
                    {option.options.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                )}
                
                {option.type === 'range' && option.min !== undefined && option.max !== undefined && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-white/60">
                      <span>{option.min}</span>
                      <span>{option.max}</span>
                    </div>
                    <input
                      type="range"
                      min={option.min}
                      max={option.max}
                      value={tempFilters[option.id] || option.min}
                      onChange={(e) => handleFilterChange(option.id, parseInt(e.target.value))}
                      className="w-full accent-neon-blue"
                    />
                    <div className="text-center text-sm">
                      {tempFilters[option.id] || option.min}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
          
          <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-white/10">
            <button
              onClick={() => setIsOpen(false)}
              className="px-4 py-2 text-white/70 hover:text-white rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={applyFilters}
              className="px-4 py-2 bg-neon-blue text-slate-900 font-medium rounded-lg hover:bg-neon-blue/80 transition-colors"
            >
              Apply Filters
            </button>
          </div>
        </GlassCard>
      )}
    </div>
  );
};