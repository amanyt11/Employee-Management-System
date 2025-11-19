'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';
import { Employee, Department } from '@/types';
import { OrganizationGraph } from '@/lib/dsa';
import { BarChart3, TrendingUp, Users, Award, Target, Zap } from 'lucide-react';

interface PerformanceMetric {
  label: string;
  value: number;
  change: number;
  color: string;
  icon: React.ReactNode;
}

interface DepartmentPerformance {
  department: string;
  performance: number;
  employees: number;
  trend: number;
  color: string;
}

export interface PerformanceAnalyticsProps {
  employees: Employee[];
  departments: Department[];
  className?: string;
}

const MetricCard: React.FC<{ metric: PerformanceMetric; index: number }> = ({ metric, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay: index * 0.1 }}
    className="glass rounded-xl p-6 hover:border-neon-blue/50 transition-all duration-300"
  >
    <div className="flex items-center justify-between mb-4">
      <div className={cn('p-3 rounded-lg', metric.color)}>
        {metric.icon}
      </div>
      <div className={cn(
        'text-xs px-2 py-1 rounded-full',
        metric.change >= 0 ? 'bg-neon-green/20 text-neon-green' : 'bg-red-500/20 text-red-400'
      )}>
        {metric.change >= 0 ? '+' : ''}{metric.change}%
      </div>
    </div>
    
    <div className="space-y-2">
      <h3 className="text-white/70 text-sm">{metric.label}</h3>
      <div className="flex items-end space-x-2">
        <span className="text-2xl font-bold text-white">{metric.value}</span>
        {metric.label.includes('%') && <span className="text-white/50 text-sm">%</span>}
      </div>
    </div>
    
    {/* Animated progress bar */}
    <div className="mt-4">
      <div className="w-full bg-gray-700/50 rounded-full h-1.5 overflow-hidden">
        <motion.div 
          className="h-full bg-gradient-to-r from-neon-blue to-neon-purple rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(metric.value, 100)}%` }}
          transition={{ duration: 1.5, delay: index * 0.2 }}
        />
      </div>
    </div>
  </motion.div>
);

const DepartmentChart: React.FC<{ departments: DepartmentPerformance[] }> = ({ departments }) => {
  const maxPerformance = Math.max(...departments.map(d => d.performance));
  
  return (
    <div className="space-y-4">
      {departments.map((dept, index) => (
        <motion.div
          key={dept.department}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          className="flex items-center space-x-4"
        >
          <div className="w-24 text-white/70 text-sm font-medium truncate">
            {dept.department}
          </div>
          
          <div className="flex-1 relative">
            <div className="w-full bg-gray-700/50 rounded-full h-6 overflow-hidden">
              <motion.div 
                className={cn('h-full rounded-full flex items-center px-3', dept.color)}
                initial={{ width: 0 }}
                animate={{ width: `${(dept.performance / maxPerformance) * 100}%` }}
                transition={{ duration: 1, delay: index * 0.2 }}
              >
                <span className="text-white text-xs font-medium">{dept.performance}%</span>
              </motion.div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 text-sm">
            <span className="text-white/60 w-12 text-right">{dept.employees} emp</span>
            <div className={cn(
              'flex items-center space-x-1',
              dept.trend >= 0 ? 'text-neon-green' : 'text-red-400'
            )}>
              <TrendingUp className={cn('w-3 h-3', dept.trend < 0 && 'rotate-180')} />
              <span>{Math.abs(dept.trend)}%</span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

const SkillMatrix: React.FC<{ employees: Employee[] }> = ({ employees }) => {
  // Aggregate skills data
  const skillsData = employees.reduce((acc, employee) => {
    employee.skills.forEach(skill => {
      if (!acc[skill.name]) {
        acc[skill.name] = { total: 0, count: 0, category: skill.category };
      }
      acc[skill.name].total += skill.level;
      acc[skill.name].count += 1;
    });
    return acc;
  }, {} as Record<string, { total: number; count: number; category: string }>);

  const topSkills = Object.entries(skillsData)
    .map(([name, data]) => ({
      name,
      average: Math.round(data.total / data.count),
      employees: data.count,
      category: data.category
    }))
    .sort((a, b) => b.average - a.average)
    .slice(0, 8);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'technical': return 'bg-gradient-to-r from-neon-blue to-neon-cyan';
      case 'soft_skills': return 'bg-gradient-to-r from-neon-green to-neon-yellow';
      case 'leadership': return 'bg-gradient-to-r from-neon-purple to-neon-pink';
      case 'domain_expertise': return 'bg-gradient-to-r from-neon-orange to-red-500';
      default: return 'bg-gradient-to-r from-gray-500 to-gray-600';
    }
  };

  return (
    <div className="grid grid-cols-2 gap-4">
      {topSkills.map((skill, index) => (
        <motion.div
          key={skill.name}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          className="glass-subtle rounded-lg p-4"
        >
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-white font-medium text-sm">{skill.name}</h4>
            <span className="text-neon-blue text-xs">{skill.employees} people</span>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-white/60 text-xs">Avg Level</span>
              <span className="text-neon-green text-sm font-bold">{skill.average}/10</span>
            </div>
            
            <div className="w-full bg-gray-700/50 rounded-full h-2 overflow-hidden">
              <motion.div 
                className={getCategoryColor(skill.category)}
                initial={{ width: 0 }}
                animate={{ width: `${skill.average * 10}%` }}
                transition={{ duration: 1, delay: index * 0.1 }}
              />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

const PerformanceTrends: React.FC<{ employees: Employee[] }> = ({ employees }) => {
  // Simulate historical data for demonstration
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const currentAvg = employees.reduce((sum, emp) => sum + emp.performance.overall, 0) / employees.length;
  
  const trendData = months.map((month, index) => ({
    month,
    performance: Math.round(currentAvg + (Math.random() - 0.5) * 10),
    productivity: Math.round(currentAvg + (Math.random() - 0.5) * 8),
    satisfaction: Math.round(currentAvg + (Math.random() - 0.5) * 12)
  }));

  const maxValue = Math.max(...trendData.flatMap(d => [d.performance, d.productivity, d.satisfaction]));

  return (
    <div className="space-y-4">
      <div className="flex space-x-4 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-neon-blue rounded-full"></div>
          <span className="text-white/70">Performance</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-neon-green rounded-full"></div>
          <span className="text-white/70">Productivity</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-neon-purple rounded-full"></div>
          <span className="text-white/70">Satisfaction</span>
        </div>
      </div>
      
      <div className="flex items-end space-x-4 h-32">
        {trendData.map((data, index) => (
          <div key={data.month} className="flex-1 flex flex-col items-center space-y-2">
            <div className="flex-1 flex items-end space-x-1">
              <motion.div
                className="w-2 bg-neon-blue rounded-t"
                initial={{ height: 0 }}
                animate={{ height: `${(data.performance / maxValue) * 100}%` }}
                transition={{ duration: 1, delay: index * 0.1 }}
              />
              <motion.div
                className="w-2 bg-neon-green rounded-t"
                initial={{ height: 0 }}
                animate={{ height: `${(data.productivity / maxValue) * 100}%` }}
                transition={{ duration: 1, delay: index * 0.1 + 0.1 }}
              />
              <motion.div
                className="w-2 bg-neon-purple rounded-t"
                initial={{ height: 0 }}
                animate={{ height: `${(data.satisfaction / maxValue) * 100}%` }}
                transition={{ duration: 1, delay: index * 0.1 + 0.2 }}
              />
            </div>
            <span className="text-white/60 text-xs">{data.month}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const PerformanceAnalytics: React.FC<PerformanceAnalyticsProps> = ({
  employees,
  departments,
  className,
}) => {
  const [organizationGraph, setOrganizationGraph] = useState<OrganizationGraph | null>(null);
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [departmentPerformance, setDepartmentPerformance] = useState<DepartmentPerformance[]>([]);

  useEffect(() => {
    // Build organization graph
    const graph = new OrganizationGraph();
    employees.forEach(employee => {
      graph.addNode(employee.id, employee);
      if (employee.managerId) {
        graph.addEdge(employee.managerId, employee.id, 1, false);
      }
    });
    setOrganizationGraph(graph);

    // Calculate metrics
    const avgPerformance = Math.round(
      employees.reduce((sum, emp) => sum + emp.performance.overall, 0) / employees.length
    );
    const topPerformers = employees.filter(emp => emp.performance.overall >= 90).length;
    const avgSalary = Math.round(
      employees.reduce((sum, emp) => sum + emp.salary, 0) / employees.length / 1000
    );
    const retentionRate = 95; // Simulated

    setMetrics([
      {
        label: 'Avg Performance',
        value: avgPerformance,
        change: 5.2,
        color: 'bg-neon-blue/20',
        icon: <BarChart3 className="w-5 h-5 text-neon-blue" />
      },
      {
        label: 'Top Performers',
        value: topPerformers,
        change: 12.5,
        color: 'bg-neon-green/20',
        icon: <Award className="w-5 h-5 text-neon-green" />
      },
      {
        label: 'Avg Salary (K)',
        value: avgSalary,
        change: 8.1,
        color: 'bg-neon-purple/20',
        icon: <Target className="w-5 h-5 text-neon-purple" />
      },
      {
        label: 'Retention Rate',
        value: retentionRate,
        change: 2.3,
        color: 'bg-neon-cyan/20',
        icon: <Zap className="w-5 h-5 text-neon-cyan" />
      }
    ]);

    // Calculate department performance
    const deptPerf = departments.map(dept => {
      const deptEmployees = employees.filter(emp => emp.department === dept.name);
      const avgPerf = deptEmployees.length > 0 
        ? Math.round(deptEmployees.reduce((sum, emp) => sum + emp.performance.overall, 0) / deptEmployees.length)
        : 0;
      
      return {
        department: dept.name,
        performance: avgPerf,
        employees: deptEmployees.length,
        trend: Math.round((Math.random() - 0.5) * 20), // Simulated trend
        color: dept.name === 'Technology' ? 'bg-gradient-to-r from-neon-blue to-neon-cyan' :
               dept.name === 'Design' ? 'bg-gradient-to-r from-neon-purple to-neon-pink' :
               dept.name === 'Product' ? 'bg-gradient-to-r from-neon-green to-neon-yellow' :
               'bg-gradient-to-r from-gray-500 to-gray-600'
      };
    });
    
    setDepartmentPerformance(deptPerf);
  }, [employees, departments]);

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex items-center space-x-3">
        <BarChart3 className="w-6 h-6 text-neon-purple" />
        <h2 className="text-2xl font-bold text-neon-purple">Performance Analytics</h2>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => (
          <MetricCard key={metric.label} metric={metric} index={index} />
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Performance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="glass rounded-xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
            <Users className="w-5 h-5 text-neon-blue" />
            <span>Department Performance</span>
          </h3>
          <DepartmentChart departments={departmentPerformance} />
        </motion.div>

        {/* Performance Trends */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="glass rounded-xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-neon-green" />
            <span>6-Month Trends</span>
          </h3>
          <PerformanceTrends employees={employees} />
        </motion.div>
      </div>

      {/* Skills Matrix */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="glass rounded-xl p-6"
      >
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
          <Award className="w-5 h-5 text-neon-orange" />
          <span>Top Skills Matrix</span>
        </h3>
        <SkillMatrix employees={employees} />
      </motion.div>
    </div>
  );
};