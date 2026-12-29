import { useCallback, useEffect, useState } from 'react';
import { treeApi } from './api/avlApi';
import { AnimationControls } from './components/AnimationControls';
import { CartoonMascot } from './components/CartoonMascot';
import { CodeTracePanel } from './components/CodeTracePanel';
import { DsaStudio } from './components/DsaStudio';
import { ExplanationPanel } from './components/ExplanationPanel';
import { FooterHub } from './components/FooterHub';
import { Header } from './components/Header';
import { HistoryPanel } from './components/HistoryPanel';
import { InfoPanel } from './components/InfoPanel';
import { InputPanel } from './components/InputPanel';
import { LanguageLab } from './components/LanguageLab';
import { LearningPanel } from './components/LearningPanel';
import { TreeCanvas } from './components/TreeCanvas';
import { TreeCharacteristicsCard } from './components/TreeCharacteristicsCard';
import { TreeDefinitionBanner } from './components/TreeDefinitionBanner';
import { TreeSelector } from './components/TreeSelector';
import { DSA_MODULES, findTopicById } from './data/dsaSyllabus';
import { activeTreeCodeLines, FALLBACK_CATALOG, findDefinition, TREE_CODE_TRACES } from './data/treeCatalog';
import { useAnimationController } from './hooks/useAnimationController';
import type {
  AppViewMode,
  OperationResult,
  ProgrammingLanguage,
  TreeDefinition,
  TreeState,
  TreeType,
} from './types';
import { randomValues } from './utils/input';

const EMPTY_STATE: TreeState = {
  root: null,
  nodeCount: 0,
  height: 0,
  rootValue: null,
  balanced: true,
  rotations: 0,
  inorder: [],
  preorder: [],
  postorder: [],
  insertionHistory: [],
  rotationHistory: [],
};

const TREE_PANEL_LABELS: Record<string, string> = {
  selector: '🌳 Tree Tabs',
  mascot: '🤖 ByteBot',
  definition: '📖 Definition',
  input: '🎛️ Input',
  history: '🧾 Log',
  info: '📊 Telemetry',
  examples: '🧪 Examples',
  code: '💻 Code Trace',
  explainer: '🧠 Explainer',
  chars: '😂 Characteristics',
};

export default function App() {
  const [mode, setMode] = useState<AppViewMode>('TREES');
  const [language, setLanguage] = useState<ProgrammingLanguage>('python');
  const [selectedDsaTopicId, setSelectedDsaTopicId] = useState<string>(DSA_MODULES[0].topics[0].id);
  const [catalog, setCatalog] = useState<TreeDefinition[]>(FALLBACK_CATALOG);
  const [activeType, setActiveType] = useState<TreeType>('AVL');
  const [state, setState] = useState<TreeState>(EMPTY_STATE);
  const [message, setMessage] = useState('Waiting for Java engine…');
  const [busy, setBusy] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<number | null>(null);
  const [showHeight, setShowHeight] = useState(false);
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const animation = useAnimationController();

  const hide = (key: string) => setHidden((prev) => ({ ...prev, [key]: true }));
  const show = (key: string) => setHidden((prev) => ({ ...prev, [key]: false }));
  const hiddenKeys = Object.keys(hidden).filter((k) => hidden[k]);

  const activeDefinition = findDefinition(catalog, activeType);
  const activeDsaModule = findTopicById(selectedDsaTopicId).module;

  useEffect(() => {
    treeApi.catalog()
      .then((items) => {
        if (items.length > 0) setCatalog(items);
      })
      .catch(() => {
        // Fallback catalog remains active when backend is offline.
      });
  }, []);

  useEffect(() => {
    let cancelled = false;
    animation.stop();
    setSelectedOrder(null);
    treeApi.state(activeType)
      .then((current) => {
        if (cancelled) return;
        setState(current);
        if (current.root) {
          animation.load({
            success: true,
            message: `${activeDefinition.name} loaded.`,
            state: current,
            steps: [
              {
                index: 0,
                operation: 'BUILD',
                phase: 'READY',
                title: `${activeDefinition.shortLabel} CURRENT STATE`,
                explanation: `Showing the active ${activeDefinition.name} (${current.nodeCount} keys). Insert more values or load an example.`,
                rotationType: null,
                rotationStep: null,
                rotationTargetOrder: null,
                rotationDirection: null,
                root: current.root,
                highlightedOrders: [],
                insertedOrder: null,
                unbalancedOrder: null,
                rotationsSoFar: current.rotations,
              },
            ],
          });
        } else {
          animation.load({ success: true, message: '', state: current, steps: [] });
        }
        setMessage(`${activeDefinition.name} ready. Enter values or load an example.`);
      })
      .catch(() => {
        if (!cancelled) {
          setState(EMPTY_STATE);
          setMessage('Engine offline. Start the Java backend on port 8080.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeType]); // eslint-disable-line react-hooks/exhaustive-deps

  const run = useCallback(async (operation: () => Promise<OperationResult>) => {
    setBusy(true);
    animation.stop();
    try {
      const result = await operation();
      setState(result.state);
      setMessage(result.message);
      setSelectedOrder(null);
      if (result.steps.length > 0) {
        animation.load(result);
      }
    } catch {
      setMessage('Cannot reach the Java backend. Start it with: mvn spring-boot:run');
    } finally {
      setBusy(false);
    }
  }, [animation]);

  const activeSnap = animation.current;
  const activeLines = activeTreeCodeLines(activeType, activeSnap, language);
  const liveTreeVars = [
    { name: 'tree', value: activeDefinition.shortLabel },
    { name: 'phase', value: activeSnap?.phase ?? 'IDLE' },
    { name: 'nodes', value: String(state.nodeCount) },
    { name: 'rotations/splits', value: String(activeSnap?.rotationsSoFar ?? state.rotations) },
  ];

  // Dynamic CSS grid columns so hiding either/both sidebars expands the canvas smoothly!
  const showLeftCol = !hidden.input || !hidden.history;
  const showRightCol = !hidden.info || !hidden.examples;
  const workspaceGrid =
    showLeftCol && showRightCol
      ? '310px minmax(0, 1fr) 310px'
      : showLeftCol
        ? '310px minmax(0, 1fr)'
        : showRightCol
          ? 'minmax(0, 1fr) 310px'
          : 'minmax(0, 1fr)';

  return (
    <div className="app-shell">
      <div className="ambient-orbs" aria-hidden="true">
        <span className="orb orb-1" />
        <span className="orb orb-2" />
      </div>

      <Header
        mode={mode}
        onModeChange={setMode}
        definition={activeDefinition}
        activeModuleId={activeDsaModule.id}
        onSelectDsaModule={(_modId, topicId) => {
          if (topicId) setSelectedDsaTopicId(topicId);
          setMode('DSA');
        }}
        onSelectTreeType={(treeType) => {
          setActiveType(treeType);
          setMode('TREES');
        }}
        language={language}
        animating={animation.playing || busy}
        busy={busy}
        onReset={() => run(() => treeApi.reset(activeType))}
      />

      {mode === 'TREES' && (
        <>
          <div className="focus-bar glass-3d">
            <span className="focus-bar-label">🎛️ LAYOUT:</span>
            <button
              type="button"
              className="mini-action-btn"
              onClick={() =>
                setHidden({
                  selector: true,
                  mascot: true,
                  definition: true,
                  history: true,
                  info: true,
                  examples: true,
                  explainer: true,
                  chars: true,
                })
              }
            >
              🧘 FOCUS CANVAS
            </button>
            <button
              type="button"
              className="mini-action-btn"
              onClick={() =>
                setHidden((prev) => ({
                  ...prev,
                  input: !showLeftCol ? false : true,
                  history: !showLeftCol ? false : true,
                }))
              }
            >
              {showLeftCol ? '◧ HIDE LEFT' : '◧ SHOW LEFT'}
            </button>
            <button
              type="button"
              className="mini-action-btn"
              onClick={() =>
                setHidden((prev) => ({
                  ...prev,
                  info: !showRightCol ? false : true,
                  examples: !showRightCol ? false : true,
                }))
              }
            >
              {showRightCol ? '◨ HIDE RIGHT' : '◨ SHOW RIGHT'}
            </button>
            {hiddenKeys.length > 0 && (
              <>
                {hiddenKeys.map((k) => (
                  <button key={k} type="button" className="mini-action-btn restore-pill" onClick={() => show(k)}>
                    + {TREE_PANEL_LABELS[k] ?? k}
                  </button>
                ))}
                <button type="button" className="mini-action-btn" onClick={() => setHidden({})}>
                  ↺ RESET VIEW
                </button>
              </>
            )}
          </div>

          {!hidden.selector && (
            <TreeSelector
              catalog={catalog}
              activeType={activeType}
              onSelect={setActiveType}
              busy={busy}
              onHide={() => hide('selector')}
            />
          )}

          {!hidden.mascot && (
            <CartoonMascot
              mood={activeSnap?.phase === 'UNBALANCED' ? 'alert' : animation.playing ? 'excited' : 'happy'}
              name={`${activeDefinition.emoji ?? '🌳'} ${activeDefinition.shortLabel} BUDDY`}
              quote={activeDefinition.analogy ?? activeDefinition.tagline}
              emoji={activeDefinition.emoji ?? '🌳'}
              onHide={() => hide('mascot')}
            />
          )}

          {!hidden.definition && (
            <TreeDefinitionBanner
              definition={activeDefinition}
              onHide={() => hide('definition')}
            />
          )}

          <main className="workspace" style={{ gridTemplateColumns: workspaceGrid }}>
            {showLeftCol && (
              <div className="column column-left">
                {!hidden.input && (
                  <InputPanel
                    onInsert={(value) => run(() => treeApi.insert(activeType, value))}
                    onInsertAll={(values) => run(() => treeApi.insertAll(activeType, values))}
                    onDelete={(value) => run(() => treeApi.delete(activeType, value))}
                    onRandom={() => run(() => treeApi.build(activeType, randomValues()))}
                    onClear={() => run(() => treeApi.reset(activeType))}
                    busy={busy}
                    message={message}
                    onHide={() => hide('input')}
                  />
                )}
                {!hidden.history && (
                  <HistoryPanel
                    definition={activeDefinition}
                    state={state}
                    snapshot={animation.current}
                    onHide={() => hide('history')}
                  />
                )}
              </div>
            )}

            <div className="column column-center">
              <TreeCanvas
                definition={activeDefinition}
                snapshot={animation.current}
                selectedOrder={selectedOrder}
                onSelect={setSelectedOrder}
                speed={animation.speed}
                showHeight={showHeight}
                onQuickExample={
                  activeDefinition.examples[0]
                    ? () => run(() => treeApi.build(activeType, activeDefinition.examples[0].values))
                    : undefined
                }
              />
              <AnimationControls
                index={animation.index}
                total={animation.steps.length}
                playing={animation.playing}
                speed={animation.speed}
                onPlayPause={animation.togglePlay}
                onPrevious={animation.previous}
                onNext={animation.next}
                onReplay={animation.replay}
                onSpeed={animation.setSpeed}
              />
              {!hidden.code && (
                <CodeTracePanel
                  title={
                    activeSnap?.operation === 'DELETE'
                      ? `💻 ${activeDefinition.shortLabel} DELETE TRACE (SHOWING INSERT REF)`
                      : `💻 LIVE ${activeDefinition.shortLabel} LINE-BY-LINE CODE`
                  }
                  language={language}
                  onLanguageChange={setLanguage}
                  code={TREE_CODE_TRACES[activeType]}
                  activeLines={activeLines}
                  variables={liveTreeVars}
                  stepExplanation={activeSnap?.explanation ?? 'Insert a number or pick an example to watch code lines highlight in real time!'}
                  onHide={() => hide('code')}
                />
              )}
              {!hidden.explainer && (
                <ExplanationPanel
                  definition={activeDefinition}
                  snapshot={animation.current}
                  steps={animation.steps}
                  index={animation.index}
                  onGoto={animation.goto}
                  onHide={() => hide('explainer')}
                />
              )}
              {!hidden.chars && (
                <TreeCharacteristicsCard
                  definition={activeDefinition}
                  onHide={() => hide('chars')}
                />
              )}
            </div>

            {showRightCol && (
              <div className="column column-right">
                {!hidden.info && (
                  <InfoPanel
                    definition={activeDefinition}
                    state={state}
                    snapshot={animation.current}
                    selectedOrder={selectedOrder}
                    showHeight={showHeight}
                    onToggleHeight={() => setShowHeight((value) => !value)}
                    onSelect={setSelectedOrder}
                    onHide={() => hide('info')}
                  />
                )}
                {!hidden.examples && (
                  <LearningPanel
                    definition={activeDefinition}
                    onExample={(example) => run(() => treeApi.build(activeType, example.values))}
                    busy={busy}
                    onHide={() => hide('examples')}
                  />
                )}
              </div>
            )}
          </main>
        </>
      )}

      {mode === 'DSA' && (
        <DsaStudio
          selectedTopicId={selectedDsaTopicId}
          onSelectTopicId={setSelectedDsaTopicId}
          language={language}
          onLanguageChange={setLanguage}
          onOpenTreeLab={(treeType) => {
            setActiveType(treeType);
            setMode('TREES');
          }}
        />
      )}

      {mode === 'LANGUAGES' && (
        <LanguageLab language={language} onLanguageChange={setLanguage} />
      )}

      <FooterHub />
    </div>
  );
}
