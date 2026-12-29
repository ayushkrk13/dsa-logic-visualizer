import { useEffect, useState } from 'react';

const BUILDER_GITHUB_URL = 'https://github.com/ayushkrk13';
const REPO_URL = 'https://github.com/ayushkrk13/non-linear-visualizer';
// Update this constant with your exact LinkedIn profile slug when ready:
const BUILDER_LINKEDIN_URL = 'https://www.linkedin.com/search/results/all/?keywords=Ayush%20Kumar%20Raunak';
const STORAGE_KEY = 'dsa-vision-contributions-v1';

interface ContributionItem {
  id: string;
  name: string;
  category: string;
  language: string;
  title: string;
  details: string;
  createdAt: string;
}

const CATEGORIES = [
  'Missing DSA Topic',
  'Algorithm / Code Fix',
  'Funny Joke / Meme Idea',
  'New Programming Language',
  '3D Animation / UI Idea',
];

export function FooterHub() {
  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [language, setLanguage] = useState('Any / Multi-language');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [items, setItems] = useState<ContributionItem[]>([]);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setItems(JSON.parse(saved) as ContributionItem[]);
    } catch {
      // ignore storage errors
    }
  }, []);

  const persist = (next: ContributionItem[]) => {
    setItems(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !details.trim()) {
      setNotice('⚠️ Please add both a short title and a few details about what is missing!');
      return;
    }
    const entry: ContributionItem = {
      id: `${Date.now()}`,
      name: name.trim() || 'Anonymous Learner',
      category,
      language,
      title: title.trim(),
      details: details.trim(),
      createdAt: new Date().toLocaleDateString(),
    };
    persist([entry, ...items].slice(0, 6));
    setTitle('');
    setDetails('');
    setNotice('🎉 Saved locally! You can also submit it directly as a GitHub Issue below.');
  };

  const buildIssueUrl = (item?: ContributionItem) => {
    const t = item ? `[${item.category}] ${item.title}` : `[${category}] ${title || 'New DSA suggestion'}`;
    const b = item
      ? `**Contributor:** ${item.name}\n**Category:** ${item.category}\n**Language:** ${item.language}\n\n${item.details}`
      : `**Contributor:** ${name || 'Anonymous Learner'}\n**Category:** ${category}\n**Language:** ${language}\n\n${details}`;
    return `${REPO_URL}/issues/new?title=${encodeURIComponent(t)}&body=${encodeURIComponent(b)}`;
  };

  return (
    <footer className="footer-hub-wrap">
      <div className="panel footer-hub-panel glass-3d">
        <div className="panel-title">
          <span>🚀 CONTRIBUTE SOMETHING MISSING &amp; MEET THE BUILDER</span>
          <span className="panel-title-rule" />
          <button type="button" className="panel-hide-btn" onClick={() => setOpen((v) => !v)}>
            {open ? 'HIDE ✕' : 'SHOW ▾'}
          </button>
        </div>

        {open && (
          <div className="footer-hub-grid">
            {/* Builder Bio & Connect */}
            <div className="builder-card-3d">
              <div className="builder-avatar">AK</div>
              <div className="builder-info">
                <span className="cartoon-badge">👨‍💻 CREATOR &amp; BUILDER</span>
                <h3>Ayush Kumar Raunak</h3>
                <p className="builder-desc">
                  Building interactive, student-friendly visualizers so DSA stops feeling like boring dry textbook slides
                  and starts feeling like a fun 3D playground! Powered by curiosity, coffee ☕, Java + React, and terrible
                  recursion jokes.
                </p>

                <div className="builder-links">
                  <a
                    className="button button-primary builder-link-btn"
                    href={BUILDER_GITHUB_URL}
                    target="_blank"
                    rel="noreferrer"
                  >
                    🐙 GITHUB (@ayushkrk13)
                  </a>
                  <a
                    className="button builder-link-btn"
                    href={BUILDER_LINKEDIN_URL}
                    target="_blank"
                    rel="noreferrer"
                  >
                    💼 LINKEDIN
                  </a>
                  <a
                    className="button button-ghost builder-link-btn"
                    href={REPO_URL}
                    target="_blank"
                    rel="noreferrer"
                  >
                    ⭐ VIEW REPO ↗
                  </a>
                </div>
              </div>
            </div>

            {/* Contributor Form */}
            <form className="contrib-form" onSubmit={handleSubmit}>
              <div className="contrib-head">
                <h4>💡 Spotted something missing? Add it up!</h4>
                <p>Missing a topic (Fenwick, Trie delete, A*, DP on Trees)? Got a spicier meme or bug fix? Drop it here!</p>
              </div>

              <div className="contrib-row-2">
                <div>
                  <label className="field-label" htmlFor="contrib-name">YOUR NAME (OPTIONAL)</label>
                  <input
                    id="contrib-name"
                    className="text-input contrib-input"
                    placeholder="e.g. Priya / CodeNinja"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="contrib-cat">CATEGORY</label>
                  <select
                    id="contrib-cat"
                    className="text-input contrib-input"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="contrib-row-2">
                <div>
                  <label className="field-label" htmlFor="contrib-title">WHAT&apos;S MISSING? *</label>
                  <input
                    id="contrib-title"
                    className="text-input contrib-input"
                    placeholder="e.g. Bellman-Ford interactive table"
                    value={title}
                    onChange={(e) => { setTitle(e.target.value); setNotice(null); }}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="contrib-lang">LANGUAGE</label>
                  <input
                    id="contrib-lang"
                    className="text-input contrib-input"
                    placeholder="Python / Java / C++ / JS"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                  />
                </div>
              </div>

              <label className="field-label" htmlFor="contrib-details" style={{ marginTop: 8 }}>
                EXPLANATION / EXAMPLE / MEME IDEA *
              </label>
              <textarea
                id="contrib-details"
                className="text-input contrib-textarea"
                rows={3}
                placeholder="Describe the topic, sample input, expected animation, or joke..."
                value={details}
                onChange={(e) => { setDetails(e.target.value); setNotice(null); }}
              />

              {notice && <p className="input-message">{notice}</p>}

              <div className="contrib-actions">
                <button type="submit" className="button button-primary">
                  💾 SAVE IDEA
                </button>
                <a
                  className="button builder-link-btn"
                  href={buildIssueUrl()}
                  target="_blank"
                  rel="noreferrer"
                >
                  🐙 SUBMIT AS GITHUB ISSUE ↗
                </a>
              </div>

              {items.length > 0 && (
                <div className="contrib-list">
                  <div className="subhead">SAVED COMMUNITY IDEAS <span>{items.length}</span></div>
                  {items.map((item) => (
                    <div key={item.id} className="contrib-item">
                      <div>
                        <strong>{item.title}</strong>
                        <span className="contrib-meta"> · {item.category} · by {item.name} ({item.createdAt})</span>
                        <p>{item.details}</p>
                      </div>
                      <div className="contrib-item-actions">
                        <a
                          className="mini-action-btn"
                          href={buildIssueUrl(item)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          ISSUE ↗
                        </a>
                        <button
                          type="button"
                          className="panel-hide-btn"
                          title="Delete saved idea"
                          onClick={() => persist(items.filter((x) => x.id !== item.id))}
                        >
                          🗑
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </form>
          </div>
        )}
      </div>

      <div className="site-footer">
        <span>DSA VISION // JAVA 17 ENGINE · 3D CARTOON GLASSMORPHISM · PYTHON / JAVA / C++ / JS</span>
        <span>AVL · BST · RED-BLACK · B-TREE · B+ TREE · FULL DSA SYLLABUS</span>
      </div>
    </footer>
  );
}
