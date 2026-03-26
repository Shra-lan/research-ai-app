import React, { useState } from "react";
import axios from "axios";
import LoginPage from "./LoginPage";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');

  .dash-root {
    min-height: 100vh;
    background: #0a0e1a;
    font-family: 'DM Sans', sans-serif;
    color: #e8e4d9;
    position: relative;
    overflow-x: hidden;
  }
  .grid-bg {
    position: fixed; inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
    background-size: 48px 48px;
    pointer-events: none;
    z-index: 0;
  }
  .dash-nav {
    position: relative; z-index: 10;
    padding: 20px 40px;
    border-bottom: 1px solid rgba(200,170,90,0.15);
    display: flex; justify-content: space-between; align-items: center;
    background: rgba(10, 14, 26, 0.8);
    backdrop-filter: blur(10px);
  }
  .dash-container {
    position: relative; z-index: 10;
    max-width: 1200px; margin: 40px auto; padding: 0 20px;
    display: grid; grid-template-columns: 1fr 2fr; gap: 40px;
  }
  .dash-card {
    background: rgba(15,20,35,0.94);
    border: 1px solid rgba(200,170,90,0.18);
    border-radius: 6px; padding: 30px;
    box-shadow: 0 0 0 1px rgba(255,255,255,0.04), 0 16px 40px rgba(0,0,0,0.4);
  }
  .dash-heading {
    font-family: 'DM Serif Display', serif;
    font-size: 24px; color: #f0ede4; margin-bottom: 20px;
    display: flex; align-items: center; gap: 10px;
  }
  .dash-heading em { font-style: italic; color: #c8aa5a; }
  
  /* Inputs & Buttons */
  .ra-input {
    width: 100%; padding: 12px 14px; margin-bottom: 16px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(232,228,217,0.12);
    border-radius: 3px; color: #e8e4d9;
    font-family: 'DM Sans', sans-serif; font-size: 14px;
    outline: none; transition: all .2s;
  }
  .ra-input:focus { border-color: rgba(200,170,90,0.5); background: rgba(200,170,90,0.04); }
  
  /* Custom select styling */
  select.ra-input option {
    background: #0f1423; 
    color: #e8e4d9;
  }

  .btn-primary {
    width: 100%; padding: 13px 20px;
    background: #c8aa5a; border: none; border-radius: 3px;
    color: #0a0e1a; font-family: 'DM Sans', sans-serif;
    font-size: 14px; font-weight: 600; letter-spacing: .04em;
    cursor: pointer; transition: all .2s;
  }
  .btn-primary:hover { background: #d9bc6e; }
  .btn-outline {
    background: transparent; border: 1px solid #c8aa5a; color: #c8aa5a;
    padding: 8px 16px; border-radius: 3px; cursor: pointer;
    font-family: 'DM Sans', sans-serif; font-size: 13px; transition: all .2s;
  }
  .btn-outline:hover { background: rgba(200,170,90,0.1); }

  /* Results Styling */
  .paper-item {
    padding: 15px; border-bottom: 1px solid rgba(232,228,217,0.1);
    display: flex; justify-content: space-between; align-items: center;
  }
  .paper-item:last-child { border-bottom: none; }
  .paper-title { font-weight: 500; font-size: 15px; color: #e8e4d9; margin-bottom: 4px; }
  
  .tag-badge {
    display: inline-block; padding: 4px 10px; margin: 0 8px 8px 0;
    background: rgba(200,170,90,0.12); border: 1px solid rgba(200,170,90,0.3);
    border-radius: 20px; font-size: 12px; color: #c8aa5a;
  }
  .summary-box {
    background: rgba(255,255,255,0.02); padding: 20px;
    border-radius: 4px; border-left: 3px solid #c8aa5a;
    line-height: 1.6; font-size: 14.5px; color: rgba(232,228,217,0.85);
    white-space: pre-wrap; /* Ensures bullet points format correctly */
  }
  
  .loading { opacity: 0.5; pointer-events: none; }
`;

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [summary, setSummary] = useState("");
  const [tags, setTags] = useState([]);
  const [query, setQuery] = useState("");
  const [purpose, setPurpose] = useState(""); // 🆕 New state for purpose
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(false);

  // 📄 Upload PDF
  const handleUpload = async (e) => {
    if (!e.target.files[0]) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("file", e.target.files[0]);

    try {
      const res = await axios.post("http://localhost:5000/upload", formData);
      setSummary(res.data.summary);
      setTags(res.data.tags || []);
    } catch (error) {
      console.error("Upload failed", error);
      setSummary("Error analyzing document. Please try again.");
    }
    setLoading(false);
  };

  // 🔍 Search Papers (Now includes Purpose!)
  const handleSearch = async () => {
    if (!query) return;
    setLoading(true);
    try {
      // 🆕 Passing both query and purpose to the backend
      const res = await axios.get(`http://localhost:5000/search?query=${query}&purpose=${purpose}`);
      setPapers(res.data);
    } catch (error) {
      console.error("Search failed", error);
    }
    setLoading(false);
  };

  // 🧠 Analyze selected paper
  const handleAnalyze = async (abstract) => {
    setLoading(true);
    setSummary("Gemini is reading the paper..."); // Better UX loading state
    setTags([]);
    try {
      const res = await axios.post("http://localhost:5000/analyze", { text: abstract });
      setSummary(res.data.summary);
      setTags(res.data.tags || []);
    } catch (error) {
      console.error("Analysis failed", error);
      setSummary("Failed to generate analysis.");
    }
    setLoading(false);
  };

  if (!isLoggedIn) {
    return <LoginPage onLoginSuccess={() => setIsLoggedIn(true)} />;
  }

  return (
    <>
      <style>{styles}</style>
      <div className="dash-root">
        <div className="grid-bg" />
        
        {/* Navigation Bar */}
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
          <button className="btn-outline" onClick={() => setIsLoggedIn(false)}>Sign Out</button>
        </nav>

        <div className="dash-container">
          
          {/* Left Column: Controls */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            
            <div className={`dash-card ${loading ? 'loading' : ''}`}>
              <h2 className="dash-heading">🔍 Search <em>Database</em></h2>
              
              {/* Keyword Input */}
              <input
                type="text"
                className="ra-input"
                placeholder="Topic (e.g., Quantum computing)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />

              {/* 🆕 Purpose Dropdown */}
              <select 
                className="ra-input" 
                value={purpose} 
                onChange={(e) => setPurpose(e.target.value)}
              >
                <option value="">Any Purpose (General Search)</option>
                <option value="Literature Review">Literature Review / Overview</option>
                <option value="Methodology Implementation">Methodology & Implementation</option>
                <option value="Clinical Trials Medical">Medical / Clinical Trials</option>
                <option value="Data Analysis Dataset">Datasets & Data Analysis</option>
                <option value="Mathematical Proof">Mathematical Proofs</option>
              </select>

              <button className="btn-primary" onClick={handleSearch}>
                {loading ? "Searching..." : "Search Papers"}
              </button>

              {papers.length > 0 && (
                <div style={{ marginTop: "20px", borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: "15px", maxHeight: "400px", overflowY: "auto" }}>
                  {papers.map((paper, index) => (
                    <div className="paper-item" key={index}>
                      <div style={{ paddingRight: "15px" }}>
                        <div className="paper-title">{paper.title}</div>
                      </div>
                      <button className="btn-outline" onClick={() => handleAnalyze(paper.abstract)}>
                        Analyze
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={`dash-card ${loading ? 'loading' : ''}`}>
              <h2 className="dash-heading">📄 Upload <em>Local Paper</em></h2>
              <input type="file" className="ra-input" style={{ padding: "8px" }} onChange={handleUpload} accept=".pdf" />
              <p style={{ fontSize: "12px", color: "rgba(232,228,217,0.4)", margin: 0 }}>PDF format only. Max size 10MB.</p>
            </div>

          </div>

          {/* Right Column: Results */}
          <div className={`dash-card ${loading ? 'loading' : ''}`}>
            <h2 className="dash-heading">🧠 Analysis <em>Results</em></h2>
            
            {tags.length > 0 && (
              <div style={{ marginBottom: "20px" }}>
                {tags.map((tag, i) => (
                  <span className="tag-badge" key={i}>{tag}</span>
                ))}
              </div>
            )}

            {summary ? (
              <div className="summary-box">
                {summary}
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "40px 0", color: "rgba(232,228,217,0.3)" }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{ marginBottom: "10px" }}>
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <p>Upload a PDF or search for a paper to see the analysis.</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </>
  );
}

export default App;