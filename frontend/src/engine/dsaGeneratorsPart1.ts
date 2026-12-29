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
  return nums.length > 0 ? nums.slice(0, 12) : fallback;
};

export function generateComplexitySteps(raw: string): DsaStepFrame[] {
  const n = Math.max(4, Math.min(64, Math.round(Number(raw.trim()) || 16)));
  const logN = Math.max(1, Math.ceil(Math.log2(n)));
  return [
    {
      index: 0,
      title: `O(1) CONSTANT · n=${n}`,
      explanation: 'Direct array index or hash lookup does 1 unit of work regardless of n!',
      activeLines: allLang([2]),
      variables: [{ name: 'n', value: String(n) }, { name: 'O(1)', value: '1 op' }],
      visual: { kind: 'complexity-plot', complexityCurves: { n } },
      badge: 'FASTEST',
    },
    {
      index: 1,
      title: `O(log n) LOGARITHMIC · ~${logN} ops`,
      explanation: `Binary search & AVL height cut n=${n} in half each step → only ${logN} operations!`,
      activeLines: allLang([3]),
      variables: [{ name: 'n', value: String(n) }, { name: 'O(log n)', value: `${logN} ops` }],
      visual: { kind: 'complexity-plot', complexityCurves: { n } },
      badge: 'BALANCED',
    },
    {
      index: 2,
      title: `O(n) LINEAR · ${n} ops`,
      explanation: `Single loop visits every item once (${n} ops). Master Theorem Case: f(n) dominates leaves!`,
      activeLines: allLang([4]),
      variables: [{ name: 'n', value: String(n) }, { name: 'O(n)', value: `${n} ops` }],
      visual: { kind: 'complexity-plot', complexityCurves: { n } },
      badge: 'SINGLE PASS',
    },
    {
      index: 3,
      title: `O(n²) QUADRATIC · ${n * n} ops`,
      explanation: `Nested loops run ${n} × ${n} = ${n * n} ops! That is ${Math.round((n * n) / logN)}× slower than O(log n).`,
      activeLines: allLang([5, 6, 7]),
      variables: [{ name: 'n', value: String(n) }, { name: 'O(n²)', value: `${n * n} ops` }],
      visual: { kind: 'complexity-plot', complexityCurves: { n } },
      badge: 'WATCH OUT',
    },
  ];
}

export function generateBitmaskSteps(raw: string): DsaStepFrame[] {
  let x = Math.max(1, Math.min(255, Math.round(Number(raw.trim()) || 13)));
  const frames: DsaStepFrame[] = [];
  const toBits = (val: number) =>
    Array.from({ length: 8 }, (_, idx) => {
      const bitPos = 7 - idx;
      return { label: `2^${bitPos}`, value: (val >> bitPos) & 1 };
    });

  let count = 0;
  frames.push({
    index: 0,
    title: `START x = ${x} (${x.toString(2).padStart(8, '0')})`,
    explanation: 'Brian Kernighan’s trick: `x & (x - 1)` strips ONLY the lowest 1-bit in O(1)!',
    activeLines: allLang([1, 2]),
    variables: [{ name: 'x', value: `${x} (${x.toString(2)})` }, { name: 'count', value: '0' }],
    visual: { kind: 'bitmask', bits: toBits(x) },
  });

  while (x > 0) {
    const next = x & (x - 1);
    frames.push({
      index: frames.length,
      title: `STRIP LOWEST SET BIT: ${x} & ${x - 1} = ${next}`,
      explanation: `x - 1 flips the rightmost 1-bit to 0 and trailing 0s to 1s. Bitwise AND cancels the lowest set bit!`,
      activeLines: allLang([3, 4]),
      variables: [
        { name: 'x', value: x.toString(2).padStart(8, '0') },
        { name: 'x - 1', value: (x - 1).toString(2).padStart(8, '0') },
        { name: 'x & (x-1)', value: String(next) },
      ],
      visual: { kind: 'bitmask', bits: toBits(next) },
      badge: 'AND MASK',
    });
    x = next;
    count++;
    frames.push({
      index: frames.length,
      title: `UPDATE count = ${count}`,
      explanation: `Increment set-bit counter to ${count}. Remaining value x = ${x}.`,
      activeLines: allLang([5, 6]),
      variables: [{ name: 'x', value: String(x) }, { name: 'count', value: String(count) }],
      visual: { kind: 'bitmask', bits: toBits(x) },
    });
  }

  frames.push({
    index: frames.length,
    title: `DONE · ${count} SET BITS`,
    explanation: `x reached 0! Loop ran exactly ${count} times (number of 1-bits), not 8 times.`,
    activeLines: allLang([7]),
    variables: [{ name: 'result', value: String(count) }],
    visual: { kind: 'bitmask', bits: toBits(0) },
    badge: 'O(popcount)',
  });
  return frames;
}

export function generateTwoPointersSteps(raw: string): DsaStepFrame[] {
  const [arrPart, targetPart] = raw.split('|');
  const original = parseNums(arrPart ?? '', [2, 5, 8, 11, 14, 18]);
  const arr = [...original].sort((a, b) => a - b);
  const wasSorted = original.every((v, i) => v === arr[i]);
  const target = targetPart !== undefined && Number.isFinite(Number(targetPart.trim()))
    ? Number(targetPart.trim())
    : 19;
  const frames: DsaStepFrame[] = [];
  let left = 0;
  let right = arr.length - 1;

  frames.push({
    index: 0,
    title: `INIT LEFT=0, RIGHT=${right} · TARGET=${target}`,
    explanation: wasSorted
      ? 'Place Left at the smallest item and Right at the largest item.'
      : `Two Pointers requires sorted order — auto-sorted input to [${arr.join(', ')}] first!`,
    activeLines: allLang([1, 2]),
    variables: [{ name: 'left', value: '0' }, { name: 'right', value: String(right) }, { name: 'target', value: String(target) }],
    visual: { kind: 'two-pointers', array: arr, pointers: [{ label: 'L', index: left, color: 'red' }, { label: 'R', index: right, color: 'white' }] },
  });

  while (left < right) {
    const curr = arr[left] + arr[right];
    const ptrs = [{ label: 'L', index: left, color: 'red' as const }, { label: 'R', index: right, color: 'white' as const }];
    if (curr === target) {
      frames.push({
        index: frames.length,
        title: `MATCH! ${arr[left]} + ${arr[right]} = ${target}`,
        explanation: `Found target sum at indices [${left}, ${right}] in linear O(n) time!`,
        activeLines: allLang([4, 5]),
        variables: [{ name: 'curr', value: String(curr) }, { name: 'ans', value: `[${left}, ${right}]` }],
        visual: { kind: 'two-pointers', array: arr, pointers: ptrs, sortedIndices: [left, right] },
        badge: 'FOUND',
      });
      return frames;
    }
    if (curr < target) {
      frames.push({
        index: frames.length,
        title: `${arr[left]} + ${arr[right]} = ${curr} < ${target} → MOVE LEFT`,
        explanation: `Sum ${curr} is too small, so slide Left forward to get a larger number.`,
        activeLines: allLang([4, 6]),
        variables: [{ name: 'curr', value: String(curr) }, { name: 'left', value: `${left} → ${left + 1}` }],
        visual: { kind: 'two-pointers', array: arr, pointers: ptrs, activeIndices: [left, right] },
      });
      left++;
    } else {
      frames.push({
        index: frames.length,
        title: `${arr[left]} + ${arr[right]} = ${curr} > ${target} → MOVE RIGHT`,
        explanation: `Sum ${curr} is too big, so slide Right backward to shrink the sum.`,
        activeLines: allLang([4, 7]),
        variables: [{ name: 'curr', value: String(curr) }, { name: 'right', value: `${right} → ${right - 1}` }],
        visual: { kind: 'two-pointers', array: arr, pointers: ptrs, activeIndices: [left, right] },
      });
      right--;
    }
  }

  frames.push({
    index: frames.length,
    title: 'POINTERS CROSSED · NO PAIR FOUND',
    explanation: `Left (${left}) met Right (${right}) without hitting ${target}. Returning [-1, -1].`,
    activeLines: allLang([8]),
    variables: [{ name: 'result', value: '[-1, -1]' }],
    visual: { kind: 'two-pointers', array: arr, pointers: [] },
    badge: 'DONE',
  });
  return frames;
}

export function generateKadaneSteps(raw: string): DsaStepFrame[] {
  const arr = parseNums(raw, [-2, 1, -3, 4, -1, 2, 1, -5, 4]);
  let curr = arr[0];
  let best = arr[0];
  let winStart = 0;
  let bestRange: [number, number] = [0, 0];

  const frames: DsaStepFrame[] = [{
    index: 0,
    title: `INIT curr=${curr}, best=${best}`,
    explanation: 'Start both current streak and best max at nums[0] (handles all-negative arrays safely!).',
    activeLines: allLang([1, 2]),
    variables: [{ name: 'curr', value: String(curr) }, { name: 'best', value: String(best) }],
    visual: { kind: 'kadane', array: arr, activeIndices: [0], windowRange: [0, 0] },
  }];

  for (let i = 1; i < arr.length; i++) {
    const x = arr[i];
    if (x > curr + x) {
      curr = x;
      winStart = i;
    } else {
      curr = curr + x;
    }
    if (curr > best) {
      best = curr;
      bestRange = [winStart, i];
    }
    frames.push({
      index: frames.length,
      title: `i=${i} (x=${x}) → curr=${curr}, best=${best}`,
      explanation: x === curr && winStart === i
        ? `Previous streak dragged us down! Reset subarray to start fresh at ${x}.`
        : `Extending streak gives ${curr}. Best subarray so far sums to ${best}.`,
      activeLines: allLang([3, 4, 5]),
      variables: [
        { name: 'x', value: String(x) },
        { name: 'curr', value: String(curr) },
        { name: 'best', value: String(best) },
      ],
      visual: {
        kind: 'kadane',
        array: arr,
        activeIndices: [i],
        windowRange: [winStart, i],
        sortedIndices: Array.from({ length: bestRange[1] - bestRange[0] + 1 }, (_, k) => bestRange[0] + k),
      },
    });
  }

  frames.push({
    index: frames.length,
    title: `MAX SUBARRAY SUM = ${best}`,
    explanation: `Done in one O(n) pass! Winning window is indices [${bestRange[0]}..${bestRange[1]}].`,
    activeLines: allLang([6]),
    variables: [{ name: 'best', value: String(best) }],
    visual: { kind: 'kadane', array: arr, windowRange: bestRange },
    badge: `MAX ${best}`,
  });
  return frames;
}

export function generateHashingSteps(raw: string): DsaStepFrame[] {
  const keys = parseNums(raw, [12, 19, 26, 5, 33, 14]);
  const buckets: string[][] = Array.from({ length: 7 }, () => []);
  const snap = () => buckets.map((items, index) => ({ index, items: [...items] }));
  const frames: DsaStepFrame[] = [{
    index: 0,
    title: 'EMPTY HASH TABLE (7 BUCKETS)',
    explanation: 'Hash function: bucket = key % 7. Collisions chain together inside the same bucket!',
    activeLines: allLang([1]),
    variables: [{ name: 'size', value: '7' }],
    visual: { kind: 'hashing', buckets: snap() },
  }];

  for (const key of keys) {
    const idx = ((key % 7) + 7) % 7;
    const hadCollision = buckets[idx].length > 0;
    if (!buckets[idx].includes(String(key))) {
      buckets[idx].push(String(key));
    }
    frames.push({
      index: frames.length,
      title: `HASH ${key} % 7 = BUCKET ${idx}${hadCollision ? ' (COLLISION!)' : ''}`,
      explanation: hadCollision
        ? `Bucket ${idx} already holds keys! Separate chaining appends ${key} cleanly to bucket ${idx}.`
        : `Bucket ${idx} is empty — placed ${key} in O(1)!`,
      activeLines: allLang([2, 3, 4, 5]),
      variables: [{ name: 'key', value: String(key) }, { name: 'idx', value: String(idx) }],
      visual: { kind: 'hashing', buckets: snap(), activeIndices: [idx] },
      badge: hadCollision ? 'CHAINED' : 'O(1) HIT',
    });
  }
  return frames;
}

export function generateRecursionSteps(raw: string): DsaStepFrame[] {
  const nums = parseNums(raw, [1, 2, 3]).slice(0, 3);
  const frames: DsaStepFrame[] = [];
  const stack: { title: string; detail: string; active?: boolean }[] = [];
  const res: number[][] = [];

  const dfs = (idx: number, path: number[]) => {
    stack.push({ title: `subsets(idx=${idx})`, detail: `path=[${path.join(',')}]`, active: true });
    frames.push({
      index: frames.length,
      title: `PUSH subsets(idx=${idx}, path=[${path.join(',')}])`,
      explanation: idx === nums.length
        ? `Base case reached! Record subset [${path.join(', ')}] and return up the call stack.`
        : `Explore choices for nums[${idx}] = ${nums[idx]}: first INCLUDE it, then BACKTRACK and SKIP it.`,
      activeLines: idx === nums.length ? allLang([1, 2, 3]) : allLang([1, 4]),
      variables: [
        { name: 'idx', value: String(idx) },
        { name: 'path', value: `[${path.join(', ')}]` },
        { name: 'subsets', value: String(res.length) },
      ],
      visual: { kind: 'recursion-stack', stackFrames: stack.map((f, i) => ({ ...f, active: i === stack.length - 1 })) },
      badge: idx === nums.length ? 'BASE CASE' : 'CALL',
    });

    if (idx === nums.length) {
      res.push([...path]);
      stack.pop();
      return;
    }

    path.push(nums[idx]);
    dfs(idx + 1, path);
    path.pop();

    frames.push({
      index: frames.length,
      title: `BACKTRACK POP ${nums[idx]} · NOW SKIP IT`,
      explanation: `Popped ${nums[idx]} from path so we can explore the branch WITHOUT ${nums[idx]}.`,
      activeLines: allLang([6, 7]),
      variables: [{ name: 'idx', value: String(idx) }, { name: 'path', value: `[${path.join(', ')}]` }],
      visual: { kind: 'recursion-stack', stackFrames: stack.map((f, i) => ({ ...f, active: i === stack.length - 1 })) },
      badge: 'UNDO',
    });
    dfs(idx + 1, path);
    stack.pop();
  };

  dfs(0, []);
  frames.push({
    index: frames.length,
    title: `COMPLETE · GENERATED ${res.length} SUBSETS`,
    explanation: `All ${res.length} subsets (2^${nums.length}) built and call stack emptied cleanly!`,
    activeLines: allLang([1]),
    variables: [{ name: 'total', value: `${res.length} subsets` }],
    visual: { kind: 'recursion-stack', stackFrames: [{ title: 'RESULT', detail: res.map((s) => `[${s.join(',')}]`).join(' '), active: true }] },
    badge: '2^n DONE',
  });
  return frames;
}

export function generateNQueensSteps(raw: string): DsaStepFrame[] {
  const n = Math.max(4, Math.min(5, Math.round(Number(raw.trim()) || 4)));
  const frames: DsaStepFrame[] = [];
  const queens: [number, number][] = [];
  const cols = new Set<number>();
  const d1 = new Set<number>();
  const d2 = new Set<number>();

  const solve = (r: number): boolean => {
    if (r === n) {
      frames.push({
        index: frames.length,
        title: `SOLVED ${n}-QUEENS! 👑`,
        explanation: `Placed all ${n} queens with zero row, column, or diagonal conflicts!`,
        activeLines: allLang([2]),
        variables: [{ name: 'row', value: String(r) }, { name: 'queens', value: String(queens.length) }],
        visual: { kind: 'nqueens', board: { size: n, queens: [...queens] } },
        badge: 'SOLVED',
      });
      return true;
    }
    for (let c = 0; c < n; c++) {
      const clash = cols.has(c) || d1.has(r - c) || d2.has(r + c);
      if (clash) {
        frames.push({
          index: frames.length,
          title: `PRUNE (${r}, ${c}) · CONFLICT`,
          explanation: `Cell (${r}, ${c}) shares a column or diagonal with an existing queen — skip immediately!`,
          activeLines: allLang([3, 4]),
          variables: [{ name: 'try', value: `(${r}, ${c})` }],
          visual: { kind: 'nqueens', board: { size: n, queens: [...queens], trying: [r, c], conflict: true } },
          badge: 'PRUNED',
        });
        continue;
      }
      cols.add(c);
      d1.add(r - c);
      d2.add(r + c);
      queens.push([r, c]);
      frames.push({
        index: frames.length,
        title: `PLACE QUEEN AT (${r}, ${c})`,
        explanation: `Safe cell! Place queen at (${r}, ${c}) and recurse to row ${r + 1}.`,
        activeLines: allLang([5, 6]),
        variables: [{ name: 'placed', value: `(${r}, ${c})` }],
        visual: { kind: 'nqueens', board: { size: n, queens: [...queens] } },
      });
      if (solve(r + 1)) return true;
      queens.pop();
      cols.delete(c);
      d1.delete(r - c);
      d2.delete(r + c);
      frames.push({
        index: frames.length,
        title: `BACKTRACK FROM (${r}, ${c})`,
        explanation: `Row ${r + 1} hit a dead end, so remove queen from (${r}, ${c}) and try next column.`,
        activeLines: allLang([7]),
        variables: [{ name: 'removed', value: `(${r}, ${c})` }],
        visual: { kind: 'nqueens', board: { size: n, queens: [...queens] } },
        badge: 'BACKTRACK',
      });
    }
    return false;
  };
  solve(0);
  return frames;
}

export function generateLinkedListSteps(raw: string): DsaStepFrame[] {
  const vals = parseNums(raw, [10, 20, 30, 40, 50]).slice(0, 7);
  const nextPtrs: (number | null)[] = vals.map((_, i) => (i + 1 < vals.length ? i + 1 : null));
  const makeNodes = (prev: number | null, curr: number | null, nxt: number | null) =>
    vals.map((v, i) => ({
      id: `n-${i}`,
      value: v,
      nextIdx: nextPtrs[i],
      badge: i === curr ? 'CURR' : i === prev ? 'PREV' : i === nxt ? 'NXT' : undefined,
    }));

  const frames: DsaStepFrame[] = [{
    index: 0,
    title: 'INIT prev=null, curr=head',
    explanation: 'Start with `prev = null` and `curr` at index 0. Keep pointers clear so no node gets lost!',
    activeLines: allLang([1, 2]),
    variables: [{ name: 'prev', value: 'null' }, { name: 'curr', value: String(vals[0]) }],
    visual: { kind: 'linked-list', linkedNodes: makeNodes(null, 0, null) },
  }];

  let prev: number | null = null;
  let curr: number | null = 0;
  while (curr !== null) {
    const nxt: number | null = nextPtrs[curr];
    nextPtrs[curr] = prev;
    frames.push({
      index: frames.length,
      title: `REVERSE LINK: ${vals[curr]}.next → ${prev === null ? 'null' : vals[prev]}`,
      explanation: `Saved nxt=${nxt === null ? 'null' : vals[nxt]}, flipped ${vals[curr]}.next backward to ${prev === null ? 'null' : vals[prev]}, then advance prev & curr!`,
      activeLines: allLang([4, 5, 6, 7]),
      variables: [
        { name: 'prev', value: String(vals[curr]) },
        { name: 'curr', value: nxt === null ? 'null' : String(vals[nxt]) },
      ],
      visual: { kind: 'linked-list', linkedNodes: makeNodes(curr, nxt, null) },
      badge: 'REWIRE',
    });
    prev = curr;
    curr = nxt;
  }

  frames.push({
    index: frames.length,
    title: `NEW HEAD = ${vals[prev ?? 0]}`,
    explanation: 'All pointers flipped in O(n) time and O(1) extra space!',
    activeLines: allLang([8]),
    variables: [{ name: 'newHead', value: String(vals[prev ?? 0]) }],
    visual: { kind: 'linked-list', linkedNodes: makeNodes(prev, null, null) },
    badge: 'REVERSED',
  });
  return frames;
}

export function generateMonotonicStackSteps(raw: string): DsaStepFrame[] {
  const arr = parseNums(raw, [2, 1, 5, 3, 6, 4]).slice(0, 8);
  const res = Array(arr.length).fill(-1);
  const stack: number[] = [];
  const frames: DsaStepFrame[] = [{
    index: 0,
    title: 'INIT MONOTONIC DECREASING STACK',
    explanation: 'Stack stores indices waiting for a taller element to their right.',
    activeLines: allLang([1, 2, 3]),
    variables: [{ name: 'stack', value: '[]' }, { name: 'res', value: `[${res.join(',')}]` }],
    visual: { kind: 'monotonic-stack', array: arr, stackFrames: [] },
  }];

  for (let i = 0; i < arr.length; i++) {
    while (stack.length > 0 && arr[stack[stack.length - 1]] < arr[i]) {
      const idx = stack.pop()!;
      res[idx] = arr[i];
      frames.push({
        index: frames.length,
        title: `${arr[i]} > ${arr[idx]} → POP idx ${idx} (NGE=${arr[i]})`,
        explanation: `${arr[i]} is greater than waiting item ${arr[idx]} at index ${idx}! Pop it and record res[${idx}] = ${arr[i]}.`,
        activeLines: allLang([5, 6, 7]),
        variables: [{ name: 'popped', value: `${arr[idx]} @ ${idx}` }, { name: 'res', value: `[${res.join(',')}]` }],
        visual: {
          kind: 'monotonic-stack',
          array: arr,
          activeIndices: [i, idx],
          stackFrames: stack.map((s) => ({ title: `idx ${s}`, detail: `val=${arr[s]}` })),
        },
        badge: 'POP',
      });
    }
    stack.push(i);
    frames.push({
      index: frames.length,
      title: `PUSH idx ${i} (val=${arr[i]})`,
      explanation: `Push index ${i} (${arr[i]}) onto stack. Stack stays monotonically decreasing!`,
      activeLines: allLang([8]),
      variables: [{ name: 'stack', value: `[${stack.map((s) => arr[s]).join(', ')}]` }, { name: 'res', value: `[${res.join(',')}]` }],
      visual: {
        kind: 'monotonic-stack',
        array: arr,
        activeIndices: [i],
        stackFrames: stack.map((s, k) => ({ title: `idx ${s}`, detail: `val=${arr[s]}`, active: k === stack.length - 1 })),
      },
    });
  }
  return frames;
}

export function generateLruSteps(raw: string): DsaStepFrame[] {
  const [capPart, opsPart] = raw.split('|');
  const cap = Math.max(2, Math.min(5, Math.round(Number(capPart?.trim() ?? 3) || 3)));
  const ops = (opsPart ?? 'put A=1, put B=2, put C=3, get A, put D=4').split(',').map((s) => s.trim()).filter(Boolean);
  const cache = new Map<string, string>();
  const frames: DsaStepFrame[] = [{
    index: 0,
    title: `INIT LRU CACHE (CAP=${cap})`,
    explanation: 'Most Recently Used sits on the LEFT; Least Recently Used sits on the RIGHT ready for eviction.',
    activeLines: allLang([1]),
    variables: [{ name: 'capacity', value: String(cap) }],
    visual: { kind: 'lru-cache', cacheItems: [] },
  }];

  const toItems = (recentKey?: string) =>
    [...cache.entries()].reverse().map(([key, val]) => ({ key, val, recent: key === recentKey }));

  for (const op of ops) {
    if (op.toLowerCase().startsWith('get ')) {
      const key = op.slice(4).trim();
      if (!cache.has(key)) {
        frames.push({
          index: frames.length,
          title: `GET ${key} → -1 (MISS)`,
          explanation: `Key ${key} is not in the HashMap. Return -1.`,
          activeLines: allLang([2, 3]),
          variables: [{ name: 'get', value: `${key} → -1` }],
          visual: { kind: 'lru-cache', cacheItems: toItems() },
          badge: 'MISS',
        });
      } else {
        const val = cache.get(key)!;
        cache.delete(key);
        cache.set(key, val);
        frames.push({
          index: frames.length,
          title: `GET ${key} → ${val} (PROMOTE TO MRU)`,
          explanation: `Hit ${key}=${val}! Move it straight to the front (Most Recently Used) in O(1).`,
          activeLines: allLang([2, 4]),
          variables: [{ name: 'hit', value: `${key}=${val}` }],
          visual: { kind: 'lru-cache', cacheItems: toItems(key) },
          badge: 'PROMOTED',
        });
      }
    } else if (op.toLowerCase().startsWith('put ')) {
      const [k, v] = op.slice(4).split('=').map((s) => s.trim());
      if (!k) continue;
      let evicted = '';
      if (cache.has(k)) {
        cache.delete(k);
      } else if (cache.size >= cap) {
        const oldest = cache.keys().next().value!;
        evicted = oldest;
        cache.delete(oldest);
      }
      cache.set(k, v ?? '1');
      frames.push({
        index: frames.length,
        title: `PUT ${k}=${v ?? '1'}${evicted ? ` · EVICTED ${evicted}` : ''}`,
        explanation: evicted
          ? `Cache was full (${cap}/${cap})! Evicted oldest tail "${evicted}" and inserted "${k}" at MRU front.`
          : `Inserted "${k}=${v ?? '1'}" at the MRU front.`,
        activeLines: evicted ? allLang([5, 7, 8]) : allLang([5, 8]),
        variables: [{ name: 'put', value: `${k}=${v ?? '1'}` }, { name: 'size', value: `${cache.size}/${cap}` }],
        visual: { kind: 'lru-cache', cacheItems: toItems(k) },
        badge: evicted ? `EVICT ${evicted}` : 'PUT',
      });
    }
  }
  return frames;
}

export function generateBinarySearchSteps(raw: string): DsaStepFrame[] {
  const [arrPart, targetPart] = raw.split('|');
  const original = parseNums(arrPart ?? '', [4, 9, 14, 21, 26, 30, 42, 55]);
  const arr = [...original].sort((a, b) => a - b);
  const wasSorted = original.every((v, i) => v === arr[i]);
  const target = targetPart !== undefined && Number.isFinite(Number(targetPart.trim()))
    ? Number(targetPart.trim())
    : 26;
  const frames: DsaStepFrame[] = [];
  let left = 0;
  let right = arr.length - 1;

  frames.push({
    index: 0,
    title: `INIT L=0, R=${right} · TARGET=${target}`,
    explanation: wasSorted
      ? `Search window covers all ${arr.length} sorted elements. Ready to check mid!`
      : `Binary Search requires sorted input — auto-sorted to [${arr.join(', ')}]!`,
    activeLines: allLang([1, 2]),
    variables: [{ name: 'left', value: '0' }, { name: 'right', value: String(right) }, { name: 'target', value: String(target) }],
    visual: {
      kind: 'binary-search',
      array: arr,
      pointers: [{ label: 'L', index: left, color: 'white' }, { label: 'R', index: right, color: 'white' }],
    },
  });

  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    const ptrs = [
      { label: 'L', index: left, color: 'white' as const },
      { label: 'MID', index: mid, color: 'red' as const },
      { label: 'R', index: right, color: 'white' as const },
    ];
    if (arr[mid] === target) {
      frames.push({
        index: frames.length,
        title: `FOUND ${target} AT INDEX ${mid}! 🎯`,
        explanation: `arr[${mid}] == ${target}. Halving the search window nailed it!`,
        activeLines: allLang([4, 5]),
        variables: [{ name: 'left', value: String(left) }, { name: 'mid', value: String(mid) }, { name: 'right', value: String(right) }],
        visual: { kind: 'binary-search', array: arr, pointers: ptrs, sortedIndices: [mid] },
        badge: 'HIT!',
      });
      return frames;
    }
    if (arr[mid] < target) {
      frames.push({
        index: frames.length,
        title: `mid=${mid} (${arr[mid]}) < ${target} → GO RIGHT`,
        explanation: `${arr[mid]} is smaller than ${target}, so discard the entire left half [0..${mid}].`,
        activeLines: allLang([4, 6]),
        variables: [{ name: 'mid', value: `${mid} (${arr[mid]})` }, { name: 'next left', value: String(mid + 1) }],
        visual: { kind: 'binary-search', array: arr, pointers: ptrs, activeIndices: [mid] },
      });
      left = mid + 1;
    } else {
      frames.push({
        index: frames.length,
        title: `mid=${mid} (${arr[mid]}) > ${target} → GO LEFT`,
        explanation: `${arr[mid]} is larger than ${target}, so discard the entire right half [${mid}..${right}].`,
        activeLines: allLang([4, 7]),
        variables: [{ name: 'mid', value: `${mid} (${arr[mid]})` }, { name: 'next right', value: String(mid - 1) }],
        visual: { kind: 'binary-search', array: arr, pointers: ptrs, activeIndices: [mid] },
      });
      right = mid - 1;
    }
  }
  frames.push({
    index: frames.length,
    title: `${target} NOT FOUND (-1)`,
    explanation: 'Search window became empty (left > right). Target does not exist.',
    activeLines: allLang([8]),
    variables: [{ name: 'result', value: '-1' }],
    visual: { kind: 'binary-search', array: arr, pointers: [] },
    badge: 'MISS',
  });
  return frames;
}

export function generateSortingSteps(raw: string): DsaStepFrame[] {
  const [algoPart, numsPart] = raw.includes('|') ? raw.split('|') : ['quick', raw];
  const algo = (algoPart ?? 'quick').trim().toLowerCase();
  const arr = parseNums(numsPart ?? '', [38, 17, 45, 12, 29, 8, 24]).slice(0, 10);
  const frames: DsaStepFrame[] = [{
    index: 0,
    title: `START ${algo.toUpperCase()} SORT`,
    explanation: `Sorting [${arr.join(', ')}] step by step.`,
    activeLines: allLang([1]),
    variables: [{ name: 'algo', value: algo.toUpperCase() }, { name: 'n', value: String(arr.length) }],
    visual: { kind: 'sorting', array: [...arr] },
  }];

  const sortedSet = new Set<number>();
  const push = (title: string, explanation: string, lines: number[], active: number[] = [], swapped: number[] = []) => {
    frames.push({
      index: frames.length,
      title,
      explanation,
      activeLines: allLang(lines),
      variables: [{ name: 'array', value: `[${arr.join(', ')}]` }],
      visual: { kind: 'sorting', array: [...arr], activeIndices: active, swappedIndices: swapped, sortedIndices: [...sortedSet] },
    });
  };

  if (algo === 'bubble') {
    for (let i = 0; i < arr.length; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          push(`SWAP ${arr[j + 1]} & ${arr[j]}`, `Out-of-order pair swapped so larger element bubbles right.`, [4, 5, 6], [j, j + 1], [j, j + 1]);
        }
      }
      sortedSet.add(arr.length - i - 1);
    }
  } else if (algo === 'selection') {
    for (let i = 0; i < arr.length; i++) {
      let minIdx = i;
      for (let j = i + 1; j < arr.length; j++) {
        if (arr[j] < arr[minIdx]) minIdx = j;
      }
      if (minIdx !== i) {
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
        push(`SELECT MIN ${arr[i]} → SLOT ${i}`, `Found minimum ${arr[i]} and placed it into sorted prefix index ${i}.`, [4, 5, 6], [i, minIdx], [i, minIdx]);
      }
      sortedSet.add(i);
    }
  } else if (algo === 'insertion') {
    sortedSet.add(0);
    for (let i = 1; i < arr.length; i++) {
      let j = i;
      while (j > 0 && arr[j - 1] > arr[j]) {
        [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];
        push(`SHIFT ${arr[j]} RIGHT`, `Insert ${arr[j - 1]} leftward into the sorted hand.`, [4, 5, 6], [j - 1, j], [j - 1, j]);
        j--;
      }
      sortedSet.add(i);
    }
  } else if (algo === 'merge') {
    const mergeSort = (l: number, r: number) => {
      if (l >= r) return;
      const mid = Math.floor((l + r) / 2);
      mergeSort(l, mid);
      mergeSort(mid + 1, r);
      const merged: number[] = [];
      let i = l;
      let j = mid + 1;
      while (i <= mid && j <= r) {
        merged.push(arr[i] <= arr[j] ? arr[i++] : arr[j++]);
      }
      while (i <= mid) merged.push(arr[i++]);
      while (j <= r) merged.push(arr[j++]);
      for (let k = 0; k < merged.length; k++) arr[l + k] = merged[k];
      push(`MERGE [${l}..${r}] → [${merged.join(', ')}]`, `Zipped two sorted halves [${l}..${mid}] and [${mid + 1}..${r}] stably.`, [4, 7, 8], Array.from({ length: r - l + 1 }, (_, k) => l + k));
    };
    mergeSort(0, arr.length - 1);
    arr.forEach((_, idx) => sortedSet.add(idx));
  } else if (algo === 'heap') {
    const n = arr.length;
    const siftDown = (size: number, i: number) => {
      let largest = i;
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l < size && arr[l] > arr[largest]) largest = l;
      if (r < size && arr[r] > arr[largest]) largest = r;
      if (largest !== i) {
        [arr[i], arr[largest]] = [arr[largest], arr[i]];
        siftDown(size, largest);
      }
    };
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) siftDown(n, i);
    push('HEAPIFIED MAX-HEAP', `Built Max-Heap in O(n) with root ${arr[0]}.`, [3, 4], [0]);
    for (let end = n - 1; end > 0; end--) {
      [arr[0], arr[end]] = [arr[end], arr[0]];
      sortedSet.add(end);
      siftDown(end, 0);
      push(`EXTRACT MAX ${arr[end]} → SLOT ${end}`, `Swapped heap root ${arr[end]} to sorted end and sifted down.`, [6, 7], [0, end], [0, end]);
    }
    sortedSet.add(0);
  } else if (algo === 'counting') {
    const minVal = Math.min(...arr);
    const maxVal = Math.max(...arr);
    const counts = new Map<number, number>();
    arr.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1));
    push('COUNT FREQUENCIES', `Counted occurrences across range [${minVal}..${maxVal}] with zero comparisons!`, [3, 4]);
    let idx = 0;
    for (let val = minVal; val <= maxVal; val++) {
      let c = counts.get(val) ?? 0;
      while (c-- > 0) {
        arr[idx] = val;
        sortedSet.add(idx);
        idx++;
      }
    }
    push('REBUILD SORTED ARRAY', `Placed values directly from bucket counts in O(n + k) time!`, [7, 8]);
  } else {
    const quick = (lo: number, hi: number) => {
      if (lo >= hi) {
        if (lo === hi) sortedSet.add(lo);
        return;
      }
      const pivot = arr[hi];
      let i = lo;
      for (let j = lo; j < hi; j++) {
        if (arr[j] <= pivot) {
          if (i !== j) {
            [arr[i], arr[j]] = [arr[j], arr[i]];
            push(`PARTITION (pivot=${pivot}): SWAP ${arr[i]} & ${arr[j]}`, `${arr[i]} ≤ pivot (${pivot}), moved left of partition boundary.`, [4, 5, 6], [hi], [i, j]);
          }
          i++;
        }
      }
      [arr[i], arr[hi]] = [arr[hi], arr[i]];
      sortedSet.add(i);
      push(`PIVOT ${pivot} LOCKED AT INDEX ${i}`, `Pivot ${pivot} is now in its final sorted position! Recurse left & right.`, [7, 8], [i], [i, hi]);
      quick(lo, i - 1);
      quick(i + 1, hi);
    };
    quick(0, arr.length - 1);
  }

  arr.forEach((_, idx) => sortedSet.add(idx));
  push(`SORTED! [${arr.join(', ')}]`, `${algo.toUpperCase()} Sort finished cleanly!`, [8]);
  return frames;
}
