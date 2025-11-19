'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { Employee, Department } from '@/types';
import { 
  Upload, 
  Download, 
  UserPlus, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Award,
  Calendar,
  FileText,
  Mail,
  Settings,
  BarChart3
} from 'lucide-react';

interface EmployeeUtilitiesProps {
  employees: Employee[];
  departments: Department[];
  onEmployeeUpdate: (employees: Employee[]) => void;
}

export const EmployeeUtilities: React.FC<EmployeeUtilitiesProps> = ({
  employees,
  departments,
  onEmployeeUpdate
}) => {
  const [showBulkSalaryUpdate, setShowBulkSalaryUpdate] = useState(false);
  const [showReports, setShowReports] = useState(false);
  const [bulkSalaryData, setBulkSalaryData] = useState({
    department: '',
    increaseType: 'percentage', // 'percentage' or 'fixed'
    increaseValue: 0,
    effectiveDate: new Date().toISOString().split('T')[0]
  });

  // Bulk salary increase function
  const applyBulkSalaryIncrease = () => {
    const updatedEmployees = employees.map(emp => {
      if (bulkSalaryData.department === '' || emp.department === bulkSalaryData.department) {
        const newSalary = bulkSalaryData.increaseType === 'percentage'
          ? emp.salary * (1 + bulkSalaryData.increaseValue / 100)
          : emp.salary + bulkSalaryData.increaseValue;
        return { ...emp, salary: Math.round(newSalary) };
      }
      return emp;
    });
    
    onEmployeeUpdate(updatedEmployees);
    setShowBulkSalaryUpdate(false);
    setBulkSalaryData({
      department: '',
      increaseType: 'percentage',
      increaseValue: 0,
      effectiveDate: new Date().toISOString().split('T')[0]
    });
  };

  // Generate employee reports
  const generateReport = (type: string) => {
    let reportData = '';
    
    switch (type) {
      case 'salary':
        reportData = generateSalaryReport();
        break;
      case 'performance':
        reportData = generatePerformanceReport();
        break;
      case 'department':
        reportData = generateDepartmentReport();
        break;
    }
    
    downloadReport(reportData, `${type}_report_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const generateSalaryReport = () => {
    const headers = 'Employee ID,Name,Department,Position,Salary,Hire Date\n';
    const data = employees.map(emp => 
      `${emp.id},"${emp.firstName} ${emp.lastName}",${emp.department},${emp.position},${emp.salary},${emp.hireDate.toISOString().split('T')[0]}`
    ).join('\n');
    return headers + data;
  };

  const generatePerformanceReport = () => {
    const headers = 'Employee ID,Name,Department,Overall Performance,Technical,Communication,Leadership,Punctuality\n';
    const data = employees.map(emp => 
      `${emp.id},"${emp.firstName} ${emp.lastName}",${emp.department},${emp.performance.overall},${emp.performance.technical},${emp.performance.communication},${emp.performance.leadership},${emp.performance.punctuality}`
    ).join('\n');
    return headers + data;
  };

  const generateDepartmentReport = () => {
    const deptStats = departments.map(dept => {
      const deptEmployees = employees.filter(emp => emp.department === dept.name);
      const avgSalary = deptEmployees.reduce((sum, emp) => sum + emp.salary, 0) / deptEmployees.length || 0;
      const avgPerformance = deptEmployees.reduce((sum, emp) => sum + emp.performance.overall, 0) / deptEmployees.length || 0;
      
      return {
        department: dept.name,
        employeeCount: deptEmployees.length,
        avgSalary: Math.round(avgSalary),
        avgPerformance: Math.round(avgPerformance),
        totalBudget: deptEmployees.reduce((sum, emp) => sum + emp.salary, 0)
      };
    });

    const headers = 'Department,Employee Count,Average Salary,Average Performance,Total Salary Budget\n';
    const data = deptStats.map(stat => 
      `${stat.department},${stat.employeeCount},${stat.avgSalary},${stat.avgPerformance},${stat.totalBudget}`
    ).join('\n');
    return headers + data;
  };

  const downloadReport = (data: string, filename: string) => {
    const blob = new Blob([data], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  // Onboarding checklist for new employees
  const generateOnboardingChecklist = () => {
    const checklist = [
      'Welcome email sent',
      'IT equipment assigned',
      'Office space allocated',
      'System access provided',
      'Orientation scheduled',
      'Department introduction',
      'HR documentation completed',
      'Benefits enrollment',
      'Emergency contact information',
      'Photo ID badge created'
    ];

    const checklistData = `Employee Onboarding Checklist

Generated on: ${new Date().toLocaleDateString()}

${checklist.map((item, index) => `☐ ${index + 1}. ${item}`).join('
')}`;
    
    downloadReport(checklistData, `onboarding_checklist_${new Date().toISOString().split('T')[0]}.txt`);
  };

  // Calculate analytics
  const analytics = {
    totalEmployees: employees.length,
    avgSalary: Math.round(employees.reduce((sum, emp) => sum + emp.salary, 0) / employees.length),
    avgPerformance: Math.round(employees.reduce((sum, emp) => sum + emp.performance.overall, 0) / employees.length),
    totalPayroll: employees.reduce((sum, emp) => sum + emp.salary, 0),
    departmentBreakdown: departments.map(dept => ({
      name: dept.name,
      count: employees.filter(emp => emp.department === dept.name).length
    }))
  };

  return (
    <div className="space-y-6">
      {/* Analytics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <GlassCard className="p-6 text-center">
          <Users className="w-8 h-8 mx-auto mb-2 text-neon-blue" />
          <div className="text-2xl font-bold text-white">{analytics.totalEmployees}</div>
          <div className="text-sm text-gray-400">Total Employees</div>
        </GlassCard>

        <GlassCard className="p-6 text-center">
          <DollarSign className="w-8 h-8 mx-auto mb-2 text-neon-green" />
          <div className="text-2xl font-bold text-white">${analytics.avgSalary.toLocaleString()}</div>
          <div className="text-sm text-gray-400">Average Salary</div>
        </GlassCard>

        <GlassCard className="p-6 text-center">
          <Award className="w-8 h-8 mx-auto mb-2 text-neon-purple" />
          <div className="text-2xl font-bold text-white">{analytics.avgPerformance}%</div>
          <div className="text-sm text-gray-400">Avg Performance</div>
        </GlassCard>

        <GlassCard className="p-6 text-center">
          <TrendingUp className="w-8 h-8 mx-auto mb-2 text-neon-cyan" />
          <div className="text-2xl font-bold text-white">${(analytics.totalPayroll / 1000000).toFixed(1)}M</div>
          <div className="text-sm text-gray-400">Total Payroll</div>
        </GlassCard>
      </div>

      {/* Utility Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Bulk Operations */}
        <GlassCard className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Settings className="w-6 h-6 text-neon-blue" />
            <h3 className="text-lg font-semibold text-white">Bulk Operations</h3>
          </div>
          
          <div className="space-y-3">
            <GlassButton
              className="w-full justify-start"
              variant="ghost"
              onClick={() => setShowBulkSalaryUpdate(true)}
            >
              <DollarSign className="w-4 h-4 mr-2" />
              Bulk Salary Update
            </GlassButton>
            
            <GlassButton
              className="w-full justify-start"
              variant="ghost"
              onClick={generateOnboardingChecklist}
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Onboarding Checklist
            </GlassButton>
          </div>
        </GlassCard>

        {/* Reports */}
        <GlassCard className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <FileText className="w-6 h-6 text-neon-green" />
            <h3 className="text-lg font-semibold text-white">Reports</h3>
          </div>
          
          <div className="space-y-3">
            <GlassButton
              className="w-full justify-start"
              variant="ghost"
              onClick={() => generateReport('salary')}
            >
              <Download className="w-4 h-4 mr-2" />
              Salary Report
            </GlassButton>
            
            <GlassButton
              className="w-full justify-start"
              variant="ghost"
              onClick={() => generateReport('performance')}
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Performance Report
            </GlassButton>
            
            <GlassButton
              className="w-full justify-start"
              variant="ghost"
              onClick={() => generateReport('department')}
            >
              <Users className="w-4 h-4 mr-2" />
              Department Report
            </GlassButton>
          </div>
        </GlassCard>

        {/* Communication */}
        <GlassCard className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Mail className="w-6 h-6 text-neon-purple" />
            <h3 className="text-lg font-semibold text-white">Communication</h3>
          </div>
          
          <div className="space-y-3">
            <GlassButton
              className="w-full justify-start"
              variant="ghost"
              onClick={() => alert('Email functionality would be integrated here')}
            >
              <Mail className="w-4 h-4 mr-2" />
              Send Announcement
            </GlassButton>
            
            <GlassButton
              className="w-full justify-start"
              variant="ghost"
              onClick={() => alert('Birthday notification system')}
            >
              <Calendar className="w-4 h-4 mr-2" />
              Birthday Alerts
            </GlassButton>
          </div>
        </GlassCard>
      </div>

      {/* Department Breakdown */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Department Breakdown</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {analytics.departmentBreakdown.map((dept, index) => (
            <motion.div
              key={dept.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="text-center p-4 bg-white/5 rounded-lg"
            >
              <div className="text-2xl font-bold text-neon-blue">{dept.count}</div>
              <div className="text-sm text-gray-400">{dept.name}</div>
            </motion.div>
          ))}
        </div>
      </GlassCard>

      {/* Bulk Salary Update Modal */}
      <AnimatePresence>
        {showBulkSalaryUpdate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md"
            >
              <GlassCard className="p-6">
                <h3 className="text-xl font-bold text-white mb-6">Bulk Salary Update</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Department (Optional)</label>
                    <select
                      value={bulkSalaryData.department}
                      onChange={(e) => setBulkSalaryData({...bulkSalaryData, department: e.target.value})}
                      className="input-glass w-full"
                    >
                      <option value="">All Departments</option>
                      {departments.map(dept => (
                        <option key={dept.id} value={dept.name}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Increase Type</label>
                    <select
                      value={bulkSalaryData.increaseType}
                      onChange={(e) => setBulkSalaryData({...bulkSalaryData, increaseType: e.target.value})}
                      className="input-glass w-full"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed Amount ($)</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">
                      {bulkSalaryData.increaseType === 'percentage' ? 'Percentage Increase' : 'Fixed Increase Amount'}
                    </label>
                    <input
                      type="number"
                      value={bulkSalaryData.increaseValue}
                      onChange={(e) => setBulkSalaryData({...bulkSalaryData, increaseValue: parseFloat(e.target.value) || 0})}
                      className="input-glass w-full"
                      placeholder={bulkSalaryData.increaseType === 'percentage' ? '5.0' : '5000'}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Effective Date</label>
                    <input
                      type="date"
                      value={bulkSalaryData.effectiveDate}
                      onChange={(e) => setBulkSalaryData({...bulkSalaryData, effectiveDate: e.target.value})}
                      className="input-glass w-full"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end space-x-4 mt-6">
                  <GlassButton
                    variant="ghost"
                    onClick={() => setShowBulkSalaryUpdate(false)}
                  >
                    Cancel
                  </GlassButton>
                  <GlassButton
                    variant="neon"
                    onClick={applyBulkSalaryIncrease}
                  >
                    Apply Increase
                  </GlassButton>
                </div>
              </GlassCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};