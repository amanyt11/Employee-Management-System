export * from './tree';
export * from './graph';
export * from './hashtable';
export * from './priorityqueue';
export * from './heap';
export * from './trie';

// Re-export commonly used classes with aliases for convenience
export { AVLTree as Tree } from './tree';
export { Graph } from './graph';
export { HashTable } from './hashtable';
export { PriorityQueue } from './priorityqueue';
export { LRUCache } from './hashtable';
export { BloomFilter } from './hashtable';
export { MinHeap, MaxHeap } from './heap';
export { Trie } from './trie';

// Specialized data structures for employee management
export { EmployeeHierarchyTree } from './tree';
export { OrganizationGraph } from './graph';
export { TaskDependencyGraph } from './graph';