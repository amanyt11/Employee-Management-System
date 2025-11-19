'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/GlassCard';
import { GlassButton } from '@/components/ui/GlassButton';
import { AVLTree, EmployeeHierarchyTree } from '@/lib/dsa/tree';
import { Graph, OrganizationGraph, TaskDependencyGraph } from '@/lib/dsa/graph';
import { HashTable, LRUCache, BloomFilter } from '@/lib/dsa/hashtable';
import { PriorityQueue } from '@/lib/dsa/queue';
import { sampleEmployees } from '@/data/sampleData';
import { 
  Play, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Zap, 
  Database,
  Cpu,
  Activity,
  BarChart3,
  Target,
  Award
} from 'lucide-react';

interface TestResult {
  name: string;
  status: 'passed' | 'failed' | 'running' | 'pending';
  duration: number;
  operations: number;
  complexity: string;
  details: string;
  memoryUsage?: number;
}

interface PerformanceMetrics {
  totalTests: number;
  passedTests: number;
  failedTests: number;
  averageExecutionTime: number;
  totalOperations: number;
  memoryEfficiency: number;
}

class PerformanceTester {
  private startTime: number = 0;
  private results: TestResult[] = [];

  startTimer(): void {
    this.startTime = performance.now();
  }

  endTimer(): number {
    return performance.now() - this.startTime;
  }

  measureMemory(): number {
    // Simplified memory measurement (in practice, would use more sophisticated methods)
    if ('memory' in performance) {
      return (performance as any).memory.usedJSHeapSize / 1024 / 1024; // MB
    }
    return 0;
  }

  async testAVLTree(): Promise<TestResult> {
    const tree = new AVLTree<number>((a: number, b: number) => a - b);
    const operations = 1000;
    
    this.startTimer();
    const startMemory = this.measureMemory();

    try {
      // Insert operations
      for (let i = 0; i < operations; i++) {
        tree.insert(Math.floor(Math.random() * 10000));
      }

      // Search operations
      for (let i = 0; i < operations / 2; i++) {
        tree.search(Math.floor(Math.random() * 10000));
      }

      const duration = this.endTimer();
      const endMemory = this.measureMemory();

      return {
        name: 'AVL Tree Operations',
        status: 'passed',
        duration,
        operations: operations * 1.5, // Insert + Search
        complexity: 'O(log n)',
        details: `Inserted ${operations} nodes, searched ${operations/2}`,
        memoryUsage: endMemory - startMemory
      };
    } catch (error) {
      return {
        name: 'AVL Tree Operations',
        status: 'failed',
        duration: this.endTimer(),
        operations: 0,
        complexity: 'O(log n)',
        details: `Error: ${error}`,
        memoryUsage: 0
      };
    }
  }

  async testHashTable(): Promise<TestResult> {
    const hashTable = new HashTable<string, number>();
    const operations = 5000;
    
    this.startTimer();
    const startMemory = this.measureMemory();

    try {
      // Insert operations
      for (let i = 0; i < operations; i++) {
        hashTable.put(`key${i}`, i);
      }

      // Get operations
      let successfulGets = 0;
      for (let i = 0; i < operations; i++) {
        if (hashTable.get(`key${i}`) !== null) {
          successfulGets++;
        }
      }

      // Update operations
      for (let i = 0; i < operations / 2; i++) {
        hashTable.put(`key${i}`, i * 2);
      }

      // Delete operations
      for (let i = 0; i < operations / 4; i++) {
        hashTable.delete(`key${i}`);
      }

      const duration = this.endTimer();
      const endMemory = this.measureMemory();

      return {
        name: 'Hash Table Operations',
        status: successfulGets === operations ? 'passed' : 'failed',
        duration,
        operations: operations * 2.25, // Insert + Get + Update + Delete
        complexity: 'O(1) average',
        details: `${successfulGets}/${operations} gets successful, ${operations/2} updates, ${operations/4} deletes`,
        memoryUsage: endMemory - startMemory
      };
    } catch (error) {
      return {
        name: 'Hash Table Operations',
        status: 'failed',
        duration: this.endTimer(),
        operations: 0,
        complexity: 'O(1) average',
        details: `Error: ${error}`,
        memoryUsage: 0
      };
    }
  }

  async testPriorityQueue(): Promise<TestResult> {
    const pq = new PriorityQueue<number>((a: number, b: number) => b - a); // Max heap
    const operations = 2000;
    
    this.startTimer();
    const startMemory = this.measureMemory();

    try {
      // Enqueue operations
      const values: number[] = [];
      for (let i = 0; i < operations; i++) {
        const value = Math.floor(Math.random() * 1000);
        values.push(value);
        pq.enqueue(value);
      }

      // Peek operations
      for (let i = 0; i < operations / 2; i++) {
        pq.peek();
      }

      // Dequeue operations and verify order
      const sortedValues = [...values].sort((a, b) => b - a);
      let correctOrder = 0;
      const dequeued: number[] = [];
      
      while (!pq.isEmpty() && dequeued.length < operations / 2) {
        const value = pq.dequeue();
        if (value !== undefined) {
          dequeued.push(value);
        }
      }

      // Check if dequeued values are in correct order (descending)
      for (let i = 0; i < dequeued.length - 1; i++) {
        if (dequeued[i] >= dequeued[i + 1]) {
          correctOrder++;
        }
      }

      const duration = this.endTimer();
      const endMemory = this.measureMemory();
      const accuracy = dequeued.length > 0 ? (correctOrder / (dequeued.length - 1)) * 100 : 100;

      return {
        name: 'Priority Queue Operations',
        status: accuracy > 95 ? 'passed' : 'failed',
        duration,
        operations: operations * 1.5 + operations / 2, // Enqueue + Peek + Dequeue
        complexity: 'O(log n)',
        details: `Enqueued ${operations}, peeked ${operations/2}, dequeued ${dequeued.length}, ${accuracy.toFixed(1)}% order accuracy`,
        memoryUsage: endMemory - startMemory
      };
    } catch (error) {
      return {
        name: 'Priority Queue Operations',
        status: 'failed',
        duration: this.endTimer(),
        operations: 0,
        complexity: 'O(log n)',
        details: `Error: ${error}`,
        memoryUsage: 0
      };
    }
  }

  async testGraph(): Promise<TestResult> {
    const graph = new Graph<string>();
    const operations = 500;
    
    this.startTimer();
    const startMemory = this.measureMemory();

    try {
      // Add vertices
      const vertices: string[] = [];
      for (let i = 0; i < operations; i++) {
        const vertex = `node${i}`;
        vertices.push(vertex);
        graph.addNode(vertex, vertex);
      }

      // Add edges (create a connected graph)
      let edgesAdded = 0;
      for (let i = 0; i < operations - 1; i++) {
        graph.addEdge(vertices[i], vertices[i + 1], 1);
        edgesAdded++;
        
        // Add some random edges
        if (i % 10 === 0 && i + 10 < operations) {
          graph.addEdge(vertices[i], vertices[i + 10], 1);
          edgesAdded++;
        }
      }

      // Test BFS
      let bfsNodes = 0;
      graph.bfs(vertices[0], (node) => {
        bfsNodes++;
      });

      // Test DFS
      let dfsNodes = 0;
      graph.dfs(vertices[0], (node) => {
        dfsNodes++;
      });

      // Test shortest path (if implemented)
      const shortestPath = graph.dijkstra ? graph.dijkstra(vertices[0], vertices[Math.min(10, operations - 1)]) : [];

      const duration = this.endTimer();
      const endMemory = this.measureMemory();

      return {
        name: 'Graph Operations',
        status: bfsNodes > 0 && dfsNodes > 0 ? 'passed' : 'failed',
        duration,
        operations: operations + edgesAdded + bfsNodes + dfsNodes,
        complexity: 'O(V + E)',
        details: `${operations} vertices, ${edgesAdded} edges, BFS: ${bfsNodes} nodes, DFS: ${dfsNodes} nodes`,
        memoryUsage: endMemory - startMemory
      };
    } catch (error) {
      return {
        name: 'Graph Operations',
        status: 'failed',
        duration: this.endTimer(),
        operations: 0,
        complexity: 'O(V + E)',
        details: `Error: ${error}`,
        memoryUsage: 0
      };
    }
  }

  async testBloomFilter(): Promise<TestResult> {
    const bloomFilter = new BloomFilter(10000, 3);
    const operations = 1000;
    
    this.startTimer();
    const startMemory = this.measureMemory();

    try {
      const addedItems: string[] = [];
      
      // Add items
      for (let i = 0; i < operations; i++) {
        const item = `item${i}`;
        addedItems.push(item);
        bloomFilter.add(item);
      }

      // Test for false negatives (should be 0)
      let falseNegatives = 0;
      for (const item of addedItems) {
        if (!bloomFilter.mightContain(item)) {
          falseNegatives++;
        }
      }

      // Test for false positives
      let falsePositives = 0;
      for (let i = operations; i < operations + 200; i++) {
        if (bloomFilter.mightContain(`item${i}`)) {
          falsePositives++;
        }
      }

      const duration = this.endTimer();
      const endMemory = this.measureMemory();
      const falsePositiveRate = (falsePositives / 200) * 100;

      return {
        name: 'Bloom Filter Operations',
        status: falseNegatives === 0 && falsePositiveRate < 10 ? 'passed' : 'failed',
        duration,
        operations: operations + addedItems.length + 200,
        complexity: 'O(k)',
        details: `Added ${operations} items, ${falseNegatives} false negatives, ${falsePositiveRate.toFixed(1)}% false positive rate`,
        memoryUsage: endMemory - startMemory
      };
    } catch (error) {
      return {
        name: 'Bloom Filter Operations',
        status: 'failed',
        duration: this.endTimer(),
        operations: 0,
        complexity: 'O(k)',
        details: `Error: ${error}`,
        memoryUsage: 0
      };
    }
  }

  async testLRUCache(): Promise<TestResult> {
    const cache = new LRUCache<string, number>(100);
    const operations = 500;
    
    this.startTimer();
    const startMemory = this.measureMemory();

    try {
      // Fill cache beyond capacity
      for (let i = 0; i < operations; i++) {
        cache.put(`key${i}`, i);
      }

      // Test recent items (should exist)
      let recentHits = 0;
      for (let i = operations - 50; i < operations; i++) {
        if (cache.get(`key${i}`) !== undefined) {
          recentHits++;
        }
      }

      // Test old items (should be evicted)
      let oldMisses = 0;
      for (let i = 0; i < 50; i++) {
        if (cache.get(`key${i}`) === undefined) {
          oldMisses++;
        }
      }

      // Test update operations
      for (let i = operations - 25; i < operations; i++) {
        cache.put(`key${i}`, i * 2);
      }

      const duration = this.endTimer();
      const endMemory = this.measureMemory();
      const efficiency = ((recentHits + oldMisses) / 100) * 100;

      return {
        name: 'LRU Cache Operations',
        status: efficiency > 90 ? 'passed' : 'failed',
        duration,
        operations: operations + 100 + 25,
        complexity: 'O(1)',
        details: `Cache efficiency: ${efficiency.toFixed(1)}%, recent hits: ${recentHits}/50, old misses: ${oldMisses}/50`,
        memoryUsage: endMemory - startMemory
      };
    } catch (error) {
      return {
        name: 'LRU Cache Operations',
        status: 'failed',
        duration: this.endTimer(),
        operations: 0,
        complexity: 'O(1)',
        details: `Error: ${error}`,
        memoryUsage: 0
      };
    }
  }

  async runAllTests(): Promise<TestResult[]> {
    const tests = [
      this.testAVLTree(),
      this.testHashTable(),
      this.testPriorityQueue(),
      this.testGraph(),
      this.testBloomFilter(),
      this.testLRUCache()
    ];

    return Promise.all(tests);
  }
}

export const SystemTesting: React.FC = () => {
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [currentTest, setCurrentTest] = useState<string>('');
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics>({
    totalTests: 0,
    passedTests: 0,
    failedTests: 0,
    averageExecutionTime: 0,
    totalOperations: 0,
    memoryEfficiency: 0
  });

  const tester = useRef(new PerformanceTester());

  const runTests = async () => {
    setIsRunning(true);
    setTestResults([]);
    setCurrentTest('Initializing tests...');

    // Initialize test results with pending status
    const initialResults: TestResult[] = [
      { name: 'AVL Tree Operations', status: 'pending', duration: 0, operations: 0, complexity: 'O(log n)', details: 'Waiting...' },
      { name: 'Hash Table Operations', status: 'pending', duration: 0, operations: 0, complexity: 'O(1) average', details: 'Waiting...' },
      { name: 'Priority Queue Operations', status: 'pending', duration: 0, operations: 0, complexity: 'O(log n)', details: 'Waiting...' },
      { name: 'Graph Operations', status: 'pending', duration: 0, operations: 0, complexity: 'O(V + E)', details: 'Waiting...' },
      { name: 'Bloom Filter Operations', status: 'pending', duration: 0, operations: 0, complexity: 'O(k)', details: 'Waiting...' },
      { name: 'LRU Cache Operations', status: 'pending', duration: 0, operations: 0, complexity: 'O(1)', details: 'Waiting...' }
    ];

    setTestResults(initialResults);

    try {
      const tests = [
        { name: 'AVL Tree Operations', test: () => tester.current.testAVLTree() },
        { name: 'Hash Table Operations', test: () => tester.current.testHashTable() },
        { name: 'Priority Queue Operations', test: () => tester.current.testPriorityQueue() },
        { name: 'Graph Operations', test: () => tester.current.testGraph() },
        { name: 'Bloom Filter Operations', test: () => tester.current.testBloomFilter() },
        { name: 'LRU Cache Operations', test: () => tester.current.testLRUCache() }
      ];

      const results: TestResult[] = [];

      for (let i = 0; i < tests.length; i++) {
        const testCase = tests[i];
        setCurrentTest(`Running ${testCase.name}...`);
        
        // Update current test status to running
        setTestResults(prev => prev.map((result, index) => 
          index === i ? { ...result, status: 'running' as const } : result
        ));

        // Add small delay for visual feedback
        await new Promise(resolve => setTimeout(resolve, 500));

        const result = await testCase.test();
        results.push(result);

        // Update test result
        setTestResults(prev => prev.map((r, index) => 
          index === i ? result : r
        ));
      }

      // Calculate performance metrics
      const totalTests = results.length;
      const passedTests = results.filter(r => r.status === 'passed').length;
      const failedTests = results.filter(r => r.status === 'failed').length;
      const averageExecutionTime = results.reduce((sum, r) => sum + r.duration, 0) / totalTests;
      const totalOperations = results.reduce((sum, r) => sum + r.operations, 0);
      const totalMemoryUsage = results.reduce((sum, r) => sum + (r.memoryUsage || 0), 0);
      const memoryEfficiency = totalMemoryUsage > 0 ? (totalOperations / totalMemoryUsage) : 100;

      setPerformanceMetrics({
        totalTests,
        passedTests,
        failedTests,
        averageExecutionTime,
        totalOperations,
        memoryEfficiency
      });

      setCurrentTest('All tests completed!');
    } catch (error) {
      setCurrentTest(`Error running tests: ${error}`);
    } finally {
      setIsRunning(false);
    }
  };

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'passed': return <CheckCircle className="w-5 h-5 text-green-400" />;
      case 'failed': return <AlertTriangle className="w-5 h-5 text-red-400" />;
      case 'running': return <Clock className="w-5 h-5 text-blue-400 animate-spin" />;
      case 'pending': return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: TestResult['status']) => {
    switch (status) {
      case 'passed': return 'border-green-400/50 bg-green-400/10';
      case 'failed': return 'border-red-400/50 bg-red-400/10';
      case 'running': return 'border-blue-400/50 bg-blue-400/10';
      case 'pending': return 'border-gray-400/50 bg-gray-400/10';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <GlassCard className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Activity className="w-8 h-8 text-cyan-400" />
            <div>
              <h2 className="text-2xl font-bold text-white">System Performance Testing</h2>
              <p className="text-gray-400">Comprehensive DSA implementation validation and performance analysis</p>
            </div>
          </div>
          
          <GlassButton
            onClick={runTests}
            disabled={isRunning}
            variant="neon"
            size="lg"
          >
            <Play className="w-5 h-5 mr-2" />
            {isRunning ? 'Running Tests...' : 'Run All Tests'}
          </GlassButton>
        </div>
        
        {isRunning && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 text-center"
          >
            <div className="text-cyan-400 font-medium">{currentTest}</div>
            <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
              <motion.div
                className="bg-gradient-to-r from-cyan-400 to-purple-500 h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${(testResults.filter(r => r.status !== 'pending').length / testResults.length) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </motion.div>
        )}
      </GlassCard>

      {/* Performance Metrics */}
      {testResults.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <GlassCard className="p-4 text-center">
            <Target className="w-8 h-8 mx-auto mb-2 text-cyan-400" />
            <div className="text-2xl font-bold text-white">{performanceMetrics.totalTests}</div>
            <div className="text-xs text-gray-400">Total Tests</div>
          </GlassCard>
          
          <GlassCard className="p-4 text-center">
            <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-400" />
            <div className="text-2xl font-bold text-white">{performanceMetrics.passedTests}</div>
            <div className="text-xs text-gray-400">Passed</div>
          </GlassCard>
          
          <GlassCard className="p-4 text-center">
            <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-red-400" />
            <div className="text-2xl font-bold text-white">{performanceMetrics.failedTests}</div>
            <div className="text-xs text-gray-400">Failed</div>
          </GlassCard>
          
          <GlassCard className="p-4 text-center">
            <Clock className="w-8 h-8 mx-auto mb-2 text-purple-400" />
            <div className="text-2xl font-bold text-white">{performanceMetrics.averageExecutionTime.toFixed(1)}ms</div>
            <div className="text-xs text-gray-400">Avg Time</div>
          </GlassCard>
          
          <GlassCard className="p-4 text-center">
            <Zap className="w-8 h-8 mx-auto mb-2 text-yellow-400" />
            <div className="text-2xl font-bold text-white">{performanceMetrics.totalOperations.toLocaleString()}</div>
            <div className="text-xs text-gray-400">Operations</div>
          </GlassCard>
          
          <GlassCard className="p-4 text-center">
            <Cpu className="w-8 h-8 mx-auto mb-2 text-orange-400" />
            <div className="text-2xl font-bold text-white">{performanceMetrics.memoryEfficiency.toFixed(1)}</div>
            <div className="text-xs text-gray-400">Memory Eff.</div>
          </GlassCard>
        </div>
      )}

      {/* Test Results */}
      <div className="space-y-4">
        <AnimatePresence>
          {testResults.map((result, index) => (
            <motion.div
              key={result.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <GlassCard className={`p-6 border-l-4 ${getStatusColor(result.status)}`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    {getStatusIcon(result.status)}
                    <div>
                      <h3 className="text-lg font-bold text-white">{result.name}</h3>
                      <div className="text-sm text-gray-400">Time Complexity: {result.complexity}</div>
                    </div>
                  </div>
                  
                  {result.status !== 'pending' && (
                    <div className="text-right">
                      <div className="text-2xl font-bold text-cyan-400">{result.duration.toFixed(2)}ms</div>
                      <div className="text-xs text-gray-400">{result.operations.toLocaleString()} ops</div>
                    </div>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <div className="text-xs text-gray-400 mb-1">Status</div>
                    <div className={`font-medium capitalize ${
                      result.status === 'passed' ? 'text-green-400' :
                      result.status === 'failed' ? 'text-red-400' :
                      result.status === 'running' ? 'text-blue-400' : 'text-gray-400'
                    }`}>
                      {result.status}
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-xs text-gray-400 mb-1">Operations/sec</div>
                    <div className="font-medium text-white">
                      {result.duration > 0 ? Math.round((result.operations / result.duration) * 1000).toLocaleString() : 'N/A'}
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-xs text-gray-400 mb-1">Memory Usage</div>
                    <div className="font-medium text-white">
                      {result.memoryUsage ? `${result.memoryUsage.toFixed(2)} MB` : 'N/A'}
                    </div>
                  </div>
                </div>
                
                <div className="mt-4">
                  <div className="text-xs text-gray-400 mb-1">Details</div>
                  <div className="text-sm text-gray-300">{result.details}</div>
                </div>
                
                {/* Performance bar */}
                {result.status === 'passed' && (
                  <div className="mt-4">
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <motion.div
                        className="bg-gradient-to-r from-green-400 to-cyan-400 h-2 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 1, delay: 0.5 }}
                      />
                    </div>
                  </div>
                )}
              </GlassCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Success Summary */}
      {!isRunning && testResults.length > 0 && performanceMetrics.totalTests > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <GlassCard className="p-6 text-center border border-green-400/50 bg-green-400/10">
            <Award className="w-12 h-12 mx-auto mb-4 text-green-400" />
            <h3 className="text-2xl font-bold text-white mb-2">
              Testing Complete!
            </h3>
            <p className="text-gray-300 mb-4">
              {performanceMetrics.passedTests}/{performanceMetrics.totalTests} tests passed 
              ({((performanceMetrics.passedTests / performanceMetrics.totalTests) * 100).toFixed(1)}% success rate)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <div className="text-cyan-400 font-bold">{performanceMetrics.totalOperations.toLocaleString()}</div>
                <div className="text-gray-400">Total Operations Tested</div>
              </div>
              <div>
                <div className="text-purple-400 font-bold">{performanceMetrics.averageExecutionTime.toFixed(2)}ms</div>
                <div className="text-gray-400">Average Execution Time</div>
              </div>
              <div>
                <div className="text-yellow-400 font-bold">{performanceMetrics.memoryEfficiency.toFixed(1)}</div>
                <div className="text-gray-400">Memory Efficiency Score</div>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      )}
    </div>
  );
};