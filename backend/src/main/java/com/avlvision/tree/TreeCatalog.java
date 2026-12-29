package com.avlvision.tree;

import java.util.List;

/** Static educational catalog: definitions, formation rules, characteristics, memes, complexities, and examples per tree type. */
public final class TreeCatalog {

    private static final List<TreeDefinitionDto> CATALOG = List.of(
            new TreeDefinitionDto(
                    TreeType.AVL.name(),
                    "AVL Tree",
                    "AVL",
                    "Strict height-balanced BST (|BF| ≤ 1)",
                    "A self-balancing binary search tree invented by Adelson-Velsky and Landis. After every insertion or deletion, each ancestor's balance factor BF = height(left) − height(right) is kept within [-1, +1] via single or double rotations.",
                    List.of(
                            "Ordering: left < node < right at every node.",
                            "Strict invariant: |BF| ≤ 1 across the entire tree.",
                            "Four fixes: LL (Right), RR (Left), LR (Left→Right), RL (Right→Left).",
                            "Insertion orders stay permanently attached to their original nodes."
                    ),
                    "O(log n)",
                    "O(log n)",
                    "O(log n)",
                    "Lookup-heavy in-memory indexes needing minimal tree height.",
                    false,
                    false,
                    true,
                    List.of(
                            new TreeExampleDto("LL", "Right Rotation", List.of(30, 20, 10),
                                    "Left-left imbalance at 30 fixed by one right rotation."),
                            new TreeExampleDto("RR", "Left Rotation", List.of(10, 20, 30),
                                    "Right-right imbalance at 10 fixed by one left rotation."),
                            new TreeExampleDto("LR", "Left → Right", List.of(30, 10, 20),
                                    "Inner zig-zag: rotate left at 10, then right at 30."),
                            new TreeExampleDto("RL", "Right → Left", List.of(10, 30, 20),
                                    "Inner zig-zag: rotate right at 30, then left at 10."),
                            new TreeExampleDto("MIX", "Mixed Sequence", List.of(21, 26, 30, 9, 4, 14),
                                    "Multiple insertions showing RR and LR rotations with permanent #orders.")
                    ),
                    "⚖️",
                    "Think of a perfectionist gymnast on a tightrope: if one side leans even 2 levels heavier than the other, they instantly do a spin (rotation) to snap back to harmony!",
                    "AVL Tree when |BF| hits 2: 'Excuse me sir, that's illegal. Prepare to be rotated 🌀😤'",
                    "≤ 1.44 log₂(n)",
                    "Insert: ≤ 2 rotations · Delete: up to O(log n)",
                    "Stores height + 2 child pointers per node",
                    List.of("Fastest lookups among BSTs due to tightest height bound", "Predictable O(log n) worst case for all ops"),
                    List.of("Deletions may cascade multiple rotations up to root", "Extra integer height field per node")
            ),
            new TreeDefinitionDto(
                    TreeType.BST.name(),
                    "Binary Search Tree",
                    "BST",
                    "Ordered binary tree with no automatic balancing",
                    "The foundational ordered binary tree: every key in the left subtree is smaller than the node, and every key in the right subtree is larger. Because a plain BST never rotates, its height depends entirely on insertion order.",
                    List.of(
                            "Ordering: left < node < right at every node.",
                            "Zero rotations: newly inserted keys always stay as leaves.",
                            "Balanced insertion order yields ~log₂(n) depth.",
                            "Sorted inputs skew into a chain of height n (O(n) worst case)."
                    ),
                    "O(h) · O(n) worst",
                    "O(h) · O(n) worst",
                    "O(h) · O(n) worst",
                    "Understanding BST ordering and comparing skew vs. self-balancing trees.",
                    false,
                    false,
                    false,
                    List.of(
                            new TreeExampleDto("EVEN", "Balanced Shape", List.of(20, 10, 30, 5, 15, 25, 35),
                                    "Root-first ordering builds a balanced 3-level tree without rotations."),
                            new TreeExampleDto("SKEW-R", "Ascending Skew", List.of(10, 20, 30, 40, 50),
                                    "Sorted values degenerate into a right-leaning chain (height 5)."),
                            new TreeExampleDto("SKEW-L", "Descending Skew", List.of(50, 40, 30, 20, 10),
                                    "Descending values skew left — switch to AVL to contrast!"),
                            new TreeExampleDto("MIX", "Unrotated Mix", List.of(21, 26, 30, 9, 4, 14),
                                    "Notice |BF| > 1 nodes stay unrotated unlike in AVL.")
                    ),
                    "🌿",
                    "Like a game of Higher-or-Lower: smaller numbers go left, bigger numbers go right. Nobody cleans up the room afterward, so sorted inputs make a giant leaning tower!",
                    "Me: inserts [1, 2, 3, 4, 5] into a plain BST. BST: 'Look at me. I am a Linked List now. 😎➡️'",
                    "log₂(n) best · n worst (skewed)",
                    "0 rotations (never rebalances)",
                    "Minimal: value + left + right pointers",
                    List.of("Dead simple to implement and reason about", "Zero rebalancing overhead on random data"),
                    List.of("Degrades to O(n) linked list on sorted data", "No worst-case height guarantee")
            ),
            new TreeDefinitionDto(
                    TreeType.RED_BLACK.name(),
                    "Red-Black Tree",
                    "RED-BLACK",
                    "Color-balanced BST with O(log n) worst-case height",
                    "A self-balancing BST where every node is colored RED or BLACK. Instead of enforcing |BF| ≤ 1, it enforces equal black-height on all paths, trading slightly taller worst-case height for fewer rotations on inserts and deletes.",
                    List.of(
                            "Root is always BLACK; null leaves are treated as BLACK.",
                            "No two consecutive RED nodes (RED parent cannot have a RED child).",
                            "Every root-to-null path has the same number of BLACK nodes.",
                            "Violations repair via fast recoloring (RED uncle) or ≤ 2 rotations."
                    ),
                    "O(log n)",
                    "O(log n)",
                    "O(log n)",
                    "Write-heavy ordered maps and sets (Java TreeMap, C++ std::map).",
                    false,
                    true,
                    true,
                    List.of(
                            new TreeExampleDto("COLOR", "Red-Uncle Recolor", List.of(10, 5, 15, 3),
                                    "Inserting 3 causes a Red-Red violation resolved purely by recoloring."),
                            new TreeExampleDto("TRI", "Triangle LR Fix", List.of(30, 10, 20),
                                    "Black uncle + LR triangle triggers a left rotation then right rotation + recolor."),
                            new TreeExampleDto("ASC", "Ascending Growth", List.of(10, 20, 30, 40, 50, 60),
                                    "Sorted inserts stay balanced with alternating recolors and left rotations."),
                            new TreeExampleDto("MIX", "Mixed Sequence", List.of(21, 26, 30, 9, 4, 14),
                                    "Compare final structure and rotation count against AVL.")
                    ),
                    "🔴",
                    "Imagine a strict dress code at a club: the bouncer (root) wears BLACK, two people in RED can never stand parent-to-child, and every exit path passes the exact same number of BLACK guards.",
                    "AVL vs Red-Black: AVL panics and rotates everything. Red-Black calmly says 'Just paint the uncle black, bro 🎨🖤'",
                    "≤ 2 log₂(n + 1)",
                    "Insert: ≤ 2 rotations · Delete: ≤ 3 rotations (O(1) amortized)",
                    "Only 1 color bit per node (+ parent/children)",
                    List.of("Fewer rotations than AVL under heavy insert/delete workloads", "Powers std::map, Java TreeMap, Linux CFS scheduler"),
                    List.of("Slightly taller than AVL, so pure lookups can take a few more hops", "Deletion fixup has multiple subtle symmetry cases")
            ),
            new TreeDefinitionDto(
                    TreeType.B_TREE.name(),
                    "B-Tree (Order 3)",
                    "B-TREE",
                    "Multi-way balanced search tree (2-3 tree, max 2 keys/node)",
                    "A height-balanced multi-way search tree built for disk and page-oriented storage. In Order 3 (a 2-3 tree), each node holds 1–2 sorted keys and up to 3 children. When a node overflows (3 keys), it splits and promotes its median key upward.",
                    List.of(
                            "Order m = 3: max 2 keys (3 children) per node; min 1 key for non-roots.",
                            "Keys inside each node stay sorted; children partition key ranges.",
                            "Overflow (3 keys) splits the node and promotes the middle key up.",
                            "All leaf nodes always sit at the exact same depth."
                    ),
                    "O(log n)",
                    "O(log n)",
                    "O(log n)",
                    "File systems and storage engines minimizing disk block reads.",
                    true,
                    false,
                    false,
                    List.of(
                            new TreeExampleDto("SPLIT", "Root Split", List.of(10, 20, 30),
                                    "3rd key overflows the root: median 20 rises to form a 2-level tree."),
                            new TreeExampleDto("GROW", "Cascading Splits", List.of(10, 20, 30, 40, 50, 60, 70),
                                    "Watch splits propagate upward to form a 3-level B-Tree."),
                            new TreeExampleDto("MIX", "Multi-Way Mix", List.of(21, 26, 30, 9, 4, 14),
                                    "Non-sequential keys sorted inside multi-key blocks."),
                            new TreeExampleDto("DEL", "Borrow / Merge Ready", List.of(10, 20, 30, 40, 50),
                                    "Build this, then delete 10 or 40 to watch key borrowing and merging.")
                    ),
                    "📦",
                    "Like wide filing cabinets instead of skinny folders: pack multiple keys into one disk page so you find data in 3–4 disk reads out of millions of records!",
                    "Binary trees: 'Let's take 30 stairs down.' B-Tree: 'I brought a wide elevator. 3 floors, take it or leave it 🛗📦'",
                    "O(log_m n) — ultra-shallow!",
                    "Split / Borrow / Merge along root-to-leaf path",
                    "Contiguous multi-key blocks aligned to disk/cache pages",
                    List.of("Minimizes slow disk/SSD I/O via high branching factor", "Always perfectly height-balanced across every leaf"),
                    List.of("Data scattered across internal & leaf nodes slows range scans", "More complex node split/merge logic than binary trees")
            ),
            new TreeDefinitionDto(
                    TreeType.B_PLUS.name(),
                    "B+ Tree (Order 3)",
                    "B+ TREE",
                    "Indexed multi-way tree with linked leaves for range scans",
                    "A database-optimized extension of the B-Tree. Internal nodes hold separator/routing keys only, ALL actual data records live in the bottom leaf layer, and leaves are linked left-to-right (→) for instant range scans.",
                    List.of(
                            "Internal nodes store routing keys only (marked as router blocks).",
                            "Every inserted data key and permanent #order lives in a leaf node.",
                            "Leaf split COPIES the separator key up (value stays in the right leaf).",
                            "Leaves form a linked list (→) for fast ordered & range traversal."
                    ),
                    "O(log n)",
                    "O(log n)",
                    "O(log n)",
                    "Database indexes (MySQL InnoDB, PostgreSQL) and range queries.",
                    true,
                    false,
                    false,
                    List.of(
                            new TreeExampleDto("COPY", "Leaf Split & Copy", List.of(10, 20, 30),
                                    "Splitting [10,20,30] keeps 20 in the right leaf AND copies 20 up as a router."),
                            new TreeExampleDto("CHAIN", "Linked Leaf Chain", List.of(10, 20, 30, 40, 50, 60, 70),
                                    "Builds a 3-level B+ index with linked leaf blocks along the bottom."),
                            new TreeExampleDto("MIX", "Mixed Routing", List.of(21, 26, 30, 9, 4, 14),
                                    "See how data keys settle into sorted, linked leaves."),
                            new TreeExampleDto("DEL", "Leaf Underflow Setup", List.of(5, 10, 15, 20, 25, 30),
                                    "Build this, then delete 5 or 20 to see leaf borrow/merge & router updates.")
                    ),
                    "🗄️",
                    "Think of a book's Table of Contents (internal routers) pointing down to actual chapters laid side-by-side at the bottom. Want pages 20–50? Jump to 20 and follow the arrows →!",
                    "SQL: `SELECT * WHERE id BETWEEN 100 AND 5000`. B+ Tree: 'Hold my linked-leaf pointers, I got this in one horizontal sprint 🏃‍♂️💨'",
                    "O(log_m n) — fattest internal fan-out",
                    "Leaf splits copy separator up; leaf chains stay linked",
                    "Routers hold keys only → huge fan-out; leaves store data + next ptr",
                    List.of("Blazingly fast range queries via sequential linked leaves", "Higher fan-out in internal nodes than standard B-Tree"),
                    List.of("Even root hits must travel all the way down to a leaf", "Duplicate separator keys exist in internal routing layer")
            )
    );

    private TreeCatalog() {
    }

    public static List<TreeDefinitionDto> all() {
        return CATALOG;
    }

    public static TreeDefinitionDto get(TreeType type) {
        return CATALOG.stream()
                .filter(d -> d.id().equals(type.name()))
                .findFirst()
                .orElseThrow();
    }
}
