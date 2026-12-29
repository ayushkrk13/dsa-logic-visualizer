import type { DsaStepFrame, VisualizerKind } from '../types';
import {
  generateBinarySearchSteps,
  generateBitmaskSteps,
  generateComplexitySteps,
  generateHashingSteps,
  generateKadaneSteps,
  generateLinkedListSteps,
  generateLruSteps,
  generateMonotonicStackSteps,
  generateNQueensSteps,
  generateRecursionSteps,
  generateSortingSteps,
  generateTwoPointersSteps,
} from './dsaGeneratorsPart1';
import {
  generateDijkstraSteps,
  generateDsuSteps,
  generateGraphTraversalSteps,
  generateGreedySteps,
  generateHeapSteps,
  generateKnapsackSteps,
  generateKmpSteps,
  generateSegmentTreeSteps,
  generateTrieSteps,
} from './dsaGeneratorsPart2';

export function buildDsaTrace(kind: VisualizerKind, rawInput: string): DsaStepFrame[] {
  switch (kind) {
    case 'complexity-plot':
      return generateComplexitySteps(rawInput);
    case 'bitmask':
      return generateBitmaskSteps(rawInput);
    case 'two-pointers':
      return generateTwoPointersSteps(rawInput);
    case 'kadane':
      return generateKadaneSteps(rawInput);
    case 'hashing':
      return generateHashingSteps(rawInput);
    case 'recursion-stack':
      return generateRecursionSteps(rawInput);
    case 'nqueens':
      return generateNQueensSteps(rawInput);
    case 'linked-list':
      return generateLinkedListSteps(rawInput);
    case 'monotonic-stack':
      return generateMonotonicStackSteps(rawInput);
    case 'lru-cache':
      return generateLruSteps(rawInput);
    case 'binary-search':
      return generateBinarySearchSteps(rawInput);
    case 'sorting':
      return generateSortingSteps(rawInput);
    case 'heap':
      return generateHeapSteps(rawInput);
    case 'trie':
      return generateTrieSteps(rawInput);
    case 'graph-traversal':
      return generateGraphTraversalSteps(rawInput);
    case 'graph-dijkstra':
      return generateDijkstraSteps(rawInput);
    case 'union-find':
      return generateDsuSteps(rawInput);
    case 'greedy-activity':
      return generateGreedySteps(rawInput);
    case 'dp-knapsack':
      return generateKnapsackSteps(rawInput);
    case 'segment-tree':
      return generateSegmentTreeSteps(rawInput);
    case 'kmp':
      return generateKmpSteps(rawInput);
  }
}
