'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PriorityQueue } from '@/lib/dsa/queue';
import { OrganizationGraph, TaskDependencyGraph } from '@/lib/dsa/graph';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { NeonInput } from '@/components/ui/NeonInput';
import { Task as SystemTask, TaskStatus, Priority } from '@/types';

interface Task {
  id: string;
  title: string;
  description: string;
  priority: number;
  estimatedHours: number;
  requiredSkills: string[];
  assignedTo?: string;
  status: 'pending' | 'in-progress' | 'completed' | 'blocked';
  dependencies: string[];
  deadline: Date;
  createdAt: Date;
}

interface Employee {
  id: string;
  name: string;
  skills: string[];
  currentWorkload: number;
  maxCapacity: number;
  efficiency: number;
}

class TaskScheduler {
  private taskQueue: PriorityQueue<Task>;
  private dependencyGraph: TaskDependencyGraph;
  private employees: Map<string, Employee>;

  constructor() {
    this.taskQueue = new PriorityQueue<Task>((a, b) => {
      // Higher priority tasks come first
      // Consider urgency, importance, and deadline
      const urgencyA = this.calculateUrgency(a);
      const urgencyB = this.calculateUrgency(b);
      return urgencyB - urgencyA;
    });
    this.dependencyGraph = new TaskDependencyGraph();
    this.employees = new Map();
  }

  private calculateUrgency(task: Task): number {
    const now = new Date().getTime();
    const deadline = task.deadline.getTime();
    const timeLeft = Math.max(0, deadline - now);
    const daysLeft = timeLeft / (1000 * 60 * 60 * 24);
    
    // Urgency formula: priority * (1 / days_left) * complexity_factor
    const complexityFactor = task.estimatedHours / 8; // normalize to days
    return task.priority * (1 / Math.max(0.1, daysLeft)) * complexityFactor;
  }

  addTask(task: Task): void {
    this.taskQueue.enqueue(task);
    
    // Convert local Task to SystemTask for dependency graph
    const systemTask: SystemTask = {
      id: task.id,
      title: task.title,
      description: task.description,
      assignedTo: task.assignedTo ? [task.assignedTo] : [],
      deadline: task.deadline,
      priority: task.priority >= 5 ? Priority.CRITICAL : 
                task.priority >= 3 ? Priority.HIGH : 
                task.priority >= 2 ? Priority.MEDIUM : Priority.LOW,
      status: task.status === 'pending' ? TaskStatus.TODO :
              task.status === 'in-progress' ? TaskStatus.IN_PROGRESS :
              task.status === 'completed' ? TaskStatus.COMPLETED :
              TaskStatus.CANCELLED,
      estimatedHours: task.estimatedHours,
      dependencies: task.dependencies,
      tags: task.requiredSkills
    };
    
    this.dependencyGraph.addTask(task.id, systemTask);
    
    // Add dependencies
    task.dependencies.forEach(depId => {
      this.dependencyGraph.addTaskDependency(task.id, depId);
    });
  }

  addEmployee(employee: Employee): void {
    this.employees.set(employee.id, employee);
  }

  // Hungarian Algorithm inspired optimal assignment
  optimizeTaskAssignment(): Map<string, string> {
    const assignments = new Map<string, string>();
    const availableEmployees = Array.from(this.employees.values())
      .filter(emp => emp.currentWorkload < emp.maxCapacity);
    
    const readyTasks = this.getReadyTasks();
    
    // Create cost matrix
    const costMatrix: number[][] = [];
    readyTasks.forEach((task, taskIndex) => {
      costMatrix[taskIndex] = [];
      availableEmployees.forEach((employee, empIndex) => {
        const cost = this.calculateAssignmentCost(task, employee);
        costMatrix[taskIndex][empIndex] = cost;
      });
    });

    // Simplified assignment using greedy approach
    const usedEmployees = new Set<string>();
    readyTasks.forEach((task, taskIndex) => {
      let bestEmployee: Employee | undefined;
      let bestCost = Infinity;
      
      availableEmployees.forEach(employee => {
        if (!usedEmployees.has(employee.id)) {
          const cost = this.calculateAssignmentCost(task, employee);
          if (cost < bestCost) {
            bestCost = cost;
            bestEmployee = employee;
          }
        }
      });
      
      if (bestEmployee) {
        assignments.set(task.id, bestEmployee.id);
        usedEmployees.add(bestEmployee.id);
      }
    });

    return assignments;
  }

  private calculateAssignmentCost(task: Task, employee: Employee): number {
    // Calculate skill match score
    const skillMatch = task.requiredSkills.reduce((match, skill) => {
      return match + (employee.skills.includes(skill) ? 1 : 0);
    }, 0) / task.requiredSkills.length;

    // Calculate workload factor
    const workloadFactor = employee.currentWorkload / employee.maxCapacity;
    
    // Calculate efficiency factor
    const efficiencyFactor = employee.efficiency;

    // Lower cost is better
    return (1 - skillMatch) * 100 + workloadFactor * 50 + (1 - efficiencyFactor) * 25;
  }

  private getReadyTasks(): Task[] {
    const readyTasks: Task[] = [];
    const tempQueue = new PriorityQueue<Task>((a, b) => 
      this.calculateUrgency(b) - this.calculateUrgency(a)
    );

    // Extract all tasks and check dependencies
    const allTasks: Task[] = [];
    while (!this.taskQueue.isEmpty()) {
      const task = this.taskQueue.dequeue();
      if (task) {
        allTasks.push(task);
      }
    }

    // Re-add tasks to queue and filter ready ones
    allTasks.forEach(task => {
      this.taskQueue.enqueue(task);
      
      // Check if all dependencies are completed
      const dependenciesReady = task.dependencies.every(depId => {
        const depTask = allTasks.find(t => t.id === depId);
        return depTask?.status === 'completed';
      });

      if (dependenciesReady && task.status === 'pending') {
        readyTasks.push(task);
      }
    });

    return readyTasks;
  }

  getNextTask(): Task | null {
    const readyTasks = this.getReadyTasks();
    return readyTasks.length > 0 ? readyTasks[0] : null;
  }

  getTasksByEmployee(employeeId: string): Task[] {
    const tasks: Task[] = [];
    const tempQueue = new PriorityQueue<Task>((a, b) => 
      this.calculateUrgency(b) - this.calculateUrgency(a)
    );

    while (!this.taskQueue.isEmpty()) {
      const task = this.taskQueue.dequeue();
      if (task) {
        if (task.assignedTo === employeeId) {
          tasks.push(task);
        }
        tempQueue.enqueue(task);
      }
    }

    // Restore queue
    while (!tempQueue.isEmpty()) {
      const task = tempQueue.dequeue();
      if (task) {
        this.taskQueue.enqueue(task);
      }
    }

    return tasks;
  }
}

export const TaskManagement: React.FC = () => {
  const [taskScheduler] = useState(() => new TaskScheduler());
  const [tasks, setTasks] = useState<Task[]>([]);
  const [employees] = useState<Employee[]>([
    { id: '1', name: 'Alice Johnson', skills: ['React', 'TypeScript', 'Leadership'], currentWorkload: 32, maxCapacity: 40, efficiency: 0.95 },
    { id: '2', name: 'Bob Chen', skills: ['Node.js', 'Database', 'DevOps'], currentWorkload: 28, maxCapacity: 40, efficiency: 0.88 },
    { id: '3', name: 'Carol Davis', skills: ['UI/UX', 'Figma', 'React'], currentWorkload: 35, maxCapacity: 40, efficiency: 0.92 },
    { id: '4', name: 'David Wilson', skills: ['Python', 'ML', 'Data Analysis'], currentWorkload: 20, maxCapacity: 40, efficiency: 0.90 },
  ]);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 1,
    estimatedHours: 8,
    requiredSkills: '',
    dependencies: '',
    deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });
  const [assignments, setAssignments] = useState<Map<string, string>>(new Map());
  const [performanceMetrics, setPerformanceMetrics] = useState({
    totalTasks: 0,
    completedTasks: 0,
    averageCompletionTime: 0,
    workloadDistribution: 0
  });

  useEffect(() => {
    // Initialize employees in scheduler
    employees.forEach(emp => taskScheduler.addEmployee(emp));
    
    // Add sample tasks
    const sampleTasks: Task[] = [
      {
        id: 'task-1',
        title: 'Frontend Authentication',
        description: 'Implement user authentication with JWT tokens',
        priority: 5,
        estimatedHours: 16,
        requiredSkills: ['React', 'TypeScript'],
        status: 'pending',
        dependencies: [],
        deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        createdAt: new Date()
      },
      {
        id: 'task-2',
        title: 'Database Schema Design',
        description: 'Design and implement database schema for user management',
        priority: 4,
        estimatedHours: 12,
        requiredSkills: ['Database', 'Node.js'],
        status: 'pending',
        dependencies: [],
        deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        createdAt: new Date()
      },
      {
        id: 'task-3',
        title: 'API Integration',
        description: 'Connect frontend with backend APIs',
        priority: 3,
        estimatedHours: 20,
        requiredSkills: ['React', 'Node.js'],
        status: 'pending',
        dependencies: ['task-1', 'task-2'],
        deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        createdAt: new Date()
      },
      {
        id: 'task-4',
        title: 'UI Component Library',
        description: 'Create reusable UI components with design system',
        priority: 2,
        estimatedHours: 24,
        requiredSkills: ['UI/UX', 'React', 'Figma'],
        status: 'pending',
        dependencies: [],
        deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        createdAt: new Date()
      }
    ];

    sampleTasks.forEach(task => taskScheduler.addTask(task));
    setTasks(sampleTasks);
    
    // Calculate initial assignments
    const initialAssignments = taskScheduler.optimizeTaskAssignment();
    setAssignments(initialAssignments);
    
    // Update performance metrics
    updatePerformanceMetrics();
  }, []);

  const updatePerformanceMetrics = () => {
    const completed = tasks.filter(t => t.status === 'completed').length;
    const total = tasks.length;
    const avgTime = completed > 0 ? tasks.reduce((sum, task) => sum + task.estimatedHours, 0) / completed : 0;
    const workloadVar = employees.reduce((sum, emp) => sum + Math.abs(emp.currentWorkload - 32), 0) / employees.length;
    
    setPerformanceMetrics({
      totalTasks: total,
      completedTasks: completed,
      averageCompletionTime: avgTime,
      workloadDistribution: Math.max(0, 100 - workloadVar * 2)
    });
  };

  const addNewTask = () => {
    if (!newTask.title.trim()) return;

    const task: Task = {
      id: `task-${Date.now()}`,
      title: newTask.title,
      description: newTask.description,
      priority: newTask.priority,
      estimatedHours: newTask.estimatedHours,
      requiredSkills: newTask.requiredSkills.split(',').map(s => s.trim()).filter(s => s),
      status: 'pending',
      dependencies: newTask.dependencies.split(',').map(s => s.trim()).filter(s => s),
      deadline: new Date(newTask.deadline),
      createdAt: new Date()
    };

    taskScheduler.addTask(task);
    const updatedTasks = [...tasks, task];
    setTasks(updatedTasks);
    
    // Recalculate assignments
    const newAssignments = taskScheduler.optimizeTaskAssignment();
    setAssignments(newAssignments);
    
    // Reset form
    setNewTask({
      title: '',
      description: '',
      priority: 1,
      estimatedHours: 8,
      requiredSkills: '',
      dependencies: '',
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });
    
    updatePerformanceMetrics();
  };

  const getPriorityColor = (priority: number) => {
    if (priority >= 5) return 'from-red-500/20 to-red-600/20 border-red-400/30';
    if (priority >= 3) return 'from-yellow-500/20 to-yellow-600/20 border-yellow-400/30';
    return 'from-green-500/20 to-green-600/20 border-green-400/30';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-400';
      case 'in-progress': return 'text-blue-400';
      case 'blocked': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <GlassCard className="p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-cyan-400">{performanceMetrics.totalTasks}</div>
            <div className="text-sm text-gray-400">Total Tasks</div>
          </div>
        </GlassCard>
        
        <GlassCard className="p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400">{performanceMetrics.completedTasks}</div>
            <div className="text-sm text-gray-400">Completed</div>
          </div>
        </GlassCard>
        
        <GlassCard className="p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-400">{performanceMetrics.averageCompletionTime.toFixed(1)}h</div>
            <div className="text-sm text-gray-400">Avg Time</div>
          </div>
        </GlassCard>
        
        <GlassCard className="p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-400">{performanceMetrics.workloadDistribution.toFixed(0)}%</div>
            <div className="text-sm text-gray-400">Load Balance</div>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Add New Task */}
        <GlassCard className="p-6">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center">
            <span className="w-2 h-2 bg-cyan-400 rounded-full mr-3"></span>
            Add New Task
          </h3>
          
          <div className="space-y-4">
            <NeonInput
              type="text"
              placeholder="Task Title"
              value={newTask.title}
              onChange={(e) => setNewTask({...newTask, title: e.target.value})}
            />
            
            <textarea
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:border-cyan-400/50 focus:outline-none resize-none"
              placeholder="Task Description"
              rows={3}
              value={newTask.description}
              onChange={(e) => setNewTask({...newTask, description: e.target.value})}
            />
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Priority (1-5)</label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
                  value={newTask.priority}
                  onChange={(e) => setNewTask({...newTask, priority: parseInt(e.target.value)})}
                />
              </div>
              
              <div>
                <label className="block text-sm text-gray-400 mb-1">Est. Hours</label>
                <input
                  type="number"
                  min="1"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
                  value={newTask.estimatedHours}
                  onChange={(e) => setNewTask({...newTask, estimatedHours: parseInt(e.target.value)})}
                />
              </div>
            </div>
            
            <NeonInput
              type="text"
              placeholder="Required Skills (comma-separated)"
              value={newTask.requiredSkills}
              onChange={(e) => setNewTask({...newTask, requiredSkills: e.target.value})}
            />
            
            <NeonInput
              type="text"
              placeholder="Dependencies (task IDs, comma-separated)"
              value={newTask.dependencies}
              onChange={(e) => setNewTask({...newTask, dependencies: e.target.value})}
            />
            
            <div>
              <label className="block text-sm text-gray-400 mb-1">Deadline</label>
              <input
                type="date"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
                value={newTask.deadline}
                onChange={(e) => setNewTask({...newTask, deadline: e.target.value})}
              />
            </div>
            
            <GlassButton onClick={addNewTask} className="w-full">
              Add Task
            </GlassButton>
          </div>
        </GlassCard>

        {/* Task Queue */}
        <GlassCard className="p-6">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center">
            <span className="w-2 h-2 bg-purple-400 rounded-full mr-3"></span>
            Priority Queue
          </h3>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            <AnimatePresence>
              {tasks
                .sort((a, b) => {
                  const urgencyA = a.priority * (1 / Math.max(0.1, (a.deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
                  const urgencyB = b.priority * (1 / Math.max(0.1, (b.deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
                  return urgencyB - urgencyA;
                })
                .map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className={`p-4 rounded-lg bg-gradient-to-r ${getPriorityColor(task.priority)} border backdrop-blur-sm`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-semibold text-white">{task.title}</h4>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs bg-white/10 px-2 py-1 rounded-full">#{index + 1}</span>
                      <span className={`text-xs ${getStatusColor(task.status)}`}>{task.status}</span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-300 mb-2">{task.description}</p>
                  
                  <div className="flex flex-wrap gap-1 mb-2">
                    {task.requiredSkills.map(skill => (
                      <span key={skill} className="text-xs bg-cyan-400/20 text-cyan-300 px-2 py-1 rounded-full">
                        {skill}
                      </span>
                    ))}
                  </div>
                  
                  <div className="flex justify-between items-center text-xs text-gray-400">
                    <span>Priority: {task.priority} | {task.estimatedHours}h</span>
                    {assignments.has(task.id) && (
                      <span className="text-green-400">
                        → {employees.find(e => e.id === assignments.get(task.id))?.name}
                      </span>
                    )}
                  </div>
                  
                  {task.dependencies.length > 0 && (
                    <div className="mt-2 text-xs text-yellow-400">
                      Depends on: {task.dependencies.join(', ')}
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </GlassCard>
      </div>

      {/* Employee Workload */}
      <GlassCard className="p-6">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center">
          <span className="w-2 h-2 bg-green-400 rounded-full mr-3"></span>
          Employee Workload Distribution
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {employees.map(employee => {
            const assignedTasks = Array.from(assignments.entries())
              .filter(([_, empId]) => empId === employee.id)
              .map(([taskId, _]) => tasks.find(t => t.id === taskId))
              .filter(Boolean);
            
            const workloadPercent = (employee.currentWorkload / employee.maxCapacity) * 100;
            
            return (
              <div key={employee.id} className="bg-white/5 rounded-lg p-4 border border-white/10">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-semibold text-white">{employee.name}</h4>
                  <span className="text-xs text-gray-400">{employee.efficiency * 100}% eff</span>
                </div>
                
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>Workload</span>
                    <span>{employee.currentWorkload}/{employee.maxCapacity}h</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        workloadPercent > 90 ? 'bg-red-400' :
                        workloadPercent > 75 ? 'bg-yellow-400' : 'bg-green-400'
                      }`}
                      style={{ width: `${Math.min(100, workloadPercent)}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="space-y-1">
                  <div className="text-xs text-gray-400">Skills:</div>
                  <div className="flex flex-wrap gap-1">
                    {employee.skills.map(skill => (
                      <span key={skill} className="text-xs bg-blue-400/20 text-blue-300 px-2 py-1 rounded-full">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                
                {assignedTasks.length > 0 && (
                  <div className="mt-3">
                    <div className="text-xs text-gray-400 mb-1">Assigned Tasks:</div>
                    <div className="space-y-1">
                      {assignedTasks.map(task => (
                        <div key={task?.id} className="text-xs text-cyan-300">
                          • {task?.title}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
};