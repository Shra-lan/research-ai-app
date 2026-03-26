from flask_cors import CORS
from flask import Flask, request, jsonify
import fitz  # PyMuPDF
import requests
import google.generativeai as genai
import os
import json
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

# -------------------------------
# 🔑 AI CONFIGURATION
# -------------------------------
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
genai.configure(api_key=GOOGLE_API_KEY)
model = genai.GenerativeModel('gemini-2.5-flash')

# Optional free API key → removes rate limits on Semantic Scholar
# Register at: https://www.semanticscholar.org/product/api
# Then add  S2_API_KEY=your_key  to your .env
S2_API_KEY = os.getenv("S2_API_KEY", "")

# Purpose label → clean keywords (avoids sending "Clinical Trials Medical" verbatim)
PURPOSE_KEYWORDS = {
    "Literature Review":           "review survey",
    "Methodology Implementation":  "methodology implementation",
    "Clinical Trials Medical":     "clinical trial",
    "Data Analysis Dataset":       "dataset analysis",
}

# -------------------------------
# 📄 PDF TEXT EXTRACTION
# -------------------------------
def extract_text(file):
    doc = fitz.open(stream=file.read(), filetype="pdf")
    text = ""
    for page in doc:
        text += page.get_text()
    return text[:100000]

# -------------------------------
# 🧠 AI ACADEMIC EVALUATION
# -------------------------------
def analyze_document(text):
    if not text or len(text.strip()) == 0:
        return {"error": "No text could be extracted."}

    prompt = f"""
    You are an expert academic peer reviewer. Analyze the following research text based on strict academic standards:
    1. Structural Standards (IMRAD: Introduction, Methods, Results, Discussion).
    2. Ethical & Reporting Standards (Originality, Transparency, etc.).
    3. Quality Standards (Soundness, Reproducibility).
    4. Logical flow and target audience appropriateness.

    Return ONLY a raw, valid JSON object with exactly this schema:
    {{
        "summary": "Formatted string with 'Key Findings', 'Methodology', and 'Conclusion' using bullet points.",
        "tags": ["3 to 6 highly relevant specific keywords or core topics"],
        "score": <integer from 0 to 100 representing the paper's overall quality and adherence to standards>,
        "evaluation": "A 2-sentence justification of the score.",
        "improvements": ["List 2-4 actionable suggestions for improving the paper."],
        "flowchart": [
            {{"step": "1. Research Goal", "desc": "Brief explanation"}},
            {{"step": "2. Methodology", "desc": "Brief explanation"}},
            {{"step": "3. Key Finding", "desc": "Brief explanation"}}
        ]
    }}

    Here is the text:
    {text}
    """

    try:
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        data = json.loads(response.text)
        return data
    except Exception as e:
        print(f"AI Error: {e}")
        return {
            "summary": "An error occurred while analyzing the document.",
            "tags": ["Error"],
            "score": 0,
            "evaluation": "Failed to evaluate due to a server error.",
            "improvements": ["Please try again."],
            "flowchart": []
        }

# -------------------------------
# 📥 UPLOAD PDF API
# -------------------------------
@app.route('/upload', methods=['POST'])
def upload_pdf():
    file = request.files['file']
    text = extract_text(file)
    analysis = analyze_document(text)
    return jsonify(analysis)

# -------------------------------
# 🔍 SEARCH PAPERS  (fixed)
# -------------------------------
@app.route('/search', methods=['GET'])
def search_papers():
    query   = request.args.get('query', '').strip()
    purpose = request.args.get('purpose', '').strip()

    if not query:
        return jsonify({"error": "no_query", "message": "Please enter a search term."}), 400

    # Build a clean, concise search term
    extra       = PURPOSE_KEYWORDS.get(purpose, "")
    search_term = f"{query} {extra}".strip()

    fields  = "title,abstract,url,year,authors,openAccessPdf,externalIds,citationCount,venue"
    headers = {"x-api-key": S2_API_KEY} if S2_API_KEY else {}
    params  = {"query": search_term, "limit": 20, "fields": fields}

    try:
        resp = requests.get(
            "https://api.semanticscholar.org/graph/v1/paper/search",
            params=params,
            headers=headers,
            timeout=15,
        )

        # ── Explicit HTTP error handling ────────────────────────────────────
        if resp.status_code == 429:
            return jsonify({
                "error":   "rate_limit",
                "message": (
                    "Semantic Scholar rate limit hit. Wait 15 seconds and try again. "
                    "For higher limits, add a free S2_API_KEY to your .env "
                    "(register at semanticscholar.org/product/api)."
                ),
            }), 429

        if resp.status_code == 400:
            return jsonify({
                "error":   "bad_request",
                "message": f"Bad search query: {resp.text[:300]}",
            }), 400

        resp.raise_for_status()
        data = resp.json()

        papers = []
        for paper in data.get("data", []):
            abstract = (paper.get("abstract") or "").strip()
            if not abstract:
                continue  # skip — no abstract means nothing to analyse

            # Best available public link (priority: free PDF > DOI > ArXiv > S2 page)
            open_access  = paper.get("openAccessPdf") or {}
            pdf_url      = open_access.get("url", "")
            ext_ids      = paper.get("externalIds") or {}
            doi          = ext_ids.get("DOI", "")
            doi_url      = f"https://doi.org/{doi}" if doi else ""
            arxiv_id     = ext_ids.get("ArXiv", "")
            arxiv_url    = f"https://arxiv.org/abs/{arxiv_id}" if arxiv_id else ""
            ss_url       = paper.get("url", "")
            best_url     = pdf_url or doi_url or arxiv_url or ss_url or ""

            raw_authors  = paper.get("authors") or []
            author_names = [a.get("name", "") for a in raw_authors[:4] if a.get("name")]
            if len(raw_authors) > 4:
                author_names.append("et al.")

            papers.append({
                "title":     paper.get("title", "Untitled"),
                "abstract":  abstract,
                "year":      paper.get("year", ""),
                "venue":     paper.get("venue", ""),
                "authors":   author_names,
                "citations": paper.get("citationCount") or 0,
                "link":      best_url,
                "pdf_url":   pdf_url,
                "doi_url":   doi_url,
                "arxiv_url": arxiv_url,
                "ss_url":    ss_url,
            })

        if not papers:
            return jsonify({
                "error":   "no_results",
                "message": f"No papers with abstracts found for '{query}'. Try a broader keyword.",
            }), 404

        return jsonify(papers)

    except requests.exceptions.Timeout:
        return jsonify({"error": "timeout", "message": "Search timed out. Please try again."}), 504

    except requests.exceptions.RequestException as e:
        print(f"Search error: {e}")
        return jsonify({"error": "api_error", "message": str(e)}), 500

# -------------------------------
# 🧪 ANALYZE SEARCHED PAPER
# -------------------------------
@app.route('/analyze', methods=['POST'])
def analyze_paper():
    text = (request.json or {}).get("text", "").strip()
    if not text:
        return jsonify({"error": "No text provided"}), 400
    analysis = analyze_document(text)
    return jsonify(analysis)

if __name__ == '__main__':
    app.run(debug=True)