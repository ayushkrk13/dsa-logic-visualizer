import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Snapshot, TreeDefinition } from '../types';
import { edgePath, layoutTree } from '../utils/layout';
import type { Speed } from '../hooks/useAnimationController';

interface TreeCanvasProps {
  definition: TreeDefinition;
  snapshot: Snapshot | null;
  selectedOrder: number | null;
  onSelect: (order: number | null) => void;
  speed: Speed;
  showHeight: boolean;
  onQuickExample?: () => void;
}

const signed = (value: number) => (value > 0 ? `+${value}` : `${value}`);

export function TreeCanvas({ definition, snapshot, selectedOrder, onSelect, speed, showHeight, onQuickExample }: TreeCanvasProps) {
  const layout = useMemo(
    () => layoutTree(snapshot?.root ?? null, definition.multiWay),
    [snapshot?.root, definition.multiWay]
  );
  const highlightOrders = useMemo(
    () => new Set(snapshot?.highlightedOrders ?? []),
    [snapshot?.highlightedOrders]
  );
  const highlightIds = useMemo(
    () => new Set(snapshot?.highlightedNodeIds ?? []),
    [snapshot?.highlightedNodeIds]
  );
  const targetOrder = snapshot?.phase === 'ROTATION'
    ? snapshot.rotationTargetOrder ?? snapshot.unbalancedOrder
    : null;
  const rotationTarget = targetOrder == null ? undefined : layout.byOrder.get(targetOrder);
  const transition = { duration: 0.62 / speed, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <section className="panel canvas-panel glass-3d">
      <div className="panel-title">
        <span>02 / {definition.shortLabel} 3D CANVAS</span>
        <span className="panel-title-rule" />
        <span className="panel-title-meta">
          {layout.nodes.length} {definition.multiWay ? 'BLOCKS' : 'NODES'}
        </span>
      </div>

      <div className="canvas-scroll" onClick={() => onSelect(null)}>
        {layout.nodes.length === 0 ? (
          <div className="canvas-empty">
            <div className="empty-crosshair" />
            <p>TREE EMPTY</p>
            <span>Insert values or pick a {definition.shortLabel} example to visualise</span>
            {onQuickExample && definition.examples[0] && (
              <button
                type="button"
                className="button button-primary"
                style={{ marginTop: 10 }}
                onClick={(event) => {
                  event.stopPropagation();
                  onQuickExample();
                }}
              >
                ⚡ LOAD {definition.examples[0].tag} EXAMPLE ({definition.examples[0].values.join(', ')})
              </button>
            )}
          </div>
        ) : (
          <svg
            className="tree-svg"
            viewBox={`0 0 ${layout.width} ${layout.height}`}
            style={{ minWidth: layout.width, height: layout.height }}
            role="img"
            aria-label={`${definition.name} visualization`}
          >
            <defs>
              <marker
                id="leaf-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#FF3030" />
              </marker>

              {/* 3D Cartoonish Radial Gradients for nodes & badges */}
              <radialGradient id="node-3d-dark" cx="32%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#353540" />
                <stop offset="55%" stopColor="#141419" />
                <stop offset="100%" stopColor="#060608" />
              </radialGradient>
              <radialGradient id="node-3d-red" cx="32%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#FF7A7A" />
                <stop offset="45%" stopColor="#9E1A1A" />
                <stop offset="100%" stopColor="#310606" />
              </radialGradient>
              <radialGradient id="node-3d-black-rb" cx="32%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#4F4F5C" />
                <stop offset="50%" stopColor="#191920" />
                <stop offset="100%" stopColor="#070709" />
              </radialGradient>
              <radialGradient id="badge-3d-red" cx="32%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#FF9696" />
                <stop offset="50%" stopColor="#FF3030" />
                <stop offset="100%" stopColor="#A60000" />
              </radialGradient>
              <linearGradient id="block-3d-dark" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#262630" />
                <stop offset="100%" stopColor="#0B0B0F" />
              </linearGradient>
              <linearGradient id="block-3d-red" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5C1515" />
                <stop offset="100%" stopColor="#1B0606" />
              </linearGradient>
              <filter id="node-drop" x="-25%" y="-25%" width="150%" height="160%">
                <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#000000" floodOpacity="0.65" />
              </filter>
            </defs>

            <AnimatePresence>
              {layout.edges.map((edge) => (
                <motion.path
                  key={edge.id}
                  initial={{ d: edgePath(edge), opacity: 0 }}
                  animate={{ d: edgePath(edge), opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={transition}
                  fill="none"
                  stroke="#363642"
                  strokeWidth={2.2}
                />
              ))}
            </AnimatePresence>

            <AnimatePresence>
              {layout.leafLinks.map((link) => (
                <motion.line
                  key={link.id}
                  x1={link.from.x}
                  y1={link.from.y}
                  x2={link.to.x}
                  y2={link.to.y}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.9 }}
                  exit={{ opacity: 0 }}
                  transition={transition}
                  stroke="#FF3030"
                  strokeWidth={2}
                  strokeDasharray="5 3"
                  markerEnd="url(#leaf-arrow)"
                />
              ))}
            </AnimatePresence>

            {definition.multiWay ? (
              <AnimatePresence>
                {layout.nodes.map(({ node, x, y, width, height }) => {
                  const keys = node.keys ?? [];
                  const keyOrders = node.keyOrders ?? [];
                  const cellW = width / Math.max(1, keys.length);
                  const isActive = highlightIds.has(node.id)
                    || keyOrders.some((ord) => ord > 0 && highlightOrders.has(ord));
                  const isRouter = definition.id === 'B_PLUS' && !node.leaf;
                  const isOverflow = keys.length > 2;
                  const isSelected = selectedOrder != null && keyOrders.includes(selectedOrder);

                  return (
                    <motion.g
                      key={node.id}
                      initial={{ x, y, opacity: 0, scale: 0.82 }}
                      animate={{ x, y, opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.7 }}
                      transition={transition}
                      className="tree-node"
                      filter="url(#node-drop)"
                      onClick={(event) => {
                        event.stopPropagation();
                        const firstOrder = keyOrders.find((o) => o > 0) ?? null;
                        onSelect(isSelected ? null : firstOrder);
                      }}
                    >
                      <title>
                        {`${isRouter ? 'Router' : node.leaf ? 'Leaf' : 'Internal'} [${keys.join(', ')}]`}
                      </title>

                      {/* 3D bottom extrusion ledge */}
                      <rect
                        x={-width / 2}
                        y={-height / 2 + 5}
                        width={width}
                        height={height}
                        rx={11}
                        fill={isActive || isOverflow ? '#7A0A0A' : '#030305'}
                      />

                      <rect
                        x={-width / 2}
                        y={-height / 2}
                        width={width}
                        height={height}
                        rx={11}
                        fill={isActive || isOverflow ? 'url(#block-3d-red)' : 'url(#block-3d-dark)'}
                        stroke={isActive || isOverflow || isSelected ? '#FF3030' : isRouter ? '#6C6C7D' : '#3C3C48'}
                        strokeWidth={isActive || isOverflow || isSelected ? 2.2 : 1.5}
                        strokeDasharray={isRouter ? '5 3' : undefined}
                      />

                      {/* Cartoon glossy top highlight */}
                      <line
                        x1={-width / 2 + 10}
                        y1={-height / 2 + 5}
                        x2={width / 2 - 10}
                        y2={-height / 2 + 5}
                        stroke="#FFFFFF"
                        strokeOpacity="0.22"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />

                      {keys.map((keyVal, idx) => {
                        const cx = -width / 2 + idx * cellW + cellW / 2;
                        const keyOrder = keyOrders[idx] ?? -1;
                        const isNewKey = snapshot?.insertedOrder === keyOrder && keyOrder > 0;
                        return (
                          <g key={`${node.id}-${keyVal}-${idx}`}>
                            {idx > 0 && (
                              <line
                                x1={-width / 2 + idx * cellW}
                                y1={-height / 2 + 7}
                                x2={-width / 2 + idx * cellW}
                                y2={height / 2 - 7}
                                stroke="#383844"
                                strokeWidth={1.2}
                              />
                            )}
                            <text
                              className={`node-value ${isNewKey ? 'red-text' : ''}`}
                              x={cx}
                              y={6}
                              textAnchor="middle"
                              style={{ fontSize: 15 }}
                            >
                              {keyVal}
                            </text>
                            {keyOrder > 0 && (
                              <g transform={`translate(${cx + cellW / 2 - 11}, ${-height / 2 + 1})`}>
                                <circle r={8.5} fill="url(#badge-3d-red)" stroke="#000" strokeWidth="1" />
                                <text className="node-order" textAnchor="middle" y={3} style={{ fontSize: 8.5 }}>
                                  {keyOrder}
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}

                      <text className="node-bf" textAnchor="middle" y={height / 2 + 20}>
                        {isRouter ? 'ROUTER' : node.leaf ? 'LEAF' : 'NODE'}
                      </text>
                      {showHeight && (
                        <text className="node-height" textAnchor="middle" y={height / 2 + 33}>
                          H {node.height}
                        </text>
                      )}
                      {(isOverflow || (isActive && snapshot?.rotationType)) && (
                        <g transform={`translate(0, ${-height / 2 - 18})`}>
                          <rect x={-38} y={-9} width={76} height={17} rx={5} fill="#FF3030" stroke="#000" strokeWidth="1" />
                          <text className="rotation-marker-text" textAnchor="middle" y={3} style={{ fontSize: 8.5 }}>
                            {isOverflow ? 'OVERFLOW' : snapshot?.rotationType}
                          </text>
                        </g>
                      )}
                    </motion.g>
                  );
                })}
              </AnimatePresence>
            ) : (
              <AnimatePresence>
                {layout.nodes.map(({ node, x, y }) => {
                  const isNew = snapshot?.insertedOrder === node.order && snapshot.phase === 'BST_INSERT';
                  const isUnbalanced = snapshot?.unbalancedOrder === node.order && snapshot.rotationType !== null;
                  const isActive = highlightOrders.has(node.order) || isUnbalanced;
                  const isSelected = selectedOrder === node.order;
                  const unstable = !definition.usesColors && Math.abs(node.balanceFactor) > 1;
                  const isRbRed = definition.usesColors && node.color === 'RED';
                  const isRbBlack = definition.usesColors && node.color === 'BLACK';

                  const circleFill = isRbRed || isActive
                    ? 'url(#node-3d-red)'
                    : isRbBlack
                      ? 'url(#node-3d-black-rb)'
                      : 'url(#node-3d-dark)';

                  const circleStroke = isActive || isSelected || unstable || isRbRed
                    ? '#FF3030'
                    : isRbBlack
                      ? '#E0E0EA'
                      : '#454552';

                  return (
                    <motion.g
                      key={node.order}
                      initial={{ x, y, opacity: 0, scale: 0.6 }}
                      animate={{ x, y, opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      whileHover={{ scale: 1.09 }}
                      transition={transition}
                      className="tree-node"
                      filter="url(#node-drop)"
                      onClick={(event) => {
                        event.stopPropagation();
                        onSelect(isSelected ? null : node.order);
                      }}
                    >
                      <title>
                        {`Value ${node.value} | Order #${node.order} | Height ${node.height} | BF ${signed(node.balanceFactor)}${node.color ? ` | ${node.color}` : ''}`}
                      </title>

                      {isNew && (
                        <motion.circle
                          r={29}
                          fill="none"
                          stroke="#FF3030"
                          strokeWidth={1.6}
                          initial={{ opacity: 0.9, scale: 1 }}
                          animate={{ opacity: [0.9, 0, 0.9], scale: [1, 1.45, 1] }}
                          transition={{ duration: 1.5 / speed, repeat: Infinity }}
                        />
                      )}

                      {/* 3D chunky bottom depth rim */}
                      <circle cy={4} r={28} fill="#040406" />

                      <circle
                        r={28}
                        fill={circleFill}
                        stroke={circleStroke}
                        strokeWidth={isActive || isSelected || isRbRed ? 2.4 : 1.6}
                      />

                      {/* Glossy cartoon specular arc */}
                      <path
                        d="M -16 -13 Q -5 -22 10 -18"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeOpacity="0.34"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />

                      <text className="node-value" textAnchor="middle" y={6}>
                        {node.value}
                      </text>

                      <g transform="translate(22, -20)">
                        <circle r={10.5} fill="url(#badge-3d-red)" stroke="#000" strokeWidth="1.2" />
                        <text className="node-order" textAnchor="middle" y={3.5}>
                          {node.order}
                        </text>
                      </g>

                      {definition.usesColors ? (
                        <text
                          className={`node-bf ${isRbRed ? 'node-bf-alert' : ''}`}
                          textAnchor="middle"
                          y={46}
                        >
                          {node.color ?? 'NODE'}
                        </text>
                      ) : (
                        <text
                          className={`node-bf ${unstable ? 'node-bf-alert' : ''}`}
                          textAnchor="middle"
                          y={46}
                        >
                          BF {signed(node.balanceFactor)}
                        </text>
                      )}

                      {showHeight && (
                        <text className="node-height" textAnchor="middle" y={60}>
                          H {node.height}
                        </text>
                      )}
                    </motion.g>
                  );
                })}
              </AnimatePresence>
            )}

            <AnimatePresence>
              {!definition.multiWay && rotationTarget && snapshot?.rotationDirection && (
                <motion.g
                  key={`${rotationTarget.node.order}-${snapshot.rotationDirection}-${snapshot.rotationStep ?? ''}`}
                  className="rotation-marker"
                  initial={{ x: rotationTarget.x, y: rotationTarget.y, opacity: 0 }}
                  animate={{ x: rotationTarget.x, y: rotationTarget.y, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={transition}
                >
                  <circle r={36} fill="none" stroke="#FF3030" strokeWidth={1.6} strokeDasharray="5 4" />
                  <g transform="translate(0, -60)">
                    <rect x={-78} y={-11} width={156} height={22} rx={6} fill="#FF3030" stroke="#000" strokeWidth="1.2" />
                    <text className="rotation-marker-text" textAnchor="middle" y={4}>
                      {`${snapshot.rotationDirection} @ ${rotationTarget.node.value}${snapshot.rotationStep ? ` · ${snapshot.rotationStep}` : ''}`}
                    </text>
                  </g>
                </motion.g>
              )}
            </AnimatePresence>
          </svg>
        )}
      </div>

      <div className="canvas-legend">
        {definition.id === 'RED_BLACK' ? (
          <>
            <span><i className="legend-dot legend-red" /> RED NODE / ACTIVE</span>
            <span><i className="legend-dot legend-white" /> BLACK NODE</span>
            <span>ORDER LABELS ARE PERMANENT</span>
          </>
        ) : definition.multiWay ? (
          <>
            <span><i className="legend-dot legend-red" /> SPLIT / MERGE / NEW KEY</span>
            {definition.id === 'B_PLUS' && <span><i className="legend-dot legend-outline" /> DASHED = ROUTER · → LEAF LINK</span>}
            <span>ORDER 3 = MAX 2 KEYS PER BLOCK</span>
          </>
        ) : (
          <>
            <span><i className="legend-dot legend-red" /> INSERTED / ROTATING / SKEWED</span>
            <span><i className="legend-dot legend-outline" /> BALANCED NODE</span>
            <span>ORDER LABELS ARE PERMANENT</span>
          </>
        )}
      </div>
    </section>
  );
}
