'use client';

import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';
import { Employee } from '@/types';
import { EmployeeHierarchyTree } from '@/lib/dsa';
import { Users, ChevronDown, ChevronRight } from 'lucide-react';

interface HierarchyNodeProps {
  employee: Employee;
  children: Employee[];
  level: number;
  onEmployeeClick: (employee: Employee) => void;
  isExpanded: boolean;
  onToggleExpand: () => void;
}

const HierarchyNode: React.FC<HierarchyNodeProps> = ({
  employee,
  children,
  level,
  onEmployeeClick,
  isExpanded,
  onToggleExpand,
}) => {
  const hasChildren = children.length > 0;
  
  return (
    <div className="relative">
      {/* Connection lines */}
      {level > 0 && (
        <div className="absolute -left-6 top-6 w-6 h-0.5 bg-gradient-to-r from-neon-blue/50 to-transparent"></div>
      )}
      
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: level * 0.1 }}
        className={cn(
          'mb-4 ml-6',
          level === 0 && 'ml-0'
        )}
      >
        {/* Employee Card */}
        <motion.div
          className={cn(
            'glass rounded-xl p-4 cursor-pointer transition-all duration-300',
            'hover:border-neon-blue/50 hover:shadow-glow-blue',
            hasChildren && 'border-l-4 border-l-neon-purple/50'
          )}
          whileHover={{ scale: 1.02, y: -2 }}
          onClick={() => onEmployeeClick(employee)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {/* Avatar */}
              <div className={cn(
                'w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm',
                level === 0 ? 'bg-gradient-to-br from-neon-purple to-neon-pink' :
                level === 1 ? 'bg-gradient-to-br from-neon-blue to-neon-cyan' :
                'bg-gradient-to-br from-neon-green to-neon-yellow'
              )}>
                {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
              </div>
              
              <div>
                <h4 className="text-white font-semibold">
                  {employee.firstName} {employee.lastName}
                </h4>
                <p className="text-neon-blue text-sm">{employee.position}</p>
                <p className="text-white/60 text-xs">{employee.department}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Performance indicator */}
              <div className="text-right">
                <div className="text-neon-green text-sm font-medium">
                  {employee.performance.overall}%
                </div>
                <div className="text-white/50 text-xs">Performance</div>
              </div>
              
              {/* Expand/Collapse button */}
              {hasChildren && (
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleExpand();
                  }}
                  className="p-1 rounded-lg glass border border-neon-blue/30 hover:border-neon-blue/50"
                >
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-neon-blue" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-neon-blue" />
                  )}
                </motion.button>
              )}
            </div>
          </div>
          
          {/* Performance bar */}
          <div className="mt-3">
            <div className="w-full bg-gray-700/50 rounded-full h-1.5 overflow-hidden">
              <motion.div 
                className={cn(
                  'h-full rounded-full transition-all duration-500',
                  employee.performance.overall >= 90 ? 'bg-gradient-to-r from-neon-green to-neon-cyan' :
                  employee.performance.overall >= 75 ? 'bg-gradient-to-r from-neon-blue to-neon-purple' :
                  employee.performance.overall >= 60 ? 'bg-gradient-to-r from-neon-yellow to-neon-orange' :
                  'bg-gradient-to-r from-neon-pink to-red-500'
                )}
                initial={{ width: 0 }}
                animate={{ width: `${employee.performance.overall}%` }}
                transition={{ duration: 1, delay: level * 0.2 }}
              />
            </div>
          </div>
        </motion.div>
        
        {/* Children */}
        {hasChildren && isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="ml-4 mt-2 border-l border-neon-blue/20 pl-4"
          >
            {children.map((child) => (
              <HierarchyNodeContainer
                key={child.id}
                employee={child}
                allEmployees={[]} // Will be passed from parent
                level={level + 1}
                onEmployeeClick={onEmployeeClick}
              />
            ))}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

interface HierarchyNodeContainerProps {
  employee: Employee;
  allEmployees: Employee[];
  level: number;
  onEmployeeClick: (employee: Employee) => void;
}

const HierarchyNodeContainer: React.FC<HierarchyNodeContainerProps> = ({
  employee,
  allEmployees,
  level,
  onEmployeeClick,
}) => {
  const [isExpanded, setIsExpanded] = useState(level < 2); // Auto-expand first 2 levels
  
  // Find direct reports
  const children = allEmployees.filter(emp => emp.managerId === employee.id);
  
  return (
    <HierarchyNode
      employee={employee}
      children={children}
      level={level}
      onEmployeeClick={onEmployeeClick}
      isExpanded={isExpanded}
      onToggleExpand={() => setIsExpanded(!isExpanded)}
    />
  );
};

export interface HierarchyVisualizationProps {
  employees: Employee[];
  onEmployeeSelect?: (employee: Employee) => void;
  className?: string;
}

export const HierarchyVisualization: React.FC<HierarchyVisualizationProps> = ({
  employees,
  onEmployeeSelect,
  className,
}) => {
  const [hierarchyTree, setHierarchyTree] = useState<EmployeeHierarchyTree | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [rootEmployees, setRootEmployees] = useState<Employee[]>([]);

  useEffect(() => {
    // Build hierarchy tree using our DSA implementation
    const tree = new EmployeeHierarchyTree();
    employees.forEach(employee => tree.insert(employee));
    setHierarchyTree(tree);

    // Find root employees (those without managers)
    const roots = employees.filter(emp => !emp.managerId);
    setRootEmployees(roots);
  }, [employees]);

  const handleEmployeeClick = (employee: Employee) => {
    setSelectedEmployee(employee);
    onEmployeeSelect?.(employee);
  };

  const getTeamStats = () => {
    if (!hierarchyTree) return { totalEmployees: 0, avgPerformance: 0, departments: 0 };
    
    const allEmployees = hierarchyTree.toArray();
    const totalEmployees = allEmployees.length;
    const avgPerformance = Math.round(
      allEmployees.reduce((sum, emp) => sum + emp.performance.overall, 0) / totalEmployees
    );
    const departments = new Set(allEmployees.map(emp => emp.department)).size;
    
    return { totalEmployees, avgPerformance, departments };
  };

  const stats = getTeamStats();

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Users className="w-6 h-6 text-neon-blue" />
          <h2 className="text-2xl font-bold text-neon-blue">Organization Hierarchy</h2>
        </div>
        
        {/* Stats */}
        <div className="flex items-center space-x-6">
          <div className="text-center">
            <div className="text-neon-green font-bold text-lg">{stats.totalEmployees}</div>
            <div className="text-white/60 text-xs">Employees</div>
          </div>
          <div className="text-center">
            <div className="text-neon-purple font-bold text-lg">{stats.avgPerformance}%</div>
            <div className="text-white/60 text-xs">Avg Performance</div>
          </div>
          <div className="text-center">
            <div className="text-neon-cyan font-bold text-lg">{stats.departments}</div>
            <div className="text-white/60 text-xs">Departments</div>
          </div>
        </div>
      </div>

      {/* Hierarchy Tree */}
      <div className="glass-subtle rounded-2xl p-6 max-h-[70vh] overflow-y-auto">
        {rootEmployees.length > 0 ? (
          <div className="space-y-4">
            {rootEmployees.map((rootEmployee) => (
              <HierarchyNodeContainer
                key={rootEmployee.id}
                employee={rootEmployee}
                allEmployees={employees}
                level={0}
                onEmployeeClick={handleEmployeeClick}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-white/30 mx-auto mb-4" />
            <p className="text-white/60">No hierarchy data available</p>
          </div>
        )}
      </div>

      {/* Selected Employee Details */}
      {selectedEmployee && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-6"
        >
          <h3 className="text-lg font-semibold text-neon-blue mb-4">Employee Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-white font-medium mb-2">
                {selectedEmployee.firstName} {selectedEmployee.lastName}
              </h4>
              <p className="text-neon-blue text-sm mb-1">{selectedEmployee.position}</p>
              <p className="text-white/60 text-sm mb-3">{selectedEmployee.department}</p>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-white/70 text-sm">Email:</span>
                  <span className="text-neon-cyan text-sm">{selectedEmployee.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/70 text-sm">Hire Date:</span>
                  <span className="text-white text-sm">
                    {selectedEmployee.hireDate.toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
            
            <div>
              <h5 className="text-white font-medium mb-3">Performance Metrics</h5>
              <div className="space-y-3">
                {Object.entries({
                  'Overall': selectedEmployee.performance.overall,
                  'Productivity': selectedEmployee.performance.productivity,
                  'Teamwork': selectedEmployee.performance.teamwork,
                  'Innovation': selectedEmployee.performance.innovation,
                  'Leadership': selectedEmployee.performance.leadership,
                  'Communication': selectedEmployee.performance.communication,
                }).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-white/70 text-sm">{key}:</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-20 bg-gray-700/50 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-neon-blue to-neon-purple rounded-full"
                          style={{ width: `${value}%` }}
                        />
                      </div>
                      <span className="text-neon-green text-sm font-medium w-8">{value}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};