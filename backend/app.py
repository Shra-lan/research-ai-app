from flask_cors import CORS
from flask import Flask, request, jsonify
import fitz  # PyMuPDF
import spacy
import requests

app = Flask(__name__)
CORS(app)

# Load models
nlp = spacy.load("en_core_web_sm")

# -------------------------------
# 📄 PDF TEXT EXTRACTION
# -------------------------------
def extract_text(file):
    doc = fitz.open(stream=file.read(), filetype="pdf")
    text = ""
    for page in doc:
        text += page.get_text()
    return text[:2000]  # limit for speed


# -------------------------------
# 🏷️ TAG EXTRACTION
# -------------------------------
def extract_tags(text):
    doc = nlp(text)
    keywords = list(set([
        token.text.lower()
        for token in doc
        if token.is_alpha and not token.is_stop
    ]))
    return keywords[:10]


# -------------------------------
# 🧠 SUMMARY
# -------------------------------
def generate_summary(text):
    return text[:300]



# -------------------------------
# 📥 UPLOAD PDF API
# -------------------------------
@app.route('/upload', methods=['POST'])
def upload_pdf():
    file = request.files['file']
    text = extract_text(file)

    summary = generate_summary(text)
    tags = extract_tags(text)

    return jsonify({
        "summary": summary,
        "tags": tags
    })


# -------------------------------
# 🔍 SEARCH PAPERS (Semantic Scholar)
# -------------------------------
@app.route('/search', methods=['GET'])
def search_papers():
    query = request.args.get('query')

    url = f"https://api.semanticscholar.org/graph/v1/paper/search?query={query}&limit=5"
    response = requests.get(url)

    data = response.json()

    papers = []
    for paper in data.get("data", []):
        papers.append({
            "title": paper.get("title", "No title"),
            "abstract": paper.get("abstract", "No abstract"),
            "url": paper.get("url", "")
        })

    # 🔥 fallback if empty
    if len(papers) == 0:
        papers = [
            {
                "title": "Sample AI Research Paper",
                "abstract": "This paper discusses artificial intelligence applications.",
                "url": ""
            }
        ]

    return jsonify(papers)
# -------------------------------
# 🧪 ANALYZE SEARCHED PAPER
# -------------------------------
@app.route('/analyze', methods=['POST'])
def analyze_paper():
    text = request.json.get("text")

    summary = generate_summary(text)
    tags = extract_tags(text)

    return jsonify({
        "summary": summary,
        "tags": tags
    })


# -------------------------------
if __name__ == '__main__':
    app.run(debug=True)
