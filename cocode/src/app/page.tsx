'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GlassButton, GlassCard, DataFlow, ThemeToggle, KeyboardNavigation, MobileNavigation } from '@/components/ui';
import { HierarchyVisualization } from '@/components/dashboard/HierarchyVisualization';
import { PerformanceAnalytics } from '@/components/dashboard/PerformanceAnalytics';
import { TaskManagement } from '@/components/dashboard/TaskManagement';
import { OfficeLayout } from '@/components/dashboard/OfficeLayout';
import { EmployeeManagement } from '@/components/dashboard/EmployeeManagement';
import { AdvancedFilter } from '@/components/dashboard/AdvancedFilter';
import { ReportGenerator } from '@/components/dashboard/ReportGenerator';
import { CollaborationPanel } from '@/components/dashboard/CollaborationPanel';
import { sampleEmployees, sampleDepartments } from '@/data/sampleData';
import { Users, BarChart3, Settings, Search, Bell, GitBranch, TrendingUp, CheckSquare, Building, MessageCircle, PieChart, Activity } from 'lucide-react';

export default function Home() {
  const [activeView, setActiveView] = useState<'hierarchy' | 'analytics' | 'employees' | 'tasks' | 'office' | 'manage'>('hierarchy');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [employeeData, setEmployeeData] = useState(sampleEmployees);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Animated background effects */}
      <div className="absolute inset-0">
        <DataFlow direction="horizontal" speed="slow" density="low" color="blue" />
        <DataFlow direction="vertical" speed="medium" density="low" color="purple" />
      </div>
      
      {/* Navigation Header */}
      <motion.header 
        className="relative z-10 p-6"
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-3xl font-bold text-gradient font-futura">
              NEXUS EMS
            </h1>
            <div className="text-neon-blue text-sm opacity-70">
              Employee Management System
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-4 h-4" />
              <input
                type="text"
                placeholder="Search employees..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-glass pl-10 w-64"
              />
            </div>
            
            <ThemeToggle />
            
            <GlassButton 
              variant="ghost" 
              size="sm"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <Bell className="w-4 h-4" />
            </GlassButton>
            
            <GlassButton 
              variant="ghost" 
              size="sm"
              onClick={() => setShowSettings(!showSettings)}
            >
              <Settings className="w-4 h-4" />
            </GlassButton>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <div className="relative z-10 px-6 pb-6">
        <div className="flex gap-6">
          {/* Sidebar Navigation */}
          <motion.aside 
            className="w-64 space-y-4"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <GlassCard variant="glass" className="p-4">
              <h3 className="text-neon-blue font-semibold mb-4">Navigation</h3>
              <nav className="space-y-2">
                <GlassButton
                  variant={activeView === 'hierarchy' ? 'neon' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => setActiveView('hierarchy')}
                >
                  <GitBranch className="w-4 h-4 mr-3" />
                  Hierarchy Tree
                </GlassButton>
                
                <GlassButton
                  variant={activeView === 'analytics' ? 'neon' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => setActiveView('analytics')}
                >
                  <TrendingUp className="w-4 h-4 mr-3" />
                  Analytics
                </GlassButton>
                
                <GlassButton
                  variant={activeView === 'employees' ? 'neon' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => setActiveView('employees')}
                >
                  <Users className="w-4 h-4 mr-3" />
                  Employee List
                </GlassButton>
                
                <GlassButton
                  variant={activeView === 'tasks' ? 'neon' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => setActiveView('tasks')}
                >
                  <CheckSquare className="w-4 h-4 mr-3" />
                  Task Management
                </GlassButton>
                
                <GlassButton
                  variant={activeView === 'office' ? 'neon' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => setActiveView('office')}
                >
                  <Building className="w-4 h-4 mr-3" />
                  Office Layout
                </GlassButton>
                
                <GlassButton
                  variant={activeView === 'manage' ? 'neon' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => setActiveView('manage')}
                >
                  <Users className="w-4 h-4 mr-3" />
                  Manage Employees
                </GlassButton>
              </nav>
            </GlassCard>
            
            {/* Enhanced Stats Cards */}
            <GlassCard variant="neon" className="p-4">
              <h4 className="text-white font-medium mb-3">Organization Overview</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-white/70">Total Employees</span>
                  <span className="text-neon-green font-semibold">{employeeData.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/70">Departments</span>
                  <span className="text-neon-blue font-semibold">{sampleDepartments.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/70">Avg Performance</span>
                  <span className="text-neon-purple font-semibold">
                    {Math.round(sampleEmployees.reduce((sum, emp) => sum + emp.performance.overall, 0) / sampleEmployees.length)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/70">Top Performers</span>
                  <span className="text-neon-cyan font-semibold">
                    {sampleEmployees.filter(emp => emp.performance.overall >= 90).length}
                  </span>
                </div>
              </div>
            </GlassCard>
            
            {/* DSA Showcase */}
            <GlassCard variant="subtle" className="p-4">
              <h4 className="text-neon-orange font-medium mb-3">DSA Powered</h4>
              <div className="space-y-2 text-xs">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-neon-blue rounded-full animate-pulse"></div>
                  <span className="text-white/70">AVL Tree: O(log n) hierarchy</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-neon-green rounded-full animate-pulse"></div>
                  <span className="text-white/70">Graph: Network analysis</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-neon-purple rounded-full animate-pulse"></div>
                  <span className="text-white/70">Hash Tables: Fast search</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-neon-cyan rounded-full animate-pulse"></div>
                  <span className="text-white/70">Priority Queue: Task mgmt</span>
                </div>
              </div>
            </GlassCard>
          </motion.aside>

          {/* Main Content Area */}
          <motion.main 
            className="flex-1"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            {activeView === 'hierarchy' && (
              <HierarchyVisualization 
                employees={employeeData}
                onEmployeeSelect={(employee) => setSelectedEmployee(employee.id)}
              />
            )}
            
            {activeView === 'analytics' && (
              <div className="space-y-6">
                <PerformanceAnalytics 
                  employees={employeeData}
                  departments={sampleDepartments}
                />
                <ReportGenerator 
                  employees={employeeData}
                  departments={sampleDepartments}
                />
              </div>
            )}
            
            {activeView === 'office' && (
              <OfficeLayout />
            )}
            
            {activeView === 'tasks' && (
              <TaskManagement />
            )}
            
            {activeView === 'manage' && (
              <EmployeeManagement 
                employees={employeeData}
                departments={sampleDepartments}
                onEmployeeUpdate={setEmployeeData}
              />
            )}
            
            {activeView === 'employees' && (
              <GlassCard className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-neon-blue">Employee Directory</h2>
                  <div className="text-sm text-white/60">
                    {employeeData.filter(emp => 
                      searchQuery === '' || 
                      emp.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      emp.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      emp.position.toLowerCase().includes(searchQuery.toLowerCase())
                    ).length} of {employeeData.length} employees
                  </div>
                </div>
                
                <AdvancedFilter 
                  onFilterChange={(filters) => console.log('Filters applied:', filters)}
                  filterOptions={[
                    { id: 'department', label: 'Department', type: 'select', options: sampleDepartments.map(d => d.name) },
                    { id: 'performance', label: 'Performance', type: 'range', min: 0, max: 100 },
                    { id: 'position', label: 'Position', type: 'text' },
                    { id: 'experience', label: 'Experience (years)', type: 'number' }
                  ]}
                />
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {employeeData
                    .filter(emp => 
                      searchQuery === '' || 
                      emp.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      emp.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      emp.position.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                    .map((employee, index) => (
                    <motion.div
                      key={employee.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className={`glass rounded-xl p-4 transition-all duration-300 cursor-pointer ${
                        selectedEmployee === employee.id 
                          ? 'border-neon-blue/70 shadow-glow-blue' 
                          : 'hover:border-neon-blue/50'
                      }`}
                      onClick={() => setSelectedEmployee(
                        selectedEmployee === employee.id ? null : employee.id
                      )}
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-neon-blue to-neon-purple rounded-full flex items-center justify-center text-white font-bold relative">
                          {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
                          {/* Status indicator */}
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-neon-green rounded-full border-2 border-slate-900"></div>
                        </div>
                        <div className="flex-1">
                          <h4 className="text-white font-medium">
                            {employee.firstName} {employee.lastName}
                          </h4>
                          <p className="text-neon-blue text-sm">{employee.position}</p>
                          <p className="text-white/60 text-xs">{employee.department}</p>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-white/60 text-sm">Performance</span>
                          <span className="text-neon-green text-sm font-medium">
                            {employee.performance.overall}%
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-white/60 text-sm">Skills</span>
                          <div className="flex space-x-1">
                            {employee.skills.slice(0, 3).map((skill, i) => (
                              <div 
                                key={i}
                                className="w-2 h-2 rounded-full bg-neon-purple"
                                title={skill.name}
                              ></div>
                            ))}
                            {employee.skills.length > 3 && (
                              <span className="text-neon-purple text-xs">+{employee.skills.length - 3}</span>
                            )}
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-white/60 text-sm">Experience</span>
                          <span className="text-neon-cyan text-sm">
                            {new Date().getFullYear() - employee.hireDate.getFullYear()}y
                          </span>
                        </div>
                      </div>
                      
                      {/* Performance bar */}
                      <div className="mt-4">
                        <div className="w-full bg-gray-700/50 rounded-full h-2 overflow-hidden">
                          <motion.div 
                            className={`h-full rounded-full transition-all duration-500 ${
                              employee.performance.overall >= 90 ? 'bg-gradient-to-r from-neon-green to-neon-cyan' :
                              employee.performance.overall >= 75 ? 'bg-gradient-to-r from-neon-blue to-neon-purple' :
                              employee.performance.overall >= 60 ? 'bg-gradient-to-r from-neon-yellow to-neon-orange' :
                              'bg-gradient-to-r from-neon-pink to-red-500'
                            }`}
                            initial={{ width: 0 }}
                            animate={{ width: `${employee.performance.overall}%` }}
                            transition={{ duration: 1, delay: index * 0.1 }}
                          />
                        </div>
                      </div>
                      
                      {/* Expanded details */}
                      {selectedEmployee === employee.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-4 pt-4 border-t border-white/10"
                        >
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-white/60">Email:</span>
                              <span className="text-neon-cyan">{employee.email}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-white/60">Manager:</span>
                              <span className="text-white">
                                {employee.managerId 
                                  ? sampleEmployees.find(e => e.id === employee.managerId)?.firstName + ' ' +
                                    sampleEmployees.find(e => e.id === employee.managerId)?.lastName
                                  : 'No manager'
                                }
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-white/60">Projects:</span>
                              <span className="text-neon-purple">{employee.projects.length} active</span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </GlassCard>
            )}
          </motion.main>
        </div>
      </div>
      
      {/* Notification Panel */}
      {showNotifications && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed top-20 right-6 w-80 z-50"
        >
          <GlassCard className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold">Notifications</h3>
              <GlassButton size="sm" variant="ghost" onClick={() => setShowNotifications(false)}>
                <Settings className="w-4 h-4 rotate-45" />
              </GlassButton>
            </div>
            <div className="space-y-2 text-sm">
              <div className="p-3 bg-white/5 rounded-lg">
                <div className="text-neon-blue font-medium">System Update</div>
                <div className="text-white/70">Performance improvements deployed</div>
              </div>
              <div className="p-3 bg-white/5 rounded-lg">
                <div className="text-neon-green font-medium">New Employee</div>
                <div className="text-white/70">Sarah Johnson joined Engineering</div>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      )}
      
      {/* Settings Panel */}
      {showSettings && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed top-20 right-6 w-80 z-50"
        >
          <GlassCard className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold">Settings</h3>
              <GlassButton size="sm" variant="ghost" onClick={() => setShowSettings(false)}>
                <Settings className="w-4 h-4 rotate-45" />
              </GlassButton>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-white/70">Dark Theme</span>
                <div className="w-10 h-6 bg-neon-blue rounded-full"></div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/70">Notifications</span>
                <div className="w-10 h-6 bg-white/20 rounded-full"></div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/70">Auto-save</span>
                <div className="w-10 h-6 bg-neon-green rounded-full"></div>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      )}
      
      {/* Footer */}
      <motion.footer 
        className="relative z-10 p-6 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.8 }}
      >
        <div className="text-white/50 text-sm">
          Powered by advanced DSA algorithms and futuristic UI design
        </div>
        <div className="text-neon-blue/70 text-xs mt-2">
          Featuring AVL Trees • Graph Algorithms • Hash Tables • Priority Queues
        </div>
      </motion.footer>
      
      {/* Keyboard Navigation */}
      <KeyboardNavigation 
        shortcuts={[]}
      />
      
      {/* Mobile Navigation */}
      <MobileNavigation 
        activeView={activeView}
        setActiveView={(view) => setActiveView(view as 'hierarchy' | 'analytics' | 'employees' | 'tasks' | 'office' | 'manage')}
      />
      
      {/* Collaboration Panel */}
      <CollaborationPanel 
        currentUser={employeeData[0]}
        employees={employeeData}
      />
    </div>
  );
}
