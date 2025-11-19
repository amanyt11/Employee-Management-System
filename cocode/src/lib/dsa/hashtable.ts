export class HashNode<K, V> {
  key: K;
  value: V;
  next: HashNode<K, V> | null = null;

  constructor(key: K, value: V) {
    this.key = key;
    this.value = value;
  }
}

export class HashTable<K, V> {
  private buckets: Array<HashNode<K, V> | null>;
  private size: number = 0;
  private capacity: number;
  private loadFactorThreshold: number = 0.75;

  constructor(initialCapacity: number = 16) {
    this.capacity = initialCapacity;
    this.buckets = new Array(this.capacity).fill(null);
  }

  private hash(key: K): number {
    let hash = 0;
    const str = String(key);
    
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash + char) & 0x7FFFFFFF; // Keep hash positive
    }
    
    return hash % this.capacity;
  }

  private resize(): void {
    const oldBuckets = this.buckets;
    this.capacity *= 2;
    this.buckets = new Array(this.capacity).fill(null);
    this.size = 0;

    // Rehash all existing elements
    for (const head of oldBuckets) {
      let current = head;
      while (current) {
        this.put(current.key, current.value);
        current = current.next;
      }
    }
  }

  put(key: K, value: V): void {
    if (this.size >= this.capacity * this.loadFactorThreshold) {
      this.resize();
    }

    const index = this.hash(key);
    const newNode = new HashNode(key, value);

    if (!this.buckets[index]) {
      this.buckets[index] = newNode;
      this.size++;
    } else {
      let current = this.buckets[index]!;
      
      // Check if key already exists
      while (current) {
        if (current.key === key) {
          current.value = value; // Update existing value
          return;
        }
        if (!current.next) break;
        current = current.next;
      }
      
      // Add new node to end of chain
      current.next = newNode;
      this.size++;
    }
  }

  get(key: K): V | null {
    const index = this.hash(key);
    let current = this.buckets[index];

    while (current) {
      if (current.key === key) {
        return current.value;
      }
      current = current.next;
    }

    return null;
  }

  has(key: K): boolean {
    return this.get(key) !== null;
  }

  delete(key: K): boolean {
    const index = this.hash(key);
    let current = this.buckets[index];

    if (!current) return false;

    // If first node matches
    if (current.key === key) {
      this.buckets[index] = current.next;
      this.size--;
      return true;
    }

    // Search in chain
    while (current.next) {
      if (current.next.key === key) {
        current.next = current.next.next;
        this.size--;
        return true;
      }
      current = current.next;
    }

    return false;
  }

  keys(): K[] {
    const keys: K[] = [];
    
    for (const head of this.buckets) {
      let current = head;
      while (current) {
        keys.push(current.key);
        current = current.next;
      }
    }

    return keys;
  }

  values(): V[] {
    const values: V[] = [];
    
    for (const head of this.buckets) {
      let current = head;
      while (current) {
        values.push(current.value);
        current = current.next;
      }
    }

    return values;
  }

  entries(): Array<[K, V]> {
    const entries: Array<[K, V]> = [];
    
    for (const head of this.buckets) {
      let current = head;
      while (current) {
        entries.push([current.key, current.value]);
        current = current.next;
      }
    }

    return entries;
  }

  clear(): void {
    this.buckets = new Array(this.capacity).fill(null);
    this.size = 0;
  }

  getSize(): number {
    return this.size;
  }

  getLoadFactor(): number {
    return this.size / this.capacity;
  }

  getBucketDistribution(): number[] {
    return this.buckets.map(head => {
      let count = 0;
      let current = head;
      while (current) {
        count++;
        current = current.next;
      }
      return count;
    });
  }
}

// LRU Cache implementation using hash table + doubly linked list
export class LRUNode<K, V> {
  key: K;
  value: V;
  prev: LRUNode<K, V> | null = null;
  next: LRUNode<K, V> | null = null;

  constructor(key: K, value: V) {
    this.key = key;
    this.value = value;
  }
}

export class LRUCache<K, V> {
  private capacity: number;
  private cache: Map<K, LRUNode<K, V>> = new Map();
  private head: LRUNode<K, V>;
  private tail: LRUNode<K, V>;

  constructor(capacity: number) {
    this.capacity = capacity;
    
    // Create dummy head and tail nodes
    // Using symbols as placeholders for dummy nodes
    this.head = new LRUNode<K, V>(Symbol('head') as unknown as K, Symbol('head') as unknown as V);
    this.tail = new LRUNode<K, V>(Symbol('tail') as unknown as K, Symbol('tail') as unknown as V);
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  private addToHead(node: LRUNode<K, V>): void {
    node.prev = this.head;
    node.next = this.head.next;
    this.head.next!.prev = node;
    this.head.next = node;
  }

  private removeNode(node: LRUNode<K, V>): void {
    node.prev!.next = node.next;
    node.next!.prev = node.prev;
  }

  private moveToHead(node: LRUNode<K, V>): void {
    this.removeNode(node);
    this.addToHead(node);
  }

  private removeTail(): LRUNode<K, V> {
    const lastNode = this.tail.prev!;
    this.removeNode(lastNode);
    return lastNode;
  }

  get(key: K): V | null {
    const node = this.cache.get(key);
    
    if (node) {
      // Move to head (most recently used)
      this.moveToHead(node);
      return node.value;
    }
    
    return null;
  }

  put(key: K, value: V): void {
    const existingNode = this.cache.get(key);

    if (existingNode) {
      // Update existing node
      existingNode.value = value;
      this.moveToHead(existingNode);
    } else {
      const newNode = new LRUNode(key, value);

      if (this.cache.size >= this.capacity) {
        // Remove least recently used
        const tail = this.removeTail();
        this.cache.delete(tail.key);
      }

      this.cache.set(key, newNode);
      this.addToHead(newNode);
    }
  }

  has(key: K): boolean {
    return this.cache.has(key);
  }

  delete(key: K): boolean {
    const node = this.cache.get(key);
    
    if (node) {
      this.removeNode(node);
      this.cache.delete(key);
      return true;
    }
    
    return false;
  }

  clear(): void {
    this.cache.clear();
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  size(): number {
    return this.cache.size;
  }

  keys(): K[] {
    const keys: K[] = [];
    let current = this.head.next;
    
    while (current && current !== this.tail) {
      keys.push(current.key);
      current = current.next;
    }
    
    return keys;
  }
}

// Bloom Filter for fast membership testing
export class BloomFilter {
  private bitArray: boolean[];
  private size: number;
  private hashFunctions: number;

  constructor(expectedElements: number, falsePositiveRate: number = 0.01) {
    // Calculate optimal size and hash functions
    this.size = Math.ceil((-expectedElements * Math.log(falsePositiveRate)) / (Math.log(2) ** 2));
    this.hashFunctions = Math.ceil((this.size / expectedElements) * Math.log(2));
    this.bitArray = new Array(this.size).fill(false);
  }

  private hash(item: string, seed: number): number {
    let hash = seed;
    for (let i = 0; i < item.length; i++) {
      hash = (hash * 31 + item.charCodeAt(i)) % this.size;
    }
    return Math.abs(hash);
  }

  add(item: string): void {
    for (let i = 0; i < this.hashFunctions; i++) {
      const index = this.hash(item, i);
      this.bitArray[index] = true;
    }
  }

  mightContain(item: string): boolean {
    for (let i = 0; i < this.hashFunctions; i++) {
      const index = this.hash(item, i);
      if (!this.bitArray[index]) {
        return false;
      }
    }
    return true;
  }

  clear(): void {
    this.bitArray.fill(false);
  }

  getSize(): number {
    return this.size;
  }

  getHashFunctions(): number {
    return this.hashFunctions;
  }

  getFillRatio(): number {
    const setBits = this.bitArray.filter(bit => bit).length;
    return setBits / this.size;
  }
}

// Consistent Hashing for distributed caching
export class ConsistentHash<T> {
  private ring: Map<number, T> = new Map();
  private virtualNodes: number;
  private nodes: Set<T> = new Set();

  constructor(virtualNodes: number = 150) {
    this.virtualNodes = virtualNodes;
  }

  private hash(key: string): number {
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
      hash = ((hash << 5) - hash + key.charCodeAt(i)) & 0x7FFFFFFF;
    }
    return hash;
  }

  addNode(node: T): void {
    this.nodes.add(node);
    
    for (let i = 0; i < this.virtualNodes; i++) {
      const virtualKey = `${String(node)}:${i}`;
      const hash = this.hash(virtualKey);
      this.ring.set(hash, node);
    }
  }

  removeNode(node: T): void {
    this.nodes.delete(node);
    
    for (let i = 0; i < this.virtualNodes; i++) {
      const virtualKey = `${String(node)}:${i}`;
      const hash = this.hash(virtualKey);
      this.ring.delete(hash);
    }
  }

  getNode(key: string): T | null {
    if (this.ring.size === 0) return null;

    const hash = this.hash(key);
    const sortedHashes = Array.from(this.ring.keys()).sort((a, b) => a - b);
    
    // Find the first hash greater than or equal to the key hash
    let targetHash = sortedHashes.find(h => h >= hash);
    
    // If no such hash exists, wrap around to the first hash
    if (targetHash === undefined) {
      targetHash = sortedHashes[0];
    }
    
    return this.ring.get(targetHash) || null;
  }

  getNodes(): T[] {
    return Array.from(this.nodes);
  }

  getRingDistribution(): Map<T, number> {
    const distribution = new Map<T, number>();
    
    for (const node of this.nodes) {
      distribution.set(node, 0);
    }
    
    for (const node of this.ring.values()) {
      const current = distribution.get(node) || 0;
      distribution.set(node, current + 1);
    }
    
    return distribution;
  }
}