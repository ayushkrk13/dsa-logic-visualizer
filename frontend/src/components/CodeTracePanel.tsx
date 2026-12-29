import { motion } from 'framer-motion';
import type { CodeSnippets, ProgrammingLanguage } from '../types';

interface CodeTracePanelProps {
  title?: string;
  language: ProgrammingLanguage;
  onLanguageChange: (language: ProgrammingLanguage) => void;
  code: CodeSnippets;
  activeLines: number[];
  variables?: { name: string; value: string }[];
  stepExplanation?: string;
  onHide?: () => void;
}

const LANGUAGES: { id: ProgrammingLanguage; label: string; badge: string }[] = [
  { id: 'python', label: 'PYTHON', badge: 'PY' },
  { id: 'java', label: 'JAVA', badge: 'JV' },
  { id: 'cpp', label: 'C++', badge: 'C++' },
  { id: 'javascript', label: 'JAVASCRIPT', badge: 'JS' },
];

/**
 * Multi-language line-by-line animated code execution panel.
 * Highlights the currently executing lines with a 3D animated cursor pill and live variable state.
 */
export function CodeTracePanel({
  title = 'LINE-BY-LINE CODE TRACE',
  language,
  onLanguageChange,
  code,
  activeLines,
  variables = [],
  stepExplanation,
  onHide,
}: CodeTracePanelProps) {
  const lines = code[language] ?? [];
  const activeSet = new Set(activeLines);

  return (
    <section className="panel code-trace-panel glass-3d">
      <div className="panel-title">
        <span>{title}</span>
        <span className="panel-title-rule" />
        <div className="lang-pill-group" role="tablist" aria-label="Choose programming language">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.id}
              type="button"
              role="tab"
              aria-selected={language === lang.id}
              className={`lang-pill ${language === lang.id ? 'lang-pill-active' : ''}`}
              onClick={() => onLanguageChange(lang.id)}
            >
              {lang.label}
            </button>
          ))}
        </div>
        {onHide && (
          <button type="button" className="panel-hide-btn" onClick={onHide} title="Hide code trace">
            HIDE ✕
          </button>
        )}
      </div>

      {stepExplanation && (
        <div className="code-step-banner">
          <span className="code-step-dot" />
          <span>{stepExplanation}</span>
        </div>
      )}

      {variables.length > 0 && (
        <div className="var-pills" aria-label="Live execution variables">
          {variables.map((item) => (
            <div key={item.name} className="var-pill">
              <span className="var-name">{item.name}</span>
              <strong className="var-val">{item.value}</strong>
            </div>
          ))}
        </div>
      )}

      <div className="code-box" role="region" aria-label={`${language} code trace`}>
        {lines.map((lineText, idx) => {
          const lineNumber = idx + 1;
          const isActive = activeSet.has(lineNumber);
          return (
            <motion.div
              key={`${language}-${lineNumber}`}
              className={`code-line ${isActive ? 'code-line-active' : ''}`}
              animate={isActive ? { x: [0, 3, 0] } : { x: 0 }}
              transition={{ duration: 0.35 }}
            >
              <span className="code-gutter">
                {isActive ? <span className="code-pointer">▶</span> : null}
                <span>{String(lineNumber).padStart(2, '0')}</span>
              </span>
              <pre className="code-text">{lineText || ' '}</pre>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
