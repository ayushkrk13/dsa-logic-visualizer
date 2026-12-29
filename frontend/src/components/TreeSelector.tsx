import type { TreeDefinition, TreeType } from '../types';

interface TreeSelectorProps {
  catalog: TreeDefinition[];
  activeType: TreeType;
  onSelect: (type: TreeType) => void;
  busy: boolean;
  onHide?: () => void;
}

export function TreeSelector({ catalog, activeType, onSelect, busy, onHide }: TreeSelectorProps) {
  return (
    <section className="tree-selector" aria-label="Choose tree formation type">
      <div className="tree-selector-label">
        <span>CHOOSE TREE FORMATION</span>
        {onHide && (
          <button type="button" className="panel-hide-btn" onClick={onHide} title="Hide tree selector">
            HIDE ✕
          </button>
        )}
      </div>
      <div className="tree-tabs" role="tablist">
        {catalog.map((item) => {
          const active = item.id === activeType;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`tree-tab tree-tab-3d ${active ? 'tree-tab-active' : ''}`}
              onClick={() => onSelect(item.id)}
              disabled={busy}
            >
              <strong>{item.emoji ? `${item.emoji} ` : ''}{item.shortLabel}</strong>
              <span>{item.tagline}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
