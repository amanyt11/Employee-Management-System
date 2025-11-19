'use client';

import React, { useState } from 'react';
import { GlassCard, GlassButton } from '@/components/ui';
import { Download, FileText, FileSpreadsheet, FileBarChart, Printer } from 'lucide-react';
import { Employee, Department } from '@/types';

interface ReportGeneratorProps {
  employees: Employee[];
  departments: Department[];
}

export const ReportGenerator: React.FC<ReportGeneratorProps> = ({ employees, departments }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportType, setReportType] = useState<'pdf' | 'csv' | 'excel'>('pdf');

  // Generate CSV content from employee data
  const generateCSV = (): string => {
    const headers = [
      'ID',
      'First Name',
      'Last Name',
      'Position',
      'Department',
      'Email',
      'Hire Date',
      'Performance Overall',
      'Performance Productivity',
      'Performance Communication',
      'Performance Teamwork'
    ].join(',');

    const rows = employees.map(emp => [
      emp.id,
      emp.firstName,
      emp.lastName,
      emp.position,
      emp.department,
      emp.email,
      emp.hireDate.toISOString().split('T')[0],
      emp.performance.overall,
      emp.performance.productivity,
      emp.performance.communication,
      emp.performance.teamwork
    ].map(field => `"${field}"`).join(','));

    return [headers, ...rows].join('\n');
  };

  // Generate a simple text report
  const generateTextReport = (): string => {
    let report = `EMPLOYEE MANAGEMENT SYSTEM REPORT\n`;
    report += `Generated on: ${new Date().toLocaleString()}\n\n`;
    
    report += `SUMMARY\n`;
    report += `========\n`;
    report += `Total Employees: ${employees.length}\n`;
    report += `Total Departments: ${departments.length}\n`;
    report += `Average Performance: ${(employees.reduce((sum, emp) => sum + emp.performance.overall, 0) / employees.length).toFixed(1)}%\n\n`;
    
    report += `DEPARTMENT BREAKDOWN\n`;
    report += `====================\n`;
    const deptCounts: Record<string, number> = {};
    employees.forEach(emp => {
      deptCounts[emp.department] = (deptCounts[emp.department] || 0) + 1;
    });
    
    Object.entries(deptCounts).forEach(([dept, count]) => {
      report += `${dept}: ${count} employees\n`;
    });
    
    report += `\nTOP PERFORMERS\n`;
    report += `==============\n`;
    const topPerformers = [...employees]
      .sort((a, b) => b.performance.overall - a.performance.overall)
      .slice(0, 5);
    
    topPerformers.forEach((emp, index) => {
      report += `${index + 1}. ${emp.firstName} ${emp.lastName} - ${emp.position} (${emp.performance.overall}%)\n`;
    });
    
    return report;
  };

  // Trigger file download
  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Handle report generation
  const handleGenerateReport = () => {
    setIsGenerating(true);
    
    // Simulate processing time
    setTimeout(() => {
      try {
        if (reportType === 'csv') {
          const csvContent = generateCSV();
          downloadFile(csvContent, `employee-report-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv');
        } else if (reportType === 'excel') {
          // For simplicity, we'll generate CSV for Excel too
          const csvContent = generateCSV();
          downloadFile(csvContent, `employee-report-${new Date().toISOString().slice(0, 10)}.xlsx`, 'application/vnd.ms-excel');
        } else {
          const textContent = generateTextReport();
          downloadFile(textContent, `employee-report-${new Date().toISOString().slice(0, 10)}.txt`, 'text/plain');
        }
      } catch (error) {
        console.error('Error generating report:', error);
      } finally {
        setIsGenerating(false);
      }
    }, 1000);
  };

  return (
    <GlassCard className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-neon-blue">Report Generator</h3>
        <Download className="w-5 h-5 text-neon-blue" />
      </div>
      
      <p className="text-white/70 mb-6">
        Generate comprehensive reports of your employee data in various formats for analysis and sharing.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <GlassButton
          variant={reportType === 'pdf' ? 'neon' : 'outline'}
          className="flex flex-col items-center justify-center p-4 h-full"
          onClick={() => setReportType('pdf')}
        >
          <FileText className="w-8 h-8 mb-2" />
          <span>PDF Report</span>
          <span className="text-xs text-white/60 mt-1">Detailed formatted report</span>
        </GlassButton>
        
        <GlassButton
          variant={reportType === 'csv' ? 'neon' : 'outline'}
          className="flex flex-col items-center justify-center p-4 h-full"
          onClick={() => setReportType('csv')}
        >
          <FileSpreadsheet className="w-8 h-8 mb-2" />
          <span>CSV Export</span>
          <span className="text-xs text-white/60 mt-1">Raw data for analysis</span>
        </GlassButton>
        
        <GlassButton
          variant={reportType === 'excel' ? 'neon' : 'outline'}
          className="flex flex-col items-center justify-center p-4 h-full"
          onClick={() => setReportType('excel')}
        >
          <FileBarChart className="w-8 h-8 mb-2" />
          <span>Excel Format</span>
          <span className="text-xs text-white/60 mt-1">Spreadsheet compatible</span>
        </GlassButton>
      </div>
      
      <div className="flex flex-wrap gap-3">
        <GlassButton
          onClick={handleGenerateReport}
          disabled={isGenerating}
          className="flex items-center gap-2"
        >
          {isGenerating ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              <span>Generating...</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span>Generate Report</span>
            </>
          )}
        </GlassButton>
        
        <GlassButton variant="outline" className="flex items-center gap-2">
          <Printer className="w-4 h-4" />
          <span>Print Report</span>
        </GlassButton>
      </div>
      
      <div className="mt-6 pt-4 border-t border-white/10">
        <h4 className="font-medium text-white/80 mb-2">Report Includes:</h4>
        <ul className="text-sm text-white/60 space-y-1">
          <li>• Employee directory with contact information</li>
          <li>• Performance metrics and analytics</li>
          <li>• Department distribution and statistics</li>
          <li>• Top performers recognition</li>
          <li>• Hiring trends and organizational structure</li>
        </ul>
      </div>
    </GlassCard>
  );
};