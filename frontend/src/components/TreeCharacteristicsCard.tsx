import { useState } from 'react';
import { randomJoke } from '../data/jokes';
import type { TreeDefinition } from '../types';

interface TreeCharacteristicsCardProps {
  definition: TreeDefinition;
  onHide?: () => void;
}

export function TreeCharacteristicsCard({ definition, onHide }: TreeCharacteristicsCardProps) {
  const [extraJoke, setExtraJoke] = useState<string | null>(null);

  return (
    <section className="panel characteristics-panel glass-3d">
      <div className="panel-title">
        <span>08 / {definition.shortLabel} CHARACTERISTICS &amp; MEME CORNER</span>
        <span className="panel-title-rule" />
        <span className="cartoon-badge">{definition.emoji ?? '🌳'} DEEP DIVE</span>
        {onHide && (
          <button type="button" className="panel-hide-btn" onClick={onHide} title="Hide characteristics">
            HIDE ✕
          </button>
        )}
      </div>

      <div className="char-metrics-grid">
        <div className="char-metric">
          <span>HEIGHT BOUND</span>
          <strong>{definition.heightBound ?? 'O(log n)'}</strong>
        </div>
        <div className="char-metric">
          <span>REBALANCE COST</span>
          <strong>{definition.rebalanceCost ?? 'Depends on shape'}</strong>
        </div>
        <div className="char-metric">
          <span>MEMORY PROFILE</span>
          <strong>{definition.memoryProfile ?? 'Node pointers + key'}</strong>
        </div>
      </div>

      {definition.analogy && (
        <div className="friendly-box">
          <span className="eyebrow">🧸 REAL-LIFE ANALOGY (ELI5)</span>
          <p>{definition.analogy}</p>
        </div>
      )}

      {(definition.meme || extraJoke) && (
        <div className="meme-box">
          <div className="mascot-header">
            <span className="eyebrow">😂 MEME / DEV JOKE</span>
            <button
              type="button"
              className="mini-action-btn"
              onClick={() => {
                const j = randomJoke(extraJoke ?? definition.meme);
                setExtraJoke(`${j.emoji} ${j.text}`);
              }}
            >
              🔀 ANOTHER
            </button>
          </div>
          <p>{extraJoke ?? definition.meme}</p>
        </div>
      )}

      <div className="pros-cons-grid">
        {definition.pros && definition.pros.length > 0 && (
          <div className="pros-box">
            <span className="eyebrow">✅ SUPERPOWERS (PROS)</span>
            <ul>
              {definition.pros.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </div>
        )}
        {definition.cons && definition.cons.length > 0 && (
          <div className="cons-box">
            <span className="eyebrow">⚠️ TRADE-OFFS (CONS)</span>
            <ul>
              {definition.cons.map((c) => <li key={c}>{c}</li>)}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
