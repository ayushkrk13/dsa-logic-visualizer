import type { DsaStepFrame, ProgrammingLanguage } from '../types';

const allLang = (lines: number[]): Record<ProgrammingLanguage, number[]> => ({
  python: lines,
  java: lines,
  cpp: lines,
  javascript: lines,
});

const parseNums = (raw: string, fallback: number[]): number[] => {
  const nums = raw
    .split(/[\s,]+/)
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n));
  return nums.length > 0 ? nums.slice(0, 10) : fallback;
};

export function generateHeapSteps(raw: string): DsaStepFrame[] {
  const vals = parseNums(raw, [18, 7, 25, 3, 12, 30, 5]).slice(0, 9);
  const heap: number[] = [];
  const frames: DsaStepFrame[] = [{
    index: 0,
    title: 'EMPTY MIN-HEAP ARRAY',
    explanation: 'A binary heap lives inside a plain array: parent(i) = (i - 1) / 2.',
    activeLines: allLang([1]),
    variables: [{ name: 'heap', value: '[]' }],
    visual: { kind: 'heap', heapArray: [] },
  }];

  for (const val of vals) {
    heap.push(val);
    let i = heap.length - 1;
    frames.push({
      index: frames.length,
      title: `APPEND ${val} AT INDEX ${i}`,
      explanation: `Added ${val} at the next complete-tree slot (index ${i}). Now check parent!`,
      activeLines: allLang([2, 3]),
      variables: [{ name: 'val', value: String(val) }, { name: 'i', value: String(i) }],
      visual: { kind: 'heap', heapArray: [...heap], activeIndices: [i] },
    });
    while (i > 0 && heap[Math.floor((i - 1) / 2)] > heap[i]) {
      const p = Math.floor((i - 1) / 2);
      [heap[i], heap[p]] = [heap[p], heap[i]];
      frames.push({
        index: frames.length,
        title: `SIFT UP: SWAP ${heap[p]} ↔ ${heap[i]}`,
        explanation: `${heap[p]} < parent ${heap[i]}, so sift ${heap[p]} upward to restore Min-Heap invariant!`,
        activeLines: allLang([4, 5, 6, 7]),
        variables: [{ name: 'i', value: String(p) }, { name: 'minRoot', value: String(heap[0]) }],
        visual: { kind: 'heap', heapArray: [...heap], activeIndices: [p], swappedIndices: [i, p] },
        badge: 'SIFT UP',
      });
      i = p;
    }
  }
  return frames;
}

export function generateTrieSteps(raw: string): DsaStepFrame[] {
  const [wordsPart, prefixPart] = raw.split('|');
  const words = (wordsPart ?? 'cat, car, cart, dog, dot')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 6);
  const query = (prefixPart ?? 'car').trim().toLowerCase();
  const inserted: string[] = [];
  const frames: DsaStepFrame[] = [];

  for (const w of words) {
    inserted.push(w);
    frames.push({
      index: frames.length,
      title: `INSERT "${w}" INTO TRIE`,
      explanation: `Walked ${w.length} character edges (${w.split('').join(' → ')}) and marked \`is_end = True\`.`,
      activeLines: allLang([1, 2, 3, 5, 7]),
      variables: [{ name: 'word', value: w }, { name: 'words', value: String(inserted.length) }],
      visual: { kind: 'trie', trieWords: inserted.map((item) => ({ prefix: item, active: item === w })) },
    });
  }

  const matches = inserted.filter((w) => w.startsWith(query));
  frames.push({
    index: frames.length,
    title: `PREFIX LOOKUP "${query}" → ${matches.length} MATCH(ES)`,
    explanation: `Traversed "${query}" in O(${query.length}) steps! Matching words: ${matches.join(', ') || 'none'}.`,
    activeLines: allLang([3, 6]),
    variables: [{ name: 'prefix', value: query }, { name: 'matches', value: matches.join(', ') || 'none' }],
    visual: {
      kind: 'trie',
      trieWords: inserted.map((item) => ({ prefix: item, found: item.startsWith(query) })),
    },
    badge: `${matches.length} HITS`,
  });
  return frames;
}

export function generateGraphTraversalSteps(raw: string): DsaStepFrame[] {
  const mode = raw.trim().toUpperCase() === 'DFS' ? 'DFS' : 'BFS';
  const baseNodes = [
    { id: 'A', x: 110, y: 120 },
    { id: 'B', x: 240, y: 55 },
    { id: 'C', x: 240, y: 185 },
    { id: 'D', x: 390, y: 55 },
    { id: 'E', x: 390, y: 185 },
    { id: 'F', x: 520, y: 120 },
  ];
  const edges = [
    { from: 'A', to: 'B' },
    { from: 'A', to: 'C' },
    { from: 'B', to: 'D' },
    { from: 'C', to: 'E' },
    { from: 'D', to: 'F' },
    { from: 'E', to: 'F' },
    { from: 'B', to: 'C' },
  ];
  const adj: Record<string, string[]> = {
    A: ['B', 'C'],
    B: ['A', 'D', 'C'],
    C: ['A', 'B', 'E'],
    D: ['B', 'F'],
    E: ['C', 'F'],
    F: ['D', 'E'],
  };

  const frames: DsaStepFrame[] = [];
  const visited = new Set<string>(['A']);
  const frontier: string[] = ['A'];
  const order: string[] = [];

  frames.push({
    index: 0,
    title: `START ${mode} AT NODE A`,
    explanation: mode === 'BFS'
      ? 'Initialize FIFO Queue with [A] and mark A visited immediately.'
      : 'Initialize LIFO Stack with [A] to dive deep along one path first.',
    activeLines: allLang([1, 2]),
    variables: [{ name: mode === 'BFS' ? 'queue' : 'stack', value: '[A]' }],
    visual: {
      kind: 'graph-traversal',
      graph: {
        nodes: baseNodes.map((n) => ({ ...n, visited: visited.has(n.id), current: n.id === 'A' })),
        edges,
        auxiliaryLabel: mode === 'BFS' ? 'QUEUE (FIFO)' : 'STACK (LIFO)',
        auxiliaryItems: [...frontier],
      },
    },
  });

  while (frontier.length > 0) {
    const curr = mode === 'BFS' ? frontier.shift()! : frontier.pop()!;
    order.push(curr);
    for (const nei of adj[curr]) {
      if (!visited.has(nei)) {
        visited.add(nei);
        frontier.push(nei);
      }
    }
    frames.push({
      index: frames.length,
      title: `VISIT ${curr} · ORDER: ${order.join(' → ')}`,
      explanation: `Popped ${curr} and pushed unvisited neighbors onto ${mode === 'BFS' ? 'Queue' : 'Stack'}.`,
      activeLines: allLang([3, 4, 5, 6, 7]),
      variables: [
        { name: 'curr', value: curr },
        { name: mode === 'BFS' ? 'queue' : 'stack', value: `[${frontier.join(', ')}]` },
        { name: 'visited', value: order.join(' → ') },
      ],
      visual: {
        kind: 'graph-traversal',
        graph: {
          nodes: baseNodes.map((n) => ({ ...n, visited: visited.has(n.id), current: n.id === curr })),
          edges: edges.map((e) => ({ ...e, active: e.from === curr || e.to === curr })),
          auxiliaryLabel: mode === 'BFS' ? 'QUEUE (FIFO)' : 'STACK (LIFO)',
          auxiliaryItems: [...frontier],
        },
      },
      badge: `VISIT ${curr}`,
    });
  }
  return frames;
}

export function generateDijkstraSteps(raw = 'A'): DsaStepFrame[] {
  const validNodes = ['A', 'B', 'C', 'D', 'E', 'F'];
  const srcInput = raw.trim().toUpperCase().charAt(0);
  const src = validNodes.includes(srcInput) ? srcInput : 'A';
  const baseNodes = [
    { id: 'A', x: 95, y: 120 },
    { id: 'B', x: 240, y: 50 },
    { id: 'C', x: 240, y: 190 },
    { id: 'D', x: 400, y: 50 },
    { id: 'E', x: 400, y: 190 },
    { id: 'F', x: 530, y: 120 },
  ];
  const edges = [
    { from: 'A', to: 'B', weight: 4 },
    { from: 'A', to: 'C', weight: 2 },
    { from: 'C', to: 'B', weight: 1 },
    { from: 'B', to: 'D', weight: 5 },
    { from: 'C', to: 'E', weight: 8 },
    { from: 'D', to: 'E', weight: 2 },
    { from: 'D', to: 'F', weight: 6 },
    { from: 'E', to: 'F', weight: 3 },
  ];
  const adj: Record<string, { to: string; w: number }[]> = {
    A: [{ to: 'B', w: 4 }, { to: 'C', w: 2 }],
    B: [{ to: 'D', w: 5 }, { to: 'A', w: 4 }],
    C: [{ to: 'B', w: 1 }, { to: 'E', w: 8 }, { to: 'A', w: 2 }],
    D: [{ to: 'E', w: 2 }, { to: 'F', w: 6 }, { to: 'B', w: 5 }],
    E: [{ to: 'F', w: 3 }, { to: 'C', w: 8 }, { to: 'D', w: 2 }],
    F: [{ to: 'D', w: 6 }, { to: 'E', w: 3 }],
  };

  const dist: Record<string, number> = { A: Infinity, B: Infinity, C: Infinity, D: Infinity, E: Infinity, F: Infinity };
  dist[src] = 0;
  const settled = new Set<string>();
  const pq: [number, string][] = [[0, src]];
  const frames: DsaStepFrame[] = [];

  const snap = (curr?: string, activeEdge?: [string, string]) => ({
    kind: 'graph-dijkstra' as const,
    graph: {
      nodes: baseNodes.map((n) => ({
        ...n,
        dist: dist[n.id] === Infinity ? '∞' : String(dist[n.id]),
        visited: settled.has(n.id),
        current: n.id === curr,
      })),
      edges: edges.map((e) => ({
        ...e,
        directed: false,
        active: Boolean(
          activeEdge &&
          ((e.from === activeEdge[0] && e.to === activeEdge[1]) ||
            (e.from === activeEdge[1] && e.to === activeEdge[0]))
        ),
      })),
      auxiliaryLabel: `DISTANCES FROM ${src}`,
      auxiliaryItems: Object.entries(dist).map(([k, v]) => `${k}:${v === Infinity ? '∞' : v}`),
    },
  });

  frames.push({
    index: 0,
    title: `INIT dist[${src}]=0, OTHERS=∞`,
    explanation: `Push (0, ${src}) into the Min-Heap priority queue.`,
    activeLines: allLang([1, 2, 3]),
    variables: [{ name: 'src', value: src }, { name: 'pq', value: `[(0, ${src})]` }],
    visual: snap(src),
  });

  while (pq.length > 0) {
    pq.sort((a, b) => a[0] - b[0]);
    const [d, u] = pq.shift()!;
    if (d > dist[u]) continue;
    settled.add(u);
    frames.push({
      index: frames.length,
      title: `SETTLE NODE ${u} (dist=${d})`,
      explanation: `Popped minimum (${d}, ${u}) from heap — shortest path to ${u} is now locked!`,
      activeLines: allLang([5, 6]),
      variables: [{ name: 'u', value: u }, { name: 'dist[u]', value: String(d) }],
      visual: snap(u),
      badge: `LOCK ${u}=${d}`,
    });

    for (const { to: v, w } of adj[u]) {
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        pq.push([dist[v], v]);
        frames.push({
          index: frames.length,
          title: `RELAX ${u} → ${v} (NEW dist[${v}] = ${dist[v]})`,
          explanation: `${dist[u]} + ${w} = ${dist[v]} beats previous distance! Updated dist[${v}] and pushed to heap.`,
          activeLines: allLang([7, 8, 9]),
          variables: [{ name: 'edge', value: `${u}→${v} (${w})` }, { name: `dist[${v}]`, value: String(dist[v]) }],
          visual: snap(u, [u, v]),
          badge: 'RELAX',
        });
      }
    }
  }
  return frames;
}

export function generateDsuSteps(raw: string): DsaStepFrame[] {
  const pairs = raw.split(',').map((s) => s.trim()).filter(Boolean);
  const parent = [0, 1, 2, 3, 4, 5];
  const rank = [0, 0, 0, 0, 0, 0];
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const frames: DsaStepFrame[] = [{
    index: 0,
    title: 'INIT 6 DISJOINT SETS (0..5)',
    explanation: 'Every node starts as its own parent: `parent[i] = i`, `rank[i] = 0`.',
    activeLines: allLang([1]),
    variables: [{ name: 'parent', value: `[${parent.join(',')}]` }],
    visual: { kind: 'union-find', dsu: { parent: [...parent], rank: [...rank] } },
  }];

  for (const p of pairs) {
    const [aStr, bStr] = p.split('-');
    const a = Number(aStr);
    const b = Number(bStr);
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || a > 5 || b < 0 || b > 5) continue;
    let ra = find(a);
    let rb = find(b);
    if (ra === rb) {
      frames.push({
        index: frames.length,
        title: `UNION(${a}, ${b}) → ALREADY CONNECTED (CYCLE!)`,
        explanation: `find(${a}) == find(${b}) == ${ra}! Adding edge ${a}-${b} would form a cycle (skipped in Kruskal MST).`,
        activeLines: allLang([5, 6, 7]),
        variables: [{ name: 'root', value: String(ra) }],
        visual: { kind: 'union-find', dsu: { parent: [...parent], rank: [...rank], activePair: [a, b] } },
        badge: 'CYCLE',
      });
    } else {
      if (rank[ra] < rank[rb]) [ra, rb] = [rb, ra];
      parent[rb] = ra;
      if (rank[ra] === rank[rb]) rank[ra]++;
      frames.push({
        index: frames.length,
        title: `UNION(${a}, ${b}) → MERGED UNDER ROOT ${ra}`,
        explanation: `Attached smaller-rank tree ${rb} under root ${ra}. Path compression flattens future lookups!`,
        activeLines: allLang([8, 9, 10]),
        variables: [{ name: 'parent', value: `[${parent.join(',')}]` }, { name: 'rank', value: `[${rank.join(',')}]` }],
        visual: { kind: 'union-find', dsu: { parent: [...parent], rank: [...rank], activePair: [a, b] } },
        badge: 'MERGED',
      });
    }
  }
  const groups = new Map<number, number[]>();
  for (let i = 0; i < parent.length; i++) {
    const r = find(i);
    if (!groups.has(r)) groups.set(r, []);
    groups.get(r)!.push(i);
  }
  const summary = [...groups.values()].map((g) => `{${g.join(',')}}`).join(' · ');
  frames.push({
    index: frames.length,
    title: `DONE · ${groups.size} CONNECTED COMPONENT(S)`,
    explanation: `Final disjoint sets after path compression: ${summary}.`,
    activeLines: allLang([1, 4]),
    variables: [{ name: 'components', value: String(groups.size) }],
    visual: { kind: 'union-find', dsu: { parent: [...parent], rank: [...rank] } },
    badge: `${groups.size} SETS`,
  });
  return frames;
}

export function generateGreedySteps(raw: string): DsaStepFrame[] {
  const parsed = raw
    .split(',')
    .map((s, idx) => {
      const [st, en] = s.trim().split('-').map(Number);
      return Number.isFinite(st) && Number.isFinite(en) ? { name: `A${idx + 1}`, start: st, end: en, status: 'pending' as const } : null;
    })
    .filter((x): x is { name: string; start: number; end: number; status: 'pending' } => Boolean(x));
  const fallbackIntervals: { name: string; start: number; end: number; status: 'pending' | 'picked' | 'rejected' | 'checking' }[] = [
    { name: 'A1', start: 1, end: 4, status: 'pending' },
    { name: 'A2', start: 3, end: 5, status: 'pending' },
    { name: 'A3', start: 0, end: 6, status: 'pending' },
    { name: 'A4', start: 5, end: 7, status: 'pending' },
    { name: 'A5', start: 8, end: 11, status: 'pending' },
  ];
  const intervals: { name: string; start: number; end: number; status: 'pending' | 'picked' | 'rejected' | 'checking' }[] =
    (parsed.length > 0 ? parsed : fallbackIntervals).sort((a, b) => a.end - b.end);

  const frames: DsaStepFrame[] = [{
    index: 0,
    title: 'SORT BY EARLIEST END TIME',
    explanation: 'Greedy choice: sort activities by finish time so each picked interval leaves maximum room!',
    activeLines: allLang([1, 2, 3]),
    variables: [{ name: 'last_end', value: '-1' }, { name: 'picked', value: '0' }],
    visual: { kind: 'greedy-activity', intervals: intervals.map((x) => ({ ...x })) },
  }];

  let lastEnd = -1;
  let pickedCount = 0;
  for (let i = 0; i < intervals.length; i++) {
    const iv = intervals[i];
    if (iv.start >= lastEnd) {
      iv.status = 'picked';
      lastEnd = iv.end;
      pickedCount++;
      frames.push({
        index: frames.length,
        title: `PICK ${iv.name} [${iv.start}..${iv.end}]`,
        explanation: `${iv.start} ≥ last_end! No overlap — lock in ${iv.name} and update last_end = ${lastEnd}.`,
        activeLines: allLang([4, 5, 6]),
        variables: [{ name: 'last_end', value: String(lastEnd) }, { name: 'picked', value: String(pickedCount) }],
        visual: { kind: 'greedy-activity', intervals: intervals.map((x) => ({ ...x })) },
        badge: 'PICKED',
      });
    } else {
      iv.status = 'rejected';
      frames.push({
        index: frames.length,
        title: `SKIP ${iv.name} [${iv.start}..${iv.end}] (OVERLAP)`,
        explanation: `Starts at ${iv.start} < last_end (${lastEnd}), so it overlaps — skip it.`,
        activeLines: allLang([4, 5]),
        variables: [{ name: 'last_end', value: String(lastEnd) }, { name: 'picked', value: String(pickedCount) }],
        visual: { kind: 'greedy-activity', intervals: intervals.map((x) => ({ ...x })) },
        badge: 'OVERLAP',
      });
    }
  }
  return frames;
}

export function generateKnapsackSteps(raw: string): DsaStepFrame[] {
  const [capPart, itemsPart] = raw.split('|');
  const W = Math.max(3, Math.min(7, Math.round(Number(capPart?.trim() ?? 6) || 6)));
  const items = (itemsPart ?? '1:10, 2:15, 3:40')
    .split(',')
    .map((s) => s.trim().split(':').map(Number))
    .filter(([w, v]) => Number.isFinite(w) && Number.isFinite(v))
    .slice(0, 4);
  const safeItems = items.length > 0 ? items : [[1, 10], [2, 15], [3, 40]];
  const n = safeItems.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0));
  const rowLabels = ['0 items', ...safeItems.map(([w, v], i) => `#${i + 1} (w=${w}, v=${v})`)];
  const colLabels = Array.from({ length: W + 1 }, (_, w) => `w=${w}`);

  const frames: DsaStepFrame[] = [{
    index: 0,
    title: `INIT DP TABLE (${n + 1} × ${W + 1})`,
    explanation: 'Row 0 and Col 0 start at 0 (0 items or 0 capacity yields 0 value).',
    activeLines: allLang([1, 2, 3]),
    variables: [{ name: 'W', value: String(W) }, { name: 'items', value: String(n) }],
    visual: { kind: 'dp-knapsack', dpGrid: { rowLabels, colLabels, cells: dp.map((r) => [...r]) } },
  }];

  for (let i = 1; i <= n; i++) {
    const [wt, val] = safeItems[i - 1];
    for (let w = 1; w <= W; w++) {
      dp[i][w] = dp[i - 1][w];
      const deps: [number, number][] = [[i - 1, w]];
      let took = false;
      if (wt <= w) {
        deps.push([i - 1, w - wt]);
        if (val + dp[i - 1][w - wt] > dp[i][w]) {
          dp[i][w] = val + dp[i - 1][w - wt];
          took = true;
        }
      }
      frames.push({
        index: frames.length,
        title: `dp[${i}][${w}] = ${dp[i][w]} (${took ? 'TAKE' : 'SKIP'})`,
        explanation: wt > w
          ? `Item #${i} weight (${wt}) > ${w}, so inherit skip value dp[${i - 1}][${w}] = ${dp[i][w]}.`
          : took
            ? `Taking item #${i} gives ${val} + dp[${i - 1}][${w - wt}] = ${dp[i][w]}, beating skip (${dp[i - 1][w]})!`
            : `Skipping item #${i} (${dp[i - 1][w]}) beats taking (${val + dp[i - 1][w - wt]}).`,
        activeLines: wt <= w ? allLang([6, 7, 8]) : allLang([6]),
        variables: [{ name: 'i', value: String(i) }, { name: 'w', value: String(w) }, { name: `dp[${i}][${w}]`, value: String(dp[i][w]) }],
        visual: {
          kind: 'dp-knapsack',
          dpGrid: { rowLabels, colLabels, cells: dp.map((r) => [...r]), activeCell: [i, w], dependencyCells: deps },
        },
      });
    }
  }
  frames.push({
    index: frames.length,
    title: `MAX KNAPSACK VALUE = ${dp[n][W]} 🎉`,
    explanation: `Optimal answer sits at dp[${n}][${W}] = ${dp[n][W]} for capacity W=${W}!`,
    activeLines: allLang([9]),
    variables: [{ name: `dp[${n}][${W}]`, value: String(dp[n][W]) }],
    visual: {
      kind: 'dp-knapsack',
      dpGrid: { rowLabels, colLabels, cells: dp.map((r) => [...r]), activeCell: [n, W] },
    },
    badge: `MAX ${dp[n][W]}`,
  });
  return frames;
}

export function generateSegmentTreeSteps(raw: string): DsaStepFrame[] {
  const [arrPart, rangePart] = raw.split('|');
  const arr = parseNums(arrPart ?? '', [2, 5, 1, 4, 9, 3]).slice(0, 8);
  const [qlRaw, qrRaw] = (rangePart ?? '1..4').split('..').map((s) => Number(s.trim()));
  const ql = Math.max(0, Math.min(arr.length - 1, Number.isFinite(qlRaw) ? qlRaw : 1));
  const qr = Math.max(ql, Math.min(arr.length - 1, Number.isFinite(qrRaw) ? qrRaw : 4));

  const tree: number[] = Array(arr.length * 4).fill(0);
  const build = (idx: number, lo: number, hi: number) => {
    if (lo === hi) {
      tree[idx] = arr[lo];
      return;
    }
    const mid = Math.floor((lo + hi) / 2);
    build(2 * idx, lo, mid);
    build(2 * idx + 1, mid + 1, hi);
    tree[idx] = tree[2 * idx] + tree[2 * idx + 1];
  };
  build(1, 0, arr.length - 1);

  const compactTree = tree.slice(1, Math.min(tree.length, 16));
  const frames: DsaStepFrame[] = [{
    index: 0,
    title: `SEGMENT TREE BUILT · QUERY [${ql}..${qr}]`,
    explanation: `Root node tree[1] = ${tree[1]} holds total sum of [0..${arr.length - 1}]. Querying [${ql}..${qr}] in O(log n)!`,
    activeLines: allLang([1]),
    variables: [{ name: 'query', value: `[${ql}..${qr}]` }, { name: 'rootSum', value: String(tree[1]) }],
    visual: { kind: 'segment-tree', array: arr, segmentTree: { values: compactTree, activeIdx: 1, queryRange: [ql, qr] } },
  }];

  const query = (idx: number, lo: number, hi: number): number => {
    if (qr < lo || hi < ql) {
      frames.push({
        index: frames.length,
        title: `NODE [${lo}..${hi}] DISJOINT → 0`,
        explanation: `Segment [${lo}..${hi}] does not overlap query [${ql}..${qr}]. Return 0 immediately!`,
        activeLines: allLang([2]),
        variables: [{ name: 'node', value: `[${lo}..${hi}]` }],
        visual: { kind: 'segment-tree', array: arr, segmentTree: { values: compactTree, activeIdx: idx, queryRange: [ql, qr] } },
      });
      return 0;
    }
    if (ql <= lo && hi <= qr) {
      frames.push({
        index: frames.length,
        title: `FULL COVER [${lo}..${hi}] → +${tree[idx]}`,
        explanation: `Segment [${lo}..${hi}] lies completely inside [${ql}..${qr}]! Return cached sum ${tree[idx]} without going deeper.`,
        activeLines: allLang([3]),
        variables: [{ name: 'covered', value: `[${lo}..${hi}]` }, { name: 'sum', value: String(tree[idx]) }],
        visual: { kind: 'segment-tree', array: arr, segmentTree: { values: compactTree, activeIdx: idx, queryRange: [ql, qr] } },
        badge: `+${tree[idx]}`,
      });
      return tree[idx];
    }
    const mid = Math.floor((lo + hi) / 2);
    frames.push({
      index: frames.length,
      title: `PARTIAL OVERLAP [${lo}..${hi}] → SPLIT AT ${mid}`,
      explanation: `Split [${lo}..${hi}] into left [${lo}..${mid}] and right [${mid + 1}..${hi}].`,
      activeLines: allLang([4, 5]),
      variables: [{ name: 'mid', value: String(mid) }],
      visual: { kind: 'segment-tree', array: arr, segmentTree: { values: compactTree, activeIdx: idx, queryRange: [ql, qr] } },
    });
    return query(2 * idx, lo, mid) + query(2 * idx + 1, mid + 1, hi);
  };

  const total = query(1, 0, arr.length - 1);
  frames.push({
    index: frames.length,
    title: `RANGE SUM [${ql}..${qr}] = ${total}`,
    explanation: `Combined covered segments cleanly in O(log n) → sum = ${total}!`,
    activeLines: allLang([5]),
    variables: [{ name: 'answer', value: String(total) }],
    visual: { kind: 'segment-tree', array: arr, segmentTree: { values: compactTree, queryRange: [ql, qr] } },
    badge: `SUM=${total}`,
  });
  return frames;
}

export function generateKmpSteps(raw: string): DsaStepFrame[] {
  const [textPart, patPart] = raw.split('|');
  const text = (textPart ?? 'ABABDABACDABABCABAB').trim().toUpperCase().slice(0, 22);
  const pat = (patPart ?? 'ABABCABAB').trim().toUpperCase().slice(0, 12);
  const lps = Array(pat.length).fill(0);
  for (let i = 1, len = 0; i < pat.length;) {
    if (pat[i] === pat[len]) {
      lps[i++] = ++len;
    } else if (len > 0) {
      len = lps[len - 1];
    } else {
      lps[i++] = 0;
    }
  }

  const frames: DsaStepFrame[] = [{
    index: 0,
    title: `BUILT LPS TABLE: [${lps.join(', ')}]`,
    explanation: 'Precomputed Longest Prefix Suffix fallback table so text pointer `i` NEVER walks backward!',
    activeLines: allLang([1, 2]),
    variables: [{ name: 'lps', value: `[${lps.join(', ')}]` }],
    visual: { kind: 'kmp', kmpData: { text, pattern: pat, lps, i: 0, j: 0, matchedAt: [] } },
  }];

  let i = 0;
  let j = 0;
  const matchedAt: number[] = [];
  while (i < text.length && frames.length < 36) {
    if (text[i] === pat[j]) {
      i++;
      j++;
      if (j === pat.length) {
        matchedAt.push(i - j);
        frames.push({
          index: frames.length,
          title: `PATTERN FOUND AT INDEX ${i - j}! 🎯`,
          explanation: `Full match ending at text[${i - 1}]! Start index = ${i - j}.`,
          activeLines: allLang([4, 5, 6]),
          variables: [{ name: 'matchAt', value: String(i - j) }],
          visual: { kind: 'kmp', kmpData: { text, pattern: pat, lps, i, j, matchedAt: [...matchedAt] } },
          badge: `MATCH @ ${i - j}`,
        });
        return frames;
      }
      frames.push({
        index: frames.length,
        title: `MATCH '${text[i - 1]}' → i=${i}, j=${j}`,
        explanation: `Characters matched! Advance both text pointer i and pattern pointer j.`,
        activeLines: allLang([4, 5]),
        variables: [{ name: 'i', value: String(i) }, { name: 'j', value: String(j) }],
        visual: { kind: 'kmp', kmpData: { text, pattern: pat, lps, i, j, matchedAt: [...matchedAt] } },
      });
    } else if (j > 0) {
      const nextJ = lps[j - 1];
      frames.push({
        index: frames.length,
        title: `MISMATCH '${text[i]}' ≠ '${pat[j]}' → LPS JUMP j: ${j} → ${nextJ}`,
        explanation: `Instead of restarting at 0, jump j to lps[${j - 1}] = ${nextJ} without moving i backward!`,
        activeLines: allLang([7]),
        variables: [{ name: 'i', value: String(i) }, { name: 'j', value: `${j} → ${nextJ}` }],
        visual: { kind: 'kmp', kmpData: { text, pattern: pat, lps, i, j: nextJ, matchedAt: [...matchedAt] } },
        badge: 'LPS JUMP',
      });
      j = nextJ;
    } else {
      i++;
      frames.push({
        index: frames.length,
        title: `MISMATCH AT j=0 → ADVANCE i=${i}`,
        explanation: `j is 0 so no prefix fallback exists; move text pointer i forward.`,
        activeLines: allLang([8]),
        variables: [{ name: 'i', value: String(i) }, { name: 'j', value: '0' }],
        visual: { kind: 'kmp', kmpData: { text, pattern: pat, lps, i, j, matchedAt: [...matchedAt] } },
      });
    }
  }
  if (matchedAt.length === 0) {
    frames.push({
      index: frames.length,
      title: `PATTERN "${pat}" NOT FOUND (-1)`,
      explanation: `Finished scanning text in O(n + m) without moving pointer i backward — no match found.`,
      activeLines: allLang([8]),
      variables: [{ name: 'result', value: '-1' }, { name: 'i', value: String(i) }],
      visual: { kind: 'kmp', kmpData: { text, pattern: pat, lps, i, j, matchedAt: [] } },
      badge: 'NO MATCH',
    });
  }
  return frames;
}
