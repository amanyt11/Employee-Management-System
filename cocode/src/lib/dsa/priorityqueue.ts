export class PriorityQueueNode<T> {
  data: T;
  priority: number;
  timestamp: number;

  constructor(data: T, priority: number) {
    this.data = data;
    this.priority = priority;
    this.timestamp = Date.now();
  }
}

export class PriorityQueue<T> {
  private heap: PriorityQueueNode<T>[] = [];
  private compareFunction: (a: PriorityQueueNode<T>, b: PriorityQueueNode<T>) => number;

  constructor(isMaxHeap: boolean = false) {
    this.compareFunction = isMaxHeap 
      ? (a, b) => {
          if (a.priority !== b.priority) return b.priority - a.priority;
          return a.timestamp - b.timestamp; // FIFO for same priority
        }
      : (a, b) => {
          if (a.priority !== b.priority) return a.priority - b.priority;
          return a.timestamp - b.timestamp; // FIFO for same priority
        };
  }

  private getParentIndex(index: number): number {
    return Math.floor((index - 1) / 2);
  }

  private getLeftChildIndex(index: number): number {
    return 2 * index + 1;
  }

  private getRightChildIndex(index: number): number {
    return 2 * index + 2;
  }

  private hasParent(index: number): boolean {
    return this.getParentIndex(index) >= 0;
  }

  private hasLeftChild(index: number): boolean {
    return this.getLeftChildIndex(index) < this.heap.length;
  }

  private hasRightChild(index: number): boolean {
    return this.getRightChildIndex(index) < this.heap.length;
  }

  private parent(index: number): PriorityQueueNode<T> {
    return this.heap[this.getParentIndex(index)];
  }

  private leftChild(index: number): PriorityQueueNode<T> {
    return this.heap[this.getLeftChildIndex(index)];
  }

  private rightChild(index: number): PriorityQueueNode<T> {
    return this.heap[this.getRightChildIndex(index)];
  }

  private swap(index1: number, index2: number): void {
    [this.heap[index1], this.heap[index2]] = [this.heap[index2], this.heap[index1]];
  }

  private heapifyUp(): void {
    let index = this.heap.length - 1;
    
    while (this.hasParent(index) && this.compareFunction(this.heap[index], this.parent(index)) < 0) {
      this.swap(this.getParentIndex(index), index);
      index = this.getParentIndex(index);
    }
  }

  private heapifyDown(): void {
    let index = 0;
    
    while (this.hasLeftChild(index)) {
      let smallerChildIndex = this.getLeftChildIndex(index);
      
      if (this.hasRightChild(index) && 
          this.compareFunction(this.rightChild(index), this.leftChild(index)) < 0) {
        smallerChildIndex = this.getRightChildIndex(index);
      }
      
      if (this.compareFunction(this.heap[index], this.heap[smallerChildIndex]) < 0) {
        break;
      } else {
        this.swap(index, smallerChildIndex);
      }
      
      index = smallerChildIndex;
    }
  }

  enqueue(data: T, priority: number): void {
    const node = new PriorityQueueNode(data, priority);
    this.heap.push(node);
    this.heapifyUp();
  }

  dequeue(): T | null {
    if (this.heap.length === 0) return null;
    
    const item = this.heap[0].data;
    this.heap[0] = this.heap[this.heap.length - 1];
    this.heap.pop();
    
    if (this.heap.length > 0) {
      this.heapifyDown();
    }
    
    return item;
  }

  peek(): T | null {
    return this.heap.length > 0 ? this.heap[0].data : null;
  }

  peekPriority(): number | null {
    return this.heap.length > 0 ? this.heap[0].priority : null;
  }

  size(): number {
    return this.heap.length;
  }

  isEmpty(): boolean {
    return this.heap.length === 0;
  }

  clear(): void {
    this.heap = [];
  }

  toArray(): T[] {
    return this.heap.map(node => node.data);
  }

  updatePriority(data: T, newPriority: number): boolean {
    const index = this.heap.findIndex(node => node.data === data);
    if (index === -1) return false;

    const oldPriority = this.heap[index].priority;
    this.heap[index].priority = newPriority;
    this.heap[index].timestamp = Date.now();

    if (newPriority < oldPriority) {
      this.heapifyUp();
    } else if (newPriority > oldPriority) {
      this.heapifyDown();
    }

    return true;
  }

  contains(data: T): boolean {
    return this.heap.some(node => node.data === data);
  }

  remove(data: T): boolean {
    const index = this.heap.findIndex(node => node.data === data);
    if (index === -1) return false;

    // Replace with last element
    this.heap[index] = this.heap[this.heap.length - 1];
    this.heap.pop();

    if (this.heap.length > 0 && index < this.heap.length) {
      // Try both directions
      const parentIndex = this.getParentIndex(index);
      if (parentIndex >= 0 && this.compareFunction(this.heap[index], this.heap[parentIndex]) < 0) {
        this.heapifyUpFrom(index);
      } else {
        this.heapifyDownFrom(index);
      }
    }

    return true;
  }

  private heapifyUpFrom(startIndex: number): void {
    let index = startIndex;
    while (this.hasParent(index) && this.compareFunction(this.heap[index], this.parent(index)) < 0) {
      this.swap(this.getParentIndex(index), index);
      index = this.getParentIndex(index);
    }
  }

  private heapifyDownFrom(startIndex: number): void {
    let index = startIndex;
    while (this.hasLeftChild(index)) {
      let smallerChildIndex = this.getLeftChildIndex(index);
      
      if (this.hasRightChild(index) && 
          this.compareFunction(this.rightChild(index), this.leftChild(index)) < 0) {
        smallerChildIndex = this.getRightChildIndex(index);
      }
      
      if (this.compareFunction(this.heap[index], this.heap[smallerChildIndex]) < 0) {
        break;
      } else {
        this.swap(index, smallerChildIndex);
      }
      
      index = smallerChildIndex;
    }
  }
}

// Binary Indexed Tree (Fenwick Tree) for range queries
export class BinaryIndexedTree {
  private tree: number[];
  private size: number;

  constructor(size: number) {
    this.size = size;
    this.tree = new Array(size + 1).fill(0);
  }

  private lowBit(x: number): number {
    return x & (-x);
  }

  update(index: number, delta: number): void {
    for (let i = index + 1; i <= this.size; i += this.lowBit(i)) {
      this.tree[i] += delta;
    }
  }

  query(index: number): number {
    let sum = 0;
    for (let i = index + 1; i > 0; i -= this.lowBit(i)) {
      sum += this.tree[i];
    }
    return sum;
  }

  rangeQuery(left: number, right: number): number {
    return this.query(right) - (left > 0 ? this.query(left - 1) : 0);
  }

  pointUpdate(index: number, value: number): void {
    const currentValue = this.rangeQuery(index, index);
    this.update(index, value - currentValue);
  }
}

// Segment Tree for range operations
export class SegmentTreeNode {
  start: number;
  end: number;
  value: number;
  lazy: number = 0;
  left: SegmentTreeNode | null = null;
  right: SegmentTreeNode | null = null;

  constructor(start: number, end: number, value: number = 0) {
    this.start = start;
    this.end = end;
    this.value = value;
  }
}

export class SegmentTree {
  private root: SegmentTreeNode;

  constructor(size: number, initialValues?: number[]) {
    this.root = this.build(0, size - 1, initialValues);
  }

  private build(start: number, end: number, values?: number[]): SegmentTreeNode {
    if (start === end) {
      const value = values ? values[start] : 0;
      return new SegmentTreeNode(start, end, value);
    }

    const mid = Math.floor((start + end) / 2);
    const node = new SegmentTreeNode(start, end);
    node.left = this.build(start, mid, values);
    node.right = this.build(mid + 1, end, values);
    node.value = node.left.value + node.right.value;

    return node;
  }

  private pushDown(node: SegmentTreeNode): void {
    if (node.lazy !== 0) {
      node.value += node.lazy * (node.end - node.start + 1);
      
      if (node.left) {
        node.left.lazy += node.lazy;
      }
      if (node.right) {
        node.right.lazy += node.lazy;
      }
      
      node.lazy = 0;
    }
  }

  update(start: number, end: number, value: number): void {
    this.updateRange(this.root, start, end, value);
  }

  private updateRange(node: SegmentTreeNode, start: number, end: number, value: number): void {
    this.pushDown(node);
    
    if (start > node.end || end < node.start) return;
    
    if (start <= node.start && node.end <= end) {
      node.lazy += value;
      this.pushDown(node);
      return;
    }
    
    if (node.left) this.updateRange(node.left, start, end, value);
    if (node.right) this.updateRange(node.right, start, end, value);
    
    this.pushDown(node.left!);
    this.pushDown(node.right!);
    node.value = node.left!.value + node.right!.value;
  }

  query(start: number, end: number): number {
    return this.queryRange(this.root, start, end);
  }

  private queryRange(node: SegmentTreeNode, start: number, end: number): number {
    if (start > node.end || end < node.start) return 0;
    
    this.pushDown(node);
    
    if (start <= node.start && node.end <= end) {
      return node.value;
    }
    
    const leftSum = node.left ? this.queryRange(node.left, start, end) : 0;
    const rightSum = node.right ? this.queryRange(node.right, start, end) : 0;
    
    return leftSum + rightSum;
  }

  pointUpdate(index: number, value: number): void {
    this.update(index, index, value);
  }

  pointQuery(index: number): number {
    return this.query(index, index);
  }
}

// Skip List for fast search operations
export class SkipListNode<T> {
  data: T;
  forward: Array<SkipListNode<T> | null>;

  constructor(data: T, level: number) {
    this.data = data;
    this.forward = new Array(level + 1).fill(null);
  }
}

export class SkipList<T> {
  private maxLevel: number;
  private probability: number;
  private level: number = 0;
  private header: SkipListNode<T>;
  private compareFunction: (a: T, b: T) => number;

  constructor(compareFunction: (a: T, b: T) => number, maxLevel: number = 16, probability: number = 0.5) {
    this.maxLevel = maxLevel;
    this.probability = probability;
    this.compareFunction = compareFunction;
    this.header = new SkipListNode<T>(null as any, maxLevel);
  }

  private randomLevel(): number {
    let level = 0;
    while (Math.random() < this.probability && level < this.maxLevel) {
      level++;
    }
    return level;
  }

  insert(data: T): void {
    const update: Array<SkipListNode<T> | null> = new Array(this.maxLevel + 1).fill(null);
    let current = this.header;

    // Find insertion point
    for (let i = this.level; i >= 0; i--) {
      while (current.forward[i] && this.compareFunction(current.forward[i]!.data, data) < 0) {
        current = current.forward[i]!;
      }
      update[i] = current;
    }

    current = current.forward[0]!;

    // If data already exists, update it
    if (current && this.compareFunction(current.data, data) === 0) {
      current.data = data;
      return;
    }

    // Create new node
    const newLevel = this.randomLevel();
    if (newLevel > this.level) {
      for (let i = this.level + 1; i <= newLevel; i++) {
        update[i] = this.header;
      }
      this.level = newLevel;
    }

    const newNode = new SkipListNode(data, newLevel);
    for (let i = 0; i <= newLevel; i++) {
      newNode.forward[i] = update[i]!.forward[i];
      update[i]!.forward[i] = newNode;
    }
  }

  search(data: T): T | null {
    let current = this.header;

    for (let i = this.level; i >= 0; i--) {
      while (current.forward[i] && this.compareFunction(current.forward[i]!.data, data) < 0) {
        current = current.forward[i]!;
      }
    }

    current = current.forward[0]!;
    if (current && this.compareFunction(current.data, data) === 0) {
      return current.data;
    }

    return null;
  }

  delete(data: T): boolean {
    const update: Array<SkipListNode<T> | null> = new Array(this.maxLevel + 1).fill(null);
    let current = this.header;

    // Find deletion point
    for (let i = this.level; i >= 0; i--) {
      while (current.forward[i] && this.compareFunction(current.forward[i]!.data, data) < 0) {
        current = current.forward[i]!;
      }
      update[i] = current;
    }

    current = current.forward[0]!;

    if (current && this.compareFunction(current.data, data) === 0) {
      // Remove node
      for (let i = 0; i <= this.level; i++) {
        if (update[i]!.forward[i] !== current) break;
        update[i]!.forward[i] = current.forward[i];
      }

      // Update level
      while (this.level > 0 && !this.header.forward[this.level]) {
        this.level--;
      }

      return true;
    }

    return false;
  }

  toArray(): T[] {
    const result: T[] = [];
    let current = this.header.forward[0];

    while (current) {
      result.push(current.data);
      current = current.forward[0]!;
    }

    return result;
  }

  size(): number {
    let count = 0;
    let current = this.header.forward[0];

    while (current) {
      count++;
      current = current.forward[0]!;
    }

    return count;
  }
}