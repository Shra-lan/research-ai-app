import React, { useState } from "react";
import axios from "axios";
import LoginPage from "./LoginPage"; 

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false); 
  const [summary, setSummary] = useState("");
  const [tags, setTags] = useState([]);
  const [query, setQuery] = useState("");
  const [papers, setPapers] = useState([]);

  // 📄 Upload PDF
  const handleUpload = async (e) => {
    const formData = new FormData();
    formData.append("file", e.target.files[0]);

    const res = await axios.post("http://localhost:5000/upload", formData);

    setSummary(res.data.summary);
    setTags(res.data.tags);
  };

  // 🔍 Search Papers
  const handleSearch = async () => {
    const res = await axios.get(
      `http://localhost:5000/search?query=${query}`
    );
    setPapers(res.data);
  };

  // 🧠 Analyze selected paper
  const handleAnalyze = async (abstract) => {
    const res = await axios.post("http://localhost:5000/analyze", {
      text: abstract,
    });

    setSummary(res.data.summary);
    setTags(res.data.tags);
  };

  if (!isLoggedIn) {
    return <LoginPage onLoginSuccess={() => setIsLoggedIn(true)} />;
  }

  return (
    <div style={{ padding: "20px" }}>
      <h2>📄 Upload PDF</h2>
      <input type="file" onChange={handleUpload} />

      <h2>🔍 Search Papers</h2>
      <input
        type="text"
        placeholder="Search topic..."
        onChange={(e) => setQuery(e.target.value)}
      />
      <button onClick={handleSearch}>Search</button>

      <ul>
        {papers.map((paper, index) => (
          <li key={index}>
            <h4>{paper.title}</h4>
            <button onClick={() => handleAnalyze(paper.abstract)}>
              Analyze
            </button>
          </li>
        ))}
      </ul>

      <h2>🧠 Summary</h2>
      <p>{summary}</p>

      <h2>🏷️ Tags</h2>
      {tags.map((tag, i) => (
        <span key={i} style={{ marginRight: "10px" }}>
          {tag}
        </span>
      ))}
    </div>
  );
}

export default App;
