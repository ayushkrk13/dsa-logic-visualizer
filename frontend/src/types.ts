/** Mirrors the JSON DTOs produced by the Java Spring Boot engine + DSA Studio models. */

export type TreeType = 'AVL' | 'BST' | 'RED_BLACK' | 'B_TREE' | 'B_PLUS';

export type ProgrammingLanguage = 'python' | 'java' | 'cpp' | 'javascript';

export type AppViewMode = 'TREES' | 'DSA' | 'LANGUAGES';

export interface NodeDto {
  value: number;
  order: number;
  height: number;
  balanceFactor: number;
  left: NodeDto | null;
  right: NodeDto | null;
  id: number;
  keys: number[];
  keyOrders: number[];
  children: NodeDto[];
  color: 'RED' | 'BLACK' | null;
  leaf: boolean;
  nextLeafId: number | null;
}

export interface Snapshot {
  index: number;
  operation: 'INSERT' | 'DELETE' | 'BUILD' | 'RESET';
  phase: string;
  title: string;
  explanation: string;
  rotationType: string | null;
  rotationStep: string | null;
  rotationTargetOrder: number | null;
  rotationDirection: string | null;
  root: NodeDto | null;
  highlightedOrders: number[];
  highlightedNodeIds?: number[];
  insertedOrder: number | null;
  unbalancedOrder: number | null;
  rotationsSoFar: number;
}

export interface InsertRecord {
  order: number;
  value: number;
  active: boolean;
}

export interface RotationRecord {
  number: number;
  type: string;
  operation: string;
  unbalancedValue: number;
  unbalancedOrder: number;
  balanceFactor: number;
  triggerValue: number;
  description: string;
}

export interface TreeState {
  root: NodeDto | null;
  nodeCount: number;
  height: number;
  rootValue: number | null;
  balanced: boolean;
  rotations: number;
  inorder: number[];
  preorder: number[];
  postorder: number[];
  insertionHistory: InsertRecord[];
  rotationHistory: RotationRecord[];
  treeType?: TreeType;
  invariantLabel?: string;
  invariantStatus?: string;
}

export interface OperationResult {
  success: boolean;
  message: string;
  steps: Snapshot[];
  state: TreeState;
}

export interface TreeExample {
  tag: string;
  title: string;
  values: number[];
  note: string;
}

export interface TreeDefinition {
  id: TreeType;
  name: string;
  shortLabel: string;
  tagline: string;
  definition: string;
  rules: string[];
  searchComplexity: string;
  insertComplexity: string;
  deleteComplexity: string;
  bestFor: string;
  multiWay: boolean;
  usesColors: boolean;
  usesRotations: boolean;
  examples: TreeExample[];
  emoji?: string;
  analogy?: string;
  meme?: string;
  heightBound?: string;
  rebalanceCost?: string;
  memoryProfile?: string;
  pros?: string[];
  cons?: string[];
}

export type RotationCase = 'LL' | 'RR' | 'LR' | 'RL';

export type VisualizerKind =
  | 'complexity-plot'
  | 'bitmask'
  | 'two-pointers'
  | 'kadane'
  | 'hashing'
  | 'recursion-stack'
  | 'nqueens'
  | 'linked-list'
  | 'monotonic-stack'
  | 'lru-cache'
  | 'binary-search'
  | 'sorting'
  | 'heap'
  | 'trie'
  | 'graph-traversal'
  | 'graph-dijkstra'
  | 'union-find'
  | 'dp-knapsack'
  | 'greedy-activity'
  | 'segment-tree'
  | 'kmp';

export interface CodeSnippets {
  python: string[];
  java: string[];
  cpp: string[];
  javascript: string[];
}

export interface DsaVisualState {
  kind: VisualizerKind;
  array?: number[];
  pointers?: { label: string; index: number; color?: 'red' | 'white' | 'muted' }[];
  activeIndices?: number[];
  sortedIndices?: number[];
  swappedIndices?: number[];
  windowRange?: [number, number];
  bits?: { label: string; value: number; mask?: number }[];
  buckets?: { index: number; items: string[] }[];
  stackFrames?: { title: string; detail: string; active?: boolean }[];
  board?: { size: number; queens: [number, number][]; trying?: [number, number]; conflict?: boolean };
  linkedNodes?: { id: string; value: number; nextIdx: number | null; badge?: string }[];
  cacheItems?: { key: string; val: string; recent?: boolean }[];
  heapArray?: number[];
  trieWords?: { prefix: string; active?: boolean; found?: boolean }[];
  graph?: {
    nodes: { id: string; x: number; y: number; dist?: string; visited?: boolean; current?: boolean }[];
    edges: { from: string; to: string; weight?: number; directed?: boolean; active?: boolean }[];
    auxiliaryLabel?: string;
    auxiliaryItems?: string[];
  };
  dsu?: { parent: number[]; rank: number[]; activePair?: [number, number] };
  dpGrid?: {
    rowLabels: string[];
    colLabels: string[];
    cells: number[][];
    activeCell?: [number, number];
    dependencyCells?: [number, number][];
  };
  intervals?: { name: string; start: number; end: number; status: 'pending' | 'picked' | 'rejected' | 'checking' }[];
  segmentTree?: { values: number[]; activeIdx?: number; queryRange?: [number, number] };
  kmpData?: { text: string; pattern: string; lps: number[]; i: number; j: number; matchedAt?: number[] };
  complexityCurves?: { n: number };
}

export interface DsaStepFrame {
  index: number;
  title: string;
  explanation: string;
  activeLines: Record<ProgrammingLanguage, number[]>;
  variables: { name: string; value: string }[];
  visual: DsaVisualState;
  badge?: string;
}

export interface DsaTopic {
  id: string;
  moduleId: string;
  title: string;
  emoji: string;
  tagline: string;
  definition: string;
  analogy: string;
  meme: string;
  joke: string;
  patterns: string[];
  gotchas: string[];
  timeComplexity: string;
  spaceComplexity: string;
  visualizer: VisualizerKind;
  defaultInput: string;
  inputHint: string;
  presets: { label: string; input: string }[];
  code: CodeSnippets;
  linkToTreeLab?: TreeType;
}

export interface DsaModule {
  id: string;
  number: string;
  title: string;
  emoji: string;
  subtitle: string;
  track: 'CORE' | 'ADVANCED';
  overview: string;
  topics: DsaTopic[];
}
