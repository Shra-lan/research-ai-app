import React, { useState } from "react";
import axios from "axios";
import LoginPage from "./LoginPage";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');

  .dash-root { min-height: 100vh; background: #0a0e1a; font-family: 'DM Sans', sans-serif; color: #e8e4d9; position: relative; overflow-x: hidden; }
  .grid-bg { position: fixed; inset: 0; background-image: linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px); background-size: 48px 48px; pointer-events: none; z-index: 0; }
  .dash-nav { position: relative; z-index: 10; padding: 20px 40px; border-bottom: 1px solid rgba(200,170,90,0.15); display: flex; justify-content: space-between; align-items: center; background: rgba(10, 14, 26, 0.8); backdrop-filter: blur(10px); }
  .dash-container { position: relative; z-index: 10; max-width: 1400px; margin: 40px auto; padding: 0 20px; display: grid; grid-template-columns: 1fr 2fr; gap: 30px; }
  .dash-card { background: rgba(15,20,35,0.94); border: 1px solid rgba(200,170,90,0.18); border-radius: 6px; padding: 28px; box-shadow: 0 0 0 1px rgba(255,255,255,0.04), 0 16px 40px rgba(0,0,0,0.4); }
  .dash-heading { font-family: 'DM Serif Display', serif; font-size: 22px; color: #f0ede4; margin-bottom: 18px; display: flex; align-items: center; gap: 10px; }
  .dash-heading em { font-style: italic; color: #c8aa5a; }

  .ra-input { width: 100%; padding: 11px 13px; margin-bottom: 14px; background: rgba(255,255,255,0.04); border: 1px solid rgba(232,228,217,0.12); border-radius: 3px; color: #e8e4d9; font-family: 'DM Sans', sans-serif; font-size: 14px; outline: none; transition: all .2s; box-sizing: border-box; }
  .ra-input:focus { border-color: rgba(200,170,90,0.5); background: rgba(200,170,90,0.04); }
  select.ra-input option { background: #0f1423; color: #e8e4d9; }

  .btn-primary { width: 100%; padding: 12px 20px; background: #c8aa5a; border: none; border-radius: 3px; color: #0a0e1a; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 600; cursor: pointer; transition: all .2s; }
  .btn-primary:hover { background: #d9bc6e; }
  .btn-outline { background: transparent; border: 1px solid #c8aa5a; color: #c8aa5a; padding: 6px 14px; border-radius: 3px; cursor: pointer; font-family: 'DM Sans', sans-serif; font-size: 12px; font-weight: 500; transition: all .2s; white-space: nowrap; }
  .btn-outline:hover { background: rgba(200,170,90,0.12); }

  /* ── Paper cards ──────────────────────────────── */
  .papers-list { margin-top: 18px; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 14px; max-height: 520px; overflow-y: auto; }
  .papers-list::-webkit-scrollbar { width: 4px; }
  .papers-list::-webkit-scrollbar-track { background: transparent; }
  .papers-list::-webkit-scrollbar-thumb { background: rgba(200,170,90,0.25); border-radius: 2px; }

  .paper-card { padding: 14px 0; border-bottom: 1px solid rgba(232,228,217,0.07); }
  .paper-card:last-child { border-bottom: none; }

  .paper-title-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 6px; }
  .paper-title { font-weight: 600; font-size: 13.5px; color: #e8e4d9; line-height: 1.4; flex: 1; }

  .paper-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 6px; }
  .meta-badge { font-size: 11px; color: rgba(232,228,217,0.45); display: flex; align-items: center; gap: 3px; }
  .meta-sep { color: rgba(232,228,217,0.15); font-size: 10px; }

  .paper-abstract { font-size: 12.5px; color: rgba(232,228,217,0.5); line-height: 1.55; margin-bottom: 8px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }

  .paper-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

  .link-btn { display: inline-flex; align-items: center; gap: 5px; padding: 5px 11px; border-radius: 3px; font-size: 11.5px; font-family: 'DM Sans', sans-serif; font-weight: 500; text-decoration: none; transition: all .18s; cursor: pointer; border: 1px solid; }
  .link-btn-gold { color: #c8aa5a; border-color: rgba(200,170,90,0.35); background: rgba(200,170,90,0.06); }
  .link-btn-gold:hover { background: rgba(200,170,90,0.14); border-color: #c8aa5a; }
  .link-btn-blue { color: #7eb3e8; border-color: rgba(126,179,232,0.3); background: rgba(126,179,232,0.06); }
  .link-btn-blue:hover { background: rgba(126,179,232,0.13); border-color: #7eb3e8; }
  .link-btn-dim { color: rgba(232,228,217,0.4); border-color: rgba(232,228,217,0.1); background: transparent; }
  .link-btn-dim:hover { color: rgba(232,228,217,0.7); border-color: rgba(232,228,217,0.25); }

  .cite-pill { font-size: 10.5px; color: rgba(200,170,90,0.7); background: rgba(200,170,90,0.08); border: 1px solid rgba(200,170,90,0.15); border-radius: 20px; padding: 2px 8px; white-space: nowrap; }

  /* ── Analysis panel ───────────────────────────── */
  .tag-badge { display: inline-block; padding: 4px 10px; margin: 0 8px 8px 0; background: rgba(200,170,90,0.12); border: 1px solid rgba(200,170,90,0.3); border-radius: 20px; font-size: 12px; color: #c8aa5a; }
  .summary-box { background: rgba(255,255,255,0.02); padding: 18px; border-radius: 4px; border-left: 3px solid #c8aa5a; line-height: 1.65; font-size: 14px; white-space: pre-wrap; margin-bottom: 18px; }

  .score-header { display: flex; align-items: center; gap: 20px; margin-bottom: 18px; padding-bottom: 18px; border-bottom: 1px solid rgba(255,255,255,0.05); }
  .score-circle { width: 68px; height: 68px; border-radius: 50%; border: 3px solid #c8aa5a; display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: bold; color: #c8aa5a; font-family: 'DM Serif Display', serif; flex-shrink: 0; }
  .score-text { flex: 1; font-size: 13.5px; color: rgba(232,228,217,0.8); line-height: 1.55; }

  .improvement-box { background: rgba(220,80,80,0.05); border: 1px solid rgba(220,80,80,0.2); padding: 18px; border-radius: 4px; margin-bottom: 18px; }
  .improvement-box h4 { margin: 0 0 10px 0; color: #dc5050; font-family: 'DM Serif Display', serif; }

  .timeline { position: relative; padding-left: 28px; margin: 14px 0; }
  .timeline::before { content: ''; position: absolute; left: 6px; top: 0; bottom: 0; width: 2px; background: rgba(200,170,90,0.2); }
  .timeline-step { position: relative; margin-bottom: 18px; }
  .timeline-step::before { content: ''; position: absolute; left: -26px; top: 4px; width: 11px; height: 11px; border-radius: 50%; background: #0a0e1a; border: 2px solid #c8aa5a; }
  .step-title { font-weight: bold; color: #c8aa5a; margin-bottom: 3px; font-size: 14px; }
  .step-desc { font-size: 13px; color: rgba(232,228,217,0.65); }

  .loading { opacity: 0.5; pointer-events: none; }
  .empty-state { text-align: center; padding: 36px 0; color: rgba(232,228,217,0.28); font-size: 14px; }
`;

/* ── tiny icon helpers ─────────────────────────────────────────── */
const IconExternal = () => (
  <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M5 2H2v8h8V7M7 2h3v3M10 2L5.5 6.5" strokeLinecap="round"/>
  </svg>
);
const IconPDF = () => (
  <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor">
    <path d="M2 1h6l2 2v8H2V1zm6 0v2h2M4 6h4M4 8h3" stroke="currentColor" fill="none" strokeWidth="1.1"/>
  </svg>
);
const IconArXiv = () => <span style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "-.03em" }}>arXiv</span>;
const IconCite  = () => (
  <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4">
    <path d="M2 3h8M2 6h6M2 9h4" strokeLinecap="round"/>
  </svg>
);

/* ── PaperCard component ───────────────────────────────────────── */
function PaperCard({ paper, onAnalyze }) {
  const [expanded, setExpanded] = useState(false);

  const authorStr = paper.authors && paper.authors.length
    ? paper.authors.join(", ")
    : "Unknown authors";

  return (
    <div className="paper-card">
      <div className="paper-title-row">
        <div className="paper-title">{paper.title}</div>
        <button className="btn-outline" onClick={() => onAnalyze(paper.abstract)}>
          Analyse
        </button>
      </div>

      {/* Meta row */}
      <div className="paper-meta">
        {paper.year && (
          <>
            <span className="meta-badge">📅 {paper.year}</span>
            <span className="meta-sep">•</span>
          </>
        )}
        <span className="meta-badge" style={{ maxWidth: "240px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          ✍️ {authorStr}
        </span>
        {paper.venue && (
          <>
            <span className="meta-sep">•</span>
            <span className="meta-badge" style={{ fontStyle: "italic" }}>
              {paper.venue}
            </span>
          </>
        )}
        {paper.citations > 0 && (
          <span className="cite-pill">📊 {paper.citations.toLocaleString()} citations</span>
        )}
      </div>

      {/* Abstract (collapsible) */}
      <div
        className="paper-abstract"
        style={expanded ? { WebkitLineClamp: "unset" } : {}}
      >
        {paper.abstract}
      </div>
      {paper.abstract && paper.abstract.length > 220 && (
        <button
          onClick={() => setExpanded(!expanded)}
          style={{ background: "none", border: "none", color: "rgba(200,170,90,0.6)", fontSize: "11.5px", cursor: "pointer", padding: "0 0 8px 0", fontFamily: "'DM Sans', sans-serif" }}
        >
          {expanded ? "Show less ↑" : "Read more ↓"}
        </button>
      )}

      {/* Action links */}
      <div className="paper-actions">
        {/* Primary / best link */}
        {paper.link && (
          <a className="link-btn link-btn-gold" href={paper.link} target="_blank" rel="noopener noreferrer">
            <IconExternal /> View Paper
          </a>
        )}
        {/* PDF if different from primary link */}
        {paper.pdf_url && paper.pdf_url !== paper.link && (
          <a className="link-btn link-btn-blue" href={paper.pdf_url} target="_blank" rel="noopener noreferrer">
            <IconPDF /> Free PDF
          </a>
        )}
        {/* ArXiv */}
        {paper.arxiv_url && paper.arxiv_url !== paper.link && (
          <a className="link-btn link-btn-blue" href={paper.arxiv_url} target="_blank" rel="noopener noreferrer">
            <IconArXiv /> ArXiv
          </a>
        )}
        {/* Semantic Scholar always as fallback label */}
        {paper.ss_url && (
          <a className="link-btn link-btn-dim" href={paper.ss_url} target="_blank" rel="noopener noreferrer">
            <IconCite /> Semantic Scholar
          </a>
        )}
      </div>
    </div>
  );
}

/* ── Main App ──────────────────────────────────────────────────── */
function App() {
  const [isLoggedIn, setIsLoggedIn]   = useState(false);
  const [query, setQuery]             = useState("");
  const [purpose, setPurpose]         = useState("");
  const [papers, setPapers]           = useState([]);
  const [loading, setLoading]         = useState(false);
  const [analysis, setAnalysis]       = useState(null);
  const [searchDone, setSearchDone]   = useState(false);

  const processAnalysis = async (apiCall) => {
    setLoading(true);
    setAnalysis(null);
    try {
      const res = await apiCall();
      if (res.data && res.data.summary) {
        setAnalysis(res.data);
      } else {
        setAnalysis({ summary: "Failed to parse document structure.", tags: [], score: 0 });
      }
    } catch (error) {
      console.error("Analysis failed", error);
      setAnalysis({ summary: "Error communicating with server.", tags: [], score: 0 });
    }
    setLoading(false);
  };

  const handleUpload = (e) => {
    if (!e.target.files[0]) return;
    const formData = new FormData();
    formData.append("file", e.target.files[0]);
    processAnalysis(() => axios.post("http://localhost:5000/upload", formData));
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearchDone(false);
    setPapers([]);
    try {
      const res = await axios.get(`http://localhost:5000/search?query=${encodeURIComponent(query)}&purpose=${encodeURIComponent(purpose)}`);
      setPapers(res.data);
      setSearchDone(true);
    } catch (error) {
      console.error("Search failed", error);
    }
    setLoading(false);
  };

  const handleAnalyze = (abstract) => {
    processAnalysis(() => axios.post("http://localhost:5000/analyze", { text: abstract }));
  };

  if (!isLoggedIn) return <LoginPage onLoginSuccess={() => setIsLoggedIn(true)} />;

  return (
    <>
      <style>{styles}</style>
      <div className="dash-root">
        <div className="grid-bg" />

        <nav className="dash-nav">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <svg width="20" height="20" viewBox="0 0 16 16" fill="none">
              <path d="M2 2h7l3 3v9H2V2z" stroke="#c8aa5a" strokeWidth="1.2"/>
              <path d="M9 2v3h3" stroke="#c8aa5a" strokeWidth="1.2"/>
            </svg>
            <span style={{ fontFamily: "'DM Serif Display', serif", fontSize: "18px" }}>
              Research <span style={{ color: "#c8aa5a" }}>Analyser</span>
            </span>
          </div>
          <button
            style={{ background: "transparent", border: "1px solid #c8aa5a", color: "#c8aa5a", padding: "8px 16px", borderRadius: "3px", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontSize: "13px" }}
            onClick={() => setIsLoggedIn(false)}
          >
            Sign Out
          </button>
        </nav>

        <div className="dash-container">

          {/* ── LEFT COLUMN ─────────────────────────────── */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

            {/* Search card */}
            <div className={`dash-card ${loading ? "loading" : ""}`}>
              <h2 className="dash-heading">🔍 Search <em>Database</em></h2>

              <input
                type="text"
                className="ra-input"
                placeholder="Topic (e.g., Transformer architectures)…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />

              <select className="ra-input" value={purpose} onChange={(e) => setPurpose(e.target.value)}>
                <option value="">Any Purpose (General Search)</option>
                <option value="Literature Review">Literature Review / Overview</option>
                <option value="Methodology Implementation">Methodology & Implementation</option>
                <option value="Clinical Trials Medical">Medical / Clinical Trials</option>
                <option value="Data Analysis Dataset">Datasets & Data Analysis</option>
              </select>

              <button className="btn-primary" onClick={handleSearch} disabled={loading}>
                {loading && !analysis ? "Searching…" : "Search Papers"}
              </button>

              {/* Results count */}
              {searchDone && (
                <div style={{ marginTop: "10px", fontSize: "12px", color: "rgba(200,170,90,0.7)" }}>
                  {papers.length} paper{papers.length !== 1 ? "s" : ""} found for "{query}"
                </div>
              )}

              {/* Paper list */}
              {papers.length > 0 && (
                <div className="papers-list">
                  {papers.map((paper, i) => (
                    <PaperCard key={i} paper={paper} onAnalyze={handleAnalyze} />
                  ))}
                </div>
              )}

              {searchDone && papers.length === 0 && (
                <div className="empty-state">No papers found. Try a different keyword.</div>
              )}
            </div>

            {/* Upload card */}
            <div className={`dash-card ${loading ? "loading" : ""}`}>
              <h2 className="dash-heading">📄 Upload <em>Local Paper</em></h2>
              <input
                type="file"
                className="ra-input"
                style={{ padding: "8px" }}
                onChange={handleUpload}
                accept=".pdf"
              />
            </div>
          </div>

          {/* ── RIGHT COLUMN (Analysis) ─────────────────── */}
          <div className={`dash-card ${loading ? "loading" : ""}`}>
            <h2 className="dash-heading">🧠 Analysis <em>Results</em></h2>

            {analysis ? (
              <>
                <div className="score-header">
                  <div className="score-circle">{analysis.score}%</div>
                  <div className="score-text">
                    <strong>Academic Integrity & Quality:</strong><br />
                    {analysis.evaluation}
                  </div>
                </div>

                {analysis.tags && analysis.tags.length > 0 && (
                  <div style={{ marginBottom: "18px" }}>
                    {analysis.tags.map((tag, i) => (
                      <span className="tag-badge" key={i}>{tag}</span>
                    ))}
                  </div>
                )}

                <div className="summary-box">{analysis.summary}</div>

                {analysis.flowchart && analysis.flowchart.length > 0 && (
                  <>
                    <h3 style={{ fontFamily: "'DM Serif Display', serif", color: "#c8aa5a", marginTop: "24px", marginBottom: "6px" }}>
                      Research Flow
                    </h3>
                    <div className="timeline">
                      {analysis.flowchart.map((item, i) => (
                        <div className="timeline-step" key={i}>
                          <div className="step-title">{item.step}</div>
                          <div className="step-desc">{item.desc}</div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {analysis.improvements && analysis.improvements.length > 0 && (
                  <div className="improvement-box">
                    <h4>Scope for Improvement</h4>
                    <ul style={{ margin: 0, paddingLeft: "20px", fontSize: "13.5px", lineHeight: "1.65" }}>
                      {analysis.improvements.map((imp, i) => <li key={i}>{imp}</li>)}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              <div className="empty-state">
                {loading
                  ? "Evaluating academic standards…"
                  : "Upload a PDF or search and click Analyse on a paper to begin the peer review."}
              </div>
            )}
          </div>

        </div>
      </div>
    </>
  );
}

export default App;
