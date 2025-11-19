/**
 * A Trie (prefix tree) implementation for efficient string storage and retrieval
 */
export class TrieNode<T = unknown> {
  children: Map<string, TrieNode<T>> = new Map();
  isEndOfWord: boolean = false;
  value: T | null = null; // Can store associated values
}

export class Trie<T = unknown> {
  private root: TrieNode<T> = new TrieNode<T>();

  /**
   * Insert a word into the trie
   * @param word The word to insert
   * @param value Optional value to associate with the word
   */
  insert(word: string, value?: T): void {
    let current = this.root;
    
    for (const char of word.toLowerCase()) {
      if (!current.children.has(char)) {
        current.children.set(char, new TrieNode<T>());
      }
      current = current.children.get(char)!;
    }
    
    current.isEndOfWord = true;
    if (value !== undefined) {
      current.value = value;
    }
  }

  /**
   * Search for a complete word in the trie
   * @param word The word to search for
   * @returns true if the word exists, false otherwise
   */
  search(word: string): boolean {
    let current = this.root;
    
    for (const char of word.toLowerCase()) {
      if (!current.children.has(char)) {
        return false;
      }
      current = current.children.get(char)!;
    }
    
    return current.isEndOfWord;
  }

  /**
   * Check if any word in the trie starts with the given prefix
   * @param prefix The prefix to check
   * @returns true if there's a word with the prefix, false otherwise
   */
  startsWith(prefix: string): boolean {
    let current = this.root;
    
    for (const char of prefix.toLowerCase()) {
      if (!current.children.has(char)) {
        return false;
      }
      current = current.children.get(char)!;
    }
    
    return true;
  }

  /**
   * Get all words in the trie that start with the given prefix
   * @param prefix The prefix to search for
   * @returns Array of words that start with the prefix
   */
  getWordsWithPrefix(prefix: string): string[] {
    const result: string[] = [];
    let current = this.root;
    
    // Navigate to the prefix node
    for (const char of prefix.toLowerCase()) {
      if (!current.children.has(char)) {
        return result; // No words with this prefix
      }
      current = current.children.get(char)!;
    }
    
    // Collect all words from this point
    this.collectWords(current, prefix.toLowerCase(), result);
    return result;
  }

  /**
   * Helper method to recursively collect words
   * @param node Current trie node
   * @param prefix Current prefix
   * @param result Result array to populate
   */
  private collectWords(node: TrieNode<T>, prefix: string, result: string[]): void {
    if (node.isEndOfWord) {
      result.push(prefix);
    }
    
    for (const [char, childNode] of node.children) {
      this.collectWords(childNode, prefix + char, result);
    }
  }

  /**
   * Remove a word from the trie
   * @param word The word to remove
   * @returns true if the word was removed, false if it didn't exist
   */
  remove(word: string): boolean {
    return this.removeHelper(this.root, word.toLowerCase(), 0);
  }

  /**
   * Helper method for removing a word
   * @param node Current node
   * @param word Word to remove
   * @param index Current character index
   * @returns true if the node should be deleted
   */
  private removeHelper(node: TrieNode<T>, word: string, index: number): boolean {
    if (index === word.length) {
      if (!node.isEndOfWord) {
        return false; // Word doesn't exist
      }
      node.isEndOfWord = false;
      
      // Return true if this node has no children (can be deleted)
      return node.children.size === 0;
    }
    
    const char = word[index];
    const childNode = node.children.get(char);
    
    if (!childNode) {
      return false; // Word doesn't exist
    }
    
    const shouldDeleteChild = this.removeHelper(childNode, word, index + 1);
    
    if (shouldDeleteChild) {
      node.children.delete(char);
      // Return true if this node has no children and is not end of another word
      return node.children.size === 0 && !node.isEndOfWord;
    }
    
    return false;
  }
}