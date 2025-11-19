'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils/cn';
import { Employee, SearchFilters, EmployeeStatus, SkillCategory } from '@/types';
import { HashTable, BloomFilter, SkipList } from '@/lib/dsa';
import { 
  Search, 
  Filter, 
  X, 
  ChevronDown, 
  Users, 
  Star, 
  MapPin, 
  Calendar,
  DollarSign,
  Award,
  Zap
} from 'lucide-react';
import { GlassButton, GlassCard } from '@/components/ui';

interface AdvancedSearchProps {
  employees: Employee[];
  onResults: (results: Employee[]) => void;
  className?: string;
}

interface SearchState {
  query: string;
  filters: SearchFilters;
  sortBy: 'name' | 'performance' | 'salary' | 'experience' | 'relevance';
  sortOrder: 'asc' | 'desc';
}

// Advanced search engine using multiple DSA structures
class EmployeeSearchEngine {
  private employees: Employee[];
  private nameIndex: HashTable<string, Employee[]>;
  private skillIndex: HashTable<string, Employee[]>;
  private departmentIndex: HashTable<string, Employee[]>;
  private positionIndex: HashTable<string, Employee[]>;
  private bloomFilter: BloomFilter;
  private skillsList: SkipList<string>;

  constructor(employees: Employee[]) {
    this.employees = employees;
    this.nameIndex = new HashTable<string, Employee[]>();
    this.skillIndex = new HashTable<string, Employee[]>();
    this.departmentIndex = new HashTable<string, Employee[]>();
    this.positionIndex = new HashTable<string, Employee[]>();
    this.bloomFilter = new BloomFilter(employees.length * 10, 0.01);
    this.skillsList = new SkipList<string>((a, b) => a.localeCompare(b));
    
    this.buildIndices();
  }

  private buildIndices(): void {
    this.employees.forEach(employee => {
      // Build name index
      const fullName = `${employee.firstName} ${employee.lastName}`.toLowerCase();
      const nameTokens = fullName.split(' ');
      nameTokens.forEach(token => {
        this.addToIndex(this.nameIndex, token, employee);
        this.bloomFilter.add(token);
      });

      // Build skill index
      employee.skills.forEach(skill => {
        const skillName = skill.name.toLowerCase();
        this.addToIndex(this.skillIndex, skillName, employee);
        this.skillsList.insert(skillName);
        this.bloomFilter.add(skillName);
      });

      // Build department index
      const department = employee.department.toLowerCase();
      this.addToIndex(this.departmentIndex, department, employee);
      this.bloomFilter.add(department);

      // Build position index
      const position = employee.position.toLowerCase();
      this.addToIndex(this.positionIndex, position, employee);
      this.bloomFilter.add(position);

      // Add email for search
      this.bloomFilter.add(employee.email.toLowerCase());
    });
  }

  private addToIndex(index: HashTable<string, Employee[]>, key: string, employee: Employee): void {
    const existing = index.get(key) || [];
    existing.push(employee);
    index.put(key, existing);
  }

  // Fast text search using Bloom Filter + Hash Tables
  public search(query: string, filters: SearchFilters): Employee[] {
    if (!query.trim() && !this.hasActiveFilters(filters)) {
      return this.employees;
    }

    let results: Employee[] = [];

    if (query.trim()) {
      const queryTokens = query.toLowerCase().split(' ').filter(token => token.length > 0);
      const candidateEmployees = new Set<Employee>();

      queryTokens.forEach(token => {
        // Use Bloom Filter for fast negative lookups
        if (this.bloomFilter.mightContain(token)) {
          // Search in name index
          const nameMatches = this.nameIndex.get(token) || [];
          nameMatches.forEach(emp => candidateEmployees.add(emp));

          // Search in skill index
          const skillMatches = this.skillIndex.get(token) || [];
          skillMatches.forEach(emp => candidateEmployees.add(emp));

          // Search in department index
          const deptMatches = this.departmentIndex.get(token) || [];
          deptMatches.forEach(emp => candidateEmployees.add(emp));

          // Search in position index
          const posMatches = this.positionIndex.get(token) || [];
          posMatches.forEach(emp => candidateEmployees.add(emp));

          // Fuzzy search for partial matches
          this.employees.forEach(emp => {
            if (this.fuzzyMatch(emp, token)) {
              candidateEmployees.add(emp);
            }
          });
        }
      });

      results = Array.from(candidateEmployees);
    } else {
      results = [...this.employees];
    }

    // Apply filters
    return this.applyFilters(results, filters);
  }

  private fuzzyMatch(employee: Employee, token: string): boolean {
    const searchFields = [
      employee.firstName.toLowerCase(),
      employee.lastName.toLowerCase(),
      employee.email.toLowerCase(),
      employee.position.toLowerCase(),
      employee.department.toLowerCase(),
      ...employee.skills.map(skill => skill.name.toLowerCase())
    ];

    return searchFields.some(field => 
      field.includes(token) || this.levenshteinDistance(field, token) <= 2
    );
  }

  private levenshteinDistance(str1: string, str2: string): number {
    const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));

    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;

    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,
          matrix[j - 1][i] + 1,
          matrix[j - 1][i - 1] + indicator
        );
      }
    }

    return matrix[str2.length][str1.length];
  }

  private applyFilters(employees: Employee[], filters: SearchFilters): Employee[] {
    return employees.filter(employee => {
      // Department filter
      if (filters.department && employee.department !== filters.department) {
        return false;
      }

      // Position filter
      if (filters.position && employee.position !== filters.position) {
        return false;
      }

      // Skills filter
      if (filters.skills && filters.skills.length > 0) {
        const hasRequiredSkills = filters.skills.every(requiredSkill =>
          employee.skills.some(skill => 
            skill.name.toLowerCase().includes(requiredSkill.toLowerCase())
          )
        );
        if (!hasRequiredSkills) return false;
      }

      // Performance range filter
      if (filters.performanceRange) {
        const [min, max] = filters.performanceRange;
        if (employee.performance.overall < min || employee.performance.overall > max) {
          return false;
        }
      }

      // Salary range filter
      if (filters.salaryRange) {
        const [min, max] = filters.salaryRange;
        if (employee.salary < min || employee.salary > max) {
          return false;
        }
      }

      // Status filter
      if (filters.status && employee.status !== filters.status) {
        return false;
      }

      return true;
    });
  }

  private hasActiveFilters(filters: SearchFilters): boolean {
    return !!(
      filters.department ||
      filters.position ||
      filters.skills?.length ||
      filters.performanceRange ||
      filters.salaryRange ||
      filters.status
    );
  }

  public getAvailableSkills(): string[] {
    return this.skillsList.toArray();
  }

  public getAvailableDepartments(): string[] {
    return [...new Set(this.employees.map(emp => emp.department))];
  }

  public getAvailablePositions(): string[] {
    return [...new Set(this.employees.map(emp => emp.position))];
  }
}

const FilterPanel: React.FC<{
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  searchEngine: EmployeeSearchEngine;
  isOpen: boolean;
  onToggle: () => void;
}> = ({ filters, onFiltersChange, searchEngine, isOpen, onToggle }) => {
  const departments = searchEngine.getAvailableDepartments();
  const positions = searchEngine.getAvailablePositions();
  const skills = searchEngine.getAvailableSkills();

  const updateFilter = (key: keyof SearchFilters, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  return (
    <div className="relative">
      <GlassButton
        variant={isOpen ? 'neon' : 'ghost'}
        onClick={onToggle}
        className="flex items-center space-x-2"
      >
        <Filter className="w-4 h-4" />
        <span>Filters</span>
        <ChevronDown className={cn('w-4 h-4 transition-transform', isOpen && 'rotate-180')} />
      </GlassButton>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="absolute top-full left-0 mt-2 w-80 z-50"
          >
            <GlassCard className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-white font-semibold">Advanced Filters</h3>
                <button
                  onClick={() => onFiltersChange({})}
                  className="text-neon-pink hover:text-neon-pink/80 text-sm"
                >
                  Clear All
                </button>
              </div>

              {/* Department Filter */}
              <div>
                <label className="block text-white/70 text-sm mb-2">Department</label>
                <select
                  value={filters.department || ''}
                  onChange={(e) => updateFilter('department', e.target.value || undefined)}
                  className="input-glass w-full"
                >
                  <option value="">All Departments</option>
                  {departments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              {/* Position Filter */}
              <div>
                <label className="block text-white/70 text-sm mb-2">Position</label>
                <select
                  value={filters.position || ''}
                  onChange={(e) => updateFilter('position', e.target.value || undefined)}
                  className="input-glass w-full"
                >
                  <option value="">All Positions</option>
                  {positions.map(pos => (
                    <option key={pos} value={pos}>{pos}</option>
                  ))}
                </select>
              </div>

              {/* Performance Range */}
              <div>
                <label className="block text-white/70 text-sm mb-2">Performance Range</label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    placeholder="Min %"
                    min="0"
                    max="100"
                    value={filters.performanceRange?.[0] || ''}
                    onChange={(e) => {
                      const min = e.target.value ? parseInt(e.target.value) : undefined;
                      const max = filters.performanceRange?.[1];
                      updateFilter('performanceRange', min !== undefined && max !== undefined ? [min, max] : undefined);
                    }}
                    className="input-glass flex-1"
                  />
                  <input
                    type="number"
                    placeholder="Max %"
                    min="0"
                    max="100"
                    value={filters.performanceRange?.[1] || ''}
                    onChange={(e) => {
                      const max = e.target.value ? parseInt(e.target.value) : undefined;
                      const min = filters.performanceRange?.[0];
                      updateFilter('performanceRange', min !== undefined && max !== undefined ? [min, max] : undefined);
                    }}
                    className="input-glass flex-1"
                  />
                </div>
              </div>

              {/* Salary Range */}
              <div>
                <label className="block text-white/70 text-sm mb-2">Salary Range ($)</label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.salaryRange?.[0] || ''}
                    onChange={(e) => {
                      const min = e.target.value ? parseInt(e.target.value) : undefined;
                      const max = filters.salaryRange?.[1];
                      updateFilter('salaryRange', min !== undefined && max !== undefined ? [min, max] : undefined);
                    }}
                    className="input-glass flex-1"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.salaryRange?.[1] || ''}
                    onChange={(e) => {
                      const max = e.target.value ? parseInt(e.target.value) : undefined;
                      const min = filters.salaryRange?.[0];
                      updateFilter('salaryRange', min !== undefined && max !== undefined ? [min, max] : undefined);
                    }}
                    className="input-glass flex-1"
                  />
                </div>
              </div>

              {/* Status Filter */}
              <div>
                <label className="block text-white/70 text-sm mb-2">Status</label>
                <select
                  value={filters.status || ''}
                  onChange={(e) => updateFilter('status', e.target.value as EmployeeStatus || undefined)}
                  className="input-glass w-full"
                >
                  <option value="">All Statuses</option>
                  <option value={EmployeeStatus.ACTIVE}>Active</option>
                  <option value={EmployeeStatus.INACTIVE}>Inactive</option>
                  <option value={EmployeeStatus.ON_LEAVE}>On Leave</option>
                </select>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const AdvancedSearch: React.FC<AdvancedSearchProps> = ({
  employees,
  onResults,
  className,
}) => {
  const [searchState, setSearchState] = useState<SearchState>({
    query: '',
    filters: {},
    sortBy: 'relevance',
    sortOrder: 'desc',
  });
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [searchResults, setSearchResults] = useState<Employee[]>(employees);
  const [searchStats, setSearchStats] = useState({ total: employees.length, time: 0 });

  // Initialize search engine
  const searchEngine = useMemo(() => new EmployeeSearchEngine(employees), [employees]);

  // Perform search
  useEffect(() => {
    const startTime = performance.now();
    
    let results = searchEngine.search(searchState.query, searchState.filters);
    
    // Apply sorting
    results = sortResults(results, searchState.sortBy, searchState.sortOrder);
    
    const endTime = performance.now();
    const searchTime = Math.round(endTime - startTime);
    
    setSearchResults(results);
    setSearchStats({ total: results.length, time: searchTime });
    onResults(results);
  }, [searchState, searchEngine, onResults]);

  const sortResults = (results: Employee[], sortBy: string, sortOrder: 'asc' | 'desc') => {
    const sorted = [...results].sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'name':
          comparison = `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
          break;
        case 'performance':
          comparison = a.performance.overall - b.performance.overall;
          break;
        case 'salary':
          comparison = a.salary - b.salary;
          break;
        case 'experience':
          comparison = a.hireDate.getTime() - b.hireDate.getTime();
          break;
        case 'relevance':
        default:
          // For relevance, keep original order from search engine
          return 0;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
    
    return sorted;
  };

  const updateSearchState = (updates: Partial<SearchState>) => {
    setSearchState(prev => ({ ...prev, ...updates }));
  };

  const clearSearch = () => {
    setSearchState({
      query: '',
      filters: {},
      sortBy: 'relevance',
      sortOrder: 'desc',
    });
    setIsFilterOpen(false);
  };

  const hasActiveFilters = Object.values(searchState.filters).some(value => 
    value !== undefined && value !== '' && (!Array.isArray(value) || value.length > 0)
  );

  return (
    <div className={cn('space-y-4', className)}>
      {/* Search Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Search className="w-5 h-5 text-neon-blue" />
          <h2 className="text-xl font-bold text-neon-blue">Advanced Search</h2>
        </div>
        
        <div className="text-sm text-white/60">
          {searchStats.total} results • {searchStats.time}ms
        </div>
      </div>

      {/* Search Input and Controls */}
      <GlassCard className="p-4">
        <div className="flex items-center space-x-4">
          {/* Main Search Input */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by name, skills, position, department..."
              value={searchState.query}
              onChange={(e) => updateSearchState({ query: e.target.value })}
              className="input-glass pl-10 w-full"
            />
            {searchState.query && (
              <button
                onClick={() => updateSearchState({ query: '' })}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/50 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filter Panel */}
          <FilterPanel
            filters={searchState.filters}
            onFiltersChange={(filters) => updateSearchState({ filters })}
            searchEngine={searchEngine}
            isOpen={isFilterOpen}
            onToggle={() => setIsFilterOpen(!isFilterOpen)}
          />

          {/* Sort Controls */}
          <select
            value={`${searchState.sortBy}-${searchState.sortOrder}`}
            onChange={(e) => {
              const [sortBy, sortOrder] = e.target.value.split('-');
              updateSearchState({ sortBy: sortBy as any, sortOrder: sortOrder as any });
            }}
            className="input-glass w-40"
          >
            <option value="relevance-desc">Relevance</option>
            <option value="name-asc">Name A-Z</option>
            <option value="name-desc">Name Z-A</option>
            <option value="performance-desc">Performance ↓</option>
            <option value="performance-asc">Performance ↑</option>
            <option value="salary-desc">Salary ↓</option>
            <option value="salary-asc">Salary ↑</option>
            <option value="experience-desc">Experience ↓</option>
            <option value="experience-asc">Experience ↑</option>
          </select>

          {/* Clear All */}
          {(searchState.query || hasActiveFilters) && (
            <GlassButton variant="ghost" onClick={clearSearch}>
              Clear All
            </GlassButton>
          )}
        </div>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="mt-4 flex flex-wrap gap-2">
            {Object.entries(searchState.filters).map(([key, value]) => {
              if (!value || (Array.isArray(value) && value.length === 0)) return null;
              
              return (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center space-x-2 bg-neon-blue/20 text-neon-blue px-3 py-1 rounded-full text-sm"
                >
                  <span>
                    {key}: {Array.isArray(value) ? value.join(', ') : String(value)}
                  </span>
                  <button
                    onClick={() => {
                      const newFilters = { ...searchState.filters };
                      delete newFilters[key as keyof SearchFilters];
                      updateSearchState({ filters: newFilters });
                    }}
                    className="hover:text-neon-pink"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}
      </GlassCard>

      {/* Search Results Summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-subtle rounded-lg p-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Users className="w-5 h-5 text-neon-green" />
            <span className="text-white font-medium">
              {searchStats.total} employees found
            </span>
            {searchState.query && (
              <span className="text-white/60 text-sm">
                for "{searchState.query}"
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-4 text-sm text-white/60">
            <div className="flex items-center space-x-1">
              <Zap className="w-4 h-4 text-neon-yellow" />
              <span>Search time: {searchStats.time}ms</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};