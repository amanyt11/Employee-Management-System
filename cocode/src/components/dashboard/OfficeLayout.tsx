'use client';

import React, { Suspense } from 'react';
import { GlassCard } from '@/components/ui/GlassCard';
import { sampleEmployees } from '@/data/sampleData';
import { Department } from '@/types';
import dynamic from 'next/dynamic';

// Dynamically import the 3D component to prevent SSR issues
const Office3D = dynamic(
  () => import('@/components/3d').then(mod => ({ default: mod.Office3D })),
  { 
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-full bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="text-center">
          <div className="animate-spin w-16 h-16 border-4 border-neon-blue border-t-transparent rounded-full mx-auto mb-4"></div>
          <div className="text-2xl font-bold text-neon-blue">Loading 3D Office...</div>
          <div className="text-gray-400">Initializing WebGL and 3D components</div>
        </div>
      </div>
    )
  }
);

// Sample departments data
const sampleDepartments: Department[] = [
  {
    id: 'dept-1', name: 'Engineering', headId: 'emp-1', budget: 2500000, location: 'Building A',
    employees: sampleEmployees.filter(emp => emp.department === 'Engineering').map(emp => emp.id),
    performance: { productivity: 92, satisfaction: 87, retention: 94, growth: 15 }
  },
  {
    id: 'dept-2', name: 'Design', headId: 'emp-2', budget: 1200000, location: 'Building B',
    employees: sampleEmployees.filter(emp => emp.department === 'Design').map(emp => emp.id),
    performance: { productivity: 89, satisfaction: 91, retention: 88, growth: 12 }
  },
  {
    id: 'dept-3', name: 'Marketing', headId: 'emp-3', budget: 1800000, location: 'Building C',
    employees: sampleEmployees.filter(emp => emp.department === 'Marketing').map(emp => emp.id),
    performance: { productivity: 85, satisfaction: 83, retention: 91, growth: 18 }
  },
  {
    id: 'dept-4', name: 'HR', headId: 'emp-4', budget: 800000, location: 'Building D',
    employees: sampleEmployees.filter(emp => emp.department === 'HR').map(emp => emp.id),
    performance: { productivity: 88, satisfaction: 95, retention: 96, growth: 8 }
  },
  {
    id: 'dept-5', name: 'Sales', headId: 'emp-5', budget: 2000000, location: 'Building E',
    employees: sampleEmployees.filter(emp => emp.department === 'Sales').map(emp => emp.id),
    performance: { productivity: 91, satisfaction: 82, retention: 85, growth: 22 }
  },
  {
    id: 'dept-6', name: 'Finance', headId: 'emp-6', budget: 1500000, location: 'Building F',
    employees: sampleEmployees.filter(emp => emp.department === 'Finance').map(emp => emp.id),
    performance: { productivity: 93, satisfaction: 84, retention: 92, growth: 10 }
  },
  {
    id: 'dept-7', name: 'Operations', headId: 'emp-7', budget: 1300000, location: 'Building G',
    employees: sampleEmployees.filter(emp => emp.department === 'Operations').map(emp => emp.id),
    performance: { productivity: 87, satisfaction: 86, retention: 89, growth: 14 }
  },
  {
    id: 'dept-8', name: 'Legal', headId: 'emp-8', budget: 900000, location: 'Building H',
    employees: sampleEmployees.filter(emp => emp.department === 'Legal').map(emp => emp.id),
    performance: { productivity: 90, satisfaction: 88, retention: 95, growth: 6 }
  }
];

export const OfficeLayout: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <GlassCard className="p-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-2">
            🏢 3D Interactive Office Campus
          </h2>
          <p className="text-gray-400 text-lg">
            Explore your organization in stunning 3D - Click buildings and employees to interact
          </p>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-neon-blue">{sampleEmployees.length}</div>
              <div className="text-xs text-gray-400">Total Employees</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-neon-purple">{sampleDepartments.length}</div>
              <div className="text-xs text-gray-400">Departments</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-neon-green">
                {sampleEmployees.filter(emp => emp.status === 'active').length}
              </div>
              <div className="text-xs text-gray-400">Active Now</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-cyan-400">8</div>
              <div className="text-xs text-gray-400">Office Buildings</div>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* 3D Office */}
      <GlassCard className="p-0 overflow-hidden">
        <div className="h-[800px] relative">
          <Suspense fallback={
            <div className="flex items-center justify-center h-full bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
              <div className="text-center">
                <div className="animate-spin w-16 h-16 border-4 border-neon-blue border-t-transparent rounded-full mx-auto mb-4"></div>
                <div className="text-2xl font-bold text-neon-blue">Loading 3D Office...</div>
                <div className="text-gray-400">Preparing immersive experience...</div>
              </div>
            </div>
          }>
            <Office3D 
              employees={sampleEmployees} 
              departments={sampleDepartments}
              className="w-full h-full"
            />
          </Suspense>
        </div>
      </GlassCard>

      {/* Features Information */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard className="p-6">
          <h3 className="text-lg font-semibold text-neon-blue mb-4 flex items-center">
            🏗️ Interactive Buildings
          </h3>
          <p className="text-gray-300 text-sm mb-3">
            Each department has its own building with dynamic height based on team size.
          </p>
          <ul className="text-xs text-gray-400 space-y-1">
            <li>• Click buildings to explore departments</li>
            <li>• Building height = team size</li>
            <li>• Color-coded by department</li>
            <li>• Holographic information panels</li>
          </ul>
        </GlassCard>

        <GlassCard className="p-6">
          <h3 className="text-lg font-semibold text-neon-green mb-4 flex items-center">
            👥 3D Employee Avatars
          </h3>
          <p className="text-gray-300 text-sm mb-3">
            Employees appear as floating avatars around their department buildings.
          </p>
          <ul className="text-xs text-gray-400 space-y-1">
            <li>• Status-based color coding</li>
            <li>• Performance data orbs</li>
            <li>• Interactive hover effects</li>
            <li>• Real-time positioning</li>
          </ul>
        </GlassCard>

        <GlassCard className="p-6">
          <h3 className="text-lg font-semibold text-neon-purple mb-4 flex items-center">
            ✨ Advanced Effects
          </h3>
          <p className="text-gray-300 text-sm mb-3">
            Cutting-edge 3D effects create an immersive office experience.
          </p>
          <ul className="text-xs text-gray-400 space-y-1">
            <li>• Particle system background</li>
            <li>• Data streams between departments</li>
            <li>• Holographic UI panels</li>
            <li>• Dynamic lighting effects</li>
          </ul>
        </GlassCard>
      </div>
    </div>
  );
};