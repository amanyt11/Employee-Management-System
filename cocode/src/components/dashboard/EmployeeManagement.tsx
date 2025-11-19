'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { NeonInput } from '@/components/ui/NeonInput';
import { Employee, EmployeeStatus, Department, SkillCategory } from '@/types';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Save, 
  X, 
  User, 
  DollarSign, 
  Building, 
  Mail, 
  Phone, 
  Calendar,
  Award,
  MapPin,
  Clock,
  Users,
  Briefcase,
  TrendingUp,
  Target,
  Star,
  Activity
} from 'lucide-react';

interface EmployeeManagementProps {
  employees: Employee[];
  departments: Department[];
  onEmployeeUpdate: (employees: Employee[]) => void;
}

interface NewEmployeeForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  salary: number;
  hireDate: string;
  address: string;
  manager: string;
  skills: string[];
  status: EmployeeStatus;
}

const initialEmployeeForm: NewEmployeeForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  position: '',
  department: '',
  salary: 0,
  hireDate: new Date().toISOString().split('T')[0],
  address: '',
  manager: '',
  skills: [],
  status: EmployeeStatus.ACTIVE
};

export const EmployeeManagement: React.FC<EmployeeManagementProps> = ({
  employees,
  departments,
  onEmployeeUpdate
}) => {
  const [employeeList, setEmployeeList] = useState<Employee[]>(employees);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [newEmployee, setNewEmployee] = useState<NewEmployeeForm>(initialEmployeeForm);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedEmployeeDetails, setSelectedEmployeeDetails] = useState<Employee | null>(null);

  useEffect(() => {
    setEmployeeList(employees);
  }, [employees]);

  const generateEmployeeId = (): string => {
    return `EMP-${Date.now().toString().slice(-6)}`;
  };

  const addNewEmployee = () => {
    if (!newEmployee.firstName || !newEmployee.lastName || !newEmployee.email) {
      alert('Please fill in all required fields');
      return;
    }

    const employee: Employee = {
      id: generateEmployeeId(),
      firstName: newEmployee.firstName,
      lastName: newEmployee.lastName,
      email: newEmployee.email,
      phone: newEmployee.phone,
      position: newEmployee.position,
      department: newEmployee.department,
      salary: newEmployee.salary,
      hireDate: new Date(newEmployee.hireDate),
      address: newEmployee.address,
      managerId: newEmployee.manager || undefined,
      skills: newEmployee.skills.map(skill => ({
        name: skill,
        level: Math.floor(Math.random() * 5) + 1,
        category: SkillCategory.TECHNICAL,
        verified: false
      })),
      status: newEmployee.status,
      performance: {
        overall: Math.floor(Math.random() * 30) + 70,
        productivity: Math.floor(Math.random() * 30) + 70,
        teamwork: Math.floor(Math.random() * 30) + 70,
        innovation: Math.floor(Math.random() * 30) + 70,
        leadership: Math.floor(Math.random() * 30) + 70,
        communication: Math.floor(Math.random() * 30) + 70,
        lastReviewDate: new Date(),
        goals: []
      },
      location: {
        floor: 1,
        section: 'A',
        deskNumber: undefined,
        coordinates: { x: 0, y: 0, z: 0 }
      },
      projects: [],
      avatar: `${newEmployee.firstName.charAt(0)}${newEmployee.lastName.charAt(0)}`
    };

    const updatedEmployees = [...employeeList, employee];
    setEmployeeList(updatedEmployees);
    onEmployeeUpdate(updatedEmployees);
    setNewEmployee(initialEmployeeForm);
    setShowAddForm(false);
  };

  const updateEmployee = (id: string, updates: Partial<Employee>) => {
    const updatedEmployees = employeeList.map(emp => 
      emp.id === id ? { ...emp, ...updates } : emp
    );
    setEmployeeList(updatedEmployees);
    onEmployeeUpdate(updatedEmployees);
  };

  const deleteEmployee = (id: string) => {
    if (confirm('Are you sure you want to delete this employee?')) {
      const updatedEmployees = employeeList.filter(emp => emp.id !== id);
      setEmployeeList(updatedEmployees);
      onEmployeeUpdate(updatedEmployees);
    }
  };

  const filteredEmployees = employeeList.filter(emp => {
    const matchesSearch = searchQuery === '' || 
      emp.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDepartment = filterDepartment === '' || emp.department === filterDepartment;
    const matchesStatus = filterStatus === '' || emp.status === filterStatus;
    
    return matchesSearch && matchesDepartment && matchesStatus;
  });

  const handleSkillsChange = (skillsString: string) => {
    const skills = skillsString.split(',').map(skill => skill.trim()).filter(skill => skill);
    setNewEmployee({ ...newEmployee, skills });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <GlassCard className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Users className="w-8 h-8 text-cyan-400" />
            <div>
              <h2 className="text-2xl font-bold text-white">Employee Management</h2>
              <p className="text-gray-400">Manage employee profiles, salaries, and assignments</p>
            </div>
          </div>
          
          <GlassButton
            onClick={() => setShowAddForm(true)}
            variant="neon"
            size="lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add New Employee
          </GlassButton>
        </div>
      </GlassCard>

      {/* Search and Filters */}
      <GlassCard className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-4 h-4" />
            <input
              type="text"
              placeholder="Search employees..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-glass pl-10 w-full"
            />
          </div>
          
          <select
            value={filterDepartment}
            onChange={(e) => setFilterDepartment(e.target.value)}
            className="input-glass w-full"
          >
            <option value="">All Departments</option>
            {departments.map(dept => (
              <option key={dept.id} value={dept.name}>{dept.name}</option>
            ))}
          </select>
          
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input-glass w-full"
          >
            <option value="">All Status</option>
            <option value={EmployeeStatus.ACTIVE}>Active</option>
            <option value={EmployeeStatus.INACTIVE}>Inactive</option>
            <option value={EmployeeStatus.ON_LEAVE}>On Leave</option>
          </select>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-neon-blue">{filteredEmployees.length}</div>
            <div className="text-xs text-gray-400">Total Employees</div>
          </div>
        </div>
      </GlassCard>

      {/* Employee List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEmployees.map((employee, index) => (
          <motion.div
            key={employee.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
          >
            <GlassCard className="p-6 hover:border-neon-blue/50 transition-all duration-300">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-neon-blue to-neon-purple rounded-full flex items-center justify-center text-white font-bold">
                    {employee.firstName.charAt(0)}{employee.lastName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-white font-semibold">
                      {employee.firstName} {employee.lastName}
                    </h3>
                    <p className="text-neon-blue text-sm">{employee.position}</p>
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <GlassButton
                    size="sm"
                    variant="ghost"
                    onClick={() => setSelectedEmployeeDetails(employee)}
                  >
                    <Activity className="w-4 h-4" />
                  </GlassButton>
                  <GlassButton
                    size="sm"
                    variant="ghost"
                    onClick={() => setEditingEmployee(employee)}
                  >
                    <Edit3 className="w-4 h-4" />
                  </GlassButton>
                  <GlassButton
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteEmployee(employee.id)}
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </GlassButton>
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <Building className="w-4 h-4 text-gray-400" />
                  <span className="text-white/70">{employee.department}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-white/70">{employee.email}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <DollarSign className="w-4 h-4 text-gray-400" />
                  <span className="text-neon-green font-medium">${employee.salary.toLocaleString()}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-white/70">
                    {Math.floor((new Date().getTime() - employee.hireDate.getTime()) / (1000 * 60 * 60 * 24 * 365))} years
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Award className="w-4 h-4 text-gray-400" />
                  <span className="text-neon-purple font-medium">{employee.performance.overall}%</span>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-white/70 text-sm">Status</span>
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                    employee.status === EmployeeStatus.ACTIVE ? 'bg-green-400/20 text-green-400' :
                    employee.status === EmployeeStatus.ON_LEAVE ? 'bg-yellow-400/20 text-yellow-400' :
                    'bg-red-400/20 text-red-400'
                  }`}>
                    {employee.status}
                  </div>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      {/* Add Employee Modal */}
      <AnimatePresence>
        {showAddForm && (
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
              className="w-full max-w-4xl max-h-[90vh] overflow-y-auto"
            >
              <GlassCard className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-white">Add New Employee</h3>
                  <GlassButton
                    size="sm"
                    variant="ghost"
                    onClick={() => setShowAddForm(false)}
                  >
                    <X className="w-5 h-5" />
                  </GlassButton>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Personal Information */}
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold text-neon-blue">Personal Information</h4>
                    
                    <NeonInput
                      label="First Name *"
                      value={newEmployee.firstName}
                      onChange={(e) => setNewEmployee({...newEmployee, firstName: e.target.value})}
                      icon={<User className="w-4 h-4" />}
                    />
                    
                    <NeonInput
                      label="Last Name *"
                      value={newEmployee.lastName}
                      onChange={(e) => setNewEmployee({...newEmployee, lastName: e.target.value})}
                      icon={<User className="w-4 h-4" />}
                    />
                    
                    <NeonInput
                      label="Email *"
                      type="email"
                      value={newEmployee.email}
                      onChange={(e) => setNewEmployee({...newEmployee, email: e.target.value})}
                      icon={<Mail className="w-4 h-4" />}
                    />
                    
                    <NeonInput
                      label="Phone"
                      type="tel"
                      value={newEmployee.phone}
                      onChange={(e) => setNewEmployee({...newEmployee, phone: e.target.value})}
                      icon={<Phone className="w-4 h-4" />}
                    />
                    
                    <NeonInput
                      label="Address"
                      value={newEmployee.address}
                      onChange={(e) => setNewEmployee({...newEmployee, address: e.target.value})}
                      icon={<MapPin className="w-4 h-4" />}
                    />
                  </div>
                  
                  {/* Job Information */}
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold text-neon-blue">Job Information</h4>
                    
                    <NeonInput
                      label="Position"
                      value={newEmployee.position}
                      onChange={(e) => setNewEmployee({...newEmployee, position: e.target.value})}
                      icon={<Briefcase className="w-4 h-4" />}
                    />
                    
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Department</label>
                      <select
                        value={newEmployee.department}
                        onChange={(e) => setNewEmployee({...newEmployee, department: e.target.value})}
                        className="input-glass w-full"
                      >
                        <option value="">Select Department</option>
                        {departments.map(dept => (
                          <option key={dept.id} value={dept.name}>{dept.name}</option>
                        ))}
                      </select>
                    </div>
                    
                    <NeonInput
                      label="Salary"
                      type="number"
                      value={newEmployee.salary.toString()}
                      onChange={(e) => setNewEmployee({...newEmployee, salary: parseInt(e.target.value) || 0})}
                      icon={<DollarSign className="w-4 h-4" />}
                    />
                    
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Hire Date</label>
                      <input
                        type="date"
                        value={newEmployee.hireDate}
                        onChange={(e) => setNewEmployee({...newEmployee, hireDate: e.target.value})}
                        className="input-glass w-full"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Manager</label>
                      <select
                        value={newEmployee.manager}
                        onChange={(e) => setNewEmployee({...newEmployee, manager: e.target.value})}
                        className="input-glass w-full"
                      >
                        <option value="">Select Manager</option>
                        {employeeList.filter(emp => emp.position.toLowerCase().includes('manager') || emp.position.toLowerCase().includes('lead')).map(manager => (
                          <option key={manager.id} value={manager.id}>
                            {manager.firstName} {manager.lastName} - {manager.position}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <NeonInput
                      label="Skills (comma-separated)"
                      value={newEmployee.skills.join(', ')}
                      onChange={(e) => handleSkillsChange(e.target.value)}
                      placeholder="React, TypeScript, Node.js"
                    />
                    
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">Status</label>
                      <select
                        value={newEmployee.status}
                        onChange={(e) => setNewEmployee({...newEmployee, status: e.target.value as EmployeeStatus})}
                        className="input-glass w-full"
                      >
                        <option value={EmployeeStatus.ACTIVE}>Active</option>
                        <option value={EmployeeStatus.INACTIVE}>Inactive</option>
                        <option value={EmployeeStatus.ON_LEAVE}>On Leave</option>
                      </select>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end space-x-4 mt-8">
                  <GlassButton
                    variant="ghost"
                    onClick={() => setShowAddForm(false)}
                  >
                    Cancel
                  </GlassButton>
                  <GlassButton
                    variant="neon"
                    onClick={addNewEmployee}
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Add Employee
                  </GlassButton>
                </div>
              </GlassCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Employee Modal */}
      <AnimatePresence>
        {editingEmployee && (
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
              className="w-full max-w-2xl"
            >
              <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-white">
                    Edit {editingEmployee.firstName} {editingEmployee.lastName}
                  </h3>
                  <GlassButton
                    size="sm"
                    variant="ghost"
                    onClick={() => setEditingEmployee(null)}
                  >
                    <X className="w-5 h-5" />
                  </GlassButton>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Position</label>
                    <input
                      type="text"
                      value={editingEmployee.position}
                      onChange={(e) => setEditingEmployee({...editingEmployee, position: e.target.value})}
                      className="input-glass w-full"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Department</label>
                    <select
                      value={editingEmployee.department}
                      onChange={(e) => setEditingEmployee({...editingEmployee, department: e.target.value})}
                      className="input-glass w-full"
                    >
                      {departments.map(dept => (
                        <option key={dept.id} value={dept.name}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Salary</label>
                    <input
                      type="number"
                      value={editingEmployee.salary}
                      onChange={(e) => setEditingEmployee({...editingEmployee, salary: parseInt(e.target.value)})}
                      className="input-glass w-full"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Status</label>
                    <select
                      value={editingEmployee.status}
                      onChange={(e) => setEditingEmployee({...editingEmployee, status: e.target.value as EmployeeStatus})}
                      className="input-glass w-full"
                    >
                      <option value={EmployeeStatus.ACTIVE}>Active</option>
                      <option value={EmployeeStatus.INACTIVE}>Inactive</option>
                      <option value={EmployeeStatus.ON_LEAVE}>On Leave</option>
                    </select>
                  </div>
                </div>
                
                <div className="flex justify-end space-x-4 mt-6">
                  <GlassButton
                    variant="ghost"
                    onClick={() => setEditingEmployee(null)}
                  >
                    Cancel
                  </GlassButton>
                  <GlassButton
                    variant="neon"
                    onClick={() => {
                      updateEmployee(editingEmployee.id, editingEmployee);
                      setEditingEmployee(null);
                    }}
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </GlassButton>
                </div>
              </GlassCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enhanced Employee Details Modal */}
      <AnimatePresence>
        {selectedEmployeeDetails && (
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
              className="w-full max-w-6xl max-h-[90vh] overflow-y-auto"
            >
              <GlassCard className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center space-x-4">
                    <div className="w-20 h-20 bg-gradient-to-br from-neon-blue to-neon-purple rounded-full flex items-center justify-center text-white text-2xl font-bold">
                      {selectedEmployeeDetails.firstName.charAt(0)}{selectedEmployeeDetails.lastName.charAt(0)}
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-white">
                        {selectedEmployeeDetails.firstName} {selectedEmployeeDetails.lastName}
                      </h2>
                      <p className="text-neon-blue text-lg">{selectedEmployeeDetails.position}</p>
                      <p className="text-gray-400 text-sm">{selectedEmployeeDetails.id}</p>
                    </div>
                  </div>
                  
                  <GlassButton
                    size="sm"
                    variant="ghost"
                    onClick={() => setSelectedEmployeeDetails(null)}
                  >
                    <X className="w-5 h-5" />
                  </GlassButton>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Basic Information Panel */}
                  <div className="lg:col-span-1">
                    <GlassCard className="p-6 h-full">
                      <h3 className="text-xl font-semibold text-neon-blue mb-6 flex items-center">
                        <User className="w-5 h-5 mr-2" />
                        Basic Information
                      </h3>
                      
                      <div className="space-y-4">
                        <div className="flex items-center space-x-3">
                          <Mail className="w-4 h-4 text-gray-400" />
                          <div>
                            <p className="text-xs text-gray-400">Email</p>
                            <p className="text-white">{selectedEmployeeDetails.email}</p>
                          </div>
                        </div>
                        
                        {selectedEmployeeDetails.phone && (
                          <div className="flex items-center space-x-3">
                            <Phone className="w-4 h-4 text-gray-400" />
                            <div>
                              <p className="text-xs text-gray-400">Phone</p>
                              <p className="text-white">{selectedEmployeeDetails.phone}</p>
                            </div>
                          </div>
                        )}
                        
                        <div className="flex items-center space-x-3">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <div>
                            <p className="text-xs text-gray-400">Hired</p>
                            <p className="text-white">{selectedEmployeeDetails.hireDate.toLocaleDateString()}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-3">
                          <DollarSign className="w-4 h-4 text-gray-400" />
                          <div>
                            <p className="text-xs text-gray-400">Salary</p>
                            <p className="text-neon-green font-semibold">${selectedEmployeeDetails.salary.toLocaleString()}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-3">
                          <MapPin className="w-4 h-4 text-gray-400" />
                          <div>
                            <p className="text-xs text-gray-400">Status</p>
                            <div className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                              selectedEmployeeDetails.status === EmployeeStatus.ACTIVE ? 'bg-green-400/20 text-green-400' :
                              selectedEmployeeDetails.status === EmployeeStatus.ON_LEAVE ? 'bg-yellow-400/20 text-yellow-400' :
                              'bg-red-400/20 text-red-400'
                            }`}>
                              {selectedEmployeeDetails.status}
                            </div>
                          </div>
                        </div>
                      </div>
                    </GlassCard>
                  </div>

                  {/* Performance Score Panel */}
                  <div className="lg:col-span-1">
                    <GlassCard className="p-6 h-full">
                      <h3 className="text-xl font-semibold text-neon-blue mb-6 flex items-center">
                        <TrendingUp className="w-5 h-5 mr-2" />
                        Performance Score
                      </h3>
                      
                      <div className="text-center mb-6">
                        <div className="text-6xl font-bold text-white mb-2">
                          {(selectedEmployeeDetails.performance.overall / 20).toFixed(1)}
                        </div>
                        <div className="text-gray-400">out of 5.0</div>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-400 text-sm">Productivity</span>
                          <div className="flex items-center space-x-2">
                            <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-neon-blue to-neon-purple rounded-full"
                                style={{ width: `${selectedEmployeeDetails.performance.productivity}%` }}
                              />
                            </div>
                            <span className="text-neon-blue text-sm font-medium">
                              {(selectedEmployeeDetails.performance.productivity / 20).toFixed(1)}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <span className="text-gray-400 text-sm">Communication</span>
                          <div className="flex items-center space-x-2">
                            <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-green-400 to-neon-green rounded-full"
                                style={{ width: `${selectedEmployeeDetails.performance.communication}%` }}
                              />
                            </div>
                            <span className="text-neon-green text-sm font-medium">
                              {(selectedEmployeeDetails.performance.communication / 20).toFixed(1)}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <span className="text-gray-400 text-sm">Leadership</span>
                          <div className="flex items-center space-x-2">
                            <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-purple-400 to-neon-purple rounded-full"
                                style={{ width: `${selectedEmployeeDetails.performance.leadership}%` }}
                              />
                            </div>
                            <span className="text-neon-purple text-sm font-medium">
                              {(selectedEmployeeDetails.performance.leadership / 20).toFixed(1)}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <span className="text-gray-400 text-sm">Innovation</span>
                          <div className="flex items-center space-x-2">
                            <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full"
                                style={{ width: `${selectedEmployeeDetails.performance.innovation}%` }}
                              />
                            </div>
                            <span className="text-yellow-400 text-sm font-medium">
                              {(selectedEmployeeDetails.performance.innovation / 20).toFixed(1)}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <span className="text-gray-400 text-sm">Teamwork</span>
                          <div className="flex items-center space-x-2">
                            <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full"
                                style={{ width: `${selectedEmployeeDetails.performance.teamwork}%` }}
                              />
                            </div>
                            <span className="text-cyan-400 text-sm font-medium">
                              {(selectedEmployeeDetails.performance.teamwork / 20).toFixed(1)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </GlassCard>
                  </div>

                  {/* Skills & Projects Panel */}
                  <div className="lg:col-span-1">
                    <div className="space-y-6">
                      {/* Skills */}
                      <GlassCard className="p-6">
                        <h3 className="text-lg font-semibold text-neon-blue mb-4 flex items-center">
                          <Star className="w-5 h-5 mr-2" />
                          Skills
                        </h3>
                        <div className="space-y-3">
                          {selectedEmployeeDetails.skills.slice(0, 5).map((skill, index) => (
                            <div key={index} className="flex justify-between items-center">
                              <span className="text-white text-sm">{skill.name}</span>
                              <div className="flex items-center space-x-2">
                                <div className="flex space-x-1">
                                  {[...Array(5)].map((_, i) => (
                                    <Star 
                                      key={i} 
                                      className={`w-3 h-3 ${
                                        i < skill.level ? 'text-yellow-400 fill-current' : 'text-gray-600'
                                      }`} 
                                    />
                                  ))}
                                </div>
                                {skill.verified && (
                                  <div className="w-2 h-2 bg-green-400 rounded-full" title="Verified" />
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </GlassCard>
                      
                      {/* Projects */}
                      <GlassCard className="p-6">
                        <h3 className="text-lg font-semibold text-neon-blue mb-4 flex items-center">
                          <Target className="w-5 h-5 mr-2" />
                          Projects
                        </h3>
                        <div className="space-y-2">
                          {selectedEmployeeDetails.projects.length > 0 ? (
                            selectedEmployeeDetails.projects.slice(0, 3).map((project, index) => (
                              <div key={index} className="p-3 bg-white/5 rounded-lg">
                                <p className="text-white text-sm">{project}</p>
                              </div>
                            ))
                          ) : (
                            <p className="text-gray-400 text-sm">No active projects</p>
                          )}
                        </div>
                      </GlassCard>
                      
                      {/* Performance Metrics */}
                      <GlassCard className="p-6">
                        <h3 className="text-lg font-semibold text-neon-blue mb-4">Performance Metrics</h3>
                        <div className="grid grid-cols-2 gap-4 text-center">
                          <div>
                            <div className="text-2xl font-bold text-cyan-400">98%</div>
                            <div className="text-xs text-gray-400">Attendance</div>
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-green-400">12</div>
                            <div className="text-xs text-gray-400">Projects</div>
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-purple-400">4.2</div>
                            <div className="text-xs text-gray-400">Team Rating</div>
                          </div>
                          <div>
                            <div className="text-2xl font-bold text-yellow-400">85%</div>
                            <div className="text-xs text-gray-400">Goals Met</div>
                          </div>
                        </div>
                      </GlassCard>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end space-x-4 mt-8">
                  <GlassButton
                    variant="ghost"
                    onClick={() => setSelectedEmployeeDetails(null)}
                  >
                    Close
                  </GlassButton>
                  <GlassButton
                    variant="neon"
                    onClick={() => {
                      setEditingEmployee(selectedEmployeeDetails);
                      setSelectedEmployeeDetails(null);
                    }}
                  >
                    <Edit3 className="w-4 h-4 mr-2" />
                    Edit Employee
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