import { motion } from 'framer-motion';
import type { DsaVisualState } from '../types';

interface DsaStage3DProps {
  visual: DsaVisualState;
}

export function DsaStage3D({ visual }: DsaStage3DProps) {
  const activeSet = new Set(visual.activeIndices ?? []);
  const swappedSet = new Set(visual.swappedIndices ?? []);
  const sortedSet = new Set(visual.sortedIndices ?? []);

  if (visual.kind === 'complexity-plot') {
    const n = visual.complexityCurves?.n ?? 16;
    const curves = [
      { label: 'O(1)', ops: 1, color: '#CFCFCF' },
      { label: 'O(log n)', ops: Math.max(1, Math.ceil(Math.log2(n))), color: '#FFFFFF' },
      { label: 'O(n)', ops: n, color: '#A0A0A0' },
      { label: 'O(n log n)', ops: Math.round(n * Math.log2(n)), color: '#FF7575' },
      { label: 'O(n²)', ops: n * n, color: '#FF3030' },
    ];
    const maxOps = Math.max(1, n * n);

    return (
      <div className="stage-3d stage-bars-wrap">
        <div className="stage-subtitle">OPERATION GROWTH FOR INPUT SIZE n = {n}</div>
        <div className="complexity-bars">
          {curves.map((c) => {
            const pct = Math.max(6, Math.round((Math.log10(c.ops + 1) / Math.log10(maxOps + 1)) * 100));
            return (
              <div key={c.label} className="complexity-bar-row">
                <span className="complexity-label">{c.label}</span>
                <div className="complexity-track">
                  <motion.div
                    className="complexity-fill cartoon-3d-bar"
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ type: 'spring', stiffness: 180, damping: 18 }}
                    style={{ background: c.color }}
                  />
                </div>
                <strong className="complexity-ops">{c.ops} ops</strong>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (visual.kind === 'bitmask') {
    return (
      <div className="stage-3d">
        <div className="stage-subtitle">8-BIT HARDWARE SWITCHES (BRIGHT RED = 1, OFF = 0)</div>
        <div className="bit-grid">
          {(visual.bits ?? []).map((b) => (
            <motion.div
              key={b.label}
              layout
              animate={{ scale: b.value ? 1.06 : 0.96, y: b.value ? -4 : 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              className={`bit-card cartoon-pill ${b.value ? 'bit-on' : ''}`}
            >
              <span className="bit-power">{b.label}</span>
              <strong>{b.value}</strong>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  if (visual.kind === 'two-pointers' || visual.kind === 'binary-search' || visual.kind === 'kadane') {
    const arr = visual.array ?? [];
    const ptrs = visual.pointers ?? [];
    const win = visual.windowRange;
    return (
      <div className="stage-3d">
        <div className="stage-subtitle">3D ARRAY STAGE &amp; POINTERS</div>
        <div className="array-stage">
          {arr.map((val, idx) => {
            const herePtrs = ptrs.filter((p) => p.index === idx);
            const inWindow = win ? idx >= win[0] && idx <= win[1] : false;
            const isActive = activeSet.has(idx);
            const isHit = sortedSet.has(idx);
            return (
              <motion.div
                key={idx}
                layout
                animate={{ y: isActive || herePtrs.length > 0 ? -7 : 0, scale: isHit ? 1.08 : 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className={`array-cell-3d ${isActive ? 'cell-active' : ''} ${isHit ? 'cell-hit' : ''} ${inWindow ? 'cell-window' : ''}`}
              >
                <span className="cell-idx">[{idx}]</span>
                <strong>{val}</strong>
                <div className="cell-ptrs">
                  {herePtrs.map((p) => (
                    <span key={p.label} className={`ptr-badge ptr-${p.color ?? 'red'}`}>{p.label}</span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  if (visual.kind === 'sorting') {
    const arr = visual.array ?? [];
    const maxVal = Math.max(1, ...arr.map((v) => Math.abs(v)));
    return (
      <div className="stage-3d">
        <div className="stage-subtitle">3D SORTING ARENA</div>
        <div className="sort-bars">
          {arr.map((val, idx) => {
            const h = Math.max(24, Math.round((Math.abs(val) / maxVal) * 165));
            const isSwap = swappedSet.has(idx);
            const isActive = activeSet.has(idx);
            const isDone = sortedSet.has(idx);
            return (
              <motion.div
                key={`${idx}-${val}`}
                layout
                className="sort-col"
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              >
                <motion.div
                  className={`sort-bar-3d ${isSwap ? 'bar-swap' : isActive ? 'bar-active' : isDone ? 'bar-done' : ''}`}
                  animate={{ height: h }}
                  transition={{ type: 'spring', stiffness: 240, damping: 20 }}
                >
                  <span>{val}</span>
                </motion.div>
                <small>[{idx}]</small>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  if (visual.kind === 'hashing') {
    return (
      <div className="stage-3d">
        <div className="stage-subtitle">HASH BUCKETS (SEPARATE CHAINING · KEY % 7)</div>
        <div className="hash-buckets">
          {(visual.buckets ?? []).map((b) => (
            <div key={b.index} className={`hash-row ${activeSet.has(b.index) ? 'hash-row-active' : ''}`}>
              <span className="hash-idx">B[{b.index}]</span>
              <div className="hash-chain">
                {b.items.length === 0 ? (
                  <span className="muted">empty</span>
                ) : (
                  b.items.map((item, k) => (
                    <motion.span
                      key={`${b.index}-${item}-${k}`}
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="hash-chip cartoon-pill"
                    >
                      {item}
                    </motion.span>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (visual.kind === 'recursion-stack' || visual.kind === 'monotonic-stack') {
    const frames = visual.stackFrames ?? [];
    return (
      <div className="stage-3d">
        {visual.array && (
          <div className="array-stage" style={{ marginBottom: 14 }}>
            {visual.array.map((v, i) => (
              <div key={i} className={`array-cell-3d ${activeSet.has(i) ? 'cell-active' : ''}`}>
                <span className="cell-idx">[{i}]</span>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
        )}
        <div className="stage-subtitle">
          {visual.kind === 'recursion-stack' ? 'LIVE CALL STACK TOWER (TOP = ACTIVE)' : 'MONOTONIC STACK (TOP ON TOP)'}
        </div>
        <div className="stack-tower">
          {frames.length === 0 && <p className="muted">Stack empty</p>}
          {[...frames].reverse().map((frame, i) => (
            <motion.div
              key={`${frame.title}-${i}`}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              className={`stack-frame-3d ${frame.active ? 'stack-frame-active' : ''}`}
            >
              <strong>{frame.title}</strong>
              <span>{frame.detail}</span>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  if (visual.kind === 'nqueens' && visual.board) {
    const { size, queens, trying, conflict } = visual.board;
    const queenSet = new Set(queens.map(([r, c]) => `${r}-${c}`));
    return (
      <div className="stage-3d">
        <div className="stage-subtitle">{size}×{size} CHESSBOARD PRUNING ARENA</div>
        <div className="chess-grid" style={{ gridTemplateColumns: `repeat(${size}, 46px)` }}>
          {Array.from({ length: size * size }, (_, idx) => {
            const r = Math.floor(idx / size);
            const c = idx % size;
            const hasQueen = queenSet.has(`${r}-${c}`);
            const isTrying = trying && trying[0] === r && trying[1] === c;
            const dark = (r + c) % 2 === 1;
            return (
              <motion.div
                key={`${r}-${c}`}
                animate={{ scale: hasQueen || isTrying ? 1.06 : 1 }}
                className={`chess-cell ${dark ? 'chess-dark' : 'chess-light'} ${hasQueen ? 'chess-queen' : ''} ${isTrying && conflict ? 'chess-conflict' : ''}`}
              >
                {hasQueen ? '👑' : isTrying && conflict ? '💥' : ''}
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  if (visual.kind === 'linked-list') {
    const nodes = visual.linkedNodes ?? [];
    return (
      <div className="stage-3d">
        <div className="stage-subtitle">LINKED LIST CAPSULES &amp; POINTER DIRECTION</div>
        <div className="linked-list-row">
          {nodes.map((node, idx) => (
            <div key={node.id} className="ll-node-wrap">
              <motion.div
                layout
                className={`ll-node-3d ${node.badge === 'CURR' ? 'll-curr' : node.badge === 'PREV' ? 'll-prev' : ''}`}
              >
                {node.badge && <span className="ll-badge">{node.badge}</span>}
                <strong>{node.value}</strong>
                <small>next → {node.nextIdx === null ? '∅' : nodes[node.nextIdx]?.value}</small>
              </motion.div>
              {idx < nodes.length - 1 && (
                <span className="ll-arrow">
                  {node.nextIdx === idx - 1 ? '⬅' : node.nextIdx === idx + 1 ? '➡' : '•'}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (visual.kind === 'lru-cache') {
    const items = visual.cacheItems ?? [];
    return (
      <div className="stage-3d">
        <div className="stage-subtitle">DOUBLY LINKED CACHE (LEFT = MOST RECENT · RIGHT = EVICT NEXT)</div>
        <div className="lru-row">
          {items.length === 0 && <p className="muted">Cache is currently empty</p>}
          {items.map((item, idx) => (
            <motion.div
              key={item.key}
              layout
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`lru-card-3d ${item.recent ? 'lru-recent' : ''}`}
            >
              <span className="lru-tag">{idx === 0 ? 'MRU' : idx === items.length - 1 ? 'LRU' : `#${idx + 1}`}</span>
              <strong>{item.key} : {item.val}</strong>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  if (visual.kind === 'heap') {
    const heap = visual.heapArray ?? [];
    const positions = heap.map((_, idx) => {
      const level = Math.floor(Math.log2(idx + 1));
      const levelStart = (1 << level) - 1;
      const posInLevel = idx - levelStart;
      const countInLevel = 1 << level;
      const x = ((posInLevel + 0.5) / countInLevel) * 520 + 20;
      const y = 42 + level * 64;
      return { x, y };
    });

    return (
      <div className="stage-3d">
        <div className="stage-subtitle">MIN-HEAP TREE + UNDERLYING ARRAY</div>
        {heap.length === 0 ? (
          <p className="muted">Heap empty</p>
        ) : (
          <svg viewBox="0 0 560 230" className="mini-svg">
            {heap.map((_, idx) => {
              if (idx === 0) return null;
              const p = Math.floor((idx - 1) / 2);
              return (
                <line
                  key={`e-${idx}`}
                  x1={positions[p].x}
                  y1={positions[p].y}
                  x2={positions[idx].x}
                  y2={positions[idx].y}
                  stroke="#363642"
                  strokeWidth="2"
                />
              );
            })}
            {heap.map((val, idx) => {
              const active = activeSet.has(idx) || swappedSet.has(idx);
              return (
                <g key={`n-${idx}`} transform={`translate(${positions[idx].x}, ${positions[idx].y})`}>
                  <circle
                    r="20"
                    fill={active ? 'rgba(255,48,48,0.22)' : '#121218'}
                    stroke={active ? '#FF3030' : '#464652'}
                    strokeWidth="2"
                  />
                  <text textAnchor="middle" y="5" fill="#FFF" fontSize="13" fontWeight="700">{val}</text>
                  <text textAnchor="middle" y="32" fill="#888" fontSize="9">i={idx}</text>
                </g>
              );
            })}
          </svg>
        )}
      </div>
    );
  }

  if (visual.kind === 'trie') {
    const words = visual.trieWords ?? [];
    return (
      <div className="stage-3d">
        <div className="stage-subtitle">TRIE PREFIX PATHS (SHARED CHARACTER PREFIXES)</div>
        <div className="trie-list">
          {words.map((w) => (
            <div key={w.prefix} className={`trie-word-row ${w.found ? 'trie-hit' : w.active ? 'trie-active' : ''}`}>
              <span className="trie-root">ROOT</span>
              {w.prefix.split('').map((ch, i) => (
                <span key={i} className="trie-char-3d">→ <b>{ch}</b></span>
              ))}
              <span className="trie-end">isEnd=true</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if ((visual.kind === 'graph-traversal' || visual.kind === 'graph-dijkstra') && visual.graph) {
    const g = visual.graph;
    const byId = new Map(g.nodes.map((n) => [n.id, n]));
    return (
      <div className="stage-3d">
        <div className="stage-subtitle">
          {visual.kind === 'graph-dijkstra' ? 'WEIGHTED DIJKSTRA SHORTEST PATHS' : 'GRAPH TRAVERSAL STAGE'}
        </div>
        <svg viewBox="0 0 620 245" className="mini-svg">
          {g.edges.map((e, i) => {
            const from = byId.get(e.from);
            const to = byId.get(e.to);
            if (!from || !to) return null;
            const mx = (from.x + to.x) / 2;
            const my = (from.y + to.y) / 2;
            return (
              <g key={i}>
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={e.active ? '#FF3030' : '#353540'}
                  strokeWidth={e.active ? 3 : 1.8}
                />
                {e.weight != null && (
                  <g transform={`translate(${mx}, ${my})`}>
                    <rect x="-11" y="-10" width="22" height="18" rx="5" fill="#0E0E13" stroke="#3A3A44" />
                    <text textAnchor="middle" y="3" fill="#FFF" fontSize="10" fontWeight="700">{e.weight}</text>
                  </g>
                )}
              </g>
            );
          })}
          {g.nodes.map((n) => (
            <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
              <circle
                r="23"
                fill={n.current ? 'rgba(255,48,48,0.28)' : n.visited ? 'rgba(255,255,255,0.1)' : '#101016'}
                stroke={n.current ? '#FF3030' : n.visited ? '#FFFFFF' : '#40404C'}
                strokeWidth={n.current ? 2.8 : 1.6}
              />
              <text textAnchor="middle" y="5" fill="#FFF" fontSize="14" fontWeight="700">{n.id}</text>
              {n.dist && (
                <text textAnchor="middle" y="37" fill="#FF6B6B" fontSize="10" fontWeight="700">d={n.dist}</text>
              )}
            </g>
          ))}
        </svg>
        {g.auxiliaryLabel && (
          <div className="aux-strip">
            <span>{g.auxiliaryLabel}:</span>
            {(g.auxiliaryItems ?? []).length === 0 ? <em className="muted">empty</em> : (g.auxiliaryItems ?? []).map((it, i) => (
              <strong key={i} className="aux-pill">{it}</strong>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (visual.kind === 'union-find' && visual.dsu) {
    const { parent, rank, activePair } = visual.dsu;
    return (
      <div className="stage-3d">
        <div className="stage-subtitle">DISJOINT SET UNION FOREST (PARENT &amp; RANK)</div>
        <div className="dsu-grid">
          {parent.map((p, idx) => {
            const isHighlighted = activePair && (activePair[0] === idx || activePair[1] === idx);
            const isRoot = p === idx;
            return (
              <div key={idx} className={`dsu-card-3d ${isHighlighted ? 'cell-active' : ''} ${isRoot ? 'dsu-root' : ''}`}>
                <span className="cell-idx">NODE {idx}</span>
                <strong>{isRoot ? '👑 ROOT' : `↑ parent ${p}`}</strong>
                <small>rank {rank[idx]}</small>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (visual.kind === 'greedy-activity') {
    const ivs = visual.intervals ?? [];
    const maxEnd = Math.max(12, ...ivs.map((iv) => iv.end));
    return (
      <div className="stage-3d">
        <div className="stage-subtitle">ACTIVITY TIMELINE (SORTED BY FINISH TIME)</div>
        <div className="interval-list">
          {ivs.map((iv) => (
            <div key={iv.name} className="interval-row">
              <span className="interval-name">{iv.name} [{iv.start},{iv.end}]</span>
              <div className="interval-track">
                <div
                  className={`interval-bar-3d interval-${iv.status}`}
                  style={{
                    marginLeft: `${(iv.start / maxEnd) * 100}%`,
                    width: `${Math.max(8, ((iv.end - iv.start) / maxEnd) * 100)}%`,
                  }}
                >
                  {iv.status === 'picked' ? '✓ PICKED' : iv.status === 'rejected' ? '✕' : ''}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (visual.kind === 'dp-knapsack' && visual.dpGrid) {
    const { rowLabels, colLabels, cells, activeCell, dependencyCells } = visual.dpGrid;
    const depSet = new Set((dependencyCells ?? []).map(([r, c]) => `${r}-${c}`));
    return (
      <div className="stage-3d">
        <div className="stage-subtitle">0/1 KNAPSACK DP TABLE (RED = COMPUTING · OUTLINE = DEPENDENCIES)</div>
        <div className="dp-table-wrap">
          <table className="dp-table">
            <thead>
              <tr>
                <th>ITEM \ CAP</th>
                {colLabels.map((c) => <th key={c}>{c}</th>)}
              </tr>
            </thead>
            <tbody>
              {cells.map((row, rIdx) => (
                <tr key={rIdx}>
                  <th>{rowLabels[rIdx]}</th>
                  {row.map((val, cIdx) => {
                    const isAct = activeCell && activeCell[0] === rIdx && activeCell[1] === cIdx;
                    const isDep = depSet.has(`${rIdx}-${cIdx}`);
                    return (
                      <td key={cIdx} className={`${isAct ? 'dp-active' : ''} ${isDep ? 'dp-dep' : ''}`}>
                        {val}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (visual.kind === 'segment-tree' && visual.segmentTree) {
    const { values, activeIdx, queryRange } = visual.segmentTree;
    return (
      <div className="stage-3d">
        <div className="stage-subtitle">
          SEGMENT TREE ARRAY NODES {queryRange ? `(QUERY [${queryRange[0]}..${queryRange[1]}])` : ''}
        </div>
        <div className="seg-grid">
          {values.map((val, i) => {
            const treeIdx = i + 1;
            const isAct = activeIdx === treeIdx;
            return (
              <div key={treeIdx} className={`seg-node-3d ${isAct ? 'cell-active' : ''}`}>
                <span className="cell-idx">tree[{treeIdx}]</span>
                <strong>{val}</strong>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (visual.kind === 'kmp' && visual.kmpData) {
    const { text, pattern, lps, i, j } = visual.kmpData;
    return (
      <div className="stage-3d">
        <div className="stage-subtitle">KMP TEXT POINTER i={i} · PATTERN POINTER j={j}</div>
        <div className="kmp-strip">
          {text.split('').map((ch, idx) => (
            <span key={idx} className={`kmp-char ${idx === i ? 'kmp-curr' : idx < i ? 'kmp-done' : ''}`}>
              {ch}
            </span>
          ))}
        </div>
        <div className="stage-subtitle" style={{ marginTop: 14 }}>PATTERN &amp; LPS FALLBACK TABLE</div>
        <div className="kmp-strip">
          {pattern.split('').map((ch, idx) => (
            <span key={idx} className={`kmp-char ${idx === j ? 'kmp-curr' : ''}`}>
              {ch}<small>{lps[idx]}</small>
            </span>
          ))}
        </div>
      </div>
    );
  }

  return <div className="stage-3d"><p className="muted">Ready to animate.</p></div>;
}
