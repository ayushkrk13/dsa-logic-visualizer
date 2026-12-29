import { useEffect, useMemo, useRef, useState } from 'react';
import { DSA_MODULES, findTopicById } from '../data/dsaSyllabus';
import { randomJoke } from '../data/jokes';
import { parseSortAlgo, SORTING_CODE_TRACES } from '../data/sortingCode';
import { buildDsaTrace } from '../engine/dsaStepGenerator';
import type { DsaTopic, ProgrammingLanguage, TreeType } from '../types';
import type { Speed } from '../hooks/useAnimationController';
import { CartoonMascot } from './CartoonMascot';
import { CodeTracePanel } from './CodeTracePanel';
import { DsaStage3D } from './DsaStage3D';

interface DsaStudioProps {
  selectedTopicId: string;
  onSelectTopicId: (topicId: string) => void;
  language: ProgrammingLanguage;
  onLanguageChange: (language: ProgrammingLanguage) => void;
  onOpenTreeLab: (treeType: TreeType) => void;
}

const SPEEDS: Speed[] = [0.5, 1, 1.5, 2];

export function DsaStudio({
  selectedTopicId,
  onSelectTopicId,
  language,
  onLanguageChange,
  onOpenTreeLab,
}: DsaStudioProps) {
  const { module: activeModule, topic: activeTopic } = useMemo(
    () => findTopicById(selectedTopicId),
    [selectedTopicId]
  );

  // Per-module selected sub-topic & inline input state (so EVERY card in the syllabus grid takes live user input!)
  const [cardSelectedTopic, setCardSelectedTopic] = useState<Record<string, string>>(() =>
    Object.fromEntries(DSA_MODULES.map((m) => [m.id, m.topics[0]?.id ?? '']))
  );
  const [cardInputs, setCardInputs] = useState<Record<string, string>>(() =>
    Object.fromEntries(DSA_MODULES.map((m) => [m.id, m.topics[0]?.defaultInput ?? '']))
  );

  // Hide / rearrange layout state
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const hide = (key: string) => setHidden((prev) => ({ ...prev, [key]: true }));
  const show = (key: string) => setHidden((prev) => ({ ...prev, [key]: false }));
  const hiddenKeys = Object.keys(hidden).filter((k) => hidden[k]);

  const [rawInput, setRawInput] = useState(activeTopic.defaultInput);
  const [steps, setSteps] = useState(() => buildDsaTrace(activeTopic.visualizer, activeTopic.defaultInput));
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>(1);
  const [extraMeme, setExtraMeme] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stageAnchorRef = useRef<HTMLDivElement | null>(null);
  // Prevents the topic-change effect from clobbering a direct card RUN click (which sets custom input & playing=true).
  const manualRunRef = useRef(false);

  useEffect(() => {
    if (manualRunRef.current) {
      manualRunRef.current = false;
      setExtraMeme(null);
      return;
    }
    setCardSelectedTopic((prev) => ({ ...prev, [activeModule.id]: activeTopic.id }));
    const initialInput = activeTopic.defaultInput;
    setRawInput(initialInput);
    const nextSteps = buildDsaTrace(activeTopic.visualizer, initialInput);
    setSteps(nextSteps);
    setStepIndex(0);
    setPlaying(false);
    setExtraMeme(null);
  }, [activeTopic.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (event.code === 'Space') {
        event.preventDefault();
        setPlaying((p) => !p);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setPlaying(false);
        setStepIndex((i) => Math.min(steps.length - 1, i + 1));
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setPlaying(false);
        setStepIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [steps.length]);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (!playing || steps.length <= 1) return;
    if (stepIndex >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    timerRef.current = setTimeout(() => {
      setStepIndex((cur) => Math.min(cur + 1, steps.length - 1));
    }, 1050 / speed);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [playing, stepIndex, speed, steps.length]);

  const runTopicWithInput = (topic: DsaTopic, inputVal: string, scrollToStage = false) => {
    const cleanInput = inputVal.trim() || topic.defaultInput;
    setCardSelectedTopic((prev) => ({ ...prev, [topic.moduleId]: topic.id }));
    setCardInputs((prev) => ({ ...prev, [topic.moduleId]: cleanInput }));
    if (topic.id !== activeTopic.id) {
      manualRunRef.current = true;
      onSelectTopicId(topic.id);
    }
    setRawInput(cleanInput);
    const nextSteps = buildDsaTrace(topic.visualizer, cleanInput);
    setSteps(nextSteps);
    setStepIndex(0);
    setPlaying(nextSteps.length > 1);
    if (scrollToStage) {
      setTimeout(() => stageAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    }
  };

  const safeIndex = Math.min(stepIndex, Math.max(0, steps.length - 1));
  const currentFrame = steps[safeIndex] ?? steps[0];
  const progress = steps.length > 1 ? (safeIndex / (steps.length - 1)) * 100 : 0;
  const showLeftCol = !hidden.guide || !hidden.input;
  const activeSortAlgo = activeTopic.visualizer === 'sorting' ? parseSortAlgo(rawInput) : null;
  const displayedCode = activeSortAlgo ? SORTING_CODE_TRACES[activeSortAlgo] : activeTopic.code;
  const codeTitle = activeSortAlgo
    ? `💻 LINE-BY-LINE CODE (${activeSortAlgo.toUpperCase()} SORT)`
    : `💻 LINE-BY-LINE CODE TRACE (${activeTopic.title.toUpperCase()})`;

  const PANEL_LABELS: Record<string, string> = {
    syllabus: '📚 Syllabus Grid',
    mascot: '🤖 ByteBot',
    guide: '💡 Concept Guide',
    input: '🎛️ Input Panel',
    code: '💻 Code Trace',
  };

  return (
    <div className="dsa-studio">
      {/* Compact Layout / Focus Bar */}
      <div className="focus-bar glass-3d">
        <span className="focus-bar-label">🎛️ VIEW:</span>
        <button
          type="button"
          className="mini-action-btn"
          onClick={() => setHidden({ syllabus: true, mascot: true, guide: true, input: true })}
        >
          🧘 FOCUS STAGE &amp; CODE
        </button>
        {hiddenKeys.length > 0 && (
          <>
            {hiddenKeys.map((k) => (
              <button key={k} type="button" className="mini-action-btn restore-pill" onClick={() => show(k)}>
                + {PANEL_LABELS[k] ?? k}
              </button>
            ))}
            <button type="button" className="mini-action-btn" onClick={() => setHidden({})}>
              ↺ SHOW ALL
            </button>
          </>
        )}
      </div>

      {!hidden.syllabus && (
        <section className="panel module-strip glass-3d">
          <div className="panel-title">
            <span>COMPLETE DSA SYLLABUS (TYPE INPUT &amp; ANIMATE IN ANY SECTION 🚀)</span>
            <span className="panel-title-rule" />
            <span className="cartoon-badge">ALL 9 MODULES INTERACTIVE</span>
            <button type="button" className="panel-hide-btn" onClick={() => hide('syllabus')}>
              HIDE ✕
            </button>
          </div>

          <div className="module-grid">
            {DSA_MODULES.map((mod) => {
              const isActiveMod = mod.id === activeModule.id;
              const selectedSubId = cardSelectedTopic[mod.id] ?? mod.topics[0].id;
              const cardTopic = mod.topics.find((t) => t.id === selectedSubId) ?? mod.topics[0];
              const cardVal = cardInputs[mod.id] ?? cardTopic.defaultInput;

              return (
                <div key={mod.id} className={`module-card-3d ${isActiveMod ? 'module-card-active' : ''}`}>
                  <div className="module-card-head">
                    <span className="module-num">{mod.number}</span>
                    <strong>{mod.emoji} {mod.title}</strong>
                    <span className="track-tag">{mod.track}</span>
                  </div>
                  <p className="module-sub">{mod.subtitle}</p>

                  <div className="topic-chip-row">
                    {mod.topics.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        className={`topic-chip ${cardTopic.id === t.id ? 'topic-chip-active' : ''}`}
                        onClick={() => {
                          setCardSelectedTopic((prev) => ({ ...prev, [mod.id]: t.id }));
                          setCardInputs((prev) => ({ ...prev, [mod.id]: t.defaultInput }));
                          onSelectTopicId(t.id);
                        }}
                      >
                        {t.emoji} {t.title}
                      </button>
                    ))}
                  </div>

                  {/* Inline quick input & animated execution trigger per module card */}
                  <div className="card-runner">
                    <input
                      type="text"
                      className="text-input card-runner-input"
                      aria-label={`Input for ${cardTopic.title}`}
                      placeholder={cardTopic.inputHint}
                      value={cardVal}
                      onChange={(e) => setCardInputs((prev) => ({ ...prev, [mod.id]: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') runTopicWithInput(cardTopic, cardVal, true);
                      }}
                    />
                    <button
                      type="button"
                      className="button button-primary card-run-btn"
                      onClick={() => runTopicWithInput(cardTopic, cardVal, true)}
                    >
                      ▶ RUN
                    </button>
                  </div>
                  <div className="card-runner-hint">
                    <span>{cardTopic.inputHint}</span>
                    {cardTopic.linkToTreeLab && (
                      <button
                        type="button"
                        className="inline-link-btn"
                        onClick={() => onOpenTreeLab(cardTopic.linkToTreeLab!)}
                      >
                        🌳 Tree Lab ↗
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {!hidden.mascot && (
        <CartoonMascot
          mood={playing ? 'excited' : 'happy'}
          name={`${activeModule.emoji} MODULE ${activeModule.number} · ${activeTopic.title.toUpperCase()}`}
          quote={`${activeTopic.analogy}  —  😂 "${activeTopic.joke}"`}
          emoji={activeTopic.emoji}
          onHide={() => hide('mascot')}
        />
      )}

      <div
        ref={stageAnchorRef}
        className="dsa-workspace"
        style={{ gridTemplateColumns: showLeftCol ? '370px minmax(0, 1fr)' : 'minmax(0, 1fr)' }}
      >
        {showLeftCol && (
          <div className="column">
            {!hidden.guide && (
              <section className="panel glass-3d">
                <div className="panel-title">
                  <span>{activeTopic.emoji} CONCEPT GUIDE &amp; MEMES</span>
                  <span className="panel-title-rule" />
                  <button type="button" className="panel-hide-btn" onClick={() => hide('guide')}>
                    HIDE ✕
                  </button>
                </div>
                <h2 className="dsa-topic-title">{activeTopic.title}</h2>
                <p className="dsa-topic-tagline">{activeTopic.tagline}</p>
                <p className="definition-summary">{activeTopic.definition}</p>

                <div className="complexity-grid" style={{ marginTop: 14 }}>
                  <div className="complexity-chip">
                    <span>TIME</span>
                    <strong>{activeTopic.timeComplexity}</strong>
                  </div>
                  <div className="complexity-chip">
                    <span>SPACE</span>
                    <strong>{activeTopic.spaceComplexity}</strong>
                  </div>
                </div>

                <div className="meme-box">
                  <div className="mascot-header">
                    <span className="eyebrow">😂 MEME CORNER</span>
                    <button
                      type="button"
                      className="mini-action-btn"
                      onClick={() => {
                        const j = randomJoke(extraMeme ?? activeTopic.meme);
                        setExtraMeme(`${j.emoji} ${j.text}`);
                      }}
                    >
                      🔀 SHUFFLE
                    </button>
                  </div>
                  <p>{extraMeme ?? activeTopic.meme}</p>
                </div>

                <div className="subhead">KEY PATTERNS &amp; OPERATIONS</div>
                <ul className="dsa-bullet-list">
                  {activeTopic.patterns.map((p) => <li key={p}>{p}</li>)}
                </ul>

                <div className="subhead">WATCH OUT! (COMMON GOTCHAS)</div>
                <ul className="dsa-bullet-list dsa-gotcha-list">
                  {activeTopic.gotchas.map((g) => <li key={g}>{g}</li>)}
                </ul>

                {activeTopic.linkToTreeLab && (
                  <button
                    type="button"
                    className="button button-primary button-3d"
                    style={{ width: '100%', marginTop: 14 }}
                    onClick={() => onOpenTreeLab(activeTopic.linkToTreeLab!)}
                  >
                    🌳 OPEN LIVE JAVA {activeTopic.linkToTreeLab.replace('_', ' ')} LAB ↗
                  </button>
                )}
              </section>
            )}

            {!hidden.input && (
              <section className="panel glass-3d">
                <div className="panel-title">
                  <span>🎛️ ACTIVE TOPIC INPUT</span>
                  <span className="panel-title-rule" />
                  <button type="button" className="panel-hide-btn" onClick={() => hide('input')}>
                    HIDE ✕
                  </button>
                </div>
                <label className="field-label" htmlFor="dsa-input">INPUT DATA</label>
                <input
                  id="dsa-input"
                  className="text-input"
                  value={rawInput}
                  onChange={(e) => setRawInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') runTopicWithInput(activeTopic, rawInput);
                  }}
                />
                <p className="hint">{activeTopic.inputHint}</p>
                <button
                  type="button"
                  className="button button-primary button-3d"
                  style={{ width: '100%', marginTop: 12 }}
                  onClick={() => runTopicWithInput(activeTopic, rawInput)}
                >
                  ▶ RUN &amp; ANIMATE LINE BY LINE
                </button>

                <div className="preset-chips">
                  {activeTopic.presets.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      className="topic-chip"
                      onClick={() => runTopicWithInput(activeTopic, preset.input)}
                    >
                      ⚡ {preset.label}
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        <div className="column">
          <section className="panel glass-3d">
            <div className="panel-title">
              <span>🎮 3D ANIMATION STAGE · {activeTopic.emoji} {activeTopic.title.toUpperCase()}</span>
              <span className="panel-title-rule" />
              {currentFrame?.badge && <span className="cartoon-badge">{currentFrame.badge}</span>}
            </div>

            {currentFrame && <DsaStage3D visual={currentFrame.visual} />}

            <div className="control-row" style={{ marginTop: 14 }}>
              <button
                className="button button-ghost"
                onClick={() => { setPlaying(false); setStepIndex((i) => Math.max(0, i - 1)); }}
                disabled={stepIndex === 0}
              >
                ◀ PREV
              </button>
              <button
                className="button button-primary button-3d control-main"
                onClick={() => {
                  if (stepIndex >= steps.length - 1) setStepIndex(0);
                  setPlaying((p) => !p);
                }}
              >
                {playing ? '❚❚ PAUSE' : '▶ PLAY'}
              </button>
              <button
                className="button button-ghost"
                onClick={() => { setPlaying(false); setStepIndex((i) => Math.min(steps.length - 1, i + 1)); }}
                disabled={stepIndex >= steps.length - 1}
              >
                NEXT ▶
              </button>
              <button
                className="button button-ghost"
                onClick={() => { setStepIndex(0); setPlaying(true); }}
              >
                ↻ REPLAY
              </button>
            </div>

            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>

            <div className="control-meta">
              <span>STEP {String(safeIndex + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')} · {currentFrame?.title}</span>
              <span className="kbd-hint">SPACE / ← / →</span>
              <label className="speed-label" htmlFor="dsa-speed">SPEED</label>
              <select
                id="dsa-speed"
                className="select-input"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value) as Speed)}
              >
                {SPEEDS.map((s) => <option key={s} value={s}>{s}x</option>)}
              </select>
            </div>
          </section>

          {!hidden.code && (
            <CodeTracePanel
              title={codeTitle}
              language={language}
              onLanguageChange={onLanguageChange}
              code={displayedCode}
              activeLines={currentFrame?.activeLines[language] ?? [1]}
              variables={currentFrame?.variables ?? []}
              stepExplanation={currentFrame?.explanation}
              onHide={() => hide('code')}
            />
          )}
        </div>
      </div>
    </div>
  );
}
