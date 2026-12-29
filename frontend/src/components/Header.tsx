import { useEffect, useRef, useState } from 'react';
import { DSA_MODULES } from '../data/dsaSyllabus';
import type { AppViewMode, ProgrammingLanguage, TreeDefinition, TreeType } from '../types';

interface HeaderProps {
  mode: AppViewMode;
  onModeChange: (mode: AppViewMode) => void;
  definition: TreeDefinition;
  activeModuleId: string;
  onSelectDsaModule: (moduleId: string, topicId?: string) => void;
  onSelectTreeType: (treeType: TreeType) => void;
  language: ProgrammingLanguage;
  animating: boolean;
  onReset: () => void;
  busy: boolean;
}

const TREE_QUICK_LINKS: { id: TreeType; emoji: string; label: string }[] = [
  { id: 'AVL', emoji: '⚖️', label: 'AVL Tree' },
  { id: 'BST', emoji: '🌿', label: 'BST' },
  { id: 'RED_BLACK', emoji: '🔴', label: 'Red-Black' },
  { id: 'B_TREE', emoji: '📦', label: 'B-Tree (m=3)' },
  { id: 'B_PLUS', emoji: '🗄️', label: 'B+ Tree (m=3)' },
];

export function Header({
  mode,
  onModeChange,
  definition,
  activeModuleId,
  onSelectDsaModule,
  onSelectTreeType,
  language,
  animating,
  onReset,
  busy,
}: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const activeModule = DSA_MODULES.find((m) => m.id === activeModuleId) ?? DSA_MODULES[0];

  // First pill dynamically reflects the currently selected topic/lab
  const activeLabButton =
    mode === 'TREES'
      ? { emoji: definition.emoji ?? '🌳', label: `${definition.shortLabel} LAB` }
      : mode === 'DSA'
        ? { emoji: activeModule.emoji, label: `${activeModule.title.split('&')[0].trim().toUpperCase()} LAB` }
        : { emoji: '⚡', label: `${language.toUpperCase()} LAB` };

  useEffect(() => {
    const onDocClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <header className="site-header">
      <div className="brand">
        <span className="brand-mark brand-mark-3d" aria-hidden="true" />
        <div>
          <h1>DSA <span>VISION</span></h1>
          <p>
            {mode === 'TREES'
              ? `3D TREE LAB · ${definition.shortLabel} ENGINE & LINE-BY-LINE CODE`
              : mode === 'DSA'
                ? `${activeModule.emoji} ${activeModule.title.toUpperCase()} · 3D ANIMATIONS + CODE`
                : 'HIGH-LEVEL LANGUAGES LAB · PYTHON · JAVA · C++ · JS'}
          </p>
        </div>
      </div>

      <nav className="mode-nav" aria-label="Workspace mode">
        <button
          type="button"
          className={`mode-pill ${mode === 'TREES' ? 'mode-pill-active' : ''}`}
          onClick={() => {
            setDropdownOpen(false);
            if (mode === 'LANGUAGES') onModeChange('TREES');
          }}
          title="Currently active topic lab"
        >
          {activeLabButton.emoji} {activeLabButton.label}
        </button>

        <div className="nav-dropdown-wrap" ref={dropdownRef}>
          <button
            type="button"
            className={`mode-pill ${mode === 'DSA' ? 'mode-pill-active' : ''}`}
            aria-expanded={dropdownOpen}
            aria-haspopup="menu"
            onClick={() => setDropdownOpen((open) => !open)}
          >
            🧠 DSA STUDIO {dropdownOpen ? '▴' : '▾'}
          </button>

          {dropdownOpen && (
            <div className="nav-dropdown glass-3d" role="menu" aria-label="Major DSA topics">
              <div className="dropdown-section-label">📚 MAJOR DSA TOPICS</div>
              <div className="dropdown-grid">
                {DSA_MODULES.map((mod) => (
                  <button
                    key={mod.id}
                    type="button"
                    role="menuitem"
                    className={`dropdown-item ${mode === 'DSA' && activeModuleId === mod.id ? 'dropdown-item-active' : ''}`}
                    onClick={() => {
                      onSelectDsaModule(mod.id, mod.topics[0]?.id);
                      setDropdownOpen(false);
                    }}
                  >
                    <span className="dropdown-emoji">{mod.emoji}</span>
                    <span className="dropdown-text">
                      <strong>{mod.number} · {mod.title}</strong>
                      <small>{mod.topics.length} animated lab{mod.topics.length > 1 ? 's' : ''}</small>
                    </span>
                  </button>
                ))}
              </div>

              <div className="dropdown-divider" />
              <div className="dropdown-section-label">🌳 LIVE JAVA TREE LAB</div>
              <div className="dropdown-tree-row">
                {TREE_QUICK_LINKS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    className={`dropdown-tree-chip ${mode === 'TREES' && definition.id === item.id ? 'dropdown-tree-active' : ''}`}
                    onClick={() => {
                      onSelectTreeType(item.id);
                      setDropdownOpen(false);
                    }}
                  >
                    {item.emoji} {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          className={`mode-pill ${mode === 'LANGUAGES' ? 'mode-pill-active' : ''}`}
          onClick={() => {
            setDropdownOpen(false);
            onModeChange('LANGUAGES');
          }}
        >
          ⚡ LANGUAGE GUIDE
        </button>
      </nav>

      <div className="header-actions">
        <div className={`status ${animating ? 'status-live' : ''}`}>
          <span className="status-dot" />
          {animating ? 'ANIMATING' : 'READY'}
        </div>
        {mode === 'TREES' && (
          <button className="button button-ghost button-3d-ghost" onClick={onReset} disabled={busy}>
            RESET
          </button>
        )}
      </div>
    </header>
  );
}
