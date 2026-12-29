import type { CodeSnippets, ProgrammingLanguage, Snapshot, TreeDefinition, TreeType } from '../types';

/** Local mirror of backend TreeCatalog so definitions, characteristics, memes, and examples work offline too. */
export const FALLBACK_CATALOG: TreeDefinition[] = [
  {
    id: 'AVL',
    name: 'AVL Tree',
    shortLabel: 'AVL',
    tagline: 'Strict height-balanced BST (|BF| ≤ 1)',
    definition:
      'A self-balancing binary search tree invented by Adelson-Velsky and Landis. After every insertion or deletion, each ancestor maintains a balance factor BF = height(left) − height(right) within [-1, +1] via single or double rotations.',
    rules: [
      'Ordering: left < node < right at every node.',
      'Strict invariant: |BF| ≤ 1 across the entire tree.',
      'Four fixes: LL (Right), RR (Left), LR (Left→Right), RL (Right→Left).',
      'Insertion orders stay permanently attached to their original nodes.',
    ],
    searchComplexity: 'O(log n)',
    insertComplexity: 'O(log n)',
    deleteComplexity: 'O(log n)',
    bestFor: 'Lookup-heavy in-memory indexes needing minimal tree height.',
    multiWay: false,
    usesColors: false,
    usesRotations: true,
    examples: [
      { tag: 'LL', title: 'Right Rotation', values: [30, 20, 10], note: 'Left-left imbalance at 30 fixed by one right rotation.' },
      { tag: 'RR', title: 'Left Rotation', values: [10, 20, 30], note: 'Right-right imbalance at 10 fixed by one left rotation.' },
      { tag: 'LR', title: 'Left → Right', values: [30, 10, 20], note: 'Inner zig-zag: rotate left at 10, then right at 30.' },
      { tag: 'RL', title: 'Right → Left', values: [10, 30, 20], note: 'Inner zig-zag: rotate right at 30, then left at 10.' },
      { tag: 'MIX', title: 'Mixed Sequence', values: [21, 26, 30, 9, 4, 14], note: 'Multiple insertions showing RR and LR rotations with permanent #orders.' },
    ],
    emoji: '⚖️',
    analogy:
      'Think of a perfectionist gymnast on a tightrope: if one side leans even 2 levels heavier than the other, they instantly do a spin (rotation) to snap back to harmony!',
    meme: "AVL Tree when |BF| hits 2: 'Excuse me sir, that's illegal. Prepare to be rotated 🌀😤'",
    heightBound: '≤ 1.44 log₂(n)',
    rebalanceCost: 'Insert: ≤ 2 rotations · Delete: up to O(log n)',
    memoryProfile: 'Stores height + 2 child pointers per node',
    pros: ['Fastest lookups among BSTs due to tightest height bound', 'Predictable O(log n) worst case for all operations'],
    cons: ['Deletions may cascade multiple rotations up to root', 'Extra integer height field per node'],
  },
  {
    id: 'BST',
    name: 'Binary Search Tree',
    shortLabel: 'BST',
    tagline: 'Ordered binary tree with no automatic balancing',
    definition:
      'The foundational ordered binary tree: every key in the left subtree is smaller than the node, and every key in the right subtree is larger. Because a plain BST never rotates, its height depends entirely on insertion order.',
    rules: [
      'Ordering: left < node < right at every node.',
      'Zero rotations: newly inserted keys always stay as leaves.',
      'Balanced insertion order yields ~log₂(n) depth.',
      'Sorted inputs skew into a chain of height n (O(n) worst case).',
    ],
    searchComplexity: 'O(h) · O(n) worst',
    insertComplexity: 'O(h) · O(n) worst',
    deleteComplexity: 'O(h) · O(n) worst',
    bestFor: 'Understanding BST ordering and comparing skew vs. self-balancing trees.',
    multiWay: false,
    usesColors: false,
    usesRotations: false,
    examples: [
      { tag: 'EVEN', title: 'Balanced Shape', values: [20, 10, 30, 5, 15, 25, 35], note: 'Root-first ordering builds a balanced 3-level tree without rotations.' },
      { tag: 'SKEW-R', title: 'Ascending Skew', values: [10, 20, 30, 40, 50], note: 'Sorted values degenerate into a right-leaning chain (height 5).' },
      { tag: 'SKEW-L', title: 'Descending Skew', values: [50, 40, 30, 20, 10], note: 'Descending values skew left — switch to AVL to contrast!' },
      { tag: 'MIX', title: 'Unrotated Mix', values: [21, 26, 30, 9, 4, 14], note: 'Notice |BF| > 1 nodes stay unrotated unlike in AVL.' },
    ],
    emoji: '🌿',
    analogy:
      'Like a game of Higher-or-Lower: smaller numbers go left, bigger numbers go right. Nobody cleans up the room afterward, so sorted inputs make a giant leaning tower!',
    meme: "Me: inserts [1, 2, 3, 4, 5] into a plain BST. BST: 'Look at me. I am a Linked List now. 😎➡️'",
    heightBound: 'log₂(n) best · n worst (skewed)',
    rebalanceCost: '0 rotations (never rebalances)',
    memoryProfile: 'Minimal: value + left + right pointers',
    pros: ['Dead simple to implement and reason about', 'Zero rebalancing overhead on random data'],
    cons: ['Degrades to O(n) linked list on sorted data', 'No worst-case height guarantee'],
  },
  {
    id: 'RED_BLACK',
    name: 'Red-Black Tree',
    shortLabel: 'RED-BLACK',
    tagline: 'Color-balanced BST with O(log n) worst-case height',
    definition:
      'A self-balancing BST where every node is colored RED or BLACK. Instead of enforcing |BF| ≤ 1, it enforces equal black-height on all paths, trading slightly taller worst-case height for fewer rotations on inserts and deletes.',
    rules: [
      'Root is always BLACK; null leaves are treated as BLACK.',
      'No two consecutive RED nodes (RED parent cannot have a RED child).',
      'Every root-to-null path has the same number of BLACK nodes.',
      'Violations repair via fast recoloring (RED uncle) or ≤ 2 rotations.',
    ],
    searchComplexity: 'O(log n)',
    insertComplexity: 'O(log n)',
    deleteComplexity: 'O(log n)',
    bestFor: 'Write-heavy ordered maps and sets (Java TreeMap, C++ std::map).',
    multiWay: false,
    usesColors: true,
    usesRotations: true,
    examples: [
      { tag: 'COLOR', title: 'Red-Uncle Recolor', values: [10, 5, 15, 3], note: 'Inserting 3 causes a Red-Red violation resolved purely by recoloring.' },
      { tag: 'TRI', title: 'Triangle LR Fix', values: [30, 10, 20], note: 'Black uncle + LR triangle triggers a left rotation then right rotation + recolor.' },
      { tag: 'ASC', title: 'Ascending Growth', values: [10, 20, 30, 40, 50, 60], note: 'Sorted inserts stay balanced with alternating recolors and left rotations.' },
      { tag: 'MIX', title: 'Mixed Sequence', values: [21, 26, 30, 9, 4, 14], note: 'Compare final structure and rotation count against AVL.' },
    ],
    emoji: '🔴',
    analogy:
      'Imagine a strict dress code at a club: the bouncer (root) wears BLACK, two people in RED can never stand parent-to-child, and every exit path passes the exact same number of BLACK guards.',
    meme: "AVL vs Red-Black: AVL panics and rotates everything. Red-Black calmly says 'Just paint the uncle black, bro 🎨🖤'",
    heightBound: '≤ 2 log₂(n + 1)',
    rebalanceCost: 'Insert: ≤ 2 rotations · Delete: ≤ 3 rotations (O(1) amortized)',
    memoryProfile: 'Only 1 color bit per node (+ parent/children)',
    pros: ['Fewer rotations than AVL under heavy insert/delete workloads', 'Powers std::map, Java TreeMap, Linux CFS scheduler'],
    cons: ['Slightly taller than AVL, so pure lookups take a few more hops', 'Deletion fixup has multiple subtle symmetry cases'],
  },
  {
    id: 'B_TREE',
    name: 'B-Tree (Order 3)',
    shortLabel: 'B-TREE',
    tagline: 'Multi-way balanced search tree (2-3 tree, max 2 keys/node)',
    definition:
      'A height-balanced multi-way search tree built for disk and page-oriented storage. In Order 3 (a 2-3 tree), each node holds 1–2 sorted keys and up to 3 children. When a node overflows (3 keys), it splits and promotes its median key upward.',
    rules: [
      'Order m = 3: max 2 keys (3 children) per node; min 1 key for non-roots.',
      'Keys inside each node stay sorted; children partition key ranges.',
      'Overflow (3 keys) splits the node and promotes the middle key up.',
      'All leaf nodes always sit at the exact same depth.',
    ],
    searchComplexity: 'O(log n)',
    insertComplexity: 'O(log n)',
    deleteComplexity: 'O(log n)',
    bestFor: 'File systems and storage engines minimizing disk block reads.',
    multiWay: true,
    usesColors: false,
    usesRotations: false,
    examples: [
      { tag: 'SPLIT', title: 'Root Split', values: [10, 20, 30], note: '3rd key overflows the root: median 20 rises to form a 2-level tree.' },
      { tag: 'GROW', title: 'Cascading Splits', values: [10, 20, 30, 40, 50, 60, 70], note: 'Watch splits propagate upward to form a 3-level B-Tree.' },
      { tag: 'MIX', title: 'Multi-Way Mix', values: [21, 26, 30, 9, 4, 14], note: 'Non-sequential keys sorted inside multi-key blocks.' },
      { tag: 'DEL', title: 'Borrow / Merge Ready', values: [10, 20, 30, 40, 50], note: 'Build this, then delete 10 or 40 to watch key borrowing and merging.' },
    ],
    emoji: '📦',
    analogy:
      'Like wide filing cabinets instead of skinny folders: pack multiple keys into one disk page so you find data in 3–4 disk reads out of millions of records!',
    meme: "Binary trees: 'Let's take 30 stairs down.' B-Tree: 'I brought a wide elevator. 3 floors, take it or leave it 🛗📦'",
    heightBound: 'O(log_m n) — ultra-shallow!',
    rebalanceCost: 'Split / Borrow / Merge along root-to-leaf path',
    memoryProfile: 'Contiguous multi-key blocks aligned to disk/cache pages',
    pros: ['Minimizes slow disk/SSD I/O via high branching factor', 'Always perfectly height-balanced across every leaf'],
    cons: ['Data scattered across internal & leaf nodes slows range scans', 'More complex node split/merge logic than binary trees'],
  },
  {
    id: 'B_PLUS',
    name: 'B+ Tree (Order 3)',
    shortLabel: 'B+ TREE',
    tagline: 'Indexed multi-way tree with linked leaves for range scans',
    definition:
      'A database-optimized extension of the B-Tree. Internal nodes hold separator/routing keys only, ALL actual data records live in the bottom leaf layer, and leaves are linked left-to-right (→) for instant range scans.',
    rules: [
      'Internal nodes store routing keys only (marked as router blocks).',
      'Every inserted data key and permanent #order lives in a leaf node.',
      'Leaf split COPIES the separator key up (value stays in the right leaf).',
      'Leaves form a linked list (→) for fast ordered & range traversal.',
    ],
    searchComplexity: 'O(log n)',
    insertComplexity: 'O(log n)',
    deleteComplexity: 'O(log n)',
    bestFor: 'Database indexes (MySQL InnoDB, PostgreSQL) and range queries.',
    multiWay: true,
    usesColors: false,
    usesRotations: false,
    examples: [
      { tag: 'COPY', title: 'Leaf Split & Copy', values: [10, 20, 30], note: 'Splitting [10,20,30] keeps 20 in the right leaf AND copies 20 up as a router.' },
      { tag: 'CHAIN', title: 'Linked Leaf Chain', values: [10, 20, 30, 40, 50, 60, 70], note: 'Builds a 3-level B+ index with linked leaf blocks along the bottom.' },
      { tag: 'MIX', title: 'Mixed Routing', values: [21, 26, 30, 9, 4, 14], note: 'See how data keys settle into sorted, linked leaves.' },
      { tag: 'DEL', title: 'Leaf Underflow Setup', values: [5, 10, 15, 20, 25, 30], note: 'Build this, then delete 5 or 20 to see leaf borrow/merge & router updates.' },
    ],
    emoji: '🗄️',
    analogy:
      "Think of a book's Table of Contents (internal routers) pointing down to actual chapters laid side-by-side at the bottom. Want pages 20–50? Jump to 20 and follow the arrows →!",
    meme: "SQL: `SELECT * WHERE id BETWEEN 100 AND 5000`. B+ Tree: 'Hold my linked-leaf pointers, I got this in one horizontal sprint 🏃‍♂️💨'",
    heightBound: 'O(log_m n) — fattest internal fan-out',
    rebalanceCost: 'Leaf splits copy separator up; leaf chains stay linked',
    memoryProfile: 'Routers hold keys only → huge fan-out; leaves store data + next ptr',
    pros: ['Blazingly fast range queries via sequential linked leaves', 'Higher fan-out in internal nodes than standard B-Tree'],
    cons: ['Even root hits must travel all the way down to a leaf', 'Duplicate separator keys exist in internal routing layer'],
  },
];

export const TREE_CODE_TRACES: Record<TreeType, CodeSnippets> = {
  AVL: {
    python: [
      'def insert(node, key):',
      '    if not node: return Node(key)',
      '    if key < node.val: node.left = insert(node.left, key)',
      '    elif key > node.val: node.right = insert(node.right, key)',
      '    else: return node  # ignore duplicates',
      '    node.h = 1 + max(height(node.left), height(node.right))',
      '    bf = height(node.left) - height(node.right)',
      '    if bf > 1 and key < node.left.val: return rotate_right(node)  # LL',
      '    if bf < -1 and key > node.right.val: return rotate_left(node)  # RR',
      '    if bf > 1 and key > node.left.val:   # LR',
      '        node.left = rotate_left(node.left); return rotate_right(node)',
      '    if bf < -1 and key < node.right.val: # RL',
      '        node.right = rotate_right(node.right); return rotate_left(node)',
      '    return node  # balanced!',
    ],
    java: [
      'Node insert(Node node, int key) {',
      '    if (node == null) return new Node(key);',
      '    if (key < node.val) node.left = insert(node.left, key);',
      '    else if (key > node.val) node.right = insert(node.right, key);',
      '    else return node; // ignore duplicates',
      '    node.h = 1 + Math.max(height(node.left), height(node.right));',
      '    int bf = height(node.left) - height(node.right);',
      '    if (bf > 1 && key < node.left.val) return rotateRight(node); // LL',
      '    if (bf < -1 && key > node.right.val) return rotateLeft(node); // RR',
      '    if (bf > 1 && key > node.left.val) {',
      '        node.left = rotateLeft(node.left); return rotateRight(node); } // LR',
      '    if (bf < -1 && key < node.right.val) {',
      '        node.right = rotateRight(node.right); return rotateLeft(node); } // RL',
      '    return node; // balanced!',
      '}',
    ],
    cpp: [
      'Node* insert(Node* node, int key) {',
      '    if (!node) return new Node(key);',
      '    if (key < node->val) node->left = insert(node->left, key);',
      '    else if (key > node->val) node->right = insert(node->right, key);',
      '    else return node;',
      '    node->h = 1 + max(height(node->left), height(node->right));',
      '    int bf = height(node->left) - height(node->right);',
      '    if (bf > 1 && key < node->left->val) return rotateRight(node);',
      '    if (bf < -1 && key > node->right->val) return rotateLeft(node);',
      '    if (bf > 1 && key > node->left->val) {',
      '        node->left = rotateLeft(node->left); return rotateRight(node); }',
      '    if (bf < -1 && key < node->right->val) {',
      '        node->right = rotateRight(node->right); return rotateLeft(node); }',
      '    return node;',
      '}',
    ],
    javascript: [
      'function insert(node, key) {',
      '  if (!node) return new Node(key);',
      '  if (key < node.val) node.left = insert(node.left, key);',
      '  else if (key > node.val) node.right = insert(node.right, key);',
      '  else return node;',
      '  node.h = 1 + Math.max(height(node.left), height(node.right));',
      '  const bf = height(node.left) - height(node.right);',
      '  if (bf > 1 && key < node.left.val) return rotateRight(node);',
      '  if (bf < -1 && key > node.right.val) return rotateLeft(node);',
      '  if (bf > 1 && key > node.left.val) {',
      '    node.left = rotateLeft(node.left); return rotateRight(node); }',
      '  if (bf < -1 && key < node.right.val) {',
      '    node.right = rotateRight(node.right); return rotateLeft(node); }',
      '  return node;',
      '}',
    ],
  },
  BST: {
    python: [
      'def insert(node, key):',
      '    if not node:',
      '        return Node(key)  # place as leaf',
      '    if key < node.val:',
      '        node.left = insert(node.left, key)',
      '    elif key > node.val:',
      '        node.right = insert(node.right, key)',
      '    return node  # BST never rotates!',
    ],
    java: [
      'Node insert(Node node, int key) {',
      '    if (node == null)',
      '        return new Node(key); // place as leaf',
      '    if (key < node.val)',
      '        node.left = insert(node.left, key);',
      '    else if (key > node.val)',
      '        node.right = insert(node.right, key);',
      '    return node; // BST never rotates!',
      '}',
    ],
    cpp: [
      'Node* insert(Node* node, int key) {',
      '    if (!node)',
      '        return new Node(key); // place as leaf',
      '    if (key < node->val)',
      '        node->left = insert(node->left, key);',
      '    else if (key > node->val)',
      '        node->right = insert(node->right, key);',
      '    return node; // BST never rotates!',
      '}',
    ],
    javascript: [
      'function insert(node, key) {',
      '  if (!node)',
      '    return new Node(key); // place as leaf',
      '  if (key < node.val)',
      '    node.left = insert(node.left, key);',
      '  else if (key > node.val)',
      '    node.right = insert(node.right, key);',
      '  return node; // BST never rotates!',
      '}',
    ],
  },
  RED_BLACK: {
    python: [
      'def rb_insert(tree, key):',
      '    z = bst_insert(tree, key, color="RED")',
      '    while z != tree.root and z.parent.color == "RED":',
      '        if uncle_is_red(z):',
      '            recolor(z.parent, uncle, "BLACK"); z.grandparent.color = "RED"',
      '            z = z.grandparent',
      '        else:',
      '            if is_triangle(z): z = z.parent; rotate(z)',
      '            z.parent.color = "BLACK"; z.grandparent.color = "RED"',
      '            rotate(z.grandparent)',
      '    tree.root.color = "BLACK"  # root stays BLACK',
    ],
    java: [
      'void rbInsert(Tree tree, int key) {',
      '    Node z = bstInsert(tree, key, Color.RED);',
      '    while (z != tree.root && z.parent.color == Color.RED) {',
      '        if (isRed(uncle(z))) {',
      '            recolor(z.parent, uncle(z), BLACK); z.grand().color = RED;',
      '            z = z.grand();',
      '        } else {',
      '            if (isTriangle(z)) { z = z.parent; rotate(z); }',
      '            z.parent.color = BLACK; z.grand().color = RED;',
      '            rotate(z.grand());',
      '        }',
      '    }',
      '    tree.root.color = Color.BLACK;',
      '}',
    ],
    cpp: [
      'void rbInsert(Tree& tree, int key) {',
      '    Node* z = bstInsert(tree, key, RED);',
      '    while (z != tree.root && z->parent->color == RED) {',
      '        if (isRed(uncle(z))) {',
      '            recolor(z->parent, uncle(z), BLACK); z->grand()->color = RED;',
      '            z = z->grand();',
      '        } else {',
      '            if (isTriangle(z)) { z = z->parent; rotate(z); }',
      '            z->parent->color = BLACK; z->grand()->color = RED;',
      '            rotate(z->grand());',
      '        }',
      '    }',
      '    tree.root->color = BLACK;',
      '}',
    ],
    javascript: [
      'function rbInsert(tree, key) {',
      '  let z = bstInsert(tree, key, "RED");',
      '  while (z !== tree.root && z.parent.color === "RED") {',
      '    if (isRed(uncle(z))) {',
      '      recolor(z.parent, uncle(z), "BLACK"); z.grand().color = "RED";',
      '      z = z.grand();',
      '    } else {',
      '      if (isTriangle(z)) { z = z.parent; rotate(z); }',
      '      z.parent.color = "BLACK"; z.grand().color = "RED";',
      '      rotate(z.grand());',
      '    }',
      '  }',
      '  tree.root.color = "BLACK";',
      '}',
    ],
  },
  B_TREE: {
    python: [
      'def btree_insert(node, key):',
      '    leaf = find_target_leaf(node, key)',
      '    insert_sorted(leaf.keys, key)',
      '    while len(cur.keys) > 2:  # Order 3 overflow (3 keys)',
      '        median = cur.keys[1]',
      '        left, right = split_around_median(cur)',
      '        promote_to_parent(cur.parent, median, left, right)',
      '        cur = cur.parent  # keep checking up to root',
    ],
    java: [
      'void btreeInsert(BNode root, int key) {',
      '    BNode cur = findTargetLeaf(root, key);',
      '    insertSorted(cur.keys, key);',
      '    while (cur.keys.size() > 2) { // Order 3 overflow (3 keys)',
      '        int median = cur.keys.get(1);',
      '        Pair<BNode, BNode> parts = splitAroundMedian(cur);',
      '        promoteToParent(cur.parent, median, parts.left, parts.right);',
      '        cur = cur.parent;',
      '    }',
      '}',
    ],
    cpp: [
      'void btreeInsert(BNode* root, int key) {',
      '    BNode* cur = findTargetLeaf(root, key);',
      '    insertSorted(cur->keys, key);',
      '    while (cur->keys.size() > 2) { // Order 3 overflow',
      '        int median = cur->keys[1];',
      '        auto [left, right] = splitAroundMedian(cur);',
      '        promoteToParent(cur->parent, median, left, right);',
      '        cur = cur->parent;',
      '    }',
      '}',
    ],
    javascript: [
      'function btreeInsert(root, key) {',
      '  let cur = findTargetLeaf(root, key);',
      '  insertSorted(cur.keys, key);',
      '  while (cur.keys.length > 2) { // Order 3 overflow',
      '    const median = cur.keys[1];',
      '    const [left, right] = splitAroundMedian(cur);',
      '    promoteToParent(cur.parent, median, left, right);',
      '    cur = cur.parent;',
      '  }',
      '}',
    ],
  },
  B_PLUS: {
    python: [
      'def bplus_insert(root, key):',
      '    leaf = route_down_separators(root, key)',
      '    insert_sorted(leaf.keys, key)',
      '    if len(leaf.keys) > 2:  # Leaf overflow',
      '        right_leaf = split_leaf_keep_all_data(leaf)',
      '        right_leaf.next = leaf.next; leaf.next = right_leaf',
      '        copy_separator_up(leaf.parent, right_leaf.keys[0], right_leaf)',
      '        split_overflowing_internal_routers(leaf.parent)',
    ],
    java: [
      'void bplusInsert(Node root, int key) {',
      '    Node leaf = routeDownSeparators(root, key);',
      '    insertSorted(leaf.keys, key);',
      '    if (leaf.keys.size() > 2) { // Leaf overflow',
      '        Node rightLeaf = splitLeafKeepAllData(leaf);',
      '        rightLeaf.next = leaf.next; leaf.next = rightLeaf;',
      '        copySeparatorUp(leaf.parent, rightLeaf.keys.get(0), rightLeaf);',
      '        splitOverflowingInternalRouters(leaf.parent);',
      '    }',
      '}',
    ],
    cpp: [
      'void bplusInsert(Node* root, int key) {',
      '    Node* leaf = routeDownSeparators(root, key);',
      '    insertSorted(leaf->keys, key);',
      '    if (leaf->keys.size() > 2) { // Leaf overflow',
      '        Node* rightLeaf = splitLeafKeepAllData(leaf);',
      '        rightLeaf->next = leaf->next; leaf->next = rightLeaf;',
      '        copySeparatorUp(leaf->parent, rightLeaf->keys[0], rightLeaf);',
      '        splitOverflowingInternalRouters(leaf->parent);',
      '    }',
      '}',
    ],
    javascript: [
      'function bplusInsert(root, key) {',
      '  const leaf = routeDownSeparators(root, key);',
      '  insertSorted(leaf.keys, key);',
      '  if (leaf.keys.length > 2) { // Leaf overflow',
      '    const rightLeaf = splitLeafKeepAllData(leaf);',
      '    rightLeaf.next = leaf.next; leaf.next = rightLeaf;',
      '    copySeparatorUp(leaf.parent, rightLeaf.keys[0], rightLeaf);',
      '    splitOverflowingInternalRouters(leaf.parent);',
      '  }',
      '}',
    ],
  },
};

export function activeTreeCodeLines(
  treeType: TreeType,
  snapshot: Snapshot | null,
  _language: ProgrammingLanguage
): number[] {
  if (!snapshot) return [1];
  const phase = snapshot.phase;
  if (treeType === 'AVL') {
    if (phase === 'BEFORE') return [1, 2];
    if (phase === 'BST_INSERT') return [2, 3, 4];
    if (phase === 'HEIGHTS') return [6];
    if (phase === 'BALANCE_FACTORS') return [7];
    if (phase === 'UNBALANCED') {
      if (snapshot.rotationType === 'LL') return [8];
      if (snapshot.rotationType === 'RR') return [9];
      if (snapshot.rotationType === 'LR') return [10];
      if (snapshot.rotationType === 'RL') return [12];
      return [7, 8];
    }
    if (phase === 'ROTATION') {
      if (snapshot.rotationType === 'LL') return [8];
      if (snapshot.rotationType === 'RR') return [9];
      if (snapshot.rotationType === 'LR') return [10, 11];
      if (snapshot.rotationType === 'RL') return [12, 13];
    }
    return [14];
  }
  if (treeType === 'BST') {
    if (phase === 'BEFORE') return [1];
    if (phase === 'BST_INSERT') return [2, 3, 4, 6];
    if (phase === 'SKEWED') return [8];
    return [8];
  }
  if (treeType === 'RED_BLACK') {
    if (phase === 'BEFORE') return [1];
    if (phase === 'BST_INSERT') return [2];
    if (phase === 'UNBALANCED') return [3, 4, 7];
    if (phase === 'ROTATION') {
      if (snapshot.rotationType === 'RECOLOR') return [5, 6, 11];
      if (snapshot.rotationStep === '1 / 2') return [8];
      return [9, 10];
    }
    return [11];
  }
  if (treeType === 'B_TREE') {
    if (phase === 'BEFORE') return [1, 2];
    if (phase === 'BTREE_INSERT') return [3];
    if (phase === 'UNBALANCED') return [4, 5];
    if (phase === 'ROTATION') return [6, 7, 8];
    return [1];
  }
  // B_PLUS
  if (phase === 'BEFORE') return [1, 2];
  if (phase === 'BTREE_INSERT') return [3];
  if (phase === 'UNBALANCED') return [4];
  if (phase === 'ROTATION') return [5, 6, 7, 8];
  return [1];
}

export function findDefinition(catalog: TreeDefinition[], type: TreeType): TreeDefinition {
  return catalog.find((item) => item.id === type) ?? FALLBACK_CATALOG[0];
}
