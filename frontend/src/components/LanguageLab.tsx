import type { ProgrammingLanguage } from '../types';
import { CartoonMascot } from './CartoonMascot';

interface LanguageLabProps {
  language: ProgrammingLanguage;
  onLanguageChange: (lang: ProgrammingLanguage) => void;
}

const LANG_CARDS: {
  id: ProgrammingLanguage;
  name: string;
  emoji: string;
  memoryModel: string;
  stlBuiltins: string[];
  intAndIo: string;
  joke: string;
}[] = [
  {
    id: 'python',
    name: 'Python 3',
    emoji: '🐍',
    memoryModel: 'Everything is a heap object reference; garbage-collected. Watch list/dict constant-factor overhead and ~1,000 recursion depth limit (`sys.setrecursionlimit`).',
    stlBuiltins: ['heapq (min-heap only — negate for max)', 'bisect (binary search bounds)', 'collections.deque (O(1) queue/deque)', 'functools.lru_cache / OrderedDict'],
    intAndIo: 'Arbitrary-precision integers (never overflows, though big ints slow down!). Use `sys.stdin.read` for fast CP I/O.',
    joke: "Python dev in interview: 'Look I solved LRU Cache in 4 lines!' C++ dev: 'Yeah, at 40× the memory overhead 😭'",
  },
  {
    id: 'java',
    name: 'Java 17+',
    emoji: '☕',
    memoryModel: 'Objects live on heap via references with GC. Beware autoboxing overhead (`List<Integer>` vs `int[]`) in primitive-heavy loops!',
    stlBuiltins: ['PriorityQueue (min-heap by default)', 'TreeMap / TreeSet (Red-Black Tree!)', 'ArrayDeque (faster Stack & Queue than LinkedList)', 'Arrays.binarySearch / Collections.sort'],
    intAndIo: '32-bit `int` overflows around 2.14×10⁹ — use `long` for prefix sums & Dijkstra weights! Use `BufferedReader` + `StringTokenizer` for fast I/O.',
    joke: "Java dev trying to write `Hello World` in a timed contest: `public static void main(String[] args)` — time already half over ☕😂",
  },
  {
    id: 'cpp',
    name: 'C++20',
    emoji: '⚡',
    memoryModel: 'Exposes raw pointers, iterators, and explicit value vs heap semantics. Cache-friendly contiguous `std::vector` beats linked nodes!',
    stlBuiltins: ['std::priority_queue (max-heap by default)', 'std::lower_bound / upper_bound', 'std::deque / std::set / std::map (Red-Black)', 'std::unordered_map (use custom splitmix64 hash on CF!)'],
    intAndIo: '32-bit `int` overflows silently (UB on signed overflow)! Use `long long` (`int64_t`) + `ios::sync_with_stdio(false); cin.tie(nullptr);`.',
    joke: "C++ dev: 'Manual memory gives me ultimate power!' Also C++ dev 3 minutes later: `Segmentation fault (core dumped)` 💀",
  },
  {
    id: 'javascript',
    name: 'JavaScript / TypeScript',
    emoji: '🟨',
    memoryModel: 'Garbage-collected references; V8 optimizes dense numeric arrays (`TypedArray`) well, while sparse/mixed arrays deoptimize.',
    stlBuiltins: ['Map & Set preserve insertion order (great for LRU!)', 'No built-in PriorityQueue — write a 20-line binary heap!', 'Array.sort needs `(a, b) => a - b` (default sorts as strings!)', 'BigInt (`123n`) for > 53-bit integer precision'],
    intAndIo: 'Numbers are IEEE-754 doubles (exact ints up to `2^53 - 1 = Number.MAX_SAFE_INTEGER`). Always pass numeric comparator to `.sort()`!',
    joke: "JavaScript `[10, 2, 1].sort()` → `[1, 10, 2]` because strings! Every JS DSA student suffers this once 😅",
  },
];

export function LanguageLab({ language, onLanguageChange }: LanguageLabProps) {
  return (
    <div className="language-lab">
      <CartoonMascot
        mood="thinking"
        name="POLYGLOT MENTOR // SYLLABUS PAGE 2"
        quote="The core DSA algorithms NEVER change across languages — only memory semantics, built-in libraries, and integer overflow traps change! Pick your weapon below ⚔️"
        emoji="🌐"
      />

      <section className="panel glass-3d" style={{ marginBottom: 16 }}>
        <div className="panel-title">
          <span>WHAT CHANGES ACROSS HIGH-LEVEL LANGUAGES?</span>
          <span className="panel-title-rule" />
          <span className="cartoon-badge">PYTHON · JAVA · C++ · JS</span>
        </div>

        <div className="lang-cards-grid">
          {LANG_CARDS.map((card) => {
            const active = card.id === language;
            return (
              <div
                key={card.id}
                className={`lang-card-3d ${active ? 'lang-card-active' : ''}`}
                onClick={() => onLanguageChange(card.id)}
              >
                <div className="lang-card-head">
                  <h3>{card.emoji} {card.name}</h3>
                  {active && <span className="cartoon-badge">ACTIVE TRACE LANG</span>}
                </div>

                <div className="subhead">1. MEMORY &amp; REFERENCES</div>
                <p className="definition-summary" style={{ fontSize: 13 }}>{card.memoryModel}</p>

                <div className="subhead">2. STANDARD LIBRARIES (DON&apos;T REINVENT!)</div>
                <ul className="dsa-bullet-list">
                  {card.stlBuiltins.map((b) => <li key={b}>{b}</li>)}
                </ul>

                <div className="subhead">3. INTEGER WIDTH &amp; FAST I/O</div>
                <p className="definition-summary" style={{ fontSize: 13 }}>{card.intAndIo}</p>

                <div className="meme-box" style={{ marginTop: 12 }}>
                  <span className="eyebrow">😂 LANGUAGE MEME</span>
                  <p>{card.joke}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
