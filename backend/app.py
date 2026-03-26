from flask_cors import CORS
from flask import Flask, request, jsonify
import fitz  # PyMuPDF
import spacy
import requests
import google.generativeai as genai
import os
from dotenv import load_dotenv


app = Flask(__name__)
CORS(app)
load_dotenv()
# -------------------------------
# 🔑 AI CONFIGURATION
# -------------------------------
# Get a free API key from: https://aistudio.google.com/
GOOGLE_API_KEY = "AIzaSyDVk8rtVPHL_N-z0IpQwaN-m1uA9WAr3-Y"
genai.configure(api_key=GOOGLE_API_KEY)

# Use the flash model: it's incredibly fast and has a huge context window
# so it can read an entire PDF without needing complex "chunking".
model = genai.GenerativeModel('gemini-2.5-flash')

# Load NLP for tags
nlp = spacy.load("en_core_web_sm")

# -------------------------------
# 📄 PDF TEXT EXTRACTION
# -------------------------------
def extract_text(file):
    doc = fitz.open(stream=file.read(), filetype="pdf")
    text = ""
    for page in doc:
        text += page.get_text()
    
    # We removed the [:2000] limit! It now reads the whole paper.
    # We cap it at 100,000 characters just to prevent massive server overloads,
    # but that is easily enough for a standard 20-30 page research paper.
    return text[:100000] 


# -------------------------------
# 🏷️ TAG EXTRACTION
# -------------------------------
def extract_tags(text):
    # Process a smaller chunk for tag extraction to save processing time
    doc = nlp(text[:5000]) 
    keywords = list(set([
        token.text.lower()
        for token in doc
        if token.is_alpha and not token.is_stop and len(token.text) > 4
    ]))
    return keywords[:8] # Return top 8 relevant tags


# -------------------------------
# 🧠 AI SUMMARY GENERATION
# -------------------------------
def generate_summary(text):
    if not text or len(text.strip()) == 0:
        return "No text could be extracted from this document."

    prompt = f"""
    You are an expert research assistant. Read the following academic text and provide a highly structured analysis.
    Please format your response EXACTLY like this using bullet points:
    
    Key Findings:
    * (Point 1)
    * (Point 2)
    * (Point 3)
    
    Methodology:
    * (Briefly explain how the research was conducted)
    
    Conclusion:
    * (The ultimate takeaway of the paper)

    Here is the text to analyze:
    {text}
    """
    
    try:
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        print(f"AI Error: {e}")
        return "An error occurred while generating the summary. Please check your API key and try again."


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
# -------------------------------
# 🔍 SEARCH PAPERS (Keyword + Purpose)
# -------------------------------
@app.route('/search', methods=['GET'])
def search_papers():
    query = request.args.get('query', '')
    purpose = request.args.get('purpose', '')

    # Combine the keyword and the purpose to cast a smarter, intent-driven net.
    # Semantic Scholar's engine handles natural language well, so "Quantum Computing Literature Review" 
    # yields much better results than just "Quantum Computing".
    search_term = f"{query} {purpose}".strip()

    url = f"https://api.semanticscholar.org/graph/v1/paper/search?query={search_term}&limit=100&fields=title,abstract,url"
    
    try:
        response = requests.get(url)
        data = response.json()

        papers = []
        for paper in data.get("data", []):
            if paper.get("abstract"):
                papers.append({
                    "title": paper.get("title", "No title"),
                    "abstract": paper.get("abstract", "No abstract available."),
                    "url": paper.get("url", "")
                })

        if len(papers) == 0:
             return jsonify([{"title": "No results found", "abstract": "Try a broader search term.", "url": ""}])

        return jsonify(papers)
    
    except Exception as e:
        print(f"Search API Error: {e}")
        return jsonify([])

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