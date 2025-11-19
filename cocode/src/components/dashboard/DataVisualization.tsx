'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { sampleEmployees, sampleDepartments } from '@/data/sampleData';
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Activity, 
  Zap, 
  Target,
  Users,
  Clock,
  Star,
  Award
} from 'lucide-react';

interface ChartData {
  label: string;
  value: number;
  color: string;
  percentage?: number;
}

interface TimeSeriesData {
  timestamp: Date;
  value: number;
  category: string;
}

// Advanced data processing algorithms
class DataProcessor {
  // Moving average algorithm for trend analysis
  static calculateMovingAverage(data: number[], windowSize: number): number[] {
    const result: number[] = [];
    for (let i = 0; i < data.length; i++) {
      const start = Math.max(0, i - windowSize + 1);
      const window = data.slice(start, i + 1);
      const average = window.reduce((sum, val) => sum + val, 0) / window.length;
      result.push(average);
    }
    return result;
  }

  // Statistical analysis for performance metrics
  static calculateStatistics(data: number[]) {
    const sorted = [...data].sort((a, b) => a - b);
    const mean = data.reduce((sum, val) => sum + val, 0) / data.length;
    const median = sorted.length % 2 === 0 
      ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
      : sorted[Math.floor(sorted.length / 2)];
    
    const variance = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.length;
    const stdDev = Math.sqrt(variance);
    
    return { mean, median, stdDev, min: sorted[0], max: sorted[sorted.length - 1] };
  }

  // Clustering algorithm for department grouping
  static clusterByDepartment(employees: typeof sampleEmployees) {
    const clusters = new Map<string, typeof sampleEmployees>();
    
    employees.forEach(emp => {
      if (!clusters.has(emp.department)) {
        clusters.set(emp.department, []);
      }
      clusters.get(emp.department)!.push(emp);
    });
    
    return clusters;
  }

  // Performance trend analysis using linear regression
  static calculateTrend(values: number[]): { slope: number; intercept: number; r2: number } {
    const n = values.length;
    const x = Array.from({ length: n }, (_, i) => i);
    
    const xMean = x.reduce((sum, val) => sum + val, 0) / n;
    const yMean = values.reduce((sum, val) => sum + val, 0) / n;
    
    let numerator = 0, denominator = 0;
    for (let i = 0; i < n; i++) {
      numerator += (x[i] - xMean) * (values[i] - yMean);
      denominator += (x[i] - xMean) ** 2;
    }
    
    const slope = denominator !== 0 ? numerator / denominator : 0;
    const intercept = yMean - slope * xMean;
    
    // Calculate R-squared
    const totalSumSquares = values.reduce((sum, val) => sum + (val - yMean) ** 2, 0);
    const residualSumSquares = values.reduce((sum, val, i) => {
      const predicted = slope * i + intercept;
      return sum + (val - predicted) ** 2;
    }, 0);
    
    const r2 = totalSumSquares !== 0 ? 1 - (residualSumSquares / totalSumSquares) : 0;
    
    return { slope, intercept, r2 };
  }
}

// 3D CSS-based bar chart component
const BarChart3D: React.FC<{ data: ChartData[]; title: string }> = ({ data, title }) => {
  const maxValue = Math.max(...data.map(d => d.value));
  
  return (
    <div className="p-6">
      <h3 className="text-lg font-bold text-white mb-6 flex items-center">
        <BarChart3 className="w-5 h-5 mr-2 text-cyan-400" />
        {title}
      </h3>
      
      <div className="relative h-64" style={{ perspective: '1000px' }}>
        <div className="flex items-end justify-around h-full" style={{ transformStyle: 'preserve-3d' }}>
          {data.map((item, index) => {
            const height = (item.value / maxValue) * 200;
            return (
              <motion.div
                key={item.label}
                className="relative group cursor-pointer"
                style={{ transformStyle: 'preserve-3d' }}
                initial={{ rotateY: 0, scale: 1 }}
                whileHover={{ 
                  rotateY: 15, 
                  scale: 1.05,
                  transition: { duration: 0.3 }
                }}
              >
                {/* 3D Bar */}
                <motion.div
                  className="relative"
                  style={{
                    width: '40px',
                    height: `${height}px`,
                    transformStyle: 'preserve-3d',
                  }}
                  initial={{ height: 0 }}
                  animate={{ height: `${height}px` }}
                  transition={{ duration: 1, delay: index * 0.1 }}
                >
                  {/* Front face */}
                  <div
                    className="absolute inset-0 rounded-t-lg"
                    style={{
                      background: `linear-gradient(to bottom, ${item.color}, ${item.color}88)`,
                      transform: 'translateZ(20px)',
                      boxShadow: `0 0 20px ${item.color}44`
                    }}
                  />
                  
                  {/* Right face */}
                  <div
                    className="absolute top-0 right-0 rounded-tr-lg"
                    style={{
                      width: '20px',
                      height: '100%',
                      background: `linear-gradient(to right, ${item.color}88, ${item.color}44)`,
                      transform: 'rotateY(90deg) translateZ(20px)',
                      transformOrigin: 'left center'
                    }}
                  />
                  
                  {/* Top face */}
                  <div
                    className="absolute top-0 left-0 rounded-lg"
                    style={{
                      width: '40px',
                      height: '20px',
                      background: `linear-gradient(45deg, ${item.color}, ${item.color}cc)`,
                      transform: 'rotateX(90deg) translateZ(20px)',
                      transformOrigin: 'center bottom'
                    }}
                  />
                </motion.div>
                
                {/* Label */}
                <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-xs text-gray-300 whitespace-nowrap">
                  {item.label}
                </div>
                
                {/* Value tooltip */}
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                  {item.value}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// Animated pie chart with 3D effect
const PieChart3D: React.FC<{ data: ChartData[]; title: string }> = ({ data, title }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let cumulativePercentage = 0;
  
  const segments = data.map(item => {
    const percentage = (item.value / total) * 100;
    const startAngle = (cumulativePercentage / 100) * 360;
    const endAngle = ((cumulativePercentage + percentage) / 100) * 360;
    
    cumulativePercentage += percentage;
    
    return {
      ...item,
      percentage,
      startAngle,
      endAngle,
      path: createArcPath(120, 120, 80, startAngle, endAngle)
    };
  });
  
  function createArcPath(centerX: number, centerY: number, radius: number, startAngle: number, endAngle: number) {
    const start = polarToCartesian(centerX, centerY, radius, endAngle);
    const end = polarToCartesian(centerX, centerY, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    
    return [
      "M", centerX, centerY,
      "L", start.x, start.y,
      "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
      "Z"
    ].join(" ");
  }
  
  function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  }
  
  return (
    <div className="p-6">
      <h3 className="text-lg font-bold text-white mb-6 flex items-center">
        <PieChart className="w-5 h-5 mr-2 text-purple-400" />
        {title}
      </h3>
      
      <div className="flex items-center justify-between">
        <div className="relative" style={{ perspective: '1000px' }}>
          <motion.svg
            width="240"
            height="240"
            className="transform-gpu"
            style={{ 
              transformStyle: 'preserve-3d',
              filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.3))'
            }}
            initial={{ rotateX: 60 }}
            animate={{ rotateX: 45 }}
            transition={{ duration: 1 }}
          >
            {segments.map((segment, index) => (
              <motion.g key={segment.label}>
                <motion.path
                  d={segment.path}
                  fill={segment.color}
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="2"
                  className="cursor-pointer"
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8, delay: index * 0.1 }}
                  whileHover={{ 
                    scale: 1.05,
                    filter: 'brightness(1.2)',
                    transition: { duration: 0.2 }
                  }}
                />
                
                {/* Percentage labels */}
                {segment.percentage > 5 && (
                  <motion.text
                    x={120 + 50 * Math.cos((segment.startAngle + segment.endAngle) / 2 * Math.PI / 180 - Math.PI / 2)}
                    y={120 + 50 * Math.sin((segment.startAngle + segment.endAngle) / 2 * Math.PI / 180 - Math.PI / 2)}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="text-xs font-bold fill-white"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
                  >
                    {segment.percentage.toFixed(1)}%
                  </motion.text>
                )}
              </motion.g>
            ))}
          </motion.svg>
        </div>
        
        <div className="ml-6 space-y-2">
          {segments.map((segment, index) => (
            <motion.div
              key={segment.label}
              className="flex items-center space-x-3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: segment.color }}
              />
              <div className="text-sm text-white">{segment.label}</div>
              <div className="text-xs text-gray-400">({segment.value})</div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Animated line chart for trends
const TrendChart: React.FC<{ data: TimeSeriesData[]; title: string }> = ({ data, title }) => {
  const categories = Array.from(new Set(data.map(d => d.category)));
  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));
  const range = maxValue - minValue;
  
  const colors = ['#00f5ff', '#ff00ff', '#00ff00', '#ffff00', '#ff6600'];
  
  return (
    <div className="p-6">
      <h3 className="text-lg font-bold text-white mb-6 flex items-center">
        <TrendingUp className="w-5 h-5 mr-2 text-green-400" />
        {title}
      </h3>
      
      <div className="relative h-64">
        <svg width="100%" height="100%" className="overflow-visible">
          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map(y => (
            <line
              key={y}
              x1="0"
              y1={`${y}%`}
              x2="100%"
              y2={`${y}%`}
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="1"
            />
          ))}
          
          {categories.map((category, categoryIndex) => {
            const categoryData = data.filter(d => d.category === category);
            const points = categoryData.map((point, index) => {
              const x = (index / (categoryData.length - 1)) * 100;
              const y = 100 - ((point.value - minValue) / range) * 100;
              return `${x},${y}`;
            }).join(' ');
            
            return (
              <g key={category}>
                {/* Line */}
                <motion.polyline
                  points={points}
                  fill="none"
                  stroke={colors[categoryIndex % colors.length]}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ filter: `drop-shadow(0 0 10px ${colors[categoryIndex % colors.length]}44)` }}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 2, delay: categoryIndex * 0.3 }}
                />
                
                {/* Data points */}
                {categoryData.map((point, index) => {
                  const x = (index / (categoryData.length - 1)) * 100;
                  const y = 100 - ((point.value - minValue) / range) * 100;
                  
                  return (
                    <motion.circle
                      key={index}
                      cx={`${x}%`}
                      cy={`${y}%`}
                      r="4"
                      fill={colors[categoryIndex % colors.length]}
                      stroke="white"
                      strokeWidth="2"
                      className="cursor-pointer"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.3, delay: categoryIndex * 0.3 + index * 0.1 }}
                      whileHover={{ scale: 1.5 }}
                    />
                  );
                })}
              </g>
            );
          })}
        </svg>
        
        {/* Legend */}
        <div className="absolute top-4 right-4 space-y-1">
          {categories.map((category, index) => (
            <div key={category} className="flex items-center space-x-2 text-xs">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: colors[index % colors.length] }}
              />
              <span className="text-gray-300">{category}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const DataVisualization: React.FC = () => {
  const [activeChart, setActiveChart] = useState<'overview' | 'department' | 'performance' | 'trends'>('overview');

  // Process employee data using advanced algorithms
  const processedData = useMemo(() => {
    const departmentClusters = DataProcessor.clusterByDepartment(sampleEmployees);
    const performanceStats = DataProcessor.calculateStatistics(
      sampleEmployees.map(emp => emp.performance.overall)
    );
    
    // Department distribution
    const departmentData: ChartData[] = Array.from(departmentClusters.entries()).map(([dept, employees], index) => ({
      label: dept,
      value: employees.length,
      color: ['#00f5ff', '#ff00ff', '#00ff00', '#ffff00', '#ff6600'][index % 5]
    }));
    
    // Performance distribution
    const performanceRanges = [
      { range: '90-100%', count: 0, color: '#00ff00' },
      { range: '80-89%', count: 0, color: '#00f5ff' },
      { range: '70-79%', count: 0, color: '#ffff00' },
      { range: '60-69%', count: 0, color: '#ff6600' },
      { range: '<60%', count: 0, color: '#ff00ff' }
    ];
    
    sampleEmployees.forEach(emp => {
      const perf = emp.performance.overall;
      if (perf >= 90) performanceRanges[0].count++;
      else if (perf >= 80) performanceRanges[1].count++;
      else if (perf >= 70) performanceRanges[2].count++;
      else if (perf >= 60) performanceRanges[3].count++;
      else performanceRanges[4].count++;
    });
    
    const performanceData: ChartData[] = performanceRanges.map(range => ({
      label: range.range,
      value: range.count,
      color: range.color
    }));
    
    // Skills distribution
    const skillsMap = new Map<string, number>();
    sampleEmployees.forEach(emp => {
      emp.skills.forEach(skill => {
        skillsMap.set(skill.name, (skillsMap.get(skill.name) || 0) + 1);
      });
    });
    
    const skillsData: ChartData[] = Array.from(skillsMap.entries())
      .sort(([,a], [,b]) => b - a)
      .slice(0, 8)
      .map(([skill, count], index) => ({
        label: skill,
        value: count,
        color: ['#00f5ff', '#ff00ff', '#00ff00', '#ffff00', '#ff6600', '#ff0080', '#8000ff', '#00ffff'][index]
      }));
    
    // Trend data (simulated time series)
    const trendData: TimeSeriesData[] = [];
    const categories = ['Productivity', 'Satisfaction', 'Growth'];
    
    categories.forEach(category => {
      for (let i = 0; i < 12; i++) {
        trendData.push({
          timestamp: new Date(2024, i, 1),
          value: 70 + Math.random() * 30 + (category === 'Growth' ? i * 2 : 0),
          category
        });
      }
    });
    
    return {
      departmentData,
      performanceData,
      skillsData,
      trendData,
      stats: performanceStats
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Controls */}
      <GlassCard className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Activity className="w-6 h-6 text-cyan-400" />
            <h2 className="text-xl font-bold text-white">Data Visualization Dashboard</h2>
          </div>
          
          <div className="flex space-x-2">
            {[
              { key: 'overview', label: 'Overview', icon: BarChart3 },
              { key: 'department', label: 'Departments', icon: PieChart },
              { key: 'performance', label: 'Performance', icon: Target },
              { key: 'trends', label: 'Trends', icon: TrendingUp }
            ].map(({ key, label, icon: Icon }) => (
              <GlassButton
                key={key}
                variant={activeChart === key ? 'neon' : 'ghost'}
                onClick={() => setActiveChart(key as any)}
                size="sm"
              >
                <Icon className="w-4 h-4 mr-2" />
                {label}
              </GlassButton>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Statistics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <GlassCard className="p-4 text-center">
          <Users className="w-8 h-8 mx-auto mb-2 text-cyan-400" />
          <div className="text-2xl font-bold text-white">{sampleEmployees.length}</div>
          <div className="text-xs text-gray-400">Total Employees</div>
        </GlassCard>
        
        <GlassCard className="p-4 text-center">
          <Star className="w-8 h-8 mx-auto mb-2 text-yellow-400" />
          <div className="text-2xl font-bold text-white">{processedData.stats.mean.toFixed(1)}</div>
          <div className="text-xs text-gray-400">Avg Performance</div>
        </GlassCard>
        
        <GlassCard className="p-4 text-center">
          <Award className="w-8 h-8 mx-auto mb-2 text-green-400" />
          <div className="text-2xl font-bold text-white">{processedData.stats.max.toFixed(1)}</div>
          <div className="text-xs text-gray-400">Top Performance</div>
        </GlassCard>
        
        <GlassCard className="p-4 text-center">
          <Zap className="w-8 h-8 mx-auto mb-2 text-purple-400" />
          <div className="text-2xl font-bold text-white">{processedData.stats.stdDev.toFixed(1)}</div>
          <div className="text-xs text-gray-400">Std Deviation</div>
        </GlassCard>
        
        <GlassCard className="p-4 text-center">
          <Clock className="w-8 h-8 mx-auto mb-2 text-orange-400" />
          <div className="text-2xl font-bold text-white">{sampleDepartments.length}</div>
          <div className="text-xs text-gray-400">Departments</div>
        </GlassCard>
      </div>

      {/* Chart Display */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeChart}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeChart === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <GlassCard>
                <BarChart3D data={processedData.departmentData} title="Department Distribution" />
              </GlassCard>
              <GlassCard>
                <PieChart3D data={processedData.performanceData} title="Performance Ranges" />
              </GlassCard>
            </div>
          )}
          
          {activeChart === 'department' && (
            <GlassCard>
              <BarChart3D data={processedData.departmentData} title="Employees by Department" />
            </GlassCard>
          )}
          
          {activeChart === 'performance' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <GlassCard>
                <PieChart3D data={processedData.performanceData} title="Performance Distribution" />
              </GlassCard>
              <GlassCard>
                <BarChart3D data={processedData.skillsData} title="Top Skills" />
              </GlassCard>
            </div>
          )}
          
          {activeChart === 'trends' && (
            <GlassCard>
              <TrendChart data={processedData.trendData} title="Performance Trends Over Time" />
            </GlassCard>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};